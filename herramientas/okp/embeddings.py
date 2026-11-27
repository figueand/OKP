"""Modelos de embeddings para OKP.

La norma 0.1 propone un único modelo común: intfloat/multilingual-e5-small (MIT, 384 dimensiones).
Se usa con los prefijos 'passage: ' para fichas y 'query: ' para preguntas.

El modelo "okp-prueba-hash" NO es semántico: sirve solo para tests y para probar el
pipeline sin descargar nada. Los paquetes construidos con él se marcan como de prueba
y el verificador los rechaza para publicación.
"""
from __future__ import annotations

import hashlib
import re

import numpy as np

MODELO_NORMA = "intfloat/multilingual-e5-small"
DIM_NORMA = 384
MODELO_PRUEBA = "okp-prueba-hash"


class Embedder:
    nombre: str
    dimension: int

    def fichas(self, textos: list[str]) -> np.ndarray:
        raise NotImplementedError

    def pregunta(self, texto: str) -> np.ndarray:
        raise NotImplementedError


class EmbedderPrueba(Embedder):
    """Bolsa de palabras con hashing: determinista, sin dependencias, sin semántica real."""

    nombre = MODELO_PRUEBA
    dimension = 256

    def _vec(self, texto: str) -> np.ndarray:
        v = np.zeros(self.dimension, dtype=np.float32)
        for palabra in re.findall(r"\w+", texto.lower()):
            h = int(hashlib.sha1(palabra.encode()).hexdigest(), 16)
            v[h % self.dimension] += 1.0
        n = np.linalg.norm(v)
        return v / n if n else v

    def fichas(self, textos):
        return np.stack([self._vec(t) for t in textos])

    def pregunta(self, texto):
        return self._vec(texto)


class EmbedderE5(Embedder):
    nombre = MODELO_NORMA
    dimension = DIM_NORMA

    def __init__(self):
        try:
            from sentence_transformers import SentenceTransformer
        except ImportError as e:  # pragma: no cover
            raise SystemExit(
                "Falta sentence-transformers. Instalalo con: pip install sentence-transformers\n"
                "o usá --modelo okp-prueba-hash solo para probar."
            ) from e
        self._m = SentenceTransformer(MODELO_NORMA)

    def fichas(self, textos):
        return self._m.encode([f"passage: {t}" for t in textos], normalize_embeddings=True)

    def pregunta(self, texto):
        return self._m.encode(f"query: {texto}", normalize_embeddings=True)


def cargar(nombre: str) -> Embedder:
    if nombre == MODELO_PRUEBA:
        return EmbedderPrueba()
    if nombre == MODELO_NORMA:
        return EmbedderE5()
    raise SystemExit(f"Modelo de embeddings '{nombre}' no admitido por la norma 0.1")
