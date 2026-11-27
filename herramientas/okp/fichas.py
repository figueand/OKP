"""Lectura y validación de fichas OKP (norma 0.1).

Una ficha es un bloque Markdown con encabezado YAML entre líneas '---'.
Un archivo puede tener una o varias fichas.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

import yaml

MAX_PALABRAS = 200
CAMPOS_OBLIGATORIOS = ("id", "subtema", "titulo", "nivel", "idioma", "revisada")
NIVELES = {"principiante", "intermedio", "avanzado", "todos"}
IDIOMAS = {"es", "en"}
PATRON_ID = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*-\d{3}$")
# Frases absolutas que la norma desaconseja (se buscan como palabras sueltas).
ABSOLUTAS = {
    "es": ["siempre", "nunca", "garantiza", "garantizado", "100 %", "100%", "infalible"],
    "en": ["always", "never", "guarantees", "guaranteed", "100 %", "100%", "foolproof"],
}
PATRON_FUENTE = re.compile(r"^\*\*(Fuente|Source):\*\*\s*(.+)$", re.MULTILINE | re.IGNORECASE)
# Una fuente válida tiene página (p. 12 / pp. 3-5 / page 4) o una URL.
PATRON_REFERENCIA = re.compile(r"(\bpp?\.\s*\d+|\bpage\s*\d+|\bpág\.\s*\d+|https?://\S+)", re.IGNORECASE)


@dataclass
class Ficha:
    id: str
    subtema: str
    titulo: str
    nivel: str
    idioma: str
    revisada: bool
    texto: str
    fuente: str
    archivo: str = ""
    linea: int = 0

    @property
    def palabras(self) -> int:
        return contar_palabras(self.texto)


@dataclass
class Resultado:
    fichas: list[Ficha] = field(default_factory=list)
    errores: list[str] = field(default_factory=list)
    avisos: list[str] = field(default_factory=list)

    @property
    def ok(self) -> bool:
        return not self.errores


def contar_palabras(texto: str) -> int:
    limpio = re.sub(r"[*_#>`]", " ", texto)
    return len(re.findall(r"\w+(?:[-']\w+)*", limpio))


def _bloques(contenido: str):
    """Devuelve (linea_inicio, encabezado_yaml, cuerpo) por cada ficha del archivo."""
    lineas = contenido.splitlines()
    marcas = [i for i, l in enumerate(lineas) if l.strip() == "---"]
    # Las fichas son pares de marcas: --- encabezado --- cuerpo (hasta la próxima ---)
    i = 0
    while i + 1 < len(marcas):
        ini, fin = marcas[i], marcas[i + 1]
        siguiente = marcas[i + 2] if i + 2 < len(marcas) else len(lineas)
        encabezado = "\n".join(lineas[ini + 1 : fin])
        cuerpo = "\n".join(lineas[fin + 1 : siguiente]).strip()
        yield ini + 1, encabezado, cuerpo
        i += 2


def leer_archivo(ruta: Path) -> Resultado:
    res = Resultado()
    contenido = ruta.read_text(encoding="utf-8")
    if "---" not in contenido:
        res.errores.append(f"{ruta}: no tiene fichas (falta el encabezado entre líneas '---')")
        return res
    for linea, encabezado, cuerpo in _bloques(contenido):
        lugar = f"{ruta}:{linea}"
        try:
            meta = yaml.safe_load(encabezado) or {}
        except yaml.YAMLError as e:
            res.errores.append(f"{lugar}: encabezado YAML inválido ({e.__class__.__name__})")
            continue
        if not isinstance(meta, dict):
            res.errores.append(f"{lugar}: el encabezado debe ser una lista de campos 'clave: valor'")
            continue
        faltan = [c for c in CAMPOS_OBLIGATORIOS if c not in meta]
        if faltan:
            res.errores.append(f"{lugar}: faltan campos obligatorios: {', '.join(faltan)}")
            continue
        m = PATRON_FUENTE.search(cuerpo)
        fuente = m.group(2).strip() if m else ""
        revisada = meta["revisada"]
        if isinstance(revisada, str):
            revisada = revisada.strip().lower() in {"si", "sí", "yes", "true"}
        res.fichas.append(
            Ficha(
                id=str(meta["id"]).strip(),
                subtema=str(meta["subtema"]).strip(),
                titulo=str(meta["titulo"]).strip(),
                nivel=str(meta["nivel"]).strip(),
                idioma=str(meta["idioma"]).strip(),
                revisada=bool(revisada),
                texto=cuerpo,
                fuente=fuente,
                archivo=str(ruta),
                linea=linea,
            )
        )
    return res


def validar_ficha(f: Ficha) -> tuple[list[str], list[str]]:
    errores, avisos = [], []
    lugar = f"{f.archivo}:{f.linea} [{f.id}]"
    if not PATRON_ID.match(f.id):
        errores.append(f"{lugar}: id inválido; usar minúsculas y guiones, terminado en 3 dígitos (ej. fue-sentadilla-001)")
    if f.nivel not in NIVELES:
        errores.append(f"{lugar}: nivel '{f.nivel}' no válido; opciones: {', '.join(sorted(NIVELES))}")
    if f.idioma not in IDIOMAS:
        errores.append(f"{lugar}: idioma '{f.idioma}' no válido; opciones: {', '.join(sorted(IDIOMAS))}")
    if not f.titulo:
        errores.append(f"{lugar}: falta el título")
    if not f.texto:
        errores.append(f"{lugar}: la ficha no tiene texto")
    n = f.palabras
    if n > MAX_PALABRAS:
        errores.append(f"{lugar}: tiene {n} palabras; el máximo es {MAX_PALABRAS}")
    elif n < 60:
        avisos.append(f"{lugar}: tiene solo {n} palabras; lo ideal es entre 120 y 180")
    if not f.fuente:
        errores.append(f"{lugar}: falta la línea '**Fuente:** ...'")
    elif not PATRON_REFERENCIA.search(f.fuente):
        errores.append(f"{lugar}: la fuente debe indicar página (p. 12) o una URL")
    texto_min = f.texto.lower()
    for frase in ABSOLUTAS.get(f.idioma, []):
        if re.search(rf"(?<!\w){re.escape(frase)}(?!\w)", texto_min):
            avisos.append(f"{lugar}: contiene la frase absoluta '{frase}'; revisar si es necesaria")
    return errores, avisos


def validar_carpeta(carpeta: Path) -> Resultado:
    """Lee y valida todas las fichas *.md de una carpeta (recursivo)."""
    total = Resultado()
    archivos = sorted(carpeta.rglob("*.md"))
    if not archivos:
        total.errores.append(f"{carpeta}: no hay archivos .md con fichas")
        return total
    for ruta in archivos:
        r = leer_archivo(ruta)
        total.errores += r.errores
        total.fichas += r.fichas
    vistos: dict[str, str] = {}
    for f in total.fichas:
        e, a = validar_ficha(f)
        total.errores += e
        total.avisos += a
        if f.id in vistos:
            total.errores.append(f"{f.archivo}:{f.linea}: id repetido '{f.id}' (ya usado en {vistos[f.id]})")
        else:
            vistos[f.id] = f"{f.archivo}:{f.linea}"
    return total
