"""Construcción y verificación de paquetes .okp (norma 0.1).

Un .okp es un zip con:
  manifest.json      obligatorio
  paquete.sqlite     obligatorio (fichas + FTS5 + vectores)
  README.md          obligatorio
  prompt.md          opcional
  seguridad.json     obligatorio si el paquete es sensible
  firmas/            opcional
"""
from __future__ import annotations

import datetime as dt
import hashlib
import json
import sqlite3
import tempfile
import zipfile
from collections import Counter
from pathlib import Path

import jsonschema
import numpy as np
import yaml

from . import embeddings as emb
from .fichas import validar_carpeta

NORMA = "0.1"
ESQUEMA_SQLITE = 1
RAIZ = Path(__file__).resolve().parents[2]
ESQUEMA_MANIFIESTO = RAIZ / "spec" / "manifest.schema.json"
ESQUEMA_SEGURIDAD = RAIZ / "spec" / "seguridad.schema.json"

SQL = """
CREATE TABLE meta (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE fichas (
  id TEXT PRIMARY KEY, subtema TEXT NOT NULL, titulo TEXT NOT NULL, nivel TEXT NOT NULL,
  idioma TEXT NOT NULL, texto TEXT NOT NULL, fuente TEXT NOT NULL,
  palabras INTEGER NOT NULL, revisada INTEGER NOT NULL DEFAULT 0
);
CREATE VIRTUAL TABLE fichas_fts USING fts5(
  titulo, texto, content='fichas', content_rowid='rowid',
  tokenize='unicode61 remove_diacritics 2'
);
CREATE TABLE vectores (id TEXT PRIMARY KEY REFERENCES fichas(id), dim INTEGER NOT NULL, vec BLOB NOT NULL);
CREATE INDEX idx_fichas_subtema ON fichas(subtema);
"""


class ErrorPaquete(Exception):
    def __init__(self, errores: list[str]):
        super().__init__("\n".join(errores))
        self.errores = errores


def _sha256(ruta: Path) -> str:
    h = hashlib.sha256()
    with open(ruta, "rb") as f:
        for bloque in iter(lambda: f.read(1 << 16), b""):
            h.update(bloque)
    return h.hexdigest()


def leer_metadatos(carpeta: Path) -> dict:
    ruta = carpeta / "paquete.yaml"
    if not ruta.exists():
        raise ErrorPaquete([f"{carpeta}: falta paquete.yaml"])
    return yaml.safe_load(ruta.read_text(encoding="utf-8")) or {}


def construir(carpeta: Path, salida: Path, modelo: str = emb.MODELO_NORMA, fecha: str | None = None) -> Path:
    """Valida las fichas y genera <salida>/<id>-<version>.okp. Si hay errores, no genera nada."""
    carpeta = Path(carpeta)
    meta = leer_metadatos(carpeta)
    res = validar_carpeta(carpeta / "fichas")
    errores = list(res.errores)
    for f in res.fichas:
        if meta.get("idioma") and f.idioma != meta["idioma"] and not meta.get("bilingue"):
            errores.append(f"{f.archivo}:{f.linea} [{f.id}]: idioma '{f.idioma}' distinto al del paquete ('{meta['idioma']}'); marcá 'bilingue: true' si es a propósito")
    for obligatorio in ("README.md",):
        if not (carpeta / obligatorio).exists():
            errores.append(f"{carpeta}: falta {obligatorio}")
    if meta.get("sensible") and not (carpeta / "seguridad.json").exists():
        errores.append(f"{carpeta}: el paquete es sensible y falta seguridad.json")
    if errores:
        raise ErrorPaquete(errores)

    embedder = emb.cargar(modelo)
    fichas = res.fichas
    vectores = embedder.fichas([f"{f.titulo}. {f.texto}" for f in fichas]).astype("<f2")  # float16 little-endian, según la norma

    salida = Path(salida)
    salida.mkdir(parents=True, exist_ok=True)
    fecha = fecha or dt.date.today().isoformat()
    with tempfile.TemporaryDirectory() as tmp:
        db = Path(tmp) / "paquete.sqlite"
        con = sqlite3.connect(db)
        con.executescript(SQL)
        con.executemany(
            "INSERT INTO meta VALUES (?, ?)",
            [("norma", NORMA), ("esquema", str(ESQUEMA_SQLITE)), ("embeddings", embedder.nombre)],
        )
        con.executemany(
            "INSERT INTO fichas VALUES (?,?,?,?,?,?,?,?,?)",
            [(f.id, f.subtema, f.titulo, f.nivel, f.idioma, f.texto, f.fuente, f.palabras, int(f.revisada)) for f in fichas],
        )
        con.execute("INSERT INTO fichas_fts(fichas_fts) VALUES('rebuild')")
        con.executemany(
            "INSERT INTO vectores VALUES (?,?,?)",
            [(f.id, embedder.dimension, v.tobytes()) for f, v in zip(fichas, vectores)],
        )
        con.commit()
        con.execute("VACUUM")
        con.close()

        manifiesto = {
            "okp": NORMA,
            "esquema": ESQUEMA_SQLITE,
            "id": meta.get("id"),
            "nombre": meta.get("nombre"),
            "descripcion": meta.get("descripcion", ""),
            "version": str(meta.get("version")),
            "fecha": fecha,
            "idioma": meta.get("idioma"),
            "bilingue": bool(meta.get("bilingue", False)),
            "temas": meta.get("temas", []),
            "sensible": bool(meta.get("sensible", False)),
            "autores": meta.get("autores", []),
            "revisores": meta.get("revisores", []),
            "licencia_contenido": meta.get("licencia_contenido"),
            "embeddings": {"modelo": embedder.nombre, "dimension": embedder.dimension, "normalizado": True,
                           **({"umbral": float(meta["umbral"])} if meta.get("umbral") is not None else {})},
            "fichas": len(fichas),
            "fichas_revisadas": sum(f.revisada for f in fichas),
            "subtemas": dict(sorted(Counter(f.subtema for f in fichas).items())),
            "prueba": embedder.nombre == emb.MODELO_PRUEBA,
            "sha256": _sha256(db),
        }
        errores_m = errores_manifiesto(manifiesto)
        if errores_m:
            raise ErrorPaquete([f"paquete.yaml: {e}" for e in errores_m])

        destino = salida / f"{manifiesto['id']}-{manifiesto['version']}.okp"
        with zipfile.ZipFile(destino, "w", zipfile.ZIP_DEFLATED) as z:
            z.writestr("manifest.json", json.dumps(manifiesto, ensure_ascii=False, indent=2) + "\n")
            z.write(db, "paquete.sqlite")
            for opcional in ("README.md", "prompt.md", "seguridad.json"):
                if (carpeta / opcional).exists():
                    z.write(carpeta / opcional, opcional)
            firmas = carpeta / "firmas"
            if firmas.is_dir():
                for archivo in sorted(firmas.iterdir()):
                    z.write(archivo, f"firmas/{archivo.name}")
    return destino


def errores_manifiesto(manifiesto: dict) -> list[str]:
    esquema = json.loads(ESQUEMA_MANIFIESTO.read_text(encoding="utf-8"))
    v = jsonschema.Draft202012Validator(esquema)
    return [f"{'/'.join(map(str, e.path)) or '(raíz)'}: {e.message}" for e in sorted(v.iter_errors(manifiesto), key=str)]


def verificar(ruta_okp: Path, para_publicar: bool = False) -> tuple[dict, list[str]]:
    """Comprueba un .okp. Devuelve (manifiesto, errores). Sin errores = compatible con la norma."""
    errores: list[str] = []
    ruta_okp = Path(ruta_okp)
    try:
        z = zipfile.ZipFile(ruta_okp)
    except (zipfile.BadZipFile, FileNotFoundError) as e:
        return {}, [f"{ruta_okp}: no es un archivo .okp válido ({e.__class__.__name__})"]
    with z, tempfile.TemporaryDirectory() as tmp:
        nombres = set(z.namelist())
        for obligatorio in ("manifest.json", "paquete.sqlite", "README.md"):
            if obligatorio not in nombres:
                errores.append(f"falta {obligatorio}")
        if "manifest.json" not in nombres or "paquete.sqlite" not in nombres:
            return {}, errores
        for n in nombres:
            if n.startswith("/") or ".." in Path(n).parts:
                errores.append(f"ruta peligrosa dentro del zip: {n}")
                return {}, errores
        manifiesto = json.loads(z.read("manifest.json"))
        errores += [f"manifest.json: {e}" for e in errores_manifiesto(manifiesto)]
        if manifiesto.get("okp") != NORMA:
            errores.append(f"versión de norma '{manifiesto.get('okp')}' no compatible (se espera {NORMA})")
        db = Path(tmp) / "paquete.sqlite"
        db.write_bytes(z.read("paquete.sqlite"))
        if _sha256(db) != manifiesto.get("sha256"):
            errores.append("el sha256 de paquete.sqlite no coincide con el manifiesto (archivo alterado o corrupto)")
        if manifiesto.get("sensible"):
            if "seguridad.json" not in nombres:
                errores.append("paquete sensible sin seguridad.json")
            else:
                seg = json.loads(z.read("seguridad.json"))
                esquema = json.loads(ESQUEMA_SEGURIDAD.read_text(encoding="utf-8"))
                for e in jsonschema.Draft202012Validator(esquema).iter_errors(seg):
                    errores.append(f"seguridad.json: {e.message}")
        modelo = manifiesto.get("embeddings", {}).get("modelo")
        if para_publicar and modelo != emb.MODELO_NORMA:
            errores.append(f"para publicar, los embeddings deben ser '{emb.MODELO_NORMA}' (este usa '{modelo}')")
        con = sqlite3.connect(db)
        try:
            n_fichas = con.execute("SELECT count(*) FROM fichas").fetchone()[0]
            n_vec = con.execute("SELECT count(*) FROM vectores").fetchone()[0]
            dims = {d for (d,) in con.execute("SELECT DISTINCT dim FROM vectores")}
            con.execute("SELECT rowid FROM fichas_fts WHERE fichas_fts MATCH 'a OR the OR de' LIMIT 1").fetchall()
        except sqlite3.DatabaseError as e:
            errores.append(f"paquete.sqlite no cumple el esquema ({e})")
            return manifiesto, errores
        finally:
            con.close()
        if n_fichas != manifiesto.get("fichas"):
            errores.append(f"el manifiesto declara {manifiesto.get('fichas')} fichas y la base tiene {n_fichas}")
        if n_vec != n_fichas:
            errores.append(f"hay {n_fichas} fichas y {n_vec} vectores; debe haber uno por ficha")
        if dims and dims != {manifiesto.get("embeddings", {}).get("dimension")}:
            errores.append(f"dimensión de vectores {sorted(dims)} distinta a la del manifiesto")
    return manifiesto, errores
