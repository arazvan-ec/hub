# Caliope-Next — Design Document

**Fecha:** 16 de abril de 2026
**Autoría:** Alin (Razvan) + Claude (brainstorming Superpowers, segunda sesión)
**Estado:** Borrador en revisión
**Supersede:** este documento amplía el alcance de `2026-04-16-fife-v0-coverage-hub-superseded.md`. El motor diseñado allí (carriles, agente libre, plantillas, slots, guardarraíles, modelo abstracto de datos) se absorbe como capa técnica dentro de esta plataforma.

---

## 1. Visión y tesis

Caliope-Next es la plataforma de IA editorial de El Confidencial. Su función es **absorber trabajo commodity de la redacción para liberar capacidad hacia periodismo de investigación**, que es donde el medio gana suscripciones y diferencia.

Esta plataforma ejecuta una tesis concreta, articulada en la propuesta estratégica que la acompaña:

> Las investigaciones (Rubiales, audios Florentino, Big Four) disparan altas de suscripción. Los periodistas que podrían producirlas están ocupados con tareas repetitivas: SEO metadata, adaptación multicanal, transcripción de entrevistas, newsletters. Caliope-Next automatiza esas tareas para que esos periodistas puedan investigar.
>
> **IA automatiza commodity → horas liberadas → más investigación → más exclusivas → más suscripciones → reinvertir en IA + investigación.**

El producto no es un chatbot, ni una suite de productividad, ni una UI sobre ChatGPT. Es un **subsistema integrado en el stack de El Confidencial** que ofrece aplicaciones concretas para dolores concretos de la redacción, con un motor común detrás y un ciclo de vida disciplinado por aplicación.

### 1.1. Qué es Caliope-Next

- Una **plataforma de orquestación de IA editorial** (motor + herramientas + plantillas + agentes) con aplicaciones configurables encima.
- Un **subsistema** del ecosistema de EC, integrado mediante API clara y bus de eventos (RabbitMQ).
- Un catálogo de **6 aplicaciones candidatas** (SEO Copilot, Newsletter Generator, Transcriptor Editorial, Distribuidor Multicanal, Fact-check Asistido, Coverage Hub) con dueño editorial identificado y ciclo de vida de 5 etapas.
- Un **espacio de ejecución con principios**: control editorial explícito, reutilización por contrato, trazabilidad total, y evolución por productos.

### 1.2. Qué NO es Caliope-Next

- **No es una UI-first**. La mayoría de aplicaciones viven dentro de herramientas que EC ya usa (Jarvis CMS, audience-service, etc.). Solo Coverage Hub tiene UI pública propia.
- **No es un reemplazo de periodistas**. Es infraestructura para liberarles tiempo. El criterio editorial, la investigación, la voz y la firma siguen siendo humanas.
- **No es un proyecto de infraestructura abstracta**. No se construyen capacidades sin un producto con dueño que las empuje.
- **No es un "ChatGPT interno"**. Cada aplicación tiene un caso de uso delimitado, unos guardarraíles definidos, y un workflow editorial concreto.

### 1.3. Nota sobre el nombre

El nombre "Caliope-Next" es una decisión deliberada, conociendo la existencia del proyecto Calíope de Unidad Editorial. La elección se mantiene por razones que el autor documenta aparte. La plataforma se presentará como un producto distinto e independiente.

---

## 2. Principios rectores

Siete principios gobiernan las decisiones de diseño y evolución. Los cinco primeros (P1-P5) se heredan del motor diseñado para Coverage Hub (FIFE v0) y siguen aplicando porque son principios de *motor*, y el motor se conserva. Los dos últimos (N2 y N3) son específicos de *plataforma* y se añaden en esta sesión.

**P1. Control editorial explícito.** La redacción siempre decide. El agente sugiere, compone y genera; no firma, no tonifica, no publica solo. Donde hay una decisión editorial, hay un humano en el lazo.

**P2. Reutilización por contrato, no por copy-paste.** La infraestructura sobrevive a la aplicación concreta. Cuando una aplicación se retira, las plantillas, los slots, las herramientas de datos y los componentes quedan disponibles para la siguiente. La reutilización se garantiza por contratos estables (schema de slot, contratos de herramientas), no por código duplicado.

**P3. Datos primero, render después.** El motor produce estructuras de datos conformes a contratos de slot. El render es un detalle que los componentes resuelven. Cambiar el look visual no debe tocar el motor. Cambiar el motor no debe romper aplicaciones ya desplegadas.

**P4. Guardarraíles como ley, capacidad emergente como feature.** El agente libre puede sorprender con caminos que nadie programó, y eso es deseable. Pero opera siempre dentro de un perímetro explícito (fuentes, herramientas, presupuesto, validación de salida). La libertad del agente no es falta de control; es una forma específica de control.

**P5. Trazabilidad total.** Cada operación que la plataforma ejecuta sobre contenido editorial (una sugerencia de SEO, una newsletter generada, una transcripción propuesta) guarda: prompt o evento de origen, aplicación que lo atendió, carril o agente libre, recursos consultados, timestamps, autor humano que aprobó. Nada es mágico. Todo es auditable.

**N2. Cada aplicación tiene un dueño editorial identificado.** Antes de empezar a construir una aplicación de Caliope-Next, existe un dueño humano en la redacción con nombre y apellido que ha validado el dolor, está comprometido con el piloto, y va a liderar la adopción. Sin dueño identificado, la aplicación no avanza del estado `declared`.

**N3. La plataforma evoluciona por productos, no por infraestructura.** Ningún cambio en la plataforma se justifica por "mejor arquitectura" o "más reutilizable". Los cambios se justifican porque los necesita una aplicación concreta con dueño identificado y caso de negocio. Si no hay aplicación que empuje, la plataforma no cambia. Este principio es el freno de mano contra el patrón "meses refactorizando sin entregar".

---

## 3. Arquitectura conceptual

Caliope-Next se organiza en tres conceptos de primer nivel y cinco conceptos heredados del motor. El vocabulario es deliberadamente pequeño para que el equipo, la redacción y la documentación hablen igual.

### 3.1. Los tres conceptos de plataforma

**Plataforma.** El conjunto integrado de motor, capa de datos, librería de componentes visuales, y la infraestructura de integración con EC (eventos, API, autenticación, observabilidad). La plataforma es invisible para el redactor final; es el "sistema operativo" sobre el que corren las aplicaciones.

**Aplicación.** Un producto concreto que resuelve un dolor concreto de una parte concreta de la redacción. Las aplicaciones iniciales declaradas son seis: SEO Copilot, Newsletter Generator, Transcriptor Editorial, Distribuidor Multicanal, Fact-check Asistido, Coverage Hub. Cada aplicación tiene dueño editorial, ciclo de vida de 5 etapas, y ficha de arquitectura de sistema.

**Ciclo de vida.** Cada aplicación atraviesa cinco estados explícitos:

- `declared` — en el catálogo con dueño candidato. No existe código.
- `validated` — el dueño ha confirmado el dolor (discovery), el equipo técnico ha validado factibilidad sobre la plataforma, hay caso de negocio acordado.
- `built` — existe código que cumple el caso mínimo, en staging, con tests, revisado.
- `piloted` — desplegado en un perímetro controlado (1 sección, 1 editor, 1 cohorte), con métricas medibles y resultados registrados.
- `live` — en producción completa, integrado en el flujo normal de la redacción, mantenimiento definido.

Pasar de una etapa a la siguiente es una decisión documentada con criterios de aceptación explícitos, no una transición silenciosa.

### 3.2. Los cinco conceptos del motor (heredados)

**Cobertura.** Instancia editorial con su propio contexto, fuentes autorizadas, plantillas habilitadas y piezas producidas. Concepto originalmente pensado para Coverage Hub (Mundial 2026, Elecciones 2027), pero **generalizado en esta versión**: una "cobertura" puede ser también un dominio temático persistente (ej. "SEO del diario" es una cobertura para SEO Copilot, "Newsletter económica" es una cobertura para Newsletter Generator). Una cobertura tiene ciclo de vida (borrador, activa, cerrada, archivada).

**Pieza.** Resultado de pasar un prompt o un evento por el motor, aprobado por la redacción, persistido con identidad propia. Una pieza pertenece a una cobertura, usa una plantilla, rellena un conjunto de slots. Ejemplos: una sugerencia de metadata SEO para un artículo es una pieza; una newsletter es una pieza; una transcripción estructurada es una pieza; un bloque del hub es una pieza.

**Plantilla** (`template` en código). Layout editorial con nombre humano y un conjunto ordenado de slots. Es lo que una aplicación instancia para producir una pieza. Ejemplos: `seo_metadata`, `daily_newsletter`, `interview_transcription`, `multichannel_post`, `factcheck_report`, `coverage_hub_block`.

**Slot.** Hueco con contrato de datos dentro de una plantilla. El slot define qué forma tienen los datos que van dentro, cómo se renderiza por defecto, y si es `live` o `frozen`. Los slots son la unidad de reutilización entre aplicaciones: el slot `numeric_comparison` que sirve a Coverage Hub también puede servir a un eventual informe de métricas de audiencia.

**Componente.** Ladrillo visual o de datos que materializa un slot. Los componentes visuales se construyen con `@carbon/react` + `@carbon/charts-react`. Los componentes de datos son estructuras tipadas.

### 3.3. Relaciones

```
Plataforma  1 ─── *  Aplicación
Aplicación  1 ─── 1  Dueño editorial
Aplicación  1 ─── *  Cobertura
Cobertura   1 ─── *  Pieza
Pieza       * ─── 1  Plantilla
Plantilla   1 ─── *  Slot
Slot        * ─── 1..* Componente
```

Una plataforma ejecuta múltiples aplicaciones; cada aplicación tiene exactamente un dueño editorial; cada aplicación opera sobre una o varias coberturas; dentro de una cobertura se producen piezas; cada pieza usa una plantilla compuesta de slots; cada slot se materializa con uno o varios componentes candidatos.

### 3.4. Las capas del sistema

```
┌───────────────────────────────────────────────┐
│  Aplicaciones                                 │
│  SEO Copilot · Newsletter · Transcriptor ·    │
│  Distribuidor · Fact-check · Coverage Hub     │
└──────────────────────┬────────────────────────┘
                       ↓
┌───────────────────────────────────────────────┐
│  Motor de Pipeline                            │
│  - Carriles (pipelines predefinidos)          │
│  - Agente libre (con guardarraíles)           │
│  - Registro de plantillas y slots             │
│  - Validación de salida                       │
└──────────────────────┬────────────────────────┘
                       ↓
┌───────────────────────────────────────────────┐
│  Capa de Datos                                │
│  - Modelo de entidades abstracto              │
│  - Herramientas genéricas + atajos            │
│  - Adaptadores de fuentes externas            │
│  - Supabase (Postgres) persistente            │
│  - Servicio de refresco de datos vivos        │
└──────────────────────┬────────────────────────┘
                       ↓
┌───────────────────────────────────────────────┐
│  Integración con EC                           │
│  - Consumidor RabbitMQ (eventos de EC)        │
│  - API pública de Caliope-Next                │
│  - Adaptadores a editorial-service,           │
│    audience-service, notifier-service,        │
│    rss-service, Jarvis (BFF)                  │
└───────────────────────────────────────────────┘
```

Las aplicaciones usan el motor. El motor usa la capa de datos. La capa de integración con EC conecta la plataforma entera con el ecosistema externo. Las capas se testan y despliegan de forma independiente, aunque en el estadio inicial viven en el mismo deploy de Next.js.

---

## 4. Motor de pipeline

El motor es el corazón técnico de la plataforma. Es el mismo que se diseñó en FIFE v0, generalizado para soportar aplicaciones que no son "coberturas especiales". La especificación técnica detallada vive en el documento archivado `2026-04-16-fife-v0-coverage-hub-superseded.md` secciones 4; aquí se describen las diferencias y ampliaciones.

### 4.1. Dos modos de ejecución

**Carriles** — pipelines predefinidos con pasos deterministas. Cada aplicación típicamente define uno o más carriles para sus casos de uso estándar. Ejemplo: SEO Copilot tendrá un carril `generate_seo_metadata` que se ejecuta al recibir un evento `article.published` de EC.

**Agente libre con guardarraíles** — bucle de razonamiento LLM con herramientas, sobre fuentes y herramientas autorizadas por la cobertura. Usado cuando la aplicación necesita flexibilidad que un carril no aporta (principalmente Coverage Hub para ángulos emergentes, y eventualmente Fact-check para cross-reference no trivial).

La aplicación elige qué modo usar en cada operación.

### 4.2. Cuatro guardarraíles, desde el día uno

- **G1 — Perímetro de fuentes.** La cobertura declara `authorizedSources`; herramientas rechazan consultas fuera.
- **G2 — Perímetro de herramientas.** La cobertura declara `enabledTools`; el agente libre solo ve las habilitadas.
- **G3 — Validación de salida.** Cada pieza se valida contra el JSON Schema de su plantilla antes de devolverse. Reparación con máximo 2 reintentos.
- **G4 — Presupuesto de razonamiento.** Límites duros por operación: `maxTurns`, `maxTokens`, `maxDurationMs`, configurables por cobertura y aplicación.

### 4.3. Contrato de operación (generalización del PipelineRequest)

En FIFE v0 el contrato de entrada asumía siempre un prompt humano. En Caliope-Next la operación puede iniciarse también por un evento externo del bus de EC:

```ts
// Entrada (OperationRequest)
{
  applicationId: string,            // qué aplicación ejecuta
  coverageId:    uuid,              // cobertura en la que opera
  trigger:       "prompt" | "event",
  payload:       PromptPayload | EventPayload,
  mode:          "rail" | "free",
  railId?:       string,            // requerido si mode = "rail"
  requesterId?:  uuid,              // humano o sistema que originó
  constraints?:  { maxTurns?, maxCost? }
}
```

El resto del contrato (`OperationResult` con `templateId`, `slots`, `trace`, `warnings`, `draftId`) es equivalente al de FIFE v0.

### 4.4. Registro ampliado de plantillas y slots

El catálogo inicial de slots se amplía respecto a FIFE v0 para soportar las nuevas aplicaciones. Nuevos slots candidatos (a confirmar en M0 con cada dueño):

- `seo_title` — título optimizado con longitud, keywords, CTR estimado.
- `seo_meta_description` — descripción con longitud máxima, llamada a acción.
- `seo_slug` — URL slug validado.
- `seo_tags` — lista de tags con justificación.
- `structured_data_jsonld` — bloque JSON-LD schema.org.
- `newsletter_section` — sección de newsletter con titular, resumen, CTA.
- `transcription_quote` — quote destacado de entrevista con timestamp y atribución.
- `multichannel_variant` — variante de titular/imagen/formato por canal.
- `factcheck_finding` — hallazgo de fact-check con cita, fuente oficial, veredicto.

La regla de "antes de añadir un slot nuevo, intentar reutilizar uno existente" se mantiene. Los 9 slots originales (identity_header, numeric_facts, numeric_comparison, ranking, live_score, standings_table, head_to_head, insight, news_feed) se conservan para Coverage Hub.

---

## 5. Capa de datos

La capa de datos de FIFE v0 se conserva, con una generalización importante.

### 5.1. Modelo de entidades abstracto (sin cambios respecto a FIFE v0)

```
Entidad    (id, tipo, nombre, metadata jsonb)
Métrica    (entidad_id, clave, valor, unidad, timestamp, fuente)
Relación   (entidad_a, entidad_b, tipo, metadata)
Evento     (id, tipo, timestamp, entidades_implicadas[], metadata)
```

El mismo modelo que representa selecciones, jugadores y partidos del Mundial sirve para representar artículos, secciones y autores del diario. Un artículo es Entidad de tipo `articulo`; sus métricas SEO (posición, CTR, impresiones) son Métricas; su autoría es Relación; su publicación es Evento.

### 5.2. Herramientas genéricas (capa baja)

Las seis originales se mantienen: `query_entity`, `query_metric`, `compare_metric`, `list_events`, `query_relation`, `web_lookup`.

Se añade una séptima herramienta genérica, necesaria para las aplicaciones nuevas:

- `llm_call(prompt, context?)` — invocación estructurada al LLM dentro de un carril, con trazabilidad automática y registro en trace. No confundir con el bucle del agente libre, que es otra cosa.

### 5.3. Atajos específicos (capa alta)

Los atajos de FIFE v0 para Mundial (`get_schedule`, `get_standings`, `query_players`) siguen existiendo para Coverage Hub. Las aplicaciones nuevas van añadiendo sus atajos conforme se construyen:

- `get_article(articleId)` — atajo de `query_entity(tipo:articulo, id:articleId)`.
- `get_article_metrics(articleId, window)` — atajo de `query_metric(entidad_id, clave:seo_*, rango)`.
- `list_published_today()` — atajo de `list_events(tipo:publicacion, rango:hoy)`.

La regla "un atajo es siempre composición de herramientas genéricas, nunca implementación independiente" se mantiene.

### 5.4. Adaptadores de fuentes

En FIFE v0: FIFA API, Banco Mundial, TimeZoneDB.
En Caliope-Next se añaden adaptadores específicos para aplicaciones editoriales (a validar en M0 qué se construye primero):

- **editorial-service** — fuente primaria para artículos y metadata de EC.
- **audience-service** — preferencias de suscriptores para newsletter personalizada.
- **Whisper API** — transcripción audio → texto para Transcriptor.
- **Google Search Console** — métricas SEO reales por URL.
- **INE / BOE / Eurostat** — fuentes oficiales para Fact-check asistido.
- **Transfermarkt, FIFA API** — fuentes deportivas para Coverage Hub.

Los adaptadores son plug-in. Cada uno tiene su "mapa de capacidades": qué tipos de entidad sirve, qué métricas, con qué frescura.

### 5.5. Actualización de datos vivos

Servicio periódico (`lib/live-refresh/`) que refresca los slots `live` de piezas publicadas. Mismo patrón que en FIFE v0. En Caliope-Next se generaliza: además de refrescar datos deportivos (clasificaciones, resultados), puede refrescar métricas SEO (posición, CTR), contadores de audiencia, y cualquier otra cosa que se marque como `live`.

### 5.6. Persistencia (Supabase)

Tablas principales. Las de FIFE v0 se amplían con:

```
applications        las 6 aplicaciones declaradas con su estado
application_owners  dueños editoriales por aplicación
app_coverages       relación many-to-many: qué aplicación opera sobre qué cobertura
operations          registro de cada operación (trace completo)
operation_events    eventos que dispararon operaciones (de RabbitMQ)
```

Migraciones SQL versionadas en `supabase/migrations/`. Todas las mutaciones pasan por el backend (API routes de Next.js). RLS activo; frontend lee con permisos restrictivos, no escribe directamente.

---

## 6. Las 6 aplicaciones

Cada aplicación tiene una ficha de arquitectura de sistema. Lo que NO contiene cada ficha: prompts específicos, UX, métricas de producto, copy. Esos detalles se rellenan cuando el dueño active la aplicación en M0 (estado `validated`).

### 6.1. SEO Copilot

- **Estado:** `declared`
- **Dueño candidato:** responsable de SEO de EC.
- **Hipótesis de valor:** automatizar generación de título, meta description, URL slug, tags y JSON-LD al publicar un artículo, con aprobación 1-click en Jarvis. Ahorro estimado: ~10h/día redacción.
- **Servicios de EC que toca:** editorial-service (lee artículo publicado), Jarvis/BFF (pinta sugerencia para aprobación). Consumidor de RabbitMQ evento `article.published`.
- **Primitivas de Caliope-Next que usa:** un carril `generate_seo_metadata` con 4-6 pasos (extraer contenido, generar título, generar descripción, proponer slug, validar longitudes); plantilla `seo_metadata` con slots `seo_title`, `seo_meta_description`, `seo_slug`, `seo_tags`, `structured_data_jsonld`.
- **Eventos que produce:** `caliope.seo.suggested` (con payload para Jarvis), `caliope.seo.approved`, `caliope.seo.rejected`.
- **Eventos que consume:** `article.published`, `article.updated` (del bus de EC).
- **Modo de operación:** siempre carril. Sin agente libre.

### 6.2. Newsletter Generator

- **Estado:** `declared`
- **Dueño candidato:** responsable de audiencias / newsletters.
- **Hipótesis de valor:** generar boletines personalizados por sección o interés del suscriptor, con selección automática de top noticias y redacción del resumen. Ahorro estimado: ~2h/día.
- **Servicios de EC que toca:** editorial-service (artículos del día), audience-service (preferencias de suscriptor), notifier-service (envío).
- **Primitivas:** carril `generate_daily_newsletter` con pasos (seleccionar top por score editorial, agrupar por sección, generar resumen por noticia); plantilla `daily_newsletter` con slots `newsletter_section` repetibles.
- **Eventos que produce:** `caliope.newsletter.draft_ready` (para revisión editorial), `caliope.newsletter.approved`.
- **Eventos que consume:** cron interno diario; puede responder también a petición manual.
- **Modo de operación:** carril, con variantes por segmento de audiencia.

### 6.3. Transcriptor Editorial

- **Estado:** `declared`
- **Dueño candidato:** editores de sección y redactores que hacen entrevistas.
- **Hipótesis de valor:** audio/vídeo de entrevista → artículo estructurado con quotes destacados, timeline y formato publicable. Ahorro estimado: ~13h/semana.
- **Servicios de EC que toca:** editorial-service (artículo de salida como borrador); almacenamiento de audio (a definir en M0, probablemente S3 interno).
- **Primitivas:** carril `transcribe_interview` con pasos (subida → Whisper API → segmentación por interlocutor → extracción de quotes → generación de timeline → borrador en editorial-service); plantilla `interview_transcription` con slots `transcription_quote` repetibles.
- **Eventos que produce:** `caliope.transcription.ready`.
- **Eventos que consume:** subida manual por UI mínima de Caliope-Next (única aplicación que requiere UI propia de subida, salvo Coverage Hub).
- **Modo de operación:** carril. Puede integrarse con herramientas de grabación existentes si las hay.

### 6.4. Distribuidor Multicanal

- **Estado:** `declared`
- **Dueño candidato:** equipo de distribución / social media.
- **Hipótesis de valor:** adaptación automática de titular, imagen y formato para cada canal (RSS, Google Showcase, Twitter/X, push notifications). Ahorro estimado: ~3h/día.
- **Servicios de EC que toca:** rss-service (extensión), notifier-service (para push), adaptadores específicos por canal.
- **Primitivas:** carril `adapt_multichannel` con un paso por canal (cada canal tiene su sub-carril); plantilla `multichannel_post` con slots `multichannel_variant` por canal.
- **Eventos que produce:** `caliope.multichannel.variants_ready`.
- **Eventos que consume:** `article.published`.
- **Modo de operación:** carril con sub-carriles por canal.

### 6.5. Fact-check Asistido

- **Estado:** `declared`
- **Dueño candidato:** editor responsable / jefe de redacción.
- **Hipótesis de valor:** cross-reference automático de datos citados en artículos contra fuentes oficiales (INE, BOE, Eurostat). Alerta al redactor si hay discrepancias. No sustituye al fact-check humano, lo complementa.
- **Servicios de EC que toca:** editorial-service (lee artículo en borrador antes de publicar), Jarvis (pinta alertas).
- **Primitivas:** carril `factcheck_draft` con pasos (extraer afirmaciones verificables, consultar fuentes oficiales, comparar, producir hallazgos); posible uso de agente libre con `web_lookup` restringido a fuentes autorizadas; plantilla `factcheck_report` con slots `factcheck_finding` repetibles.
- **Eventos que produce:** `caliope.factcheck.findings_ready`.
- **Eventos que consume:** `article.draft_saved` o trigger manual desde Jarvis.
- **Modo de operación:** carril con posible agente libre para casos complejos.

### 6.6. Coverage Hub

- **Estado:** `declared` (más cerca de `validated` por el trabajo del hackathon, formalmente `declared` hasta que el coordinador de especiales firme como dueño).
- **Dueño candidato:** coordinador editorial de especiales / coberturas del Mundial 2026.
- **Hipótesis de valor:** automatizar montaje y mantenimiento de hubs temáticos (Mundial, elecciones, JJOO) con 5 bloques (resultado, clasificación, duelo, dato curioso, noticias). Reutilización inter-cobertura.
- **Servicios de EC que toca:** editorial-service (feed de noticias), integración con CMS público. Única aplicación con UI pública propia.
- **Primitivas:** toda la arquitectura de Coverage Hub descrita en el documento archivado `2026-04-16-fife-v0-coverage-hub-superseded.md` se traslada aquí. Carriles `perfil_pais`, `duelo`, `hub_evento`; agente libre para ángulos emergentes.
- **Eventos que produce:** `caliope.coverage.piece_published`, `caliope.coverage.piece_updated`, `caliope.coverage.live_refreshed`.
- **Eventos que consume:** múltiples (FIFA API, resultados, etc.); cron interno para live refresh.
- **Modo de operación:** carril + agente libre.

---

## 7. Integración con el stack de EC

La integración es de tipo **subsistema con API clara** (B en el brainstorming). Caliope-Next vive en su propia infra, tiene su propio repo y deploy, y se comunica con el ecosistema de EC mediante contratos explícitos.

### 7.1. Topología

```
    ┌──────────────────────────┐
    │  Ecosistema EC           │
    │  - editorial-service     │
    │  - audience-service      │
    │  - notifier-service      │
    │  - rss-service           │
    │  - Jarvis (BFF/CMS)      │
    │  - RabbitMQ (bus)        │
    └────────┬─────────────┬───┘
             │             ↑
  eventos    │             │  API REST + webhooks
             ↓             │
    ┌────────────────────────────┐
    │  Caliope-Next (subsistema) │
    │  - Next.js app (Vercel)    │
    │  - Supabase (BD propia)    │
    │  - Consumidor RabbitMQ     │
    │  - API pública versionada  │
    └────────────────────────────┘
```

### 7.2. Contratos de frontera

**Eventos de entrada (consume del bus de EC):** Caliope-Next se suscribe a un conjunto cerrado y documentado de eventos. Ejemplos: `article.published`, `article.updated`, `article.draft_saved`. Cada evento entrante tiene un schema versionado acordado con el equipo tech de EC.

**API de salida (Jarvis y otros consumen):** Caliope-Next expone endpoints REST versionados bajo `/api/v1/...`. Ejemplos:
- `GET /api/v1/applications` — lista de aplicaciones y estado.
- `GET /api/v1/suggestions?type=seo&articleId=...` — sugerencias pendientes.
- `POST /api/v1/suggestions/:id/approve` — aprobación humana.
- `POST /api/v1/suggestions/:id/reject` — rechazo con motivo.

**Eventos de salida (publica en el bus de EC):** Caliope-Next publica eventos que EC puede consumir. Todos con prefijo `caliope.`. Ejemplos listados en las fichas de aplicación.

### 7.3. Pendiente en M0 (discovery técnico)

- Decidir si Caliope-Next consume RabbitMQ de EC directamente (suscriptor) o si EC publica en un webhook HTTP hacia Caliope-Next. La primera opción es más eficiente; la segunda refuerza la frontera.
- Acordar schemas y versionado de eventos de entrada con el equipo tech de EC.
- Decidir autenticación entre Jarvis y Caliope-Next (JWT compartido, API keys, o mTLS).
- Confirmar que el stack Next.js/TypeScript es aceptable para el equipo tech de EC, dado que el ecosistema es mayoritariamente PHP/Symfony.

---

## 8. Stack técnico

**Frontend + backend:** Next.js 15 (App Router) en TypeScript estricto. Un solo repo, un solo deploy, separación por carpetas.

**UI:** `@carbon/react` para componentes, `@carbon/charts-react` para visualizaciones, IBM Plex Sans + IBM Plex Mono como tipografía. Componentes propios en `components/caliope/`.

**Base de datos:** Supabase (Postgres + Realtime + Auth + RLS). Migraciones SQL versionadas en `supabase/migrations/`.

**Acceso a BD:** Drizzle ORM con schema colocalizado. Tipos TypeScript generados. Queries SQL-first.

**Cliente LLM:** `@anthropic-ai/sdk` oficial + `ai` (Vercel AI SDK) para streaming al frontend. Modelo por default: Claude Sonnet 4. Opus reservado para tareas donde se justifique el coste.

**Audio:** Whisper API para Transcriptor. Almacenamiento de audio a decidir en M0.

**Mensajería:** cliente RabbitMQ para consumir eventos del bus de EC (o webhook receiver, según decisión de M0).

**Testing:** Vitest (unit + integración), Playwright (e2e). Adaptadores de fuentes testados contra fixtures, no contra APIs en vivo.

**Observabilidad:** logging estructurado (pino) con `traceId`. Métricas expuestas: latencia por carril, coste por operación, tasa de aprobación.

**Deploy:** Vercel + Supabase hosted. `.env.local` para dev, secrets de Vercel para staging/producción.

---

## 9. Estructura de repo

```
/
├── app/                             Next.js App Router
│   ├── (admin)/                     UI de administración de Caliope-Next
│   │   ├── applications/            Estado de las 6 aplicaciones
│   │   ├── coverages/               Coberturas y sus contextos
│   │   └── observability/           Dashboards, traces, métricas
│   ├── (public)/                    UI pública (solo Coverage Hub)
│   │   ├── [coverage]/              Hub de una cobertura
│   │   └── p/[id]/                  Satélite (pieza como URL propia)
│   └── api/
│       ├── v1/
│       │   ├── applications/
│       │   ├── suggestions/
│       │   ├── operations/
│       │   └── webhooks/ec/         Recepción de eventos de EC (si webhook)
│       └── internal/                Endpoints internos (cron, refresh)
│
├── lib/
│   ├── engine/                      Motor de pipeline (heredado FIFE v0)
│   │   ├── rails/                   Un archivo por carril
│   │   │   ├── seo/
│   │   │   ├── newsletter/
│   │   │   ├── transcription/
│   │   │   ├── multichannel/
│   │   │   ├── factcheck/
│   │   │   └── coverage/
│   │   ├── free-agent/              Agente libre + tool bus
│   │   ├── guardrails/              G1-G4
│   │   └── validation/              G3 contra schemas
│   ├── data/
│   │   ├── tools/                   Herramientas genéricas
│   │   ├── shortcuts/               Atajos específicos
│   │   └── sources/                 Adaptadores
│   │       ├── editorial-service/
│   │       ├── audience-service/
│   │       ├── whisper/
│   │       ├── gsc/                 Google Search Console
│   │       ├── ine/
│   │       ├── boe/
│   │       ├── eurostat/
│   │       ├── fifa/
│   │       ├── worldbank/
│   │       └── timezonedb/
│   ├── applications/                Definición de cada aplicación
│   │   ├── seo-copilot/
│   │   ├── newsletter-generator/
│   │   ├── transcriptor/
│   │   ├── distributor/
│   │   ├── factcheck/
│   │   └── coverage-hub/
│   ├── templates/                   Definiciones de plantilla
│   ├── slots/                       Schemas de slot + renderers
│   ├── integration/
│   │   ├── rabbitmq/                Cliente de suscripción
│   │   ├── ec-events/               Schemas de eventos de EC
│   │   └── ec-adapters/             Adaptadores por servicio de EC
│   └── live-refresh/                Servicio de refresco
│
├── components/
│   ├── caliope/                     Componentes propios de Caliope-Next
│   └── slots/                       Renderer por tipo de slot
│
├── db/
│   └── schema.ts                    Drizzle schema
│
├── supabase/
│   ├── migrations/
│   └── seed/
│
├── docs/
│   ├── plans/                       Design docs (este archivo)
│   ├── adr/                         ADRs
│   ├── context/                     Documentos de contexto
│   └── prototypes/                  Prototipos históricos
│
└── tests/
    ├── unit/
    ├── integration/
    └── e2e/
```

---

## 10. Convenciones

**Commits.** Atómicos, un cambio lógico por commit, mensajes descriptivos en imperativo presente. Push frecuente. Ninguna tarea se considera hecha hasta que está commiteada y pusheada.

**TDD innegociable.** Todo código de motor, capa de datos, validación, herramientas, adaptadores e integraciones se escribe test-first. RED → verificar fallo → GREEN mínimo → REFACTOR. Sin excepciones. El código de UI puramente visual queda fuera de esta regla (se cubre con e2e selectivo).

**ADRs para decisiones que cambian el diseño.** Cada decisión importante que desvíe del design doc queda grabada en `docs/adr/NNNN-<slug>.md` con contexto, decisión, alternativas consideradas y consecuencias.

**Contratos estables.** Los schemas de slot, el contrato de `OperationRequest/Result`, los schemas de eventos entrantes y salientes, y las firmas de la API pública v1 son superficies públicas. Cambios retrocompatibles se documentan en changelog. Cambios breaking requieren ADR, bump de versión, y migración de consumidores.

---

## 11. Discovery M0

M0 es la puerta de entrada obligatoria antes de construir nada. Dos cohortes en paralelo durante ~4 semanas.

### 11.1. Cohorte editorial (5 conversaciones, 15 min cada una)

Basado en la propuesta estratégica de Alin. Se mantiene íntegra.

| # | Perfil | Pregunta clave |
|---|--------|----------------|
| 1 | Responsable SEO | ¿Cómo decidís títulos? ¿Cuánto tiempo por artículo? ¿Herramientas? |
| 2 | Editor/a de sección | ¿Qué tarea te quita más tiempo sin aportar valor? ¿Newsletters? |
| 3 | Redactor/a senior | ¿Cuánto tardas en transcribir una entrevista? ¿Cómo eliges quotes? |
| 4 | Equipo audiencias/analytics | ¿Métricas clave? ¿Cómo alimentáis decisiones editoriales con datos? |
| 5 | Equipo tech interno | ¿Cuellos de botella? ¿Pedidos recurrentes de redacción? |

**Guión (15 min por persona):**

1. *Flujo (3 min):* descríbeme tu flujo de publicación.
2. *Dolor (5 min):* ¿qué parte del proceso te quita tiempo sin aportar valor? ¿Frecuencia y duración?
3. *SEO (3 min, clave):* ¿cómo se decide el título final, meta description y tags? ¿Quién? ¿Con qué herramientas?
4. *IA actual (2 min):* ¿usáis ya alguna herramienta de IA? ¿ChatGPT, Copilot, interna?
5. *Varita mágica (2 min):* si pudieras automatizar una sola cosa, ¿cuál?

**Criterios GO/PIVOTAR/NO-GO:**

- 🟢 **GO** si ≥3 de 5 coinciden en el mismo dolor y puedes estimar ahorro concreto.
- 🟡 **PIVOTAR** si dolores dispersos → elegir el de mayor frecuencia × personas afectadas.
- 🔴 **NO-GO** si la redacción dice "ChatGPT nos va bien" o "no es prioridad".

### 11.2. Cohorte técnica (1-2 conversaciones en paralelo)

**Con el equipo tech de EC**, para validar las decisiones de integración que no podemos cerrar sin ellos:

- ¿Caliope-Next puede ser un subsistema externo (nuestra integración B), o EC requiere integración fuerte dentro del ecosistema?
- ¿Consumimos RabbitMQ directamente o preferís webhooks HTTP?
- ¿Aceptáis el stack Next.js/TypeScript o hay restricciones?
- ¿Qué esquemas de eventos existen hoy? ¿Versionado?
- ¿Hay restricciones de gobernanza de IA / datos personales que impacten la arquitectura?
- ¿Quién mantiene Caliope-Next a largo plazo? ¿Mi equipo, equipo nuevo, responsabilidad compartida?

### 11.3. Entregable de M0

- Un ADR (`docs/adr/0001-m0-discovery-findings.md`) con los resultados, la aplicación priorizada como primer producto, el dueño editorial confirmado, y las decisiones técnicas cerradas.
- Un commit que actualiza este design doc con las secciones marcadas `[a validar en M0]` resueltas.
- GO/PIVOTAR/NO-GO formalizado y comunicado al sponsor.

---

## 12. Milestones

Dos carriles paralelos: **Plataforma (MP)** y **Aplicaciones (MA)**. Cada aplicación sigue su propio ciclo de 5 etapas.

### 12.1. Vista unificada para dirección

Si alguien pregunta "¿cuándo está listo SEO Copilot?", la respuesta depende de MP1 + MA1 completos. Fechas estimadas conservadoras asumiendo dedicación del equipo actual (4 personas parcialmente dedicadas) + sponsor en dirección:

| Resultado visible | Dependencias | Estimación |
|-------------------|--------------|------------|
| M0 Discovery completado | — | 4 semanas |
| Primera aplicación en piloto | MP1 + MA1 piloted | ~16 semanas desde arranque |
| Primera aplicación live en producción | MP1 + MA1 live | ~24 semanas |
| Segunda aplicación live | MP2 + MA2 live | ~36 semanas |
| Plataforma madura con 3-4 aplicaciones live | MP3 + MA3/MA4 live | ~52 semanas (12 meses) |

### 12.2. Carril Plataforma (MP)

**MP0 — Discovery técnico (4 semanas, solapado con cohorte editorial).**
- Conversaciones con equipo tech de EC.
- Validar integración B, contratos de eventos, stack.
- Decidir dependencias clave (RabbitMQ vs webhook, auth, almacenamiento audio).
- Entregable: ADR 0001.

**MP1 — Fundaciones (8 semanas).**
- Scaffold Next.js + Carbon + Supabase.
- Motor mínimo: carril runtime, guardarraíles G1/G2/G4 esqueléticos, G3 con validación estructural.
- Catálogo inicial de slots: los 9 de FIFE v0 + los nuevos que necesite la primera aplicación.
- Capa de datos: modelo abstracto, herramientas genéricas (6), `llm_call`.
- Primer adaptador de fuente editorial (probablemente editorial-service).
- Integración con EC: cliente RabbitMQ o webhook receiver + primera API pública v1.
- Observabilidad baseline: logs estructurados + métricas de operación.
- Deploy a staging.

**MP2 — Motor completo (6 semanas).**
- Agente libre operativo con G1-G4 maduros.
- G3 con validación semántica + reparación.
- Supabase Realtime integrado para slots live.
- Servicio live-refresh.
- Second adaptor de fuente (dependiente de qué aplicación vaya primero en MA).
- Tests de integración ≥90% en motor y guardarraíles.

**MP3 — Producción y observabilidad (6 semanas).**
- Deploy a producción con SLA definido.
- Dashboard de observabilidad: coste por operación, latencia por carril, tasa de aprobación por aplicación.
- Alertas operacionales (presupuesto, fallos, slots desactualizados).
- RLS refinado y permisos editoriales.
- Documentación técnica completa.

**MP4 — Apertura a aplicaciones paralelas (4 semanas, puede solapar con MA).**
- Refactor si hace falta para soportar múltiples aplicaciones concurrentes sin acoplamiento.
- API pública v1 estabilizada.
- Capacidad de añadir aplicaciones nuevas sin tocar motor (solo configuración + carriles propios).

### 12.3. Carril Aplicaciones (MA)

**MA0 — Discovery editorial (4 semanas, paralelo con MP0).**
- 5 conversaciones editoriales según guión.
- Ficha de dueño firmada por aplicación priorizada.
- Entregable: ADR 0001 con GO/PIVOTAR/NO-GO.

**MA1 — Primera aplicación: declared → live (~24 semanas).**
- Aplicación elegida en MA0 (probable SEO Copilot, a confirmar).
- Pasa por sus 5 etapas: validated (tras M0) → built (tras MP1) → piloted (1 sección, 4 semanas) → live (rollout).
- Criterio de éxito: ahorro real medido + tasa aprobación >50%.

**MA2 — Segunda aplicación: declared → live (~12 semanas desde inicio de MA2).**
- Segunda aplicación validada. Arranca cuando MA1 esté en piloted o live.
- Mismo ciclo de 5 etapas.
- Valida que la plataforma *es* plataforma: añadir la segunda aplicación cuesta significativamente menos que la primera.

**MA3, MA4 — Aplicaciones sucesivas.**
- Se abren conforme las anteriores estén live y haya capacidad del equipo.
- Cada una sigue ciclo de 5 etapas con su dueño.

**Coverage Hub** queda en carril propio semi-paralelo a MA, porque el Mundial 2026 arranca el 14 de junio y tiene fecha dura. La estrategia será ajustada en MP0/MA0: probablemente Coverage Hub llega a `built` antes del Mundial usando los prototipos del hackathon como punto de partida, y pasa a `piloted` durante el torneo. Si MP1 no está listo a tiempo, Coverage Hub se construye en una rama con acuerdo explícito de integrar cuando la plataforma base esté.

### 12.4. Mapa de dependencias

- MA1 validated ← MA0 completo.
- MA1 built ← MP1 completo + adaptador editorial-service listo.
- MA1 piloted ← MA1 built + métricas de observabilidad (de MP2 o MP3 parcial).
- MA1 live ← MA1 piloted con criterios de éxito alcanzados.
- MA2 validated ← MA0 completo (ya identificó segundo dueño).
- MA2 built ← MP2 completo + adaptador específico de la aplicación.
- Coverage Hub built ← Mundial 2026 (deadline externo duro).

---

## 13. Modelo económico

Modelo mixto: rangos razonables con las cantidades concretas pendientes de cerrar en M0.

### 13.1. Coste operacional por componente

**LLM (Anthropic API):**
- SEO Copilot: ~€0.01-0.05 por sugerencia. Con volumen estimado de ~40-80 artículos/día: ~€10-120/mes. `[volumen a validar en M0]`.
- Newsletter Generator: ~€0.10-0.30 por newsletter. Con volumen estimado de 1-5 newsletters/día: ~€3-45/mes.
- Transcriptor Editorial: Whisper ~€0.006/min + LLM para estructurar (~€0.05-0.15 por entrevista). Con ~5-10 entrevistas/semana: ~€15-60/mes.
- Distribuidor Multicanal: ~€0.02-0.08 por artículo × canales. Con 40-80 artículos × 3-4 canales: ~€60-500/mes.
- Fact-check Asistido: variable según complejidad, posiblemente alto si usa agente libre. ~€0.10-1.00 por artículo. `[uso real a validar en M0]`.
- Coverage Hub: ~€0.50-2.00 por pieza del agente libre + coste de refresh. Con volumen del Mundial: ~€50-500/mes.

**Infraestructura:**
- Vercel (Next.js): ~€20-100/mes según tráfico.
- Supabase: ~€25-200/mes según almacenamiento y realtime.
- Almacenamiento audio (Transcriptor): a decidir en M0, probablemente ~€10-50/mes.

**Observabilidad:** Vercel + logging propio ~€0-50/mes (depende de volumen).

**Total estimado con 3-4 aplicaciones live:** ~€200-1500/mes en funcionamiento normal. Con picos (Mundial, elecciones) puede subir un 30-50%.

### 13.2. Coste de personas

**Durante los 12 meses del diseño:** no se estima aquí porque depende de asignación interna de EC. La propuesta estratégica debe cubrir esta parte con dirección.

### 13.3. Valor esperado (del ciclo virtuoso)

De la propuesta estratégica: 2-3 periodistas a tiempo completo liberados → 2 investigaciones adicionales/mes al nivel "Rubiales" → +5-10% suscripciones/año → +€500K-1M/año.

Los números del ciclo virtuoso son los de la propuesta y se conservan. La tesis de negocio se vende con ellos, no con el coste de plataforma.

### 13.4. Ratio

Con ~€1000/mes de plataforma funcionando y ~€500K-1M/año de ingreso adicional estimado, el ratio es ~40× a ~80×. Incluso dividiendo el ingreso estimado por 10 (escepticismo editorial saludable), el ratio sigue siendo favorable.

---

## 14. Riesgos y mitigaciones

**R1 — Sin sponsor en dirección, el proyecto muere entre los meses 3-6.** MITIGADO. Sponsor identificado por Alin (detalle confidencial, no en el doc).
- Mitigación adicional: reportes mensuales al sponsor con métricas de M0 → MP1 → MP2. Visibilidad continua.

**R2 — Alin como single point of failure técnico.** ALTO.
- Mitigación: al cierre de cada mes, un miembro distinto del equipo (Alin, Javi, Miró, Laura, y futuros) hace pair programming sobre un componente del motor durante medio día, rotando. Objetivo: que al menos dos personas puedan arrancar desde el design doc si Alin no está.
- Mitigación complementaria: documentación de arquitectura viva en `docs/` (no solo design doc, también runbooks operacionales).

**R3 — Integración B añade latencia humana no presupuestada.** MEDIO.
- Mitigación: MP0 reserva 1-2 conversaciones con equipo tech de EC para acordar contratos y ritmo. Si el equipo tech está saturado, el proyecto negocia con sponsor un slot mínimo recurrente (ej. 1 revisión/semana).

**R4 — Discovery devuelve NO-GO.** MEDIO.
- Mitigación: si M0 devuelve NO-GO para SEO Copilot pero GO para otra aplicación, se pivota. Si devuelve NO-GO generalizado (resistencia a IA), se reduce alcance a Coverage Hub solo (que ya tiene caso independiente) y se archiva el resto hasta que el clima cambie.

**R5 — Stack TypeScript/Next.js rechazado por equipo tech de EC.** MEDIO.
- Mitigación: en MP0 se presenta el stack con los argumentos técnicos (paridad de coste de contratación, ecosistema Anthropic, Server Components para SSR). Si hay rechazo definitivo, ADR documenta la decisión y el proyecto considera PHP/Symfony (costoso: renegocia todo).

**R6 — La tesis "IA → investigación" no se materializa.** ALTO, no técnico.
- Mitigación: este riesgo es del sponsor, no de ingeniería. Lo que ingeniería sí puede hacer es medir obsesivamente las horas liberadas reales (telemetría en cada aplicación) y reportar a sponsor. Si las horas liberadas no se traducen en investigación adicional, es señal temprana de que la tesis se rompe, y se puede revisar antes de haber invertido los 12 meses completos.

---

## 15. Decisiones abiertas para ADR posterior

- **ADR-0001 (inmediato, al cierre de M0):** resultados del discovery y primer producto priorizado.
- **ADR-0002:** estrategia de prompt caching de Anthropic (sí/no, TTLs, invalidación).
- **ADR-0003:** política de retención de traces y operations (¿cuánto tiempo guardamos logs?).
- **ADR-0004:** estrategia de i18n si algún día Caliope-Next cruza idiomas.
- **ADR-0005:** elección de fuente electoral para Coverage Hub si aplica (cobertura Elecciones 2027).
- **ADR-0006:** política de datos personales y gobernanza de IA (alineada con políticas de EC y GDPR).

---

## 16. Trazabilidad de decisiones

Decisiones tomadas en la segunda sesión de Brainstorming Superpowers (16 abril 2026):

| # | Decisión | Elección |
|---|----------|----------|
| 1 | Corazón del proyecto | B — La plataforma de IA editorial |
| 2 | Sabor de B | B.2 — Con discovery obligatorio delante |
| 3 | Forma de la plataforma | C — Orquestación configurable con agentes |
| 4 | Resolución de la inconsistencia | R1 — Unificar con FIFE (plataforma-madre) |
| 5 | Principios rectores adicionales | N2 + N3 (dueño editorial + evolución por productos) |
| 6 | Catálogo de aplicaciones | Las 6 con ficha de arquitectura de sistema (lectura L2) |
| 7 | Ciclo de vida de aplicación | 5 etapas (declared → validated → built → piloted → live) |
| 8 | Integración con stack de EC | B — Subsistema con API clara |
| 9 | Discovery M0 | C — Dos cohortes paralelas (editorial + técnica) |
| 10 | Milestones | B — Dos carriles paralelos (plataforma + aplicaciones) |
| 11 | Modelo económico | Mixto B+C (rangos + cantidades pendientes) |
| 12 | Nombre de la plataforma | Caliope-Next (deliberado, conociendo la colisión con UE) |

Decisiones heredadas del motor diseñado en FIFE v0 y conservadas:

| # | Decisión heredada | Elección |
|---|-------------------|----------|
| H1 | Forma del pipeline | Agente-planificador con fallback a carriles |
| H2 | Qué es una plantilla | Tres niveles (Componente / Slot / Plantilla) |
| H3 | Guardarraíles en MVP | Los 4 desde el día uno |
| H4 | context.md por cobertura | Híbrido: BD manda, export/import a .md |
| H5 | Catálogo de herramientas | Genéricas + atajos específicos |
| H6 | Persistencia de piezas | Snapshot + slots live/frozen |
| H7 | Framework | Next.js App Router |
| H8 | BD | Supabase |
| H9 | Cliente LLM | Anthropic SDK + Vercel AI SDK |

---

## 17. Relación con FIFE v0

El design doc anterior `2026-04-16-fife-v0-coverage-hub-superseded.md` sigue siendo una referencia técnica válida para:

- El diseño detallado del motor (carriles, agente libre, guardarraíles, validación).
- El diseño del modelo abstracto de datos.
- Las herramientas genéricas y atajos específicos.
- Los slots originales (los 9 del catálogo inicial).
- Las convenciones de contratos estables.

Lo que cambia respecto a FIFE v0:

- **Nombre y alcance:** FIFE-v0 era "plataforma para coberturas especiales". Caliope-Next es "plataforma de IA editorial completa de EC", y Coverage Hub es una aplicación dentro.
- **Vocabulario:** aparecen los conceptos de Aplicación y Ciclo de vida de 5 etapas.
- **Alcance de datos:** el modelo abstracto no es solo para coberturas deportivas/electorales; ahora representa también el diario editorial (artículos, secciones, autoría, métricas SEO).
- **Integración:** FIFE v0 no contemplaba integración con EC más allá de CMS genérico. Caliope-Next formaliza esa integración como contratos de eventos y API versionada.
- **Milestones:** FIFE v0 tenía M1-M4 de 16 semanas. Caliope-Next tiene dos carriles (MP + MA) de 12 meses, con Coverage Hub como sub-caso especial por el deadline del Mundial.

**No se descarta ningún diseño de FIFE v0.** Todo se absorbe o se conserva. El documento archivado se lee antes que este para tener el detalle de motor/datos.

---

## 18. Próximos pasos

1. **Revisar este design doc con el sponsor** antes de comunicarlo al resto del equipo. Ajustar si es necesario.
2. **Compartir con el equipo** (Alin, Javi, Miró, Laura) y con el equipo tech de EC. Recoger feedback.
3. **Arrancar MP0 y MA0 en paralelo:** primeras conversaciones del discovery editorial + técnico.
4. Al cierre de M0, **emitir ADR-0001** con resultados y decisiones cerradas, y commit de actualización del design doc con las secciones `[a validar en M0]` resueltas.
5. Tras aprobación, **pasar al skill `writing-plans` de Superpowers** para convertir MP1 + MA1 en un plan de implementación task-by-task.
6. Arrancar construcción en modo TDD estricto.


