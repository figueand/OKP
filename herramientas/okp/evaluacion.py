"""Evaluación de la búsqueda con preguntas de prueba (RFC 0002).

Cada línea de `preguntas.jsonl`: {"pregunta": "...", "esperadas": ["id", ...]}.
`esperadas: []` significa que el paquete debe contestar "sin información".
"""
from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path

from .busqueda import Paquete


@dataclass
class Resultado:
    pregunta: str
    esperadas: list[str]
    obtenidas: list[str]
    similitud: float | None

    @property
    def fuera_de_tema(self) -> bool:
        return not self.esperadas

    @property
    def correcta(self) -> bool:
        if self.fuera_de_tema:
            return not self.obtenidas
        return any(i in self.esperadas for i in self.obtenidas)


@dataclass
class Informe:
    resultados: list[Resultado] = field(default_factory=list)

    def _del_tema(self):
        return [r for r in self.resultados if not r.fuera_de_tema]

    def _fuera(self):
        return [r for r in self.resultados if r.fuera_de_tema]

    @property
    def acierto(self) -> float | None:
        t = self._del_tema()
        return sum(r.correcta for r in t) / len(t) if t else None

    @property
    def silencio_correcto(self) -> float | None:
        f = self._fuera()
        return sum(r.correcta for r in f) / len(f) if f else None

    @property
    def silencio_de_mas(self) -> int:
        return sum(1 for r in self._del_tema() if not r.obtenidas)


def leer_preguntas(ruta: Path) -> list[dict]:
    preguntas = []
    for n, linea in enumerate(ruta.read_text(encoding="utf-8").splitlines(), 1):
        if not linea.strip():
            continue
        d = json.loads(linea)
        if not isinstance(d.get("pregunta"), str) or not isinstance(d.get("esperadas"), list):
            raise ValueError(f"{ruta.name}, línea {n}: faltan 'pregunta' o 'esperadas'")
        preguntas.append(d)
    return preguntas


def evaluar(paquete: Paquete, preguntas: list[dict], k: int = 3, umbral: float | None = None) -> Informe:
    inf = Informe()
    for d in preguntas:
        hall = paquete.buscar(d["pregunta"], k=k, umbral=umbral)
        inf.resultados.append(Resultado(
            d["pregunta"], d["esperadas"], [h.id for h in hall], paquete.mejor_similitud(d["pregunta"])))
    return inf
