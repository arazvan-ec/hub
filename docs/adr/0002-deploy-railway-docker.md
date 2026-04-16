# ADR-0002 — Despliegue en Railway sobre Docker (sustituye Vercel)

**Fecha:** 16 de abril de 2026
**Estado:** Aceptado
**Supersede parcialmente:** el stack de despliegue descrito en `docs/plans/2026-04-16-caliope-next-design.md` §8 ("Deploy: Vercel + Supabase hosted").

---

## Contexto

El design doc establecía Vercel como plataforma de despliegue y Supabase hosted como BD. Durante el bootstrap del repo se decide cambiar Vercel por **Railway + Docker**, manteniendo Supabase hosted.

Motivaciones:

- Unificar el runtime de `web` y `worker` (proceso largo para `live-refresh`) en la misma plataforma. Vercel no es idóneo para workers persistentes; Railway sí.
- Control explícito sobre el runtime via Dockerfile: mismas imágenes en local (`docker compose`) y en producción (Railway), sin depender de convenciones del builder de Vercel.
- Railway ofrece servicios auxiliares (Postgres, Redis, RabbitMQ) como plugins activables sin migrar de proveedor cuando lleguen.

## Decisión

1. **Web (Next.js)** se empaqueta con `Dockerfile` multi-stage usando `output: "standalone"` de Next 15. Healthcheck en `/api/health`.
2. **Worker** (live-refresh, futuros consumidores del bus) se empaqueta con `Dockerfile.worker` y arranca `worker/index.ts` con `tsx`.
3. **Supabase hosted** se conserva para Auth, RLS, Realtime y Postgres (decisión previa: Opción B "Híbrida"). La `DATABASE_URL` se inyecta desde Railway como variable de entorno.
4. **Integración con el bus de EC** arranca en modo **webhook** (`POST /api/v1/webhooks/ec`) con secret compartido. RabbitMQ como plugin de Railway queda como opción activable más adelante cuando se confirme en M0.
5. **`docker-compose.yml`** replica en local la topología de servicios (`web` + `worker`) para que el entorno de dev sea equivalente al de Railway.
6. **`railway.toml`** para el servicio web y **`railway.worker.toml`** para el worker. Cada servicio en Railway apunta a su config path.

## Alternativas consideradas

- **Mantener Vercel (status quo del design doc):** descartado por el worker. Tendríamos que resolver el live-refresh con cron de Vercel (limitado a 1/min en plan Pro y con timeout corto) o mover el worker a otro proveedor, fragmentando el stack.
- **Fly.io:** similar en capacidades a Railway. Railway se elige por DX más simple (plugins managed, dashboard más directo) para el tamaño del equipo.
- **Migrar Postgres a Railway (quitar Supabase):** descartado. Perderíamos Auth, RLS y Realtime, que el design doc usa de forma central. Migración futura sigue siendo posible si el coste lo justifica (ADR posterior).

## Consecuencias

**Positivas:**

- Paridad dev ↔ prod via Docker. Un cambio que pasa en local es el mismo artefacto que corre en Railway.
- `web` y `worker` conviven en un mismo proyecto Railway con variables compartidas y deploys independientes.
- Añadir RabbitMQ u otros servicios (Redis para cache, MinIO para audio del Transcriptor) no requiere migración: plugin Railway + nueva env var.

**Negativas / pendientes:**

- Hay que mantener dos Dockerfiles (web y worker). El coste es bajo porque comparten base.
- Railway tiene menor integración nativa con Next.js que Vercel (preview deploys por PR requieren configuración adicional). Se asume el trade-off.
- Se renuncia a optimizaciones específicas de Vercel (Image CDN, Edge Functions). No hay uso previsto en MP1; si aparecen, se evalúa entonces.

## Seguimiento

- Validar en MP1 que el tiempo de build en Railway es aceptable (<5 min). Si no, añadir cache de capas via `RUN --mount=type=cache`.
- En M0, confirmar con equipo tech de EC si el modo webhook es suficiente o si necesitamos consumidor directo de RabbitMQ. Si es lo segundo, se activa el plugin y se añade un cliente AMQP en `lib/integration/rabbitmq/`.
