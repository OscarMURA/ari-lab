"use client";
import { useState } from "react";
import cfg from "@/models/criterios.json";
import { analizarTexto } from "@/lib/cliente";

type R = { puntaje: number; total: number; criterios: { id: string; nombre: string; evidencia: { oracion: string } | null }[] };
const SUGERENCIAS: Record<string, string> = {
  saludo: "Empieza saludando al cliente.", radicado: "Menciona el número de radicado.", motivo: "Responde explícitamente lo que el cliente reclamó.",
  causa: "Explica por qué ocurrió.", solucion: "Di qué acción se tomó o se tomará.", plazo: "Indica cuándo quedará resuelto.",
  empatia: "Reconoce la molestia del cliente.", escalamiento: "Informa sobre el Defensor del Consumidor Financiero o la Superfinanciera.", contacto: "Ofrece un canal de contacto.",
};
const EJEMPLOS = {
  Completa: "Respetado cliente, reciba un cordial saludo. Atendemos su solicitud con radicado número 45821. Lamentamos sinceramente las molestias ocasionadas. Revisamos la transacción que usted desconoce. La causa fue una intermitencia técnica presentada ese día. Hemos reversado el valor cobrado y lo verá en su próximo extracto. Este proceso se completará en un máximo de cinco días hábiles. Si no está de acuerdo, puede acudir al Defensor del Consumidor Financiero. Para cualquier inquietud comuníquese con nuestra línea de atención.",
  Incompleta: "Hola. Gracias por escribirnos. Banco de Occidente trabaja cada día para mejorar.",
};

export default function Revisar({ motivo, setMotivo }: { motivo: string; setMotivo: (m: string) => void }) {
  const [texto, setTexto] = useState("");
  const [r, setR] = useState<R | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [vistoMotivo, setVistoMotivo] = useState(motivo);
  if (vistoMotivo !== motivo) { setVistoMotivo(motivo); setR(null); }

  async function enviar(t: string, m = motivo) {
    if (!t.trim()) return;
    setBusy(true); setError("");
    try { setR(await analizarTexto<R>({ tipo: "respuesta", texto: t, motivo: m })); }
    catch (e) { setR(null); setError((e as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <section className="grid">
      <form className="card" onSubmit={(e) => { e.preventDefault(); enviar(texto); }}>
        <label htmlFor="motivo">Motivo del reclamo</label>
        <select id="motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)}>{Object.entries(cfg.motivos).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <label htmlFor="resp">Borrador de respuesta</label>
        <textarea id="resp" rows={9} maxLength={3000} value={texto} onChange={(e) => { setTexto(e.target.value); setR(null); }} placeholder="Escribe la respuesta que se enviaría al cliente" />
        <div className="chips">{Object.entries(EJEMPLOS).map(([n, t]) => <button key={n} type="button" className="chip" onClick={() => { setTexto(t); setMotivo("fraude"); setVistoMotivo("fraude"); enviar(t, "fraude"); }}>Ejemplo: {n.toLowerCase()} (fraude)</button>)}</div>
        <button className="primary" disabled={!texto.trim() || busy}>{busy ? "Revisando…" : "Calificar respuesta"}</button>
        {error && <p className="aviso" role="alert">{error}</p>}
      </form>
      <div className="card" aria-live="polite">
        {!r ? <p className="muted">Se revisan 9 criterios definidos por este proyecto (no son los de ARI).</p> : (
          <>
            <h2>{r.puntaje} de {r.total} criterios</h2>
            <ul className="criterios">
              {r.criterios.map((c) => (
                <li key={c.id} className={c.evidencia ? "ok" : "no"}>
                  <span aria-hidden="true">{c.evidencia ? "✓" : "✗"}</span>
                  <div><b>{c.nombre}<span className="sr">{c.evidencia ? ": cumple" : ": falta"}</span></b><small>{c.evidencia ? `«${c.evidencia.oracion}»` : SUGERENCIAS[c.id]}</small></div>
                </li>
              ))}
            </ul>
            <p className="muted">El modelo puede equivocarse: la decisión final es de una persona.</p>
          </>
        )}
      </div>
    </section>
  );
}
