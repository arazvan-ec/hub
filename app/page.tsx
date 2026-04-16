export default function HomePage() {
  return (
    <main style={{ padding: "3rem", maxWidth: "960px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "2.5rem", fontWeight: 600, marginBottom: "1rem" }}>
        Caliope-Next
      </h1>
      <p style={{ fontSize: "1.125rem", lineHeight: 1.6, marginBottom: "2rem" }}>
        Plataforma de IA editorial de El Confidencial. Estado: bootstrap inicial.
      </p>
      <section>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 500, marginBottom: "0.75rem" }}>
          Endpoints activos
        </h2>
        <ul style={{ lineHeight: 1.8 }}>
          <li>
            <code>GET /api/health</code> — health check para Railway
          </li>
          <li>
            <code>GET /api/v1/applications</code> — catálogo de aplicaciones
          </li>
          <li>
            <code>POST /api/v1/webhooks/ec</code> — recepción de eventos de EC
          </li>
        </ul>
      </section>
    </main>
  );
}
