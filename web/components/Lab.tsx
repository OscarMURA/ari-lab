"use client";
import { useState } from "react";
import Clasificar from "./Clasificar";
import Revisar from "./Revisar";
import Pronostico from "./Pronostico";
import Modelos from "./Modelos";

const VISTAS = { clasificar: "1. Clasificar reclamo", revisar: "2. Revisar respuesta", pronostico: "3. Pronóstico", modelos: "Modelos y datos" } as const;
type Vista = keyof typeof VISTAS;

export default function Lab() {
  const [vista, setVista] = useState<Vista>("clasificar");
  const [motivo, setMotivo] = useState("fraude");
  return (
    <>
      <nav className="tabs" aria-label="Secciones">
        {(Object.keys(VISTAS) as Vista[]).map((v) => <button key={v} type="button" aria-pressed={vista === v} onClick={() => setVista(v)}>{VISTAS[v]}</button>)}
      </nav>
      {/* Se ocultan en vez de desmontarse para no perder lo escrito al cambiar de pestaña */}
      <div hidden={vista !== "clasificar"}><Clasificar onRevisar={(m) => { setMotivo(m); setVista("revisar"); }} /></div>
      <div hidden={vista !== "revisar"}><Revisar motivo={motivo} setMotivo={setMotivo} /></div>
      {vista === "pronostico" && <Pronostico />}
      {vista === "modelos" && <Modelos />}
    </>
  );
}
