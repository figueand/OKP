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
- Carga / Load: no terminó de cargar (¿se trabó o se cerró?)
- Respuestas / Answers: 0
- Búsqueda / Search: 340 ms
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
    assert f["carga"] == "traba" and f["familia_ia"] == "llama-3.2-1b"
    assert f["modo"] == "busqueda" and f["busqueda_ms"] == 340
    assert f["id_prueba"] == "x9y8z7w6" and f["version_app"] == "abc1234"
    assert f["comentario"] == "Galaxy A14, se colgó"
