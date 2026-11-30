// Intermediario: la inferencia vive en la API de Python (ari-lab/api). La clave nunca llega al navegador.
const error = (mensaje: string, status: number) => Response.json({ error: mensaje }, { status });

export async function POST(req: Request) {
  const { ARI_API_URL: url, ARI_API_KEY: clave } = process.env;
  if (!req.headers.get("content-type")?.includes("application/json")) return error("Tipo de contenido no soportado", 415);
  const cuerpo = await req.text();
  if (cuerpo.length > 20_000) return error("Solicitud demasiado grande", 413);
  if (!url || !clave) return error("La API de modelos no está configurada", 503);
  try {
    const r = await fetch(`${url}/analizar`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": clave, "X-Client-IP": req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local" },
      body: cuerpo,
      signal: AbortSignal.timeout(15_000),
    });
    if (r.ok) return Response.json(await r.json());
    if (r.status === 429) return error("Demasiadas solicitudes. Espera un minuto.", 429);
    if (r.status === 400 || r.status === 422) return error("Revisa el texto (máximo 3.000 caracteres) y el motivo", 400);
    console.error("API de modelos respondió", r.status);
  } catch (e) {
    console.error("API de modelos no disponible", (e as Error).name);
  }
  return error("El servicio de modelos no está disponible. Intenta más tarde.", 502);
}
