"""El lector de resultados de teléfonos entiende el texto que genera la app (app/src/prueba.js)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "investigacion" / "scripts"))
import importar  # noqa: E402

TEXTO = """gracias! acá va:
OKP · resultado en mi teléfono / my phone result
- Teléfono / Phone: (escribilo / type it)
- Sistema / OS: Android 13
- Navegador / Browser: Samsung Internet 28.0
- Memoria / RAM (aprox.): 4 GB · núcleos / cores: 8
- GPU: arm · valhall · f16: no · buffer 256 MB
- Modo ahora / Current mode: solo búsqueda / search only
- Última IA probada / Last model tried: Llama-3.2-1B-Instruct-q4f32_1-MLC
- Carga / Load: interrumpida mientras cargaba
- Intentos / Attempts: 2 · primero / first: no arrancó · pestaña oculta / tab hidden: sí/yes
- Prueba estándar / Standard test: -
- Respuestas / Answers: 2 · tokens/s: 3.1 · 1.ª palabra / first token: 40.2 s · ilegibles / garbled: 0 · «no tengo información» con fichas / false refusals: 2
- Búsqueda / Search: 340 ms
- Batería / Battery: 54 % · cargando / charging
- Preparación / Prep: reinició / restarted: sí/yes · cerró apps / closed apps: no · ahorro apagado / saver off: sí/yes · libre / free: 3.4 GB
- Fecha / Date: 2026-12-02
- Versión / Version: abc1234 · id x9y8z7w6
- Comentario / Comment: Galaxy A14, se colgó
"""


def test_lee_un_bloque_con_traba():
    [b] = importar.bloques(TEXTO)
    f = importar.analizar_bloque(b, "reddit", "x.txt")
    assert f["telefono"] == ""
    assert f["familia_navegador"] == "samsung"
    assert f["memoria_gb"] == 4 and f["gpu_f16"] == 0
    assert f["carga"] == "interrumpida" and f["familia_ia"] == "llama-3.2-1b"
    assert f["intentos"] == 2 and f["primer_resultado"] == "error" and f["pestana_oculta"] == 1
    assert f["std_tokens_s"] is None and f["bateria_pct"] == 54 and f["cargando"] == 1
    assert f["respuestas"] == 2 and f["negativas_falsas"] == 2 and f["ttft_s"] == 40.2
    assert f["prep_reinicio"] == 1 and f["prep_apps"] == 0 and f["prep_ahorro"] == 1 and f["libre_gb"] == 3.4
    assert f["modo"] == "busqueda" and f["busqueda_ms"] == 340
    assert f["id_prueba"] == "x9y8z7w6" and f["version_app"] == "abc1234"
    assert f["comentario"] == "Galaxy A14, se colgó"


def test_lee_la_prueba_estandar():
    t = TEXTO.replace("- Prueba estándar / Standard test: -",
                      "- Prueba estándar / Standard test: 7.4 tokens/s · 1.ª palabra / first token: 2.1 s · lectura / prefill: 55.0 tokens/s")
    f = importar.analizar_bloque(importar.bloques(t)[0], "github", "#1")
    assert f["std_tokens_s"] == 7.4 and f["std_ttft_s"] == 2.1 and f["std_prefill_s"] == 55.0
