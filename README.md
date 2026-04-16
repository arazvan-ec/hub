# Caliope-Next

Plataforma de IA editorial de El Confidencial. Absorbe trabajo commodity de la redacción (SEO metadata, newsletters, transcripciones, distribución multicanal, fact-check) para liberar capacidad hacia periodismo de investigación. Integra también **Coverage Hub** como aplicación específica para coberturas especiales (Mundial 2026, elecciones, JJOO).

## Estado

En fase de diseño. El documento de diseño vigente vive en [`docs/plans/2026-04-16-caliope-next-design.md`](docs/plans/2026-04-16-caliope-next-design.md).

Un design doc anterior ([`docs/plans/2026-04-16-fife-v0-coverage-hub-superseded.md`](docs/plans/2026-04-16-fife-v0-coverage-hub-superseded.md)) describe el motor en detalle y se conserva como referencia técnica. Coverage Hub se construye sobre ese motor, ahora absorbido como capa interna de Caliope-Next.

## La tesis

> IA automatiza commodity → horas liberadas → más investigación → más exclusivas → más suscripciones → reinvertir en IA + investigación.

El buen periodismo vende suscripciones. Los periodistas que producen ese buen periodismo no deberían estar haciendo metadata SEO. Caliope-Next automatiza lo automatizable para liberar a las personas hacia lo que solo las personas pueden hacer.

## Aplicaciones candidatas

Seis aplicaciones en el catálogo inicial. Cada una con dueño editorial identificado y ciclo de vida de 5 etapas (`declared → validated → built → piloted → live`).

| Aplicación | Dolor que resuelve | Dueño candidato |
|------------|-------------------|------------------|
| SEO Copilot | Metadata, título, slug, tags al publicar | Responsable SEO |
| Newsletter Generator | Boletines personalizados por segmento | Responsable audiencias |
| Transcriptor Editorial | Entrevistas → artículo estructurado | Editores |
| Distribuidor Multicanal | Adaptación automática por canal | Equipo distribución |
| Fact-check Asistido | Cross-reference contra fuentes oficiales | Editor responsable |
| Coverage Hub | Hubs temáticos de grandes coberturas | Coordinador especiales |

La prioridad de construcción se decide en el discovery de M0.

## Conceptos

- **Plataforma** — motor + capa de datos + librería de componentes + integración con stack de EC.
- **Aplicación** — producto concreto que resuelve un dolor concreto, con dueño editorial y ciclo de 5 etapas.
- **Cobertura** — instancia editorial (un dominio persistente o un evento concreto) sobre la que opera una aplicación.
- **Pieza** — resultado concreto de pasar una petición por el motor; aprobado por redacción, persistido.
- **Plantilla** — layout editorial con slots.
- **Slot** — hueco con contrato de datos reutilizable entre plantillas.
- **Componente** — ladrillo visual que materializa un slot.

## Stack

Next.js 15 App Router + TypeScript + Carbon React + Drizzle + Supabase (hosted) + Anthropic SDK + Vercel AI SDK. Despliegue en **Railway sobre Docker** (ver [`docs/adr/0002-deploy-railway-docker.md`](docs/adr/0002-deploy-railway-docker.md)).

Integración con el stack de EC (editorial-service, audience-service, notifier-service, rss-service, Jarvis/BFF) como subsistema con API clara. En M0 se decide entre webhook HTTP (por defecto, ya implementado en `/api/v1/webhooks/ec`) y consumidor RabbitMQ directo.

## Arquitectura de despliegue

Dos servicios desplegados en el mismo proyecto Railway:

| Servicio | Dockerfile | Config | Healthcheck |
|----------|-----------|--------|-------------|
| `web` | `Dockerfile` | `railway.toml` | `GET /api/health` |
| `worker` | `Dockerfile.worker` | `railway.worker.toml` | — (proceso largo) |

Supabase hosted gestiona Postgres + Auth + RLS + Realtime. Drizzle ORM conecta vía `DATABASE_URL`.

## Desarrollo local

```bash
# 1. Instalar dependencias
npm install

# 2. Copiar y rellenar variables de entorno
cp .env.example .env.local

# 3. Dev server (sin Docker)
npm run dev            # web en http://localhost:3000
npm run worker:dev     # worker con watch

# O bien, levantar todo con Docker Compose (equivalente a Railway):
docker compose up --build
```

## Despliegue en Railway

1. Crear proyecto Railway y conectar el repo.
2. Crear **dos servicios** apuntando al mismo repo:
   - Servicio `web` → Config Path: `railway.toml`
   - Servicio `worker` → Config Path: `railway.worker.toml`
3. Configurar variables de entorno (compartidas entre servicios): copiar las de `.env.example` sustituyendo con valores reales del proyecto Supabase, la API key de Anthropic y el secret de webhook.
4. Railway construye automáticamente con los Dockerfiles y expone `$PORT` al servicio web.

## Estructura del repo

```
app/                    Next.js App Router (rutas + API)
  (admin)/              UI de administración
  (public)/             UI pública (Coverage Hub)
  api/v1/               API pública versionada
lib/
  engine/               Motor de pipeline (carriles, agente libre, guardarraíles)
  data/                 Herramientas, atajos, adaptadores de fuentes
  applications/         Definición de cada aplicación
  integration/          Integración con el stack de EC
  live-refresh/         Servicio de refresco de datos vivos
  supabase/             Clientes Supabase (browser, server, admin)
components/             Componentes UI (Caliope + slot renderers)
db/                     Drizzle schema + cliente
supabase/migrations/    Migraciones SQL versionadas
worker/                 Entry point del servicio worker
docs/                   Design docs, ADRs, contexto, prototipos
tests/                  Vitest (unit, integration) + Playwright (e2e)
```

## Documentación

- [`docs/plans/`](docs/plans/) — design docs y planes de implementación (Superpowers).
- [`docs/adr/`](docs/adr/) — Architectural Decision Records.
- [`docs/context/`](docs/context/) — documentos de contexto original (visión FIFE, arquitectura agent-native, sistema de diseño Carbon).
- [`docs/prototypes/`](docs/prototypes/) — prototipos históricos pre-diseño, como referencia.

## Próximo paso

1. Revisar design doc con sponsor.
2. Compartir con equipo de EC.
3. Arrancar discovery de M0 (editorial + técnico, 4 semanas en paralelo).
4. Al cierre de M0, emitir ADR-0001 con resultados.
5. Convertir MP1 + MA1 en plan de implementación task-by-task con el skill `writing-plans` de Superpowers.
6. Construir en modo TDD estricto.
