"""Pruebas de las herramientas de referencia OKP 0.1 (usan embeddings de prueba, sin descargas)."""
import json
import shutil
import zipfile
from pathlib import Path

import pytest

from okp import embeddings as emb
from okp.busqueda import Paquete
from okp.cli import main
from okp.fichas import validar_carpeta
from okp.paquete import ErrorPaquete, construir, verificar

RAIZ = Path(__file__).resolve().parents[1]
GUIA = RAIZ / "paquetes" / "okp-guia"
PRUEBA = emb.MODELO_PRUEBA

FICHA_OK = """---
id: fue-sentadilla-001
subtema: tecnica
titulo: Sentadilla
nivel: principiante
idioma: es
revisada: no
---
**Idea clave:** {texto}

**Fuente:** Manual de ejemplo, p. 12
"""


def _paquete(tmp_path, fichas: str, sensible=False, seguridad=None) -> Path:
    c = tmp_path / "paq"
    (c / "fichas").mkdir(parents=True)
    (c / "fichas" / "a.md").write_text(fichas, encoding="utf-8")
    (c / "README.md").write_text("# Prueba\n", encoding="utf-8")
    (c / "paquete.yaml").write_text(
        "id: org.prueba.paq\nnombre: Paquete de prueba\nversion: 1.0.0\nidioma: es\n"
        f"temas: [prueba]\nsensible: {str(sensible).lower()}\nautores: [yo]\nlicencia_contenido: CC-BY-SA-4.0\n",
        encoding="utf-8",
    )
    if seguridad is not None:
        (c / "seguridad.json").write_text(json.dumps(seguridad), encoding="utf-8")
    return c


def test_guia_valida_sin_errores():
    res = validar_carpeta(GUIA / "fichas")
    assert res.ok, res.errores
    assert len(res.fichas) == 6


def test_ficha_demasiado_larga_y_sin_fuente(tmp_path):
    larga = FICHA_OK.format(texto="palabra " * 230).replace("**Fuente:** Manual de ejemplo, p. 12", "")
    c = _paquete(tmp_path, larga)
    res = validar_carpeta(c / "fichas")
    assert any("palabras" in e for e in res.errores)
    assert any("Fuente" in e for e in res.errores)


def test_fuente_sin_pagina_ni_url(tmp_path):
    f = FICHA_OK.format(texto="texto " * 100).replace("p. 12", "algún lugar")
    res = validar_carpeta(_paquete(tmp_path, f) / "fichas")
    assert any("página" in e for e in res.errores)


def test_id_repetido_e_invalido(tmp_path):
    f = FICHA_OK.format(texto="texto " * 100)
    mala = f.replace("fue-sentadilla-001", "Sentadilla 1")
    res = validar_carpeta(_paquete(tmp_path, f + "\n" + f + "\n" + mala) / "fichas")
    assert any("repetido" in e for e in res.errores)
    assert any("id inválido" in e for e in res.errores)


def test_frase_absoluta_da_aviso(tmp_path):
    f = FICHA_OK.format(texto="Esto siempre funciona. " + "texto " * 100)
    res = validar_carpeta(_paquete(tmp_path, f) / "fichas")
    assert res.ok
    assert any("siempre" in a for a in res.avisos)


def test_construir_falla_sin_generar_nada(tmp_path):
    larga = FICHA_OK.format(texto="palabra " * 230)
    c = _paquete(tmp_path, larga)
    with pytest.raises(ErrorPaquete):
        construir(c, tmp_path / "dist", PRUEBA)
    assert not list((tmp_path / "dist").glob("*.okp")) if (tmp_path / "dist").exists() else True


def test_sensible_exige_seguridad(tmp_path):
    c = _paquete(tmp_path, FICHA_OK.format(texto="texto " * 100), sensible=True)
    with pytest.raises(ErrorPaquete, match="seguridad.json"):
        construir(c, tmp_path / "dist", PRUEBA)


def test_construir_verificar_y_buscar(tmp_path):
    okp = construir(GUIA, tmp_path, PRUEBA, fecha="2026-11-27")
    m, errores = verificar(okp)
    assert errores == []
    assert m["fichas"] == 6 and m["prueba"] is True
    # Para publicar se exige el modelo común de la norma
    _, err_pub = verificar(okp, para_publicar=True)
    assert any("publicar" in e for e in err_pub)

    paq = Paquete(okp)
    hall = paq.buscar("¿Cómo encuentra la app las fichas con embeddings y RRF?", k=2)
    assert hall and hall[0].id == "guia-busqueda-hibrida-001"
    assert paq.buscar("licencia CC BY-SA", subtema="comunidad")[0].subtema == "comunidad"
    assert paq.buscar("xyzzy quux", umbral=0.5) == []
    prompt = paq.armar_prompt("pregunta", hall)
    assert "[Fichas]" in prompt and hall[0].fuente in prompt


def test_build_reproducible(tmp_path):
    a = construir(GUIA, tmp_path / "a", PRUEBA, fecha="2026-11-27")
    b = construir(GUIA, tmp_path / "b", PRUEBA, fecha="2026-11-27")
    assert json.loads(zipfile.ZipFile(a).read("manifest.json"))["sha256"] == json.loads(zipfile.ZipFile(b).read("manifest.json"))["sha256"]


def test_verificar_detecta_alteracion(tmp_path):
    okp = construir(GUIA, tmp_path, PRUEBA, fecha="2026-11-27")
    alterado = tmp_path / "alterado.okp"
    with zipfile.ZipFile(okp) as src, zipfile.ZipFile(alterado, "w") as dst:
        for n in src.namelist():
            datos = src.read(n)
            if n == "manifest.json":
                m = json.loads(datos)
                m["sha256"] = "0" * 64
                datos = json.dumps(m).encode()
            dst.writestr(n, datos)
    _, errores = verificar(alterado)
    assert any("sha256" in e for e in errores)


def test_verificar_rechaza_otra_norma(tmp_path):
    okp = construir(GUIA, tmp_path, PRUEBA, fecha="2026-11-27")
    otro = tmp_path / "otro.okp"
    with zipfile.ZipFile(okp) as src, zipfile.ZipFile(otro, "w") as dst:
        for n in src.namelist():
            datos = src.read(n)
            if n == "manifest.json":
                m = json.loads(datos)
                m["okp"] = "9.9"
                datos = json.dumps(m).encode()
            dst.writestr(n, datos)
    _, errores = verificar(otro)
    assert any("norma" in e for e in errores)


def test_buscador_rechaza_modelo_distinto(tmp_path):
    okp = construir(GUIA, tmp_path, PRUEBA, fecha="2026-11-27")

    class Otro(emb.EmbedderPrueba):
        nombre = "otro-modelo"

    with pytest.raises(ValueError, match="compatibles"):
        Paquete(okp, embedder=Otro())


def test_paquete_sensible_valido(tmp_path):
    seg = {"aviso": "Respuesta generada por IA; no reemplaza a un profesional.",
           "reglas": [{"nombre": "urgencia", "palabras": ["dolor de pecho"], "mensaje": "Buscá atención médica de inmediato.", "accion": "no_responder"}]}
    c = _paquete(tmp_path, FICHA_OK.format(texto="texto " * 100), sensible=True, seguridad=seg)
    okp = construir(c, tmp_path / "dist", PRUEBA, fecha="2026-11-27")
    assert verificar(okp)[1] == []


def test_cli(tmp_path, capsys):
    assert main(["validar", str(GUIA)]) == 0
    assert main(["construir", str(GUIA), "--salida", str(tmp_path), "--modelo", PRUEBA, "--fecha", "2026-11-27"]) == 0
    okp = next(tmp_path.glob("*.okp"))
    assert main(["verificar", str(okp)]) == 0
    assert main(["buscar", str(okp), "niveles de confianza", "--prompt"]) == 0
    assert "[Pregunta]" in capsys.readouterr().out


def test_reglas_de_seguridad():
    from okp.seguridad import evaluar

    seg = {"aviso": "Respuesta generada por IA.",
           "reglas": [{"nombre": "urgencia", "palabras": ["dolor de pecho", "desmayo"], "mensaje": "Buscá atención médica.", "accion": "no_responder"},
                      {"nombre": "lesion", "palabras": ["lesión"], "mensaje": "Consultá a un profesional.", "accion": "anteponer"}]}
    d = evaluar("Tengo DOLOR DE PECHO al correr", seg)
    assert d.mensajes == ["Buscá atención médica."] and d.llamar_al_modelo is False
    d = evaluar("¿Cómo entreno con una lesion de rodilla?", seg)  # sin tilde también coincide
    assert d.mensajes == ["Consultá a un profesional."] and d.llamar_al_modelo is True
    assert evaluar("¿Cuántas series hago?", seg).mensajes == []


def test_umbral_por_defecto_segun_modelo():
    from okp.busqueda import umbral_por_defecto
    assert umbral_por_defecto("intfloat/multilingual-e5-small") == 0.82
    assert umbral_por_defecto("okp-prueba-hash") == 0.0
    assert umbral_por_defecto("otro") == 0.0


@pytest.mark.parametrize("carpeta", sorted(p for p in (RAIZ / "paquetes").iterdir() if p.is_dir()))
def test_todos_los_paquetes_se_construyen(carpeta, tmp_path):
    """Cada paquete del repositorio valida, se construye y se verifica (con el modelo de prueba)."""
    from okp.cli import main
    assert main(["validar", str(carpeta)]) == 0
    assert main(["construir", str(carpeta), "--salida", str(tmp_path), "--modelo", "okp-prueba-hash"]) == 0
    okps = list(tmp_path.glob("*.okp"))
    assert len(okps) == 1
    assert main(["verificar", str(okps[0])]) == 0


def test_evaluar_cuenta_aciertos_y_silencios(tmp_path, capsys):
    from okp.evaluacion import evaluar, leer_preguntas
    okp = construir(GUIA, tmp_path, PRUEBA, "2026-01-01")
    paq = Paquete(okp)
    un_id = paq._ids[0]
    titulo = paq.con.execute("SELECT titulo FROM fichas WHERE id = ?", [un_id]).fetchone()[0]
    ruta = tmp_path / "preguntas.jsonl"
    ruta.write_text(json.dumps({"pregunta": titulo, "esperadas": [un_id]}, ensure_ascii=False) + "\n"
                    + json.dumps({"pregunta": "zzz qqq", "esperadas": []}) + "\n", encoding="utf-8")
    inf = evaluar(paq, leer_preguntas(ruta), umbral=0.0)
    assert inf.acierto == 1.0
    assert len(inf.resultados) == 2
    assert main(["evaluar", str(okp), "--preguntas", str(ruta)]) == 0
    assert "Acierto@3" in capsys.readouterr().out


def test_preguntas_de_los_paquetes_son_validas():
    from okp.evaluacion import leer_preguntas
    for ruta in (RAIZ / "paquetes").glob("*/preguntas.jsonl"):
        ids = set()
        for md in (ruta.parent / "fichas").glob("*.md"):
            ids |= {l.split(":", 1)[1].strip() for l in md.read_text(encoding="utf-8").splitlines() if l.startswith("id:")}
        for d in leer_preguntas(ruta):
            assert set(d["esperadas"]) <= ids, d


def test_umbral_propio_del_paquete(tmp_path):
    c = tmp_path / "guia"
    shutil.copytree(GUIA, c)
    with open(c / "paquete.yaml", "a", encoding="utf-8") as f:
        f.write("umbral: 0.99\n")
    okp = construir(c, tmp_path / "out", PRUEBA, "2026-01-01")
    paq = Paquete(okp)
    assert paq.manifiesto["embeddings"]["umbral"] == 0.99
    assert verificar(okp)[1] == []
    # Con umbral 0,99 y embeddings de prueba, nada alcanza: "sin información".
    assert paq.buscar("una pregunta cualquiera") == []
