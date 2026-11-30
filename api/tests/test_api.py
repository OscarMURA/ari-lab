import os
import pathlib
import sys

RAIZ = pathlib.Path(__file__).resolve().parents[2]
sys.path[:0] = [str(RAIZ / "api"), str(RAIZ / "ml")]
os.environ["ARI_API_KEY"] = "k" * 40

from fastapi.testclient import TestClient  # noqa: E402

import main  # noqa: E402

cliente = TestClient(main.app)
CAB = {"X-API-Key": "k" * 40}


def pedir(cuerpo, cab=CAB):
    return cliente.post("/analizar", json=cuerpo, headers=cab)


def setup_function():
    main._usos.clear()


def test_salud():
    assert cliente.get("/salud").json() == {"ok": True}


def test_exige_clave():
    assert pedir({"tipo": "queja", "texto": "hola"}, {}).status_code == 401
    assert pedir({"tipo": "queja", "texto": "hola"}, {"X-API-Key": "mala"}).status_code == 401


def test_clasifica():
    r = pedir({"tipo": "queja", "texto": "Me aparece una compra que yo no hice en mi tarjeta de crédito"}).json()
    assert r["motivo"][0]["clase"] == "fraude" and r["producto"][0]["clase"] == "tarjeta" and len(r["intencion"]) == 3


def test_califica():
    r = pedir({"tipo": "respuesta", "motivo": "fraude", "texto": "Respetado cliente, reciba un cordial saludo. Revisamos la transacción que usted desconoce."}).json()
    assert r["total"] == 9
    cumplidos = {c["id"] for c in r["criterios"] if c["evidencia"]}
    assert {"saludo", "motivo"} <= cumplidos and "plazo" not in cumplidos


def test_fuera_de_alcance():
    r = lambda t: pedir({"tipo": "queja", "texto": t}).json()
    assert r("quiero saber el horario de atención")["fueraDeAlcance"] is True
    real = r("me tienen reportado en datacredito y ya pagué todo")
    assert real["fueraDeAlcance"] is False and real["motivo"][0]["clase"] == "centrales"


def test_revisar_no_es_explicar_la_causa():
    texto = "Verificamos el pago que aún no se reflejaba."
    r = pedir({"tipo": "respuesta", "motivo": "pago", "texto": texto}).json()
    assert [c["id"] for c in r["criterios"] if c["evidencia"]] == ["motivo"]


def test_entradas_invalidas():
    assert pedir({"tipo": "queja", "texto": ""}).status_code == 422
    assert pedir({"tipo": "queja", "texto": "   "}).status_code == 400
    assert pedir({"tipo": "queja", "texto": "a" * 3001}).status_code == 422
    assert pedir({"tipo": "respuesta", "texto": "hola", "motivo": "__proto__"}).status_code == 400


def test_limite_por_ip():
    codigos = [pedir({"tipo": "queja", "texto": "hola"}, {**CAB, "X-Client-IP": "1.1.1.1"}).status_code for _ in range(31)]
    assert codigos[-1] == 429 and codigos[0] == 200
    assert pedir({"tipo": "queja", "texto": "hola"}, {**CAB, "X-Client-IP": "2.2.2.2"}).status_code == 200
