"use client";
import { useState } from "react";
import cfg from "@/models/criterios.json";
import { analizarTexto, bonito, pct } from "@/lib/cliente";
type Prediccion = { clase: string; p: number };

type R = { fueraDeAlcance: boolean; motivo: Prediccion[]; producto: Prediccion[]; prioridad: Prediccion[]; intencion: Prediccion[] };
const MOTIVOS = cfg.motivos as Record<string, string>;
const PRODUCTOS: Record<string, string> = { tarjeta: "Tarjeta de crédito", consumo: "Crédito de consumo", ahorros: "Cuenta de ahorros", corriente: "Cuenta corriente", vivienda: "Crédito de vivienda", leasing: "Leasing", cdt: "CDT" };
const EJEMPLOS = [
  "Buenos días. Me aparece una compra de $450.000 que yo no hice en mi tarjeta de crédito. Es urgente.",
  "me tienen reportado en datacredito y ya pagué todo el préstamo",
  "La aplicación no me deja entrar a ver mi cuenta de ahorros desde ayer.",
];

export default function Clasificar({ onRevisar }: { onRevisar: (motivo: string) => void }) {
  const [texto, setTexto] = useState("");
  const [r, setR] = useState<R | null>(null);
  const [estado, setEstado] = useState<"" | "cargando" | string>("");

  async function enviar(t: string) {
    if (!t.trim()) return;
    setEstado("cargando");
    try { setR(await analizarTexto<R>({ tipo: "queja", texto: t })); setEstado(""); }
    catch (e) { setR(null); setEstado((e as Error).message); }
  }

  return (
    <section className="grid">
      <form className="card" onSubmit={(e) => { e.preventDefault(); enviar(texto); }}>
        <label htmlFor="queja">Texto del reclamo</label>
        <textarea id="queja" rows={7} maxLength={3000} value={texto} onChange={(e) => { setTexto(e.target.value); setR(null); }} placeholder="Escribe o elige un ejemplo" />
        <div className="chips">{EJEMPLOS.map((t, i) => <button key={i} type="button" className="chip" onClick={() => { setTexto(t); enviar(t); }}>Ejemplo {i + 1}</button>)}</div>
        <button className="primary" disabled={!texto.trim() || estado === "cargando"}>{estado === "cargando" ? "Analizando…" : "Clasificar"}</button>
        {estado && estado !== "cargando" && <p className="aviso" role="alert">{estado}</p>}
      </form>
      <div className="card" aria-live="polite">
        {!r ? <p className="muted">Aquí verás el motivo, el producto y la prioridad.</p> : (
          <>
            {r.fueraDeAlcance
              ? <p className="aviso" role="alert"><b>No parece un reclamo de los 10 motivos.</b> La clasificación de abajo puede no aplicar: este caso debe revisarlo una persona.</p>
              : r.motivo[0].p < 0.35 && <p className="aviso">Confianza baja: este caso debe revisarlo una persona.</p>}
            <h2>Motivo probable</h2>
            {r.motivo.map((m) => <div className="barra" key={m.clase}><span>{MOTIVOS[m.clase]}</span><b>{pct(m.p)}</b><i style={{ width: `${m.p * 100}%` }} /></div>)}
            <dl>
              <div><dt>Producto</dt><dd>{PRODUCTOS[r.producto[0].clase]} <small>{pct(r.producto[0].p)}</small></dd></div>
              <div><dt>Prioridad</dt><dd className={`pri ${r.prioridad[0].clase}`}>{bonito(r.prioridad[0].clase)} <small>{pct(r.prioridad[0].p)}</small></dd></div>
            </dl>
            <details>
              <summary>Intención según el dataset público BANKING77</summary>
              {r.intencion.map((m) => <div className="barra" key={m.clase}><span>{bonito(m.clase)}</span><b>{pct(m.p)}</b><i style={{ width: `${m.p * 100}%` }} /></div>)}
              <p className="muted">Entrenado con consultas de una banca digital extranjera; es orientativo.</p>
            </details>
            {!r.fueraDeAlcance && <button type="button" className="primary" onClick={() => onRevisar(r.motivo[0].clase)}>Revisar una respuesta para este motivo →</button>}
          </>
        )}
      </div>
    </section>
  );
}
