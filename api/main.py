"""API de ARI-Lab: sirve los modelos entrenados en los cuadernos."""
import hmac
import json
import os
import pathlib
import time
from collections import defaultdict, deque
from typing import Literal

import joblib
from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

from arilab import evidencias, fuera_de_alcance, mejores

MODELOS = pathlib.Path(__file__).resolve().parent / "models"
CLAVE = os.environ.get("ARI_API_KEY", "")
if len(CLAVE) < 32:
    raise RuntimeError("Define ARI_API_KEY (32 caracteres o más)")

CFG = json.loads((MODELOS / "criterios.json").read_text())
M = {n: joblib.load(MODELOS / f"{n}.joblib") for n in ["motivo", "producto", "prioridad", "intencion", "oraciones", "motivo_respuesta", "alcance"]}

app = FastAPI(title="ARI-Lab API", docs_url=None, redoc_url=None, openapi_url=None)

# Límite en memoria: un solo proceso. Por usuario final (IP que envía el frontend) y global.
LIMITE_IP, LIMITE_TOTAL = 30, 300  # por minuto
_usos: defaultdict[str, deque] = defaultdict(deque)


def _excede(llave: str, maximo: int) -> bool:
    ahora, cola = time.monotonic(), _usos[llave]
    while cola and ahora - cola[0] > 60:
        cola.popleft()
    if len(cola) >= maximo:
        return True
    cola.append(ahora)
    return False


def autorizar(x_api_key: str = Header(""), x_client_ip: str = Header("desconocida")):
    if not hmac.compare_digest(x_api_key.encode(), CLAVE.encode()):
        raise HTTPException(401, "No autorizado")
    if len(_usos) > 5000:
        _usos.clear()
    if _excede("ip:" + x_client_ip[:64], LIMITE_IP) or _excede("total", LIMITE_TOTAL):
        raise HTTPException(429, "Demasiadas solicitudes. Espera un minuto.")


class Solicitud(BaseModel):
    tipo: Literal["queja", "respuesta"]
    texto: str = Field(min_length=1, max_length=3000)
    motivo: str | None = None


@app.get("/salud")
def salud():
    return {"ok": True}


@app.post("/analizar", dependencies=[Depends(autorizar)])
def analizar(s: Solicitud):
    texto = s.texto.strip()
    if not texto:
        raise HTTPException(400, "Escribe un texto")
    if s.tipo == "queja":
        return {"fueraDeAlcance": fuera_de_alcance(M["alcance"], texto), "motivo": mejores(M["motivo"], texto), "producto": mejores(M["producto"], texto, 1),
                "prioridad": mejores(M["prioridad"], texto, 1), "intencion": mejores(M["intencion"], texto)}
    if s.motivo not in CFG["motivos"]:
        raise HTTPException(400, "Motivo desconocido")
    ev = evidencias(M["oraciones"], M["motivo_respuesta"], texto, s.motivo, CFG["criterios"], CFG["umbral"], CFG["umbralMotivo"])
    criterios = [{"id": c, "nombre": n, "evidencia": ev[c]} for c, n in CFG["criterios"].items()]
    return {"criterios": criterios, "puntaje": sum(c["evidencia"] is not None for c in criterios), "total": len(criterios)}
