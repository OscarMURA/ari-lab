export async function analizarTexto<T>(cuerpo: object): Promise<T> {
  const r = await fetch("/api/analizar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo), signal: AbortSignal.timeout(20_000) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error ?? "No se pudo analizar");
  return d as T;
}
export const pct = (p: number) => `${Math.round(p * 100)} %`;
export const bonito = (s: string) => (s.charAt(0).toUpperCase() + s.slice(1)).replace(/_/g, " ");
