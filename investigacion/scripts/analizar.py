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
    """Clase de memoria según `navigator.deviceMemory`, que solo da potencias de 2 (0,25 a 8): un teléfono de 6 GB
    aparece como 4 u 8. Por eso las clases son ≤2, 4 y 8 GB (protocolo, cambio del 20 dic 2026)."""
    if pd.isna(gb):
        return "sin dato"
    return "≤2 GB" if gb <= 2 else ("4 GB" if gb <= 4 else "8 GB")


SEMILLA, REMUESTREOS = 20261220, 10_000


def mediana_bootstrap(x) -> tuple[float, float, float]:
    """Mediana con intervalo bootstrap percentil al 95 % (remuestreo de instalaciones, semilla fija)."""
    import numpy as np
    x = np.asarray(x, dtype=float)
    rng = np.random.default_rng(SEMILLA)
    meds = np.median(rng.choice(x, size=(REMUESTREOS, len(x)), replace=True), axis=1)
    return float(np.median(x)), float(np.percentile(meds, 2.5)), float(np.percentile(meds, 97.5))


def limites_wilson(x: int, n: int, z: float = 1.96) -> tuple[float, float]:
    p = x / n
    c = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    m = (p + z * z / (2 * n)) / (1 + z * z / n)
    return max(0.0, m - c), min(1.0, m + c)


MIN_H2 = 30  # con menos instalaciones por modelo, H2 queda «no concluyente» (protocolo, cambio del 20 dic 2026)


def decision_h2(n: int, inf: float, sup: float) -> str:
    if n < MIN_H2:
        return "no concluyente (n<30) / inconclusive"
    if inf >= 5:
        return "apoyada / supported"
    if sup < 5:
        return "no apoyada / not supported"
    return "no concluyente / inconclusive"


def decision_h4(x: int, n: int) -> str:
    """Apoyada si la estimación es ≥90 % y el límite inferior de Wilson ≥80 %; no apoyada si el superior es <90 %."""
    if n == 0:
        return "—"
    inf, sup = limites_wilson(x, n)
    if x / n >= 0.9 and inf >= 0.8:
        return "apoyada / supported"
    if sup < 0.9:
        return "no apoyada / not supported"
    return "no concluyente / inconclusive"


def telefonos(salida: list[str]):
    ruta = DATOS / "telefonos.csv"
    if not ruta.exists():
        salida.append("## Teléfonos / Phones\n\n_Sin datos: correr scripts/importar.py._\n")
        return
    d = pd.read_csv(ruta, dtype={'telefono': str, 'id_prueba': str, 'comentario': str, 'primer_resultado': str})
    d["id_prueba"] = d["id_prueba"].fillna(d["ref"])
    autor = d[d.get("del_autor", 0) == 1] if "del_autor" in d else d.iloc[0:0]
    d = d[d["del_autor"] != 1] if "del_autor" in d else d
    salida.append(f"_Resultados del autor (no se suman, protocolo sección 6): {len(autor)}._\n")
    d = d.sort_values("fecha")
    # Unidad de análisis: la instalación (teléfono + navegador, id_prueba). Por instalación y modelo, vale el último
    # envío, que trae el resultado del primer intento (principal) y el del último (secundario).
    for col in ("primer_resultado", "pestana_oculta", "std_tokens_s", "std_ttft_s"):
        if col not in d:
            d[col] = None
    ia = d[d["familia_ia"] != "ninguna"].groupby(["id_prueba", "modelo_ia"], as_index=False).last()
    ia = ia[ia["carga"] != "sin_dato"]
    ia["primero"] = ia["primer_resultado"].where(ia["primer_resultado"].notna() & (ia["primer_resultado"] != "sin_dato"), ia["carga"])
    tel = d.groupby("id_prueba", as_index=False).last()
    tel["memoria"] = tel["memoria_gb"].map(grupo_memoria)
    ia["memoria"] = ia["memoria_gb"].map(grupo_memoria)

    salida.append("## 1. Muestra / Sample\n")
    salida.append(f"Instalaciones (teléfono + navegador) / installations: **{tel['id_prueba'].nunique()}** · "
                  f"modelos de teléfono conocidos / known phone models: **{tel['telefono'].dropna().str.lower().nunique()}** · "
                  f"con algún intento de IA / with an AI attempt: **{ia['id_prueba'].nunique()}** · "
                  f"envíos / submissions: {len(d)}\n")
    for col, nombre in [("sistema", "Sistema / OS"), ("familia_navegador", "Navegador / Browser"), ("memoria", "Memoria / RAM")]:
        t = tel[col].fillna("sin dato").str.split(" ").str[0] if col == "sistema" else tel[col]
        salida.append(f"\n**{nombre}**\n\n" + tabla(t.value_counts().rename_axis(nombre).reset_index(name="n")))

    salida.append("\n## 2. ¿Arranca la IA? / Does the AI load? (H1)\n")
    salida.append("Proporción de instalaciones en que la IA cargó bien **en el primer intento** (principal) y en el último "
                  "(secundario), con intervalo de Wilson al 95 %. «Interrumpida» = la app se cerró durante la carga o la "
                  "respuesta. Sensibilidad: sin las interrumpidas con la pestaña oculta. Las fallas son un mínimo: quien "
                  "tuvo problemas puede no haber reportado.\n")
    filas = []
    for (fam, mem), g in ia.groupby(["familia_ia", "memoria"]):
        sens = g[~((g.carga == "interrumpida") & (g.pestana_oculta == 1))]
        filas.append({"IA": fam, "Memoria": mem,
                      "1.er intento / first attempt": wilson((g.primero == "ok").sum(), len(g)),
                      "Último / last": wilson((g.carga == "ok").sum(), len(g)),
                      "Sensibilidad / sensitivity": wilson((sens.carga == "ok").sum(), len(sens)),
                      "Error": int((g.carga == "error").sum()), "Interrumpida / interrupted": int((g.carga == "interrumpida").sum())})
    salida.append(tabla(pd.DataFrame(filas)))
    filas = [{"Navegador": b, "f16": f, "1.er intento / first attempt": wilson((g.primero == "ok").sum(), len(g))}
             for (b, f), g in ia.groupby(["familia_navegador", ia["gpu_f16"].fillna(-1).astype(int).map({1: "sí", 0: "no", -1: "sin WebGPU"})])]
    salida.append("\n" + tabla(pd.DataFrame(filas)))

    if "prep_reinicio" in ia and ia["prep_reinicio"].notna().any():
        salida.append("\n**Exploratorio (protocolo 1.2): según la preparación del teléfono**\n")
        filas = [{"Reinició / restarted": {1: "sí", 0: "no"}.get(k, "sin dato"),
                  "1.er intento / first attempt": wilson((g.primero == "ok").sum(), len(g)),
                  "tokens/s (estándar)": round(g.std_tokens_s.median(), 1) if g.std_tokens_s.notna().any() else "—"}
                 for k, g in ia.groupby(ia["prep_reinicio"].fillna(-1))]
        salida.append(tabla(pd.DataFrame(filas)))
    est = ia[ia.std_tokens_s.notna()]
    salida.append("\n## 3. Velocidad / Speed (H2)\n\n**Prueba estándar** (mismo pedido, 128 tokens): proporción de "
                  "instalaciones que llegan a 3, 5 (criterio) y 10 tokens/s.\n")
    filas = []
    for (fam, mem), g in est.groupby(["familia_ia", "memoria"]):
        q = g.std_tokens_s.quantile([.25, .5, .75])
        filas.append({"IA": fam, "Memoria": mem, "n": len(g), "tokens/s": f"{q[.5]:.1f} ({q[.25]:.1f}–{q[.75]:.1f})",
                      "≥3": wilson((g.std_tokens_s >= 3).sum(), len(g)), "≥5": wilson((g.std_tokens_s >= 5).sum(), len(g)),
                      "≥10": wilson((g.std_tokens_s >= 10).sum(), len(g)), "1.ª palabra / TTFT s": f"{g.std_ttft_s.median():.1f}"})
    salida.append(tabla(pd.DataFrame(filas)))
    salida.append("\n**Decisión de H2** por modelo (todas las memorias juntas): mediana con intervalo bootstrap al 95 %. "
                  "Apoyada si el límite inferior es ≥5 tokens/s; no apoyada si el superior es <5; si no, no concluyente.\n")
    filas = []
    for fam, g in est.groupby("familia_ia"):
        med, inf, sup = mediana_bootstrap(g.std_tokens_s)
        filas.append({"IA": fam, "n": len(g), "Mediana tokens/s (IC 95 %)": f"{med:.1f} ({inf:.1f}–{sup:.1f})",
                      "Decisión / decision": decision_h2(len(g), inf, sup)})
    salida.append(tabla(pd.DataFrame(filas)))
    ok = ia[(ia.carga == "ok") & ia.tokens_s.notna()]
    salida.append("\nSecundario: preguntas libres (no comparables entre personas). Mediana y rango intercuartil.\n")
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
        m = ia.assign(ok=(ia.primero == "ok").astype(int), f16=ia.gpu_f16.fillna(0))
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
        # Solo dentro del mismo modelo exacto: si cambia el modelo o el motor, la mejora no sería de los teléfonos.
        filas = [{"Modelo": mod, "Mes": mes, "1.er intento / first attempt": wilson((g.primero == "ok").sum(), len(g)),
                  "tokens/s (estándar)": round(g.std_tokens_s.median(), 1) if g.std_tokens_s.notna().any() else "—"}
                 for (mod, mes), g in ia.groupby(["modelo_ia", "mes"])]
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
                  f"Última corrida: {ult.fecha.iloc[0]} (commit {ult.commit.iloc[0]}).\n\n"
                  "La decisión de H4 vale solo para preguntas externas (columna `origen` = `externa`); con preguntas "
                  "del autor es piloto y solo descriptiva.\n\n")
    filas = []
    for p, g in ult.groupby("paquete"):
        t, f = g[g.fuera_de_tema == 0], g[g.fuera_de_tema == 1]
        origen = g["origen"].iloc[0] if "origen" in g else "autor"
        filas.append({"Paquete": p.replace("org.okp.", ""), "Origen": origen, "Umbral": g.umbral.iloc[0],
                      "Acierto@3 / hit@3": wilson(t.correcta.sum(), len(t)),
                      "Decisión acierto": decision_h4(int(t.correcta.sum()), len(t)) if origen == "externa" else "piloto",
                      "Silencio correcto / correct abstention": wilson(f.correcta.sum(), len(f)),
                      "Decisión silencio": decision_h4(int(f.correcta.sum()), len(f)) if origen == "externa" else "piloto"})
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
