"""Junta los resultados de teléfonos en datos/telefonos.csv.

Fuentes:
  1. Issues de GitHub con la etiqueta `resultado-telefono` y respuestas a las discusiones de GitHub que traen un
     resultado (necesita `gh`).
  2. La base abierta de la app (botón «Enviar», sin cuenta): Firestore, proyecto okp-resultados.
  3. Archivos de texto en datos/crudos/ (por ejemplo, comentarios de Reddit copiados a mano).
     Un archivo puede tener varios resultados: cada uno empieza con "OKP · resultado".
     Privacidad: pegar SOLO el bloque del resultado, sin el nombre de usuario ni el resto del comentario.

Uso:  python3 investigacion/scripts/importar.py [--sin-github] [--sin-app]
"""
from __future__ import annotations

import csv
import json
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
SALIDA = RAIZ / "datos" / "telefonos.csv"
AUTOR = "figueand"  # los resultados del autor se marcan y se informan aparte (protocolo, sección 6)
COLUMNAS = [
    "fuente", "ref", "del_autor", "fecha", "version_app", "id_prueba", "telefono", "sistema", "navegador", "familia_navegador",
    "memoria_gb", "nucleos", "gpu", "gpu_f16", "gpu_buffer_mb", "modo", "modelo_ia", "familia_ia",
    "carga", "segundos_carga", "intentos", "primer_resultado", "pestana_oculta",
    "std_tokens_s", "std_ttft_s", "std_prefill_s", "bateria_pct", "cargando", "prep_reinicio", "prep_apps", "prep_ahorro", "libre_gb", "respuestas", "tokens_s", "ttft_s", "ilegibles", "negativas_falsas", "busqueda_ms", "comentario",
]


def campo(texto: str, etiqueta: str) -> str:
    m = re.search(rf"^\s*-\s*{re.escape(etiqueta)}[^:\n]*:[ \t]*(.*)$", texto, re.M)
    return m.group(1).strip() if m else ""


def numero(patron: str, texto: str):
    m = re.search(patron, texto)
    return float(m.group(1).replace(",", ".")) if m else None


def clasificar_carga(t: str) -> str:
    t = t.lower()
    if t.startswith("cargó bien"):
        return "ok"
    if "no arrancó" in t:
        return "error"
    if t.startswith("respondiendo") or t.startswith("cargando"):
        return "en_curso"  # el reporte se copió con la IA trabajando: no se sabe cómo terminó
    if "interrumpida" in t or "no terminó" in t or "se cortó" in t:
        return "interrumpida"
    return "sin_dato"


def familia_navegador(n: str) -> str:
    n = n.lower()
    for f in ("samsung", "firefox", "edge", "opera", "brave", "safari", "chrome", "chromium"):
        if f in n:
            return f
    return "otro"


def familia_ia(m: str) -> str:
    m = m.lower()
    if "llama-3.2-1b" in m:
        return "llama-3.2-1b"
    if "qwen2.5-1.5b" in m:
        return "qwen2.5-1.5b"
    if "gemma" in m:
        return "gemma-3-1b"
    return "ninguna"


def analizar_bloque(texto: str, fuente: str, ref: str, autor: str = "") -> dict:
    tel = campo(texto, "Teléfono")
    if tel.startswith("("):
        tel = ""
    mem = campo(texto, "Memoria")
    gpu_linea = campo(texto, "GPU")
    resp = campo(texto, "Respuestas")
    ver = campo(texto, "Versión")
    carga = campo(texto, "Carga")
    modelo = campo(texto, "Última IA probada")
    navegador = campo(texto, "Navegador")
    f16 = re.search(r"f16: (sí|no)", gpu_linea)
    intentos = campo(texto, "Intentos")
    std = campo(texto, "Prueba estándar")
    bat = campo(texto, "Batería")
    prep = campo(texto, "Preparación")
    si = lambda clave: (None if not prep or prep == "-" else (1 if re.search(clave + r": sí", prep) else 0))
    return {
        "fuente": fuente, "ref": ref, "del_autor": int(autor == AUTOR),
        "fecha": campo(texto, "Fecha"),
        "version_app": ver.split("·")[0].strip(),
        "id_prueba": (re.search(r"id (\w+)", ver) or [None, ""])[1],
        "telefono": tel, "sistema": campo(texto, "Sistema"), "navegador": navegador,
        "familia_navegador": familia_navegador(navegador),
        "memoria_gb": numero(r"([\d.,]+) GB", mem), "nucleos": numero(r"cores: (\d+)", mem),
        "gpu": gpu_linea.split(" · f16")[0], "gpu_f16": {"sí": 1, "no": 0}.get(f16.group(1)) if f16 else None,
        "gpu_buffer_mb": numero(r"buffer (\d+)", gpu_linea),
        "modo": "ia" if campo(texto, "Modo ahora").startswith("IA") else "busqueda",
        "modelo_ia": modelo, "familia_ia": familia_ia(modelo),
        "carga": clasificar_carga(carga), "segundos_carga": numero(r"\((\d+) s\)", carga),
        "intentos": numero(r"^(\d+)", intentos),
        "primer_resultado": clasificar_carga((re.search(r"primero / first: ([^·]*)", intentos) or [None, ""])[1].strip()),
        "pestana_oculta": {"sí/yes": 1, "no": 0}.get((re.search(r"tab hidden: (\S+)", intentos) or [None, ""])[1]),
        "std_tokens_s": numero(r"^([\d.]+) tokens/s", std), "std_ttft_s": numero(r"first token: ([\d.]+)", std),
        "std_prefill_s": numero(r"prefill: ([\d.]+)", std),
        "bateria_pct": numero(r"^(\d+) %", bat), "cargando": 1 if "cargando" in bat else (0 if bat and bat != "-" else None),
        "prep_reinicio": si("restarted"), "prep_apps": si("closed apps"), "prep_ahorro": si("saver off"),
        "libre_gb": numero(r"free: ([\d.]+) GB", prep),
        "respuestas": numero(r"^(\d+)", resp) or 0, "tokens_s": numero(r"tokens/s: ([\d.]+)", resp),
        "ttft_s": numero(r"first token: ([\d.]+)", resp), "ilegibles": numero(r"garbled: (\d+)", resp),
        "negativas_falsas": numero(r"false refusals: (\d+)", resp),
        "busqueda_ms": numero(r"(\d+) ms", campo(texto, "Búsqueda")),
        "comentario": campo(texto, "Comentario"),
    }


def bloques(texto: str):
    partes = re.split(r"(?=OKP · resultado)", texto)
    return [p for p in partes if p.startswith("OKP · resultado")]


def desde_github() -> list[dict]:
    salida = subprocess.run(
        ["gh", "issue", "list", "--label", "resultado-telefono", "--state", "all", "--limit", "1000",
         "--json", "number,body,author,comments"], capture_output=True, text=True, check=True).stdout
    filas = []
    for issue in json.loads(salida):
        textos = [(issue["body"], issue["author"]["login"])] + [(c["body"], c["author"]["login"]) for c in issue.get("comments", [])]
        for t, quien in textos:
            filas += [analizar_bloque(b, "github", f"#{issue['number']}", quien) for b in bloques(t)]
    consulta = ('query($c:String){repository(owner:"figueand",name:"OKP"){discussions(first:50){nodes{number '
                'comments(first:100,after:$c){nodes{body author{login} replies(first:50){nodes{body author{login}}}}}}}}}')
    salida = subprocess.run(["gh", "api", "graphql", "-f", f"query={consulta}"], capture_output=True, text=True, check=True).stdout
    for d in json.loads(salida)["data"]["repository"]["discussions"]["nodes"]:
        # Comentarios y también las respuestas dentro de cada comentario (la gente pega ahí su resultado).
        for c in d["comments"]["nodes"]:
            for m in [c] + c.get("replies", {}).get("nodes", []):
                filas += [analizar_bloque(b, "github-discusion", f"D{d['number']}", (m.get("author") or {}).get("login", ""))
                          for b in bloques(m["body"])]
    return filas


BASE_APP = "https://firestore.googleapis.com/v1/projects/okp-resultados/databases/(default)/documents/resultados"


def desde_app() -> list[dict]:
    """Resultados mandados con «Enviar» desde la app. La base es pública (solo lectura para todos)."""
    import urllib.request
    filas, token = [], ""
    while True:
        url = BASE_APP + "?pageSize=300" + (f"&pageToken={token}" if token else "")
        with urllib.request.urlopen(url, timeout=30) as r:
            d = json.load(r)
        for doc in d.get("documents", []):
            texto = doc["fields"].get("texto", {}).get("stringValue", "")
            ref = "app-" + doc["name"].rsplit("/", 1)[-1]
            filas += [analizar_bloque(b, "app", ref) for b in bloques(texto)]
        token = d.get("nextPageToken", "")
        if not token:
            return filas


def desde_crudos() -> list[dict]:
    filas = []
    for f in sorted((RAIZ / "datos" / "crudos").rglob("*.txt")):
        filas += [analizar_bloque(b, f.parent.name, f.name) for b in bloques(f.read_text(encoding="utf-8"))]
    return filas


def main() -> int:
    filas = desde_crudos()
    if "--sin-github" not in sys.argv:
        filas += desde_github()
    if "--sin-app" not in sys.argv:
        filas += desde_app()
    # Los envíos desde la app no traen usuario: si el id de la instalación ya apareció en un resultado del autor
    # en GitHub, también se marcan como del autor.
    ids_autor = {f["id_prueba"] for f in filas if f["del_autor"] and f["id_prueba"]}
    for f in filas:
        if f["fuente"] == "app" and f["id_prueba"] in ids_autor:
            f["del_autor"] = 1
    # El mismo texto pegado dos veces (mismo id y mismo contenido) se cuenta una vez.
    vistos, unicas = set(), []
    for f in filas:
        clave = tuple(v for k, v in f.items() if k not in ("fuente", "ref", "del_autor"))
        if clave not in vistos:
            vistos.add(clave)
            unicas.append(f)
    with SALIDA.open("w", newline="", encoding="utf-8") as s:
        w = csv.DictWriter(s, fieldnames=COLUMNAS)
        w.writeheader()
        w.writerows(unicas)
    print(f"{len(unicas)} resultados ({len(filas) - len(unicas)} repetidos) → {SALIDA.relative_to(RAIZ.parent)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
