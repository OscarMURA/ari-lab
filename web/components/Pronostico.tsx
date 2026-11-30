"use client";
import { useState } from "react";
import data from "@/models/pronostico.json";
import metricas from "@/models/metricas.json";

const NOMBRES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const lbl = (m: string) => `${NOMBRES[Number(m.slice(5)) - 1]} ${m.slice(2, 4)}`;
const n = (v: number) => v.toLocaleString("es-CO");
const W = 900, H = 320, L = 52, R = 16, T = 14, B = 30;

export default function Pronostico() {
  const [hover, setHover] = useState<number | null>(null);
  // Se grafican los últimos 24 meses: el pico de inicios de 2023 aplasta la escala. La tabla trae todo.
  const hist = data.historia.slice(-24);
  const fut = data.pronostico;
  const total = hist.length + fut.length;
  const max = Math.ceil(Math.max(...hist.map((d) => d.n), ...fut.map((d) => d.max)) / 1000) * 1000;
  const x = (i: number) => L + (i * (W - L - R)) / (total - 1);
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const j = hist.length - 1;
  const puntos: { mes: string; n: number; min?: number; max?: number }[] = [...hist, ...fut];
  const banda = [`${x(j)},${y(hist[j].n)}`, ...fut.map((d, i) => `${x(j + 1 + i)},${y(d.max)}`), ...[...fut].reverse().map((d, i) => `${x(total - 1 - i)},${y(d.min)}`)].join(" ");
  const actual = hover === null ? null : puntos[hover];

  return (
    <section className="card">
      <h2>Quejas mensuales contra Banco de Occidente</h2>
      <p className="muted">Datos reales hasta {lbl(hist[j].mes)} y pronóstico de 3 meses. Modelo elegido: {data.modelo.toLowerCase()}.</p>
      <div className="leyenda"><span><i className="s1" />Real</span><span><i className="s2" />Pronóstico y rango orientativo</span></div>
      <div className="chart">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Quejas mensuales: historia y pronóstico" onMouseLeave={() => setHover(null)}
          onMouseMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); const px = ((e.clientX - b.left) / b.width) * W; setHover(Math.max(0, Math.min(total - 1, Math.round(((px - L) / (W - L - R)) * (total - 1))))); }}>
          {[0, 1, 2, 3, 4].map((k) => <g key={k}><line className="malla" x1={L} x2={W - R} y1={y((k * max) / 4)} y2={y((k * max) / 4)} /><text x={L - 8} y={y((k * max) / 4) + 4} textAnchor="end">{n((k * max) / 4)}</text></g>)}
          {puntos.map((d, i) => i % 4 === 0 && <text key={d.mes} x={x(i)} y={H - 8} textAnchor="middle">{lbl(d.mes)}</text>)}
          <polygon points={banda} className="banda" />
          <polyline className="real" points={hist.map((d, i) => `${x(i)},${y(d.n)}`).join(" ")} />
          <polyline className="futuro" points={[hist[j], ...fut].map((d, i) => `${x(j + i)},${y(d.n)}`).join(" ")} />
          {actual && <g><line className="cursor" x1={x(hover!)} x2={x(hover!)} y1={T} y2={H - B} /><circle cx={x(hover!)} cy={y(actual.n)} r="5" className={hover! > j ? "p2" : "p1"} /></g>}
        </svg>
        <p className="lectura" aria-live="off">{actual ? <><b>{lbl(actual.mes)}</b>: {n(actual.n)} quejas{actual.min !== undefined && ` (rango ${n(actual.min)} a ${n(actual.max!)})`}</> : "Pasa el cursor sobre el gráfico para ver cada mes."}</p>
      </div>
      <div className="tabla"><table>
        <thead><tr><th>Mes pronosticado</th><th>Quejas</th><th>Rango orientativo</th></tr></thead>
        <tbody>{fut.map((d) => <tr key={d.mes}><td>{lbl(d.mes)}</td><td>{n(d.n)}</td><td>{n(d.min)} – {n(d.max)}</td></tr>)}</tbody>
      </table></div>
      <h3>Comparación de modelos (últimos 12 meses)</h3>
      <div className="tabla"><table>
        <thead><tr><th>Modelo</th><th>Error medio (quejas)</th><th>Error %</th></tr></thead>
        <tbody>{metricas.pronostico.comparacion.map((m) => <tr key={m.modelo}><td>{m.modelo}</td><td>{n(m.mae)}</td><td>{n(m.mape)} %</td></tr>)}</tbody>
      </table></div>
      <p className="muted">El mejor modelo apenas supera a repetir el último mes. Por eso el pronóstico es plano.</p>
      <details><summary>Ver toda la serie</summary><div className="tabla"><table><thead><tr><th>Mes</th><th>Quejas</th></tr></thead><tbody>{[...data.historia].reverse().map((d) => <tr key={d.mes}><td>{lbl(d.mes)}</td><td>{n(d.n)}</td></tr>)}</tbody></table></div></details>
      <p className="muted">Fuente: {data.fuente}, <a href={data.url} target="_blank" rel="noopener noreferrer">datos.gov.co</a>. Consultado el {data.consultadoEl}. El gráfico muestra 24 meses.</p>
    </section>
  );
}
