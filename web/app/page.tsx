import Lab from "@/components/Lab";

export default function Home() {
  return (
    <>
      <header className="top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" alt="" width={34} height={34} />
        <b>ARI<span>-Lab</span></b>
      </header>
      <main>
        <h1>Machine learning para atender PQRS</h1>
        <p className="lead">Inspirado en ARI, el asistente de respuestas de Banco de Occidente. Clasifica un reclamo, revisa la respuesta y anticipa el volumen de quejas.</p>
        <Lab />
      </main>
    </>
  );
}
