"""Análisis preregistrado (ver protocolo.md, sección 6). Lee datos/*.csv y escribe resultados/.

Uso:  python3 investigacion/scripts/analizar.py
Salida: resultados/informe.md (tablas en español e inglés) y resultados/*.png
"""
from __future__ import annotations

import math
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

RAIZ = Path(__file__).resolve().parents[1]
DATOS, RES = RAIZ / "datos", RAIZ / "resultados"
RES.mkdir(exist_ok=True)
MIN_MODELO = 50  # teléfonos con IA necesarios para el modelo de regresión (H3)


def wilson(x: int, n: int, z: float = 1.96) -> str:
    """Proporción con intervalo de Wilson al 95 %."""
    if n == 0:
        return "—"
    p = x / n
    c = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    m = (p + z * z / (2 * n)) / (1 + z * z / n)
    return f"{p:.0%} ({max(0, m - c):.0%}–{min(1, m + c):.0%}), n={n}"


def tabla(df: pd.DataFrame) -> str:
    if df.empty:
        return "_Sin datos todavía / No data yet._\n"
    return df.to_markdown(index=False) + "\n"


def grupo_memoria(gb):
    if pd.isna(gb):
        return "sin dato"
    return "≤4 GB" if gb <= 4 else ("6 GB" if gb <= 6 else "≥8 GB")


def telefonos(salida: list[str]):
    ruta = DATOS / "telefonos.csv"
    if not ruta.exists():
        salida.append("## Teléfonos / Phones\n\n_Sin datos: correr scripts/importar.py._\n")
        return
    d = pd.read_csv(ruta)
    d["id_prueba"] = d["id_prueba"].fillna(d["ref"])
    d = d.sort_values("fecha")
    # Unidad de análisis: el teléfono (id_prueba). Para cada teléfono y cada IA, vale el último intento.
    ia = d[d["familia_ia"] != "ninguna"].groupby(["id_prueba", "familia_ia"], as_index=False).last()
    ia = ia[ia["carga"] != "sin_dato"]
    tel = d.groupby("id_prueba", as_index=False).last()
    tel["memoria"] = tel["memoria_gb"].map(grupo_memoria)
    ia["memoria"] = ia["memoria_gb"].map(grupo_memoria)

    salida.append("## 1. Muestra / Sample\n")
    salida.append(f"Teléfonos distintos / distinct phones: **{tel['id_prueba'].nunique()}** · "
                  f"con algún intento de IA / with an AI attempt: **{ia['id_prueba'].nunique()}** · "
                  f"envíos / submissions: {len(d)}\n")
    for col, nombre in [("sistema", "Sistema / OS"), ("familia_navegador", "Navegador / Browser"), ("memoria", "Memoria / RAM")]:
        t = tel[col].fillna("sin dato").str.split(" ").str[0] if col == "sistema" else tel[col]
        salida.append(f"\n**{nombre}**\n\n" + tabla(t.value_counts().rename_axis(nombre).reset_index(name="n")))

    salida.append("\n## 2. ¿Arranca la IA? / Does the AI load? (H1)\n")
    salida.append("Proporción de teléfonos en que la IA cargó bien, con intervalo de Wilson al 95 %. «Traba» = la app se "
                  "cerró durante la carga o la respuesta.\n")
    filas = []
    for (fam, mem), g in ia.groupby(["familia_ia", "memoria"]):
        filas.append({"IA": fam, "Memoria": mem, "Cargó bien / loaded": wilson((g.carga == "ok").sum(), len(g)),
                      "Error": (g.carga == "error").sum(), "Traba / froze": (g.carga == "traba").sum()})
    salida.append(tabla(pd.DataFrame(filas)))
    filas = [{"Navegador": b, "f16": f, "Cargó bien / loaded": wilson((g.carga == "ok").sum(), len(g))}
             for (b, f), g in ia.groupby(["familia_navegador", ia["gpu_f16"].fillna(-1).astype(int).map({1: "sí", 0: "no", -1: "sin WebGPU"})])]
    salida.append("\n" + tabla(pd.DataFrame(filas)))

    ok = ia[(ia.carga == "ok") & ia.tokens_s.notna()]
    salida.append("\n## 3. Velocidad / Speed (H2)\n\nMediana y rango intercuartil por teléfono.\n")
    filas = []
    for (fam, mem), g in ok.groupby(["familia_ia", "memoria"]):
        q = g.tokens_s.quantile([.25, .5, .75])
        t = g.ttft_s.quantile([.5])
        filas.append({"IA": fam, "Memoria": mem, "n": len(g), "tokens/s": f"{q[.5]:.1f} ({q[.25]:.1f}–{q[.75]:.1f})",
                      "1.ª palabra / TTFT s": f"{t[.5]:.1f}", "carga / load s": f"{g.segundos_carga.median():.0f}",
                      "con ilegibles / garbled": int((g.ilegibles > 0).sum())})
    salida.append(tabla(pd.DataFrame(filas)))
    if len(ok):
        fig, ax = plt.subplots(figsize=(6, 4))
        for fam, g in ok.groupby("familia_ia"):
            ax.scatter(g.memoria_gb, g.tokens_s, label=fam, alpha=.7)
        ax.axhline(5, ls="--", c="grey", lw=.8)
        ax.set_xlabel("Memoria del teléfono / RAM (GB, según el navegador)")
        ax.set_ylabel("tokens/s")
        ax.legend()
        fig.tight_layout()
        fig.savefig(RES / "velocidad.png", dpi=200)
        salida.append("\n![Velocidad](velocidad.png)\n")

    salida.append("\n## 4. Modelo exploratorio / Exploratory model (H3)\n")
    if ia["id_prueba"].nunique() < MIN_MODELO:
        salida.append(f"_Se corre con {MIN_MODELO} teléfonos o más (hoy: {ia['id_prueba'].nunique()})._\n")
    else:
        import statsmodels.formula.api as smf
        m = ia.assign(ok=(ia.carga == "ok").astype(int), f16=ia.gpu_f16.fillna(0))
        try:
            r = smf.gee("ok ~ memoria_gb + f16 + C(familia_ia) + C(familia_navegador)", "id_prueba", m,
                        family=__import__("statsmodels.api").api.families.Binomial()).fit()
            salida.append("Regresión logística (GEE, agrupada por teléfono). Asociaciones, no causas.\n\n```\n"
                          + str(r.summary()) + "\n```\n")
        except Exception as e:  # pocos datos en alguna categoría
            salida.append(f"_No se pudo ajustar: {e}_\n")

    salida.append("\n## 5. En el tiempo / Over time (prospectivo)\n\n")
    if len(ia):
        ia["mes"] = ia.fecha.str[:7]
        filas = [{"Mes": mes, "Cargó bien / loaded": wilson((g.carga == "ok").sum(), len(g)),
                  "tokens/s mediana": round(g[g.carga == "ok"].tokens_s.median(), 1) if (g.carga == "ok").any() else "—"}
                 for mes, g in ia.groupby("mes")]
        salida.append(tabla(pd.DataFrame(filas)))
    else:
        salida.append(tabla(pd.DataFrame()))


def busqueda(salida: list[str]):
    ruta = DATOS / "busqueda.csv"
    if not ruta.exists():
        return
    b = pd.read_csv(ruta)
    ult = b[b.fecha == b.fecha.max()]
    salida.append("\n## 6. Búsqueda / Retrieval (H4)\n\n"
                  f"Última corrida: {ult.fecha.iloc[0]} (commit {ult.commit.iloc[0]}).\n\n")
    filas = []
    for p, g in ult.groupby("paquete"):
        t, f = g[g.fuera_de_tema == 0], g[g.fuera_de_tema == 1]
        filas.append({"Paquete": p.replace("org.okp.", ""), "Umbral": g.umbral.iloc[0],
                      "Acierto@3 / hit@3": wilson(t.correcta.sum(), len(t)),
                      "Silencio correcto / correct abstention": wilson(f.correcta.sum(), len(f))})
    salida.append(tabla(pd.DataFrame(filas)))
    fig, ax = plt.subplots(figsize=(6, 4))
    pkgs = sorted(ult.paquete.unique())
    for i, p in enumerate(pkgs):
        g = ult[ult.paquete == p]
        for fuera, color in [(0, "tab:green"), (1, "tab:red")]:
            s = g[g.fuera_de_tema == fuera].similitud
            ax.scatter([i + (0.12 if fuera else -0.12)] * len(s), s, c=color, alpha=.6, s=14,
                       label=("del tema / on-topic" if not fuera else "ajenas / off-topic") if i == 0 else None)
        ax.hlines(g.umbral.iloc[0], i - .3, i + .3, colors="k", lw=1)
    ax.set_xticks(range(len(pkgs)), [p.replace("org.okp.", "") for p in pkgs], rotation=15)
    ax.set_ylabel("Similitud máxima / max similarity")
    ax.legend(fontsize=8)
    fig.tight_layout()
    fig.savefig(RES / "busqueda.png", dpi=200)
    salida.append("\n![Similitud por paquete](busqueda.png)\n")


def main():
    salida = ["# OKP · resultados / results\n",
              "Generado por `scripts/analizar.py`. No editar a mano / generated, do not edit.\n"]
    telefonos(salida)
    busqueda(salida)
    (RES / "informe.md").write_text("\n".join(salida), encoding="utf-8")
    print(f"→ {(RES / 'informe.md').relative_to(RAIZ.parent)}")


if __name__ == "__main__":
    main()
