"""Mide la búsqueda de cada paquete con sus preguntas de prueba y guarda una fila por pregunta.

Salida: investigacion/datos/busqueda.csv (se agregan filas; cada corrida lleva su fecha y versión).
Uso:  PYTHONPATH=herramientas python3 investigacion/scripts/busqueda.py dist/*.okp
"""
from __future__ import annotations

import csv
import datetime
import subprocess
import sys
from pathlib import Path

from okp.busqueda import Paquete, umbral_por_defecto
from okp.cli import _buscar_preguntas
from okp.evaluacion import evaluar, leer_preguntas

RAIZ = Path(__file__).resolve().parents[2]
SALIDA = RAIZ / "investigacion" / "datos" / "busqueda.csv"
COLUMNAS = ["fecha", "commit", "paquete", "version_paquete", "modelo_embeddings", "umbral", "k", "pregunta",
            "fuera_de_tema", "esperadas", "obtenidas", "similitud", "correcta"]


def main(rutas: list[str]) -> int:
    commit = subprocess.run(["git", "rev-parse", "--short", "HEAD"], capture_output=True, text=True, cwd=RAIZ).stdout.strip()
    hoy = datetime.date.today().isoformat()
    nuevo = not SALIDA.exists()
    with SALIDA.open("a", newline="", encoding="utf-8") as s:
        w = csv.DictWriter(s, fieldnames=COLUMNAS)
        if nuevo:
            w.writeheader()
        for ruta in rutas:
            paq = Paquete(Path(ruta))
            m = paq.manifiesto
            preg = _buscar_preguntas(m["id"])
            if not preg or not preg.exists():
                print(f"sin preguntas: {m['id']}")
                continue
            inf = evaluar(paq, leer_preguntas(preg))
            for r in inf.resultados:
                w.writerow({
                    "fecha": hoy, "commit": commit, "paquete": m["id"], "version_paquete": m["version"],
                    "modelo_embeddings": m["embeddings"]["modelo"], "umbral": m["embeddings"].get("umbral", umbral_por_defecto(paq.embedder.nombre)), "k": 3,
                    "pregunta": r.pregunta, "fuera_de_tema": int(r.fuera_de_tema), "esperadas": "|".join(r.esperadas),
                    "obtenidas": "|".join(r.obtenidas), "similitud": round(r.similitud, 4), "correcta": int(r.correcta),
                })
            print(f"{m['id']}: acierto@3 {inf.acierto:.0%} · silencio correcto {inf.silencio_correcto:.0%}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
