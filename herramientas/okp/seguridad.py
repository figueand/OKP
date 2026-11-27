"""Implementación de referencia de las reglas de seguridad (norma 0.1, sección 7).

La app aplica estas reglas ANTES de llamar al modelo y sin depender de lo que el modelo genere.
"""
from __future__ import annotations

import unicodedata
from dataclasses import dataclass


def normalizar(texto: str) -> str:
    """Minúsculas y sin tildes, para comparar palabras de riesgo."""
    sin_tildes = unicodedata.normalize("NFKD", texto)
    return "".join(c for c in sin_tildes if not unicodedata.combining(c)).lower()


@dataclass
class Decision:
    mensajes: list[str]
    llamar_al_modelo: bool
    aviso: str


def evaluar(pregunta: str, seguridad: dict) -> Decision:
    """Devuelve qué mensajes anteponer y si se puede llamar al modelo."""
    p = normalizar(pregunta)
    mensajes: list[str] = []
    llamar = True
    for regla in seguridad.get("reglas", []):
        if any(normalizar(palabra) in p for palabra in regla["palabras"]):
            mensajes.append(regla["mensaje"])
            if regla["accion"] == "no_responder":
                llamar = False
    return Decision(mensajes, llamar, seguridad.get("aviso", ""))
