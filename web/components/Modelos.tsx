import m from "@/models/metricas.json";
import { pct } from "@/lib/cliente";

export default function Modelos() {
  const filas = [
    ["Motivo del reclamo (10)", "Sintético, frases nunca vistas", pct(m.pqrs.motivo.exactitud), "Azar: 10 %"],
    ["Motivo del reclamo (10)", `Reto: ${m.pqrs.reto_final.n} reclamos redactados aparte`, pct(m.pqrs.reto_final.exactitud), `Entre los 3 primeros: ${pct(m.pqrs.reto_final.top3)}`],
    ["Aviso «no es un reclamo»", `Reto: ${m.pqrs.fuera_de_alcance.n_reto_otros} textos ajenos`, pct(m.pqrs.fuera_de_alcance.deteccion_reto), `Avisos falsos en reclamos: ${pct(m.pqrs.fuera_de_alcance.falsos_aviso_reto)}`],
    ["Producto (7)", "Sintético", pct(m.pqrs.producto.exactitud), "Fácil por construcción"],
    ["Prioridad (3)", "Sintético", pct(m.pqrs.prioridad.exactitud), "Aprende una regla inventada"],
    [`Intención (${m.intencion.n_clases})`, `BANKING77 español, ${m.intencion.n_test} de prueba`, pct(m.intencion.exactitud), "Etiquetas reconstruidas"],
    ["Criterios de respuesta (9)", "Sintético, frases nunca vistas", pct(m.calidad.acierto_frases_reservadas), `Línea base: ${pct(m.calidad.linea_base)}`],
    ["Criterios de respuesta (9)", `Reto: solo ${m.calidad.n_reto} respuestas`, pct(m.calidad.acierto_reto), "Muestra muy pequeña"],
  ];
  return (
    <section className="card">
      <h2>Resultados medidos</h2>
      <div className="tabla"><table>
        <thead><tr><th>Tarea</th><th>Evaluado con</th><th>Exactitud</th><th>Nota</th></tr></thead>
        <tbody>{filas.map((f, i) => <tr key={i}>{f.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table></div>
      <h3>Qué tan lejos está de un sistema real</h3>
      <ul>
        <li>Los textos de reclamos y respuestas son sintéticos: no hay clientes reales detrás.</li>
        <li>Los retos los redactó quien construyó el proyecto, así que no son una prueba independiente.</li>
        <li>El modelo de calidad y el aviso de fuera de alcance se ajustaron mirando la prueba: sus cifras son optimistas.</li>
        <li>El criterio «explica la causa» exige además un conector causal (porque, debido a…).</li>
        <li>Los 9 criterios son propios; ARI usa nueve que no son públicos.</li>
        <li>Todos los modelos son TF-IDF con regresión logística.</li>
      </ul>
      <h3>Fuentes</h3>
      <ul>
        <li><a href="https://www.datos.gov.co/d/xyy7-rn7p" target="_blank" rel="noopener noreferrer">Quejas reales, Superfinanciera (datos.gov.co)</a></li>
        <li><a href="https://huggingface.co/datasets/c2d-usp/banking77-es-la" target="_blank" rel="noopener noreferrer">banking77-es-la (CC BY 4.0)</a></li>
        <li><a href="https://www.portafolio.co/negocios/empresas/banco-de-occidente-se-apoya-en-ia-de-amazon-para-mejorar-relacion-con-sus-clientes-637437" target="_blank" rel="noopener noreferrer">ARI en Portafolio</a></li>
      </ul>
    </section>
  );
}
