"""Búsqueda híbrida de referencia: FTS5 (BM25) + vectores, fusionados con RRF.

Es la implementación de referencia que deben imitar las apps compatibles.
"""
from __future__ import annotations

import json
import re
import sqlite3
import tempfile
import zipfile
from dataclasses import dataclass
from pathlib import Path

import numpy as np

from . import embeddings as emb

RRF_K = 60
CANDIDATOS = 20
# Similitud mínima para considerar que el paquete tiene información (norma, sección 8).
# Calibrado con multilingual-e5-small: preguntas del tema 0,82-0,90; fuera del tema 0,74-0,82.
UMBRALES = {"intfloat/multilingual-e5-small": 0.82, "okp-prueba-hash": 0.0}


def umbral_por_defecto(modelo: str) -> float:
    return UMBRALES.get(modelo, 0.0)


@dataclass
class Hallazgo:
    id: str
    titulo: str
    subtema: str
    fuente: str
    texto: str
    puntaje: float
    similitud: float


def _consulta_fts(pregunta: str) -> str:
    # Palabras de 7 letras o más se buscan por sus 6 primeras letras (norma, sección 8):
    # así "embarazada" encuentra "embarazo" y "entrenar" encuentra "entrenamiento".
    palabras = [p for p in re.findall(r"\w+", pregunta.lower()) if len(p) > 2]
    return " OR ".join(f'"{p[:6]}"*' if len(p) >= 7 else f'"{p}"' for p in palabras)


class Paquete:
    def __init__(self, ruta_okp: Path, embedder: emb.Embedder | None = None):
        self._tmp = tempfile.TemporaryDirectory()
        with zipfile.ZipFile(ruta_okp) as z:
            self.manifiesto = json.loads(z.read("manifest.json"))
            db = Path(self._tmp.name) / "paquete.sqlite"
            db.write_bytes(z.read("paquete.sqlite"))
        self.con = sqlite3.connect(db)
        modelo = self.manifiesto["embeddings"]["modelo"]
        self.embedder = embedder or emb.cargar(modelo)
        if self.embedder.nombre != modelo:
            raise ValueError(f"el paquete usa '{modelo}' y el buscador '{self.embedder.nombre}': no son compatibles")
        filas = self.con.execute("SELECT id, vec FROM vectores ORDER BY id").fetchall()
        self._ids = [i for i, _ in filas]
        self._mat = np.stack([np.frombuffer(v, dtype="<f2").astype(np.float32) for _, v in filas])

    def buscar(self, pregunta: str, k: int = 3, subtema: str | None = None, umbral: float | None = None) -> list[Hallazgo]:
        """Devuelve hasta k fichas. Si la mejor similitud no supera el umbral, devuelve [] (no hay información).

        Sin umbral explícito se usa el de la norma para el modelo del paquete.
        """
        if umbral is None:
            umbral = self.manifiesto["embeddings"].get("umbral", umbral_por_defecto(self.embedder.nombre))
        filtro = ""
        params: list = []
        if subtema:
            filtro = "AND f.subtema = ?"
            params.append(subtema)

        rango: dict[str, float] = {}
        q = _consulta_fts(pregunta)
        if q:
            filas = self.con.execute(
                f"SELECT f.id FROM fichas_fts JOIN fichas f ON f.rowid = fichas_fts.rowid "
                f"WHERE fichas_fts MATCH ? {filtro} ORDER BY bm25(fichas_fts) LIMIT ?",
                [q, *params, CANDIDATOS],
            ).fetchall()
            for pos, (i,) in enumerate(filas):
                rango[i] = rango.get(i, 0) + 1 / (RRF_K + pos + 1)

        sims = self._mat @ self.embedder.pregunta(pregunta).astype(np.float32)
        permitidos = None
        if subtema:
            permitidos = {i for (i,) in self.con.execute("SELECT id FROM fichas WHERE subtema = ?", [subtema])}
        orden = [j for j in np.argsort(-sims) if permitidos is None or self._ids[j] in permitidos][:CANDIDATOS]
        sim_por_id = {self._ids[j]: float(sims[j]) for j in range(len(self._ids))}
        for pos, j in enumerate(orden):
            i = self._ids[j]
            rango[i] = rango.get(i, 0) + 1 / (RRF_K + pos + 1)

        if not rango or max(sim_por_id[i] for i in rango) < umbral:
            return []
        elegidos = sorted(rango, key=lambda i: -rango[i])[:k]
        out = []
        for i in elegidos:
            titulo, sub, fuente, texto = self.con.execute(
                "SELECT titulo, subtema, fuente, texto FROM fichas WHERE id = ?", [i]
            ).fetchone()
            out.append(Hallazgo(i, titulo, sub, fuente, texto, rango[i], sim_por_id[i]))
        return out

    def mejor_similitud(self, pregunta: str) -> float:
        """Similitud más alta entre la pregunta y cualquier ficha (sirve para calibrar el umbral)."""
        return float((self._mat @ self.embedder.pregunta(pregunta).astype(np.float32)).max())

    def armar_prompt(self, pregunta: str, hallazgos: list[Hallazgo], perfil: str = "sin perfil cargado") -> str:
        bloques = "\n\n".join(f"[{h.id} | {h.fuente}]\n{h.texto}" for h in hallazgos)
        return f"[Perfil del usuario]\n{perfil}\n\n[Fichas]\n{bloques}\n\n[Pregunta]\n{pregunta}"
