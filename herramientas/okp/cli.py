"""Línea de comandos OKP.

  python -m okp validar   paquetes/mi-paquete
  python -m okp construir paquetes/mi-paquete --salida dist
  python -m okp verificar dist/mi-paquete-0.1.0.okp [--publicar]
  python -m okp buscar    dist/mi-paquete-0.1.0.okp "mi pregunta" [--subtema x] [--prompt]
  python -m okp evaluar   dist/mi-paquete-0.1.0.okp [--preguntas paquetes/mi-paquete/preguntas.jsonl]
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from . import embeddings as emb
from .busqueda import Paquete
from .evaluacion import evaluar, leer_preguntas
from .fichas import validar_carpeta
from .paquete import ErrorPaquete, construir, verificar


def _imprimir(titulo: str, lineas: list[str]) -> None:
    if lineas:
        print(f"\n{titulo} ({len(lineas)}):")
        for l in lineas:
            print(f"  - {l}")


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="okp", description="Herramientas de la norma OKP 0.1")
    sub = p.add_subparsers(dest="cmd", required=True)

    v = sub.add_parser("validar", help="valida las fichas de un paquete fuente")
    v.add_argument("carpeta", type=Path)

    c = sub.add_parser("construir", help="genera el archivo .okp")
    c.add_argument("carpeta", type=Path)
    c.add_argument("--salida", type=Path, default=Path("dist"))
    c.add_argument("--modelo", default=emb.MODELO_NORMA, help=f"por defecto {emb.MODELO_NORMA}; '{emb.MODELO_PRUEBA}' solo para pruebas")
    c.add_argument("--fecha", help="fecha fija AAAA-MM-DD (builds reproducibles)")

    r = sub.add_parser("verificar", help="comprueba que un .okp cumpla la norma")
    r.add_argument("okp", type=Path)
    r.add_argument("--publicar", action="store_true", help="exige además los requisitos para publicar")

    b = sub.add_parser("buscar", help="prueba la búsqueda híbrida de referencia")
    b.add_argument("okp", type=Path)
    b.add_argument("pregunta")
    b.add_argument("-k", type=int, default=3)
    b.add_argument("--subtema")
    b.add_argument("--umbral", type=float, default=None, help="similitud mínima (por defecto, la de la norma para el modelo)")
    b.add_argument("--prompt", action="store_true", help="muestra el prompt que recibiría el modelo")

    e = sub.add_parser("evaluar", help="mide la búsqueda con preguntas de prueba (preguntas.jsonl)")
    e.add_argument("okp", type=Path)
    e.add_argument("--preguntas", type=Path, help="por defecto, paquetes/<carpeta>/preguntas.jsonl según el id del paquete")
    e.add_argument("-k", type=int, default=3)
    e.add_argument("--umbral", type=float, default=None)
    e.add_argument("--detalle", action="store_true", help="muestra cada pregunta")
    e.add_argument("--calibrar", action="store_true", help="sugiere el umbral que mejor separa las preguntas del tema y las ajenas")

    a = p.parse_args(argv)

    if a.cmd == "validar":
        res = validar_carpeta(a.carpeta / "fichas" if (a.carpeta / "fichas").is_dir() else a.carpeta)
        _imprimir("Errores", res.errores)
        _imprimir("Avisos", res.avisos)
        print(f"\n{len(res.fichas)} fichas leídas. {'OK' if res.ok else 'Hay errores: corregilos antes de construir.'}")
        return 0 if res.ok else 1

    if a.cmd == "construir":
        try:
            destino = construir(a.carpeta, a.salida, a.modelo, a.fecha)
        except ErrorPaquete as e:
            _imprimir("No se generó el paquete. Errores", e.errores)
            return 1
        print(f"Paquete generado: {destino}")
        if a.modelo == emb.MODELO_PRUEBA:
            print("Atención: usa embeddings de PRUEBA (sin semántica). No sirve para publicar.")
        return 0

    if a.cmd == "verificar":
        m, errores = verificar(a.okp, a.publicar)
        if m:
            print(f"{m.get('nombre')} {m.get('version')} · {m.get('idioma')} · {m.get('fichas')} fichas · embeddings {m.get('embeddings', {}).get('modelo')}")
        _imprimir("Errores", errores)
        print("\nCompatible con OKP 0.1" if not errores else "\nNo cumple la norma")
        return 0 if not errores else 1

    if a.cmd == "buscar":
        paq = Paquete(a.okp)
        hall = paq.buscar(a.pregunta, a.k, a.subtema, a.umbral)
        if not hall:
            print("No hay información suficiente en este paquete para responder.")
            return 0
        if a.prompt:
            print(paq.armar_prompt(a.pregunta, hall))
            return 0
        for h in hall:
            print(f"[{h.id}] {h.titulo}  (similitud {h.similitud:.2f}, rrf {h.puntaje:.4f})\n    Fuente: {h.fuente}")
        return 0
    if a.cmd == "evaluar":
        paq = Paquete(a.okp)
        ruta = a.preguntas or _buscar_preguntas(paq.manifiesto["id"])
        if not ruta or not ruta.exists():
            print("No encontré preguntas.jsonl. Indicá la ruta con --preguntas.")
            return 1
        inf = evaluar(paq, leer_preguntas(ruta), a.k, a.umbral)
        for r in inf.resultados:
            if a.detalle or not r.correcta:
                marca = "ok " if r.correcta else "MAL"
                obt = ", ".join(r.obtenidas) or "sin información"
                print(f"{marca} {r.pregunta}  (similitud {r.similitud:.3f})\n      dio: {obt}")
        pct = lambda x: "—" if x is None else f"{x:.0%}"
        print(f"\n{paq.manifiesto['nombre']} · {len(inf.resultados)} preguntas")
        print(f"  Acierto@{a.k} (preguntas del tema):          {pct(inf.acierto)}")
        print(f"  Silencio correcto (preguntas fuera del tema): {pct(inf.silencio_correcto)}")
        print(f"  Silencio de más (del tema sin respuesta):     {inf.silencio_de_mas}")
        if a.calibrar:
            pares = [(r.similitud, not r.fuera_de_tema) for r in inf.resultados]
            bien = lambda u: sum((s >= u) == t for s, t in pares)
            mejor = max((u / 1000 for u in range(700, 951)), key=lambda u: (bien(u), -abs(u - 0.82)))
            print(f"\n  Umbral sugerido: {mejor:.2f} ({bien(mejor)} de {len(pares)} bien separadas; con 0,82: {bien(0.82)})")
            print("  Para usarlo, agregá 'umbral: <valor>' en paquete.yaml. Con pocas preguntas, el valor puede no generalizar.")
        return 0
    return 2


def _buscar_preguntas(id_paquete: str) -> Path | None:
    raiz = Path(__file__).resolve().parents[2] / "paquetes"
    for yaml in raiz.glob("*/paquete.yaml"):
        if f"id: {id_paquete}" in yaml.read_text(encoding="utf-8"):
            return yaml.parent / "preguntas.jsonl"
    return None


if __name__ == "__main__":
    sys.exit(main())
