# FIFE v0 — Coverage Hub (SUPERSEDED)

> **⚠️ Documento archivado.** Este design doc corresponde a una versión
> anterior del proyecto en la que FIFE era una plataforma específica
> para coberturas especiales (hub del Mundial 2026). Tras una segunda
> sesión de brainstorming ampliando el alcance a una plataforma de IA
> editorial completa para El Confidencial, **FIFE pasa a ser el nombre
> de la plataforma entera**, y el hub de coberturas especiales se
> convierte en una de las aplicaciones que corren sobre ella (llamado
> internamente "Coverage Hub").
>
> El design doc vigente vive en el archivo más reciente dentro de
> `docs/plans/`. Este documento se conserva para trazabilidad: el
> diseño del motor (carriles, agente libre, plantillas, slots,
> guardarraíles, modelo abstracto de datos) se ha absorbido en el
> nuevo diseño y sigue siendo válido como referencia técnica de esa
> capa.
>
> **Fecha de archivo:** 16 de abril de 2026
> **Razón:** ampliación de alcance (ver ADR-0001 cuando exista)

---

# FIFE — Design Document

**Fecha:** 16 de abril de 2026
**Autoría:** Alex (Razvan) + Claude (brainstorming sesión Superpowers)
**Estado:** Borrador en revisión

---

## 1. Visión

FIFE es un wrapper editorial sobre modelos de lenguaje grande que convierte
prompts en piezas editoriales enriquecidas, listas para que la redacción
de El Confidencial las revise, apruebe y publique.

El producto no es un hub del Mundial 2026. El producto es una **plataforma**
que permite montar coberturas especiales (mundial, elecciones, JJOO, Oscars,
cualquier evento recurrente) sobre una infraestructura común: un motor de
pipeline con dos modos de ejecución, una librería de plantillas con slots
reutilizables, y una capa de datos con herramientas genéricas. El Mundial
2026 es la primera cobertura que monta sobre esa plataforma, no la
plataforma misma.

## 2. Principios rectores

**P1. Control editorial explícito.** La redacción siempre decide. El agente
sugiere, compone y genera; no firma, no tonifica, no publica solo. Donde
hay una decisión editorial, hay un humano en el lazo.

**P2. Reutilización por contrato, no por copy-paste.** La infraestructura
sobrevive a la cobertura. Cuando cierre el Mundial, las plantillas, los
slots, las herramientas de datos y los componentes están disponibles para
la siguiente. La reutilización se garantiza por contratos estables (schema
de slot), no por código duplicado.

**P3. Datos primero, render después.** El pipeline produce estructuras de
datos conformes a contratos de slot. El render es un detalle que los
componentes resuelven. Cambiar el look visual no debe tocar el motor.
Cambiar el motor no debe romper piezas ya renderizadas.

**P4. Guardarraíles como ley, capacidad emergente como feature.** El agente
libre puede sorprender con ángulos que nadie programó, y eso es deseable.
Pero opera siempre dentro de un perímetro explícito (fuentes, herramientas,
presupuesto, validación de salida). La libertad del agente no es falta de
control; es una forma específica de control.

**P5. Trazabilidad total.** Cada pieza publicada guarda: prompt original,
carril usado (o "agente libre"), plantilla elegida, fuentes consultadas,
timestamps, autor humano que aprobó. Nada es mágico. Todo es auditable.

---

## 3. Arquitectura conceptual

FIFE se organiza en cinco conceptos con nombres, responsabilidades y
fronteras estables. El vocabulario es deliberadamente pequeño — cinco
nombres, nada más — para que el equipo, la redacción y la documentación
los usen igual.

### 3.1. Los cinco conceptos

**Cobertura.** Instancia editorial con su propio contexto, fuentes
autorizadas, plantillas habilitadas y piezas producidas. Ejemplos:
"Mundial 2026", "Elecciones Generales 2027". Una cobertura tiene ciclo
de vida (borrador, activa, cerrada, archivada). El contexto de una
cobertura es la configuración del motor cuando opera dentro de ella.

**Pieza.** Resultado de pasar un prompt por el motor, aprobado por la
redacción, persistido con identidad propia. Una pieza pertenece a una
cobertura, usa una plantilla, rellena un conjunto de slots. Tiene
autor humano de aprobación, timestamp, URL propia si se publica como
satélite.

**Plantilla** (template en código). Layout editorial con nombre humano
y un conjunto ordenado de slots. Es lo que la redacción elige al generar
una pieza. Ejemplos: "Hub de evento" (5 slots), "Perfil de país" (4
slots), "Duelo" (3 slots). Una plantilla es agnóstica de cobertura:
"Perfil de país" sirve igual para Bulgaria en un contexto económico que
para Curazao en un contexto deportivo.

**Slot.** Hueco con contrato de datos dentro de una plantilla. El slot
define qué forma tienen los datos que van dentro ("comparativa numérica
con hasta 8 items y una unidad común"), cómo se renderiza por defecto
(qué componente de la librería lo pinta), y si es `live` o `frozen`. Los
slots son la unidad de reutilización: un mismo slot sirve en muchas
plantillas.

**Componente.** Ladrillo visual de la librería (`@carbon/react` +
`@carbon/charts-react` + componentes propios de FIFE). Recibe datos
estructurados conformes a un contrato y pinta. No sabe nada del motor,
de las coberturas, ni de los prompts. Reemplazable.

### 3.2. Relaciones

```
Cobertura 1 ─── * Pieza
Pieza    * ─── 1 Plantilla
Plantilla 1 ─── * Slot (ordenados)
Slot     * ─── 1..* Componente (el default + alternativas)
```

Una cobertura tiene muchas piezas; una pieza usa una plantilla; una
plantilla tiene varios slots ordenados; un slot tiene uno o varios
componentes candidatos para renderizarlo (uno de ellos es el default,
los otros son alternativas que la redacción puede elegir).

### 3.3. Las tres capas del sistema

```
┌─────────────────────────────────────────┐
│  UI Editorial (Next.js + Carbon React)  │
│  - Lista de coberturas                  │
│  - Generador de piezas                  │
│  - Editor / aprobador de piezas         │
│  - Hub público (render de coberturas)   │
└─────────────────────────────────────────┘
                    ↑
┌─────────────────────────────────────────┐
│  Motor de Pipeline                      │
│  - Carriles (pipelines predefinidos)    │
│  - Agente libre (con guardarraíles)     │
│  - Registro de plantillas y slots       │
│  - Validación de salida                 │
└─────────────────────────────────────────┘
                    ↑
┌─────────────────────────────────────────┐
│  Capa de Datos                          │
│  - Modelo de entidades abstracto        │
│  - Herramientas genéricas + atajos      │
│  - Adaptadores de fuentes externas      │
│  - Supabase (Postgres) persistente      │
│  - Servicio de datos vivos (refresca)   │
└─────────────────────────────────────────┘
```

La UI habla con el motor. El motor habla con la capa de datos. La capa
de datos habla con fuentes externas. Nunca al revés. Las tres capas se
pueden testar y desplegar de forma independiente, aunque en el MVP
viven en el mismo deploy de Next.js.

---

## 4. Motor de pipeline

El motor es el corazón de FIFE. Recibe una petición (prompt + cobertura +
modo de ejecución elegido por la redacción) y produce una pieza candidata
a aprobación. Tiene dos modos: carriles y agente libre.

### 4.1. Contrato de entrada y salida

**Entrada (`PipelineRequest`):**

```
{
  coverageId:   uuid,                 // cobertura activa
  prompt:       string,               // lo que escribió la redacción
  mode:         "rail" | "free",      // elegido explícitamente
  railId?:      string,               // requerido si mode = rail
  authorId:     uuid,                 // quién pidió
  constraints?: { maxTurns?, maxCost? } // override del default
}
```

**Salida (`PipelineResult`):**

```
{
  templateId:   string,               // plantilla elegida
  slots:        Slot[],               // datos que rellenan la plantilla
  trace: {
    mode, railId?, turns, toolCalls,
    sources, tokensUsed, costEur, durationMs
  },
  warnings:     string[],             // validaciones no bloqueantes
  draftId:      uuid                  // borrador en BD, todavía no aprobado
}
```

Ambos contratos son estables y versionados. Cualquier cambio
retrocompatible o no se documenta en el changelog del motor.

### 4.2. Modo Carril

Un carril es un pipeline predefinido. Tiene nombre humano
(`perfil_pais`, `duelo`, `hub_evento`), descripción corta para la UI,
y una secuencia fija de pasos. Cada paso es una función determinista
que recibe el estado acumulado y lo enriquece.

Ejemplo anotado (`perfil_pais`):

1. Extraer entidad-país del prompt (llamada LLM corta).
2. `query_entity(tipo: "pais", id: resultado_paso_1)`.
3. Recopilar indicadores (PIB, población, superficie, indicadores
   sectoriales según configuración del carril).
4. `compare_entities` contra media regional o referencia configurada.
5. Generar narrativa corta por slot (llamada LLM, prompt templado).
6. Validar contra contrato de plantilla `perfil_pais`.
7. Devolver `PipelineResult`.

Cada paso es una función TypeScript pura (o pura módulo I/O declarada).
Testeable individualmente. Los pasos no conocen la cobertura; reciben
el contexto por parámetro.

**Añadir un carril nuevo = escribir una función de N pasos + registrarlo
en el catálogo.** Sin tocar el resto del motor.

### 4.3. Modo Agente libre

El agente libre es un bucle de razonamiento con herramientas. Recibe
el prompt, el contexto de cobertura (fuentes autorizadas + plantillas
habilitadas + presupuesto) y una instrucción de sistema:

> Eres el agente detective de FIFE. Tu objetivo es producir una pieza
> editorial conforme a una de las plantillas disponibles. Puedes usar
> las herramientas listadas. Debes operar dentro de las fuentes
> autorizadas. Cuando tengas suficientes datos, elige una plantilla y
> rellena sus slots. Detente cuando el resultado cumpla el contrato de
> la plantilla.

Implementación: Anthropic SDK con `tool_use`. Bucle `while` que procesa
bloques `tool_use` hasta que el modelo devuelve un mensaje final con
la estructura `{templateId, slots}`. Cada turno se registra en el
trace.

### 4.4. Guardarraíles

Los cuatro, desde el día uno, esqueléticos y después refinables.

**G1 — Perímetro de fuentes.** La cobertura declara `authorizedSources:
string[]`. Las herramientas atómicas leen esa lista del contexto y
rechazan consultas a fuentes fuera de ella. Error explícito, no silencioso.

**G2 — Perímetro de herramientas.** La cobertura declara
`enabledTools: string[]`. El agente libre solo ve en su `tools` array
las herramientas habilitadas. Un carril solo puede invocar las
habilitadas (runtime check en el bus de herramientas).

**G3 — Validación de salida.** Antes de devolver `PipelineResult`, la
pieza se valida contra el JSON Schema de la plantilla elegida:
- Todos los slots requeridos presentes.
- Cada slot conforme a su contrato.
- Fuentes citadas en slots que exigen atribución.
- Unidades presentes donde el contrato las pide.

Si falla, el motor reintenta (en modo agente: un turno más con
feedback; en modo carril: paso de reparación predefinido). Si
vuelve a fallar, error al usuario con diagnóstico.

**G4 — Presupuesto de razonamiento.** Límites duros por petición:
`maxTurns` (default 15), `maxTokensIn` + `maxTokensOut` (defaults por
modelo), `maxDurationMs` (default 120s). Si se superan, aborto con
trace completo para auditoría. Configurable por cobertura y por carril.

### 4.5. Registro de plantillas y slots

Plantillas y slots viven en BD (tabla `templates`, tabla `slot_schemas`).
Cargados en memoria al arrancar el motor, hot-reloaded cuando se
modifican (desarrollo) o tras deploy (producción). La validación G3
usa estos schemas.

Los slots son el punto de reutilización. Catálogo inicial mínimo para
M1:

- `identity_header` — cabecera con nombre, bandera/logo, tags.
- `numeric_facts` — ficha de hasta 6 métricas con unidad.
- `numeric_comparison` — comparativa entre 2-8 entidades, métrica común.
- `ranking` — lista ordenada con hasta 20 items.
- `live_score` — resultado en vivo, slot `live` por default.
- `standings_table` — tabla de clasificación, slot `live` por default.
- `head_to_head` — duelo entre 2 entidades con métricas espejo.
- `insight` — hallazgo editorial con texto, fuentes y dato destacado.
- `news_feed` — feed de piezas relacionadas, slot `live` por default.

Nuevos slots se añaden cuando surge un patrón que no encaja. Regla:
antes de añadir un slot nuevo, intentar reutilizar uno existente.

---

## 5. Capa de datos

La capa de datos es el único punto del sistema que habla con fuentes
externas (APIs públicas, BD de terceros, archivos). El motor nunca
llama a una API externa directamente. Siempre pasa por una herramienta.

### 5.1. Modelo de entidades abstracto

El modelo de datos de FIFE no es "schema del mundial". Es un modelo
abstracto sobre el que todas las coberturas se expresan:

```
Entidad      (id, tipo, nombre, metadata jsonb)
Métrica      (entidad_id, clave, valor, unidad, timestamp, fuente)
Relación     (entidad_a, entidad_b, tipo, metadata)
Evento       (id, tipo, timestamp, entidades_implicadas[], metadata)
```

Ejemplos de cómo se expresa el Mundial en este modelo:
- Una selección es una Entidad de tipo `equipo_nacional`.
- Un jugador es Entidad tipo `jugador`; tiene Relaciones `representa_a`
  con un `equipo_nacional` y `nacido_en` con un país.
- "Población" o "PIB" son Métricas de la Entidad país.
- Un partido es un Evento de tipo `partido` que implica dos equipos.
- Una sede es Entidad tipo `estadio`, relacionada con país por
  `ubicado_en`, con métrica `zona_horaria`.

Y cómo se expresa la cobertura electoral:
- Una circunscripción es Entidad de tipo `circunscripcion`.
- Un candidato es Entidad `candidato` con Relaciones `se_presenta_en`
  con circunscripción y `afiliado_a` con partido.
- "Participación" o "escaños" son Métricas.
- Un debate es Evento; los resultados, también.

**La misma tabla de Métricas guarda el PIB de Bulgaria, los goles de
Yamal y los escaños del PSOE.** Esto es lo que permite que las
herramientas sean genéricas.

### 5.2. Herramientas genéricas (capa baja)

Superficie mínima de herramientas, todas operando sobre el modelo
abstracto:

```
query_entity(tipo, id | filtros) → Entidad | Entidad[]
query_metric(entidad_id, clave?, rango_temporal?) → Métrica[]
compare_metric(entidades[], clave, opciones) → ComparisonResult
list_events(tipo, filtros, rango_temporal) → Evento[]
query_relation(entidad_id, tipo_relacion?) → Relación[]
web_lookup(url, selector?) → Snapshot (solo fuentes autorizadas)
```

Estas son las únicas que el agente libre ve por default. Toda
operación más compleja se compone con estas.

### 5.3. Atajos específicos (capa alta)

Los atajos son composiciones con nombre de dominio. Cristalizan cuando
un patrón se repite en carriles o en el uso del agente. Ejemplos
iniciales para Mundial:

```
get_schedule(equipo_id)
  = list_events(tipo: "partido",
                filtro: { implica: equipo_id })

get_standings(grupo_id)
  = query_entity(tipo: "equipo_nacional", filtro: { grupo_id })
    .then(equipos → ordenar por métricas "puntos", "diferencia_goles")

query_players(seleccion_id, filtros?)
  = query_relation(seleccion_id, tipo: "representa_a")
    .then(relaciones → query_entity tipo:"jugador" + filtros)
```

**Regla dura: un atajo es siempre composición de herramientas
genéricas, nunca implementación independiente.** Eso garantiza que
capa alta y baja nunca se desincronizan.

### 5.4. Adaptadores de fuentes

Cada fuente externa (FIFA API, Banco Mundial, TimeZoneDB, Transfermarkt,
API electoral, etc.) tiene un adaptador en `lib/data/sources/<nombre>/`.
Responsabilidad del adaptador:

- Autenticación, rate limiting, retry.
- Traducir la respuesta cruda al modelo abstracto (Entidades, Métricas,
  Relaciones, Eventos).
- Declarar un "mapa de capacidades": qué tipos de entidad sirve, qué
  métricas, con qué frescura.

Los adaptadores son plug-in. Añadir una fuente = añadir una carpeta +
registrarla en el catálogo. Ni el motor ni las herramientas cambian.

### 5.5. Actualización de datos vivos

No es un "agente". Es un servicio (`lib/live-refresh/`) que corre
periódicamente. Su trabajo:

1. Listar todos los slots `live` de piezas publicadas.
2. Para cada uno, invocar el adaptador que corresponde para refrescar
   las métricas implicadas.
3. Persistir la nueva versión de los datos con su timestamp.
4. Emitir evento de Supabase Realtime que la UI escucha para
   re-renderizar en caliente.

Cada tipo de slot declara su política de refresco en su contrato:

- `live_score`: cada 30s mientras el evento está en curso.
- `standings_table`: cada 15m durante la jornada.
- `news_feed`: cada 5m.
- `numeric_facts` (cuando se marque live): cada 24h.

Si una fuente falla, se conserva el último valor conocido y el slot
se marca visualmente como "desactualizado" con timestamp.

### 5.6. Persistencia (Supabase)

Tablas principales (nombres finales pueden cambiar en design DB):

```
coverages           cobertura, estado, contexto jsonb
templates           plantillas disponibles
slot_schemas        contratos de slot
pieces              piezas aprobadas, borradores
entities            modelo abstracto: entidades
metrics             modelo abstracto: métricas (mucho volumen)
relations           modelo abstracto: relaciones
events              modelo abstracto: eventos temporales
sources             catálogo de fuentes con capacidades
traces              logs de ejecución de pipeline
authorizations      qué puede hacer quién (RLS)
```

Migraciones versionadas en `supabase/migrations/` en el repo. Todas las
mutaciones pasan por funciones del backend (Next API routes). El
frontend lee vía Supabase client con RLS restrictivo; no escribe
directamente.

---

## 6. Stack técnico

**Frontend + backend:** Next.js 15 (App Router) en TypeScript estricto.
Un solo repo, un solo deploy, separación por carpetas.

**UI:** `@carbon/react` para componentes, `@carbon/charts-react` para
visualizaciones, IBM Plex Sans + IBM Plex Mono como tipografía (ya
validado en el prototipo HTML). Componentes propios de FIFE (no Carbon)
viven en `components/fife/`.

**Base de datos:** Supabase (Postgres + Realtime + Auth + RLS).
Migraciones SQL planas en `supabase/migrations/`, versionadas en git.

**Acceso a BD:** Drizzle ORM con schema colocalizado (`db/schema.ts`).
Tipos TypeScript generados desde el schema. Queries SQL-first, nada de
magia de runtime.

**Cliente LLM:** `@anthropic-ai/sdk` oficial para el agente libre y
los pasos de carril que llaman al LLM. `ai` (Vercel AI SDK) para la
capa de streaming al frontend (`streamUI`, `useChat`). Modelo por
default: Claude Sonnet 4 (`claude-sonnet-4-20250514`). Opus reservado
para tareas donde se justifique el coste.

**Testing:** Vitest para unitarios e integración del motor. Playwright
para end-to-end de flujos UI críticos. Los adaptadores de fuentes
tienen tests contra fixtures grabadas, no contra APIs en vivo.

**Observabilidad:** logging estructurado (pino) con `traceId` por
petición. Métricas básicas expuestas para dashboard interno: latencia
por carril, coste por pieza, tasa de aprobación.

**Deploy:** Vercel (alineado con Next). Supabase hosted. Variables de
entorno en `.env.local` para dev, secrets de Vercel para
staging/producción.

---

## 7. Estructura de repo

```
/
├── app/                          Next.js App Router
│   ├── (editorial)/              UI autenticada de redacción
│   │   ├── coverages/            Lista y detalle de coberturas
│   │   ├── generate/             Generador de piezas
│   │   └── pieces/[id]/          Editor y aprobador
│   ├── (public)/                 Hub y satélites públicos
│   │   ├── [coverage]/           Hub de una cobertura
│   │   └── p/[id]/               Satélite (pieza como URL propia)
│   └── api/                      Endpoints
│       ├── pipeline/             Ejecutar pipeline
│       ├── pieces/               CRUD de piezas
│       └── live-refresh/         Hook del refresco de datos vivos
│
├── lib/
│   ├── engine/                   Motor de pipeline
│   │   ├── rails/                Carriles (uno por archivo)
│   │   ├── free-agent/           Agente libre + tool bus
│   │   ├── guardrails/           G1-G4
│   │   └── validation/           G3 contra schemas
│   ├── data/                     Capa de datos
│   │   ├── tools/                Herramientas genéricas
│   │   ├── shortcuts/            Atajos específicos
│   │   └── sources/              Adaptadores de fuentes
│   │       ├── fifa/
│   │       ├── worldbank/
│   │       └── timezonedb/
│   ├── templates/                Definiciones de plantillas
│   ├── slots/                    Schemas de slot + renderers default
│   └── live-refresh/             Servicio de refresco
│
├── components/
│   ├── fife/                     Componentes propios
│   └── slots/                    Renderer por tipo de slot
│
├── db/
│   └── schema.ts                 Drizzle schema
│
├── supabase/
│   ├── migrations/
│   └── seed/                     Datos iniciales (coberturas de prueba)
│
├── docs/
│   ├── plans/                    Design docs y plans (Superpowers)
│   └── adr/                      Architectural Decision Records
│
└── tests/
    ├── unit/
    ├── integration/
    └── e2e/
```

---

## 8. Convenciones

**Commits.** Atómicos, un cambio lógico por commit, mensajes descriptivos
en imperativo presente ("Add live_score slot renderer", no "Added" ni
"Adding"). Push frecuente. Ninguna tarea se considera hecha hasta que
está commiteada y pusheada. (Esta convención es explícita porque el
autor la prioriza — y porque TDD-Superpowers la exige de facto.)

**TDD innegociable.** Todo código de motor, capa de datos, validación
y herramientas se escribe test-first. RED → verificar fallo correcto →
GREEN mínimo → REFACTOR. Sin excepciones. El código de UI puramente
visual queda fuera de esta regla (se cubre con e2e selectivo).

**ADRs para decisiones que cambian el diseño.** Cada decisión importante
que desvíe del design doc queda grabada en `docs/adr/NNNN-<slug>.md`
con contexto, decisión, alternativas consideradas y consecuencias.

**Contratos estables.** Los schemas de slot, el contrato del
`PipelineResult` y las firmas de herramientas son superficies públicas
del motor. Cambios retrocompatibles se documentan en el changelog del
motor. Cambios breaking requieren ADR y migración de piezas existentes.

---

## 9. Milestones

El alcance es C (MVP ambicioso), estructurado en cuatro milestones
verificables. Cada milestone se despliega y se usa antes de empezar el
siguiente. Esto no es "fases de trabajo"; es un producto que crece de
forma usable.

### M1 — El motor camina (semanas 1-4)

**Objetivo:** El motor genera una pieza end-to-end con un carril,
contra datos reales del Mundial 2026, validada y persistida.

**Scope:**

- Next.js scaffold con Carbon React funcionando.
- Supabase configurado, migraciones iniciales del modelo abstracto
  (entities, metrics, relations, events, coverages, templates,
  slot_schemas, pieces, traces).
- Catálogo inicial de 9 slots con sus contratos JSON Schema.
- Dos plantillas: `perfil_pais` y `hub_evento` (sin los bloques live
  aún).
- Herramientas genéricas: `query_entity`, `query_metric`,
  `compare_metric`, `list_events`, `query_relation`. Sin `web_lookup`.
- Un carril operativo: `perfil_pais`.
- Agente libre funcionando con G1 + G2. G3 esquelético (valida
  estructura, no semántica). G4 con defaults hardcoded.
- Adaptador Banco Mundial (más sencillo, datos estables, pocos
  endpoints).
- Seed con datos del Mundial 2026: selecciones, grupos, calendario.
- UI mínima: generador de piezas (prompt + selector de carril o
  "agente libre" + ejecutar), viewer del resultado, botón aprobar.
- Export de context.md desde la UI de cobertura.

**Criterio de aceptación:**

- Un redactor puede escribir "Perfil de España" en la UI, elegir el
  carril `perfil_pais`, y ver una pieza renderizada con datos reales
  del Banco Mundial en ≤30s.
- El mismo redactor puede escribir una petición distinta con modo
  "agente libre" y ver una pieza generada en ≤90s.
- Tests de integración del motor: 90%+ cubriendo los pasos del carril
  y los guardarraíles G1/G2.
- Deploy a staging. URL compartida con la redacción.

### M2 — El hub vive (semanas 5-8)

**Objetivo:** Los slots live funcionan. El hub del Mundial se puede
montar con los 5 bloques y se refresca solo.

**Scope:**

- Adaptador FIFA API (el adaptador duro, donde vive el dolor).
- Servicio `live-refresh` corriendo como cron (Vercel Cron o edge
  scheduled function).
- Slots `live_score`, `standings_table`, `news_feed` operativos con
  política de refresco.
- Supabase Realtime integrado: la UI escucha y re-renderiza sin
  recargar.
- Plantilla `hub_evento` completa con los 5 bloques.
- Carril nuevo: `duelo` (para los duelos de jugadores del bloque 3).
- Guardarraíl G3 maduro: validación semántica, reparación con máximo
  2 reintentos.
- Guardarraíl G4 configurable por cobertura.
- Observabilidad básica: dashboard interno con coste por pieza,
  latencia por carril, tasa de aprobación / edición / descarte.

**Criterio de aceptación:**

- El hub del Mundial en staging muestra los 5 bloques con datos reales
  y algunos actualizándose en vivo durante un partido de prueba (o
  simulado).
- La redacción aprueba al menos 10 piezas reales durante M2.
- Tasa de aprobación sin edición >40% (métrica de calidad del motor).

### M3 — Reutilización real (semanas 9-11)

**Objetivo:** Una segunda cobertura queda configurada y produce al
menos una pieza, demostrando que la plataforma no es "el hub del
Mundial con más capas".

**Scope:**

- Segunda cobertura creada: "Elecciones Generales 2027" (u otra a
  elegir con la redacción). Sin datos reales todavía; con datos
  sintéticos o seed mínimo.
- Adaptador de al menos una fuente electoral (o dummy).
- Plantillas nuevas o reutilizadas según convenga: `perfil_pais` ya
  sirve para "perfil de circunscripción", `duelo` para "candidato vs
  candidato". Si hace falta una plantilla nueva, se escribe.
- Satélites publicables: cada pieza aprobada tiene URL pública
  (`/p/[id]`), metadatos SEO, OpenGraph, schema.org.
- Import de context.md desde markdown (no solo export).
- Rutas dinámicas para hubs de cobertura (`/[coverage]`).

**Criterio de aceptación:**

- Un redactor puede escribir "Perfil de la circunscripción de Madrid"
  en la cobertura electoral y recibir una pieza usando la misma
  plantilla `perfil_pais` que se usó para Bulgaria en el Mundial.
- Una pieza aprobada es accesible en una URL pública con SEO correcto.
- No se escribió código específico de "elecciones" en el motor: solo
  configuración, datos y (a lo sumo) un carril nuevo.

### M4 — Plataforma editorial (semanas 12-16)

**Objetivo:** CMS-lite para que la redacción opere sin intervención
técnica, y métricas de calidad editorial accionables.

**Scope:**

- Editor de piezas aprobadas: editar textos, reemplazar datos de
  slots frozen, regenerar slot individual.
- Versionado de piezas: histórico de ediciones con diff.
- Permisos: redactor vs editor vs admin. RLS refinado.
- Panel de coberturas: crear, pausar, archivar. Editar contexto
  desde UI (fuentes autorizadas, plantillas habilitadas, presupuesto).
- Dashboard de métricas editoriales: qué carriles se usan más, qué
  plantillas, qué slots fallan más validación, qué prompts acaban en
  descarte, distribución de coste por cobertura.
- Alertas operacionales: presupuesto mensual de LLM, fallos de
  adaptadores, piezas con slots live desactualizados.
- Documentación de usuario para redacción.

**Criterio de aceptación:**

- La redacción puede crear una cobertura nueva, configurarla, y generar
  sus primeras piezas sin que un desarrollador toque el código.
- Dashboard en uso por la redacción jefe.

---

## 10. Fuera de alcance (roadmap, no MVP)

Para dejar explícito lo que NO se construye en M1-M4, evitando
expansión silenciosa del alcance:

- Personalización por lector (recomendaciones, seguimiento de temas).
- Agente conversacional cara al lector.
- Integración con el CMS de producción de El Confidencial.
- Marketplace de plantillas (que otros medios puedan aportar/usar).
- Generación de vídeo o audio.
- Traducción automática a otros idiomas.
- Detección proactiva de ángulos (el agente detective que "sugiere
  historias sin que se le pida"). Esto está en los docs originales
  pero se deja para v2: el motor ya puede hacerlo, pero la UI y el
  workflow editorial para gestionarlo requieren diseño dedicado.

---

## 11. Riesgos conocidos y mitigaciones

**R1 — Coste LLM más alto del estimado.** El agente libre puede costar
1-3€ por pieza. Mitigación: G4 (presupuesto duro), dashboard de coste
en M2, revisión semanal del ratio coste/valor en M3+.

**R2 — La FIFA API no se comporta como esperamos.** Alto riesgo en M2.
Mitigación: empezar M2 con un spike de 3-5 días solo para probar la
FIFA API, antes de escribir el adaptador. Si es inviable, pivotar a
otra fuente (SofaScore, datasets de Kaggle).

**R3 — El modelo abstracto no escala a coberturas muy distintas.**
Alto riesgo en M3. Mitigación: la segunda cobertura se elige
deliberadamente distinta del Mundial (elecciones en vez de otro
torneo). Si la abstracción no aguanta, se documenta ADR y se
refactoriza antes de M4.

**R4 — El modo "agente libre" se queda infrautilizado porque los
carriles cubren casi todo.** No es un riesgo técnico, es de producto.
Mitigación: métrica en dashboard de M2 sobre uso agente libre vs
carriles, decidir en M4 si mantiene sentido o se retira.

**R5 — TDD estricto ralentiza la velocidad percibida en M1.** Real pero
temporal. Mitigación: aceptarlo. En M2 se paga con creces porque los
tests de M1 evitan regresiones. Este es un principio no negociable del
proyecto.

---

## 12. Decisiones abiertas para ADR posterior

- Estrategia concreta de caché del LLM (prompt caching de Anthropic
  sí/no, TTLs, invalidación).
- Estrategia de i18n (si el producto va más allá del español alguna vez).
- Elección final de fuente electoral para M3.
- Política de retención de traces (¿cuánto tiempo guardamos logs de
  cada ejecución del pipeline?).

---

## 13. Trazabilidad de decisiones

Este design doc se construyó mediante el skill de Brainstorming de
Superpowers, en una sesión con las siguientes decisiones clave tomadas:

| # | Decisión | Elección |
|---|----------|----------|
| 1 | Corazón del producto | Wrapper/pipeline con plantillas (no "el hub") |
| 2 | Forma del pipeline | B — Agente-planificador |
| 3 | Sabor de B | Con fallback a carriles |
| 4 | Quién elige el modo | La redacción, explícitamente |
| 5 | Qué es una plantilla | Tres niveles: Componente / Slot / Plantilla |
| 6 | Guardarraíles en MVP | Los 4 desde el día uno |
| 7 | context.md por cobertura | Híbrido: BD manda, export/import a .md |
| 8 | Catálogo de herramientas | Genéricas + atajos específicos |
| 9 | Persistencia de piezas | Snapshot + slots live/frozen |
| 10 | Framework | Next.js App Router |
| 11 | Backend | Node/TS en el mismo Next |
| 12 | BD | Supabase |
| 13 | Cliente LLM | Anthropic SDK + Vercel AI SDK |
| 14 | Alcance | C ambicioso con milestones M1-M4 |
| 15 | Vocabulario | Cobertura, Pieza, Plantilla/Template, Slot, Componente |

---

## 14. Próximos pasos

1. Revisar este design doc con el equipo (Alin, Javi, Miró, Laura) y
   con la redacción. Incorporar feedback antes de mover a implementación.
2. Una vez aprobado, pasar al skill `writing-plans` de Superpowers para
   convertir M1 en un plan de implementación task-by-task.
3. Configurar el entorno (git worktree, Next scaffold, Supabase
   project) según `writing-plans` y `using-git-worktrees`.
4. Empezar M1 en modo TDD estricto.
