# ARI-Lab (prototipo independiente, no oficial)

**Demo en vivo: https://ari.heyoscar.co**

Machine learning para atender PQRS, inspirado en ARI, el asistente de respuestas de Banco de Occidente
([Portafolio, 2025](https://www.portafolio.co/negocios/empresas/banco-de-occidente-se-apoya-en-ia-de-amazon-para-mejorar-relacion-con-sus-clientes-637437)).
No usa datos internos del banco.

## Arquitectura

```
Navegador → ari.heyoscar.co (Next.js en Vercel, web/) → ari-api.heyoscar.co (FastAPI en una VM, api/, Docker + Caddy)
```

La clave `ARI_API_KEY` solo existe en el servidor de Vercel y en el `.env` de la VM.

## Ejecutar en local

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/jupyter lab notebooks
.venv/bin/python -m pytest api/tests
export ARI_API_KEY=$(openssl rand -hex 32)
PYTHONPATH=ml .venv/bin/uvicorn main:app --app-dir api --port 8020 &
cd web && npm install && ARI_API_URL=http://127.0.0.1:8020 npm run dev
```

## Desplegar

- **API:** copiar `api/`, `ml/arilab.py`, `compose.yaml` y `.dockerignore` a `/opt/ari-lab`, crear `.env` con `ARI_API_KEY` y ejecutar
  `sudo docker compose up -d --build`. Caddy publica `ari-api.heyoscar.co` → `127.0.0.1:8020`. La web usa `ari.heyoscar.co` (CNAME a Vercel).
- **Web:** `cd web && vercel deploy --prod` con las variables `ARI_API_URL` y `ARI_API_KEY`.

Tras reentrenar hay que volver a desplegar la API (los modelos van en la imagen) y la web (métricas y pronóstico).

## Cuadernos (ejecutar en orden)

| Cuaderno | Contenido |
|---|---|
| `01_datos` | Quejas reales (Superfinanciera) y BANKING77 en español |
| `02_datos_sinteticos` | Genera reclamos, oraciones y respuestas sintéticas |
| `03_clasificacion_pqrs` | Motivo, producto y prioridad; comparación de algoritmos |
| `04_intenciones_banking77` | Reparación de etiquetas y clasificación de 77 intenciones |
| `05_calidad_respuestas` | 9 criterios de calidad de una respuesta |
| `06_pronostico` | Pronóstico mensual de quejas reales |

Los cuadernos guardan los modelos en `api/models/` (joblib, que usa la API) y las métricas y el pronóstico en `web/models/`.

## Resultados

Ver `web/models/metricas.json` o la pestaña «Modelos y datos».

## Limitaciones

- Reclamos y respuestas son sintéticos; producto y prioridad son fáciles por construcción.
- Los conjuntos de reto son pequeños y los redactó el autor del proyecto.
- El modelo de calidad y el aviso de fuera de alcance se ajustaron mirando la prueba y fallos vistos en la web.
- «Explica la causa» combina el modelo con una regla de conectores causales.
- El aviso de fuera de alcance no detecta todo y a veces marca reclamos reales.
- Los 9 criterios son propios, no los de ARI.
- Las etiquetas de `banking77-es-la` se reconstruyeron por posición.
- El pronóstico apenas mejora a repetir el último mes.

## Datos y licencias

- Superfinanciera, datos.gov.co, conjunto `xyy7-rn7p` (actualizar con `python ml/fetch_real.py`).
- [`c2d-usp/banking77-es-la`](https://huggingface.co/datasets/c2d-usp/banking77-es-la), CC BY 4.0, derivado de BANKING77 (PolyAI).
