# FIFE — Arquitectura agent-native

**Documento técnico de referencia · Hackathon Abril 2026**

Arquitectura de FIFE mapeada a los principios de "Agent-native Architectures" (Dan Shipper & Claude, Every.to). Adaptada al contexto editorial de El Confidencial.

---

## Principios adoptados

### 1. Granularidad
**Las herramientas son primitivas atómicas. Las funcionalidades son resultados que un agente logra operando en bucle.**

La capa de datos de FIFE no es una API monolítica (`getWorldCupData()`). Son herramientas atómicas que los agentes componen libremente:

| Herramienta | Descripción | Ejemplo de uso |
|-------------|-------------|----------------|
| `query_country(id)` | Datos de un país: población, PIB, superficie, zona horaria | Ficha de Curazao |
| `compare_metrics(ids[], metric)` | Compara una métrica entre varios países | Curazao vs España en población |
| `filter_matches(criteria)` | Filtra partidos por sede, fecha, hora local, grupo | Partidos entre 2-6 AM hora local |
| `get_standings(group)` | Clasificación actual de un grupo | Tabla del grupo A |
| `query_players(filters)` | Jugadores por selección, lugar de nacimiento, edad | Jugadores nacidos fuera de su selección |
| `get_schedule(team_id)` | Calendario completo de una selección | Todos los partidos de Japón |

**Regla:** No se programa lógica de negocio en las herramientas. El agente decide qué herramientas combinar y en qué orden. Para cambiar comportamiento, se edita el prompt, no se refactoriza código.

### 2. Composabilidad
**Mismas herramientas + distinto prompt = distinta cobertura.**

Las herramientas atómicas son agnósticas del evento. Lo que cambia entre coberturas es el prompt:

```
# Prompt: Mundial 2026
"Busca contrastes demográficos entre selecciones clasificadas.
Detecta partidos que las aficiones tienen que ver de madrugada.
Identifica jugadores con historias de migración interesantes."

# Prompt: Elecciones generales
"Busca contrastes demográficos entre circunscripciones.
Detecta candidatos con orígenes geográficos inusuales.
Identifica patrones de participación por zona horaria."
```

Mismas herramientas (`query_country`, `compare_metrics`, `filter_matches`), distinto resultado editorial. Esto es lo que hace que la infraestructura sobreviva al evento.

### 3. Capacidad emergente
**El agente puede encontrar ángulos que nadie anticipó.**

El agente detective no tiene un catálogo cerrado de "tipos de historia". Tiene herramientas atómicas y un objetivo ("busca contrastes interesantes"). Puede descubrir:
- "Curazao tiene 200 veces menos habitantes que la media de clasificados"
- "La afición japonesa verá 8 partidos de madrugada"
- "El 40% de la selección de Francia nació fuera del país"

Ninguno de estos ángulos fue programado. El agente los descubrió componiendo herramientas.

### 4. Mejora continua
**El sistema mejora sin cambios de código, a través de contexto acumulado y refinamiento de prompts.**

Implementado mediante el patrón `context.md` por cobertura (ver sección dedicada más abajo).

### 5. Aprobación editorial (en vez de paridad total)
**Desviación consciente del principio de paridad del artículo original.**

En agent-native puro, el agente puede hacer todo lo que el usuario. En FIFE, la redacción actúa como gate explícito: el agente sugiere, el humano decide. El agente NO escribe, NO firma, NO decide tono. Esto es correcto para un newsroom donde el control editorial humano es una feature, no una limitación.

| Acción | Autonomía | Patrón |
|--------|-----------|--------|
| Detectar un ángulo editorial | Auto (agente) | Sugiere a redacción |
| Actualizar resultado de partido | Auto (agente) | Datos vivos, sin intervención |
| Publicar una pieza en el hub | Humano | Aprobación explícita |
| Decidir tono o enfoque | Humano | Siempre editorial |

---

## Patrón context.md

Cada cobertura tiene un archivo `context.md` que actúa como memoria persistente del agente. Se lee al inicio de cada sesión y se actualiza al final.

```markdown
# Contexto: Mundial 2026

## Evento
Mundial de fútbol masculino FIFA 2026.
Sedes: Estados Unidos, México, Canadá.
48 selecciones clasificadas. 104 partidos. 14 junio - 19 julio 2026.

## Fuentes de datos autorizadas
- API de FIFA: partidos, resultados, alineaciones
- Banco Mundial: indicadores país (población, PIB, superficie)
- TimeZoneDB: zonas horarias por ciudad sede

## Componentes disponibles
- Calendario filtrable (v1.2)
- Mapa comparativo (v1.0)
- Gráfico de barras comparativo (v1.1)
- Tabla de clasificación (v1.0)

## Ángulos explorados
- ✅ Publicado: "Curazao, la selección más pequeña del mundial"
- ✅ Publicado: "Aficiones trasnochadoras"
- ❌ Descartado por redacción: "Selecciones con más jugadores de ligas menores"
  - Motivo: poco interés para audiencia generalista

## Ángulos pendientes de revisión
- "El 40% de la selección de Francia nació fuera del país"
- "Solo 3 sedes tienen transporte público al estadio"

## Estado actual
- Última sincronización de datos: hace 2 horas
- Fase del torneo: fase de grupos, jornada 2
- Próximo refresh automático: en 45 minutos
```

---

## Arquitectura técnica (entorno web)

### Capa de datos
- Base de datos (Supabase o similar) con modelo relacional del evento
- Herramientas atómicas expuestas como funciones que los agentes invocan
- Fuentes pautadas por cobertura (definidas en `context.md`)

### Capa de agentes
- **Agente detective:** opera en bucle sobre herramientas atómicas buscando ángulos. Usa la API de Anthropic (Claude). Presenta sugerencias a la redacción con datos ya preparados.
- **Agente datos vivos:** servicio server-side que sincroniza APIs externas periódicamente. Actualiza componentes del hub automáticamente.
- Ambos leen y actualizan el `context.md` de su cobertura.

### Capa de componentes
- Librería de componentes React reutilizables
- Cada componente es una plantilla que recibe datos estructurados
- Se pueden componer, extraer como satélites, o reutilizar en otra cobertura
- El usuario puede elegir qué componentes usar para su petición (MVP)
- Las visualizaciones se desgranan en componentes guardables (MVP)

### Comunicación agente → UI
- Server-Sent Events o WebSockets para progreso en tiempo real
- El usuario ve qué está haciendo el agente ("Analizando datos demográficos...")
- No hay acciones silenciosas — la transparencia genera confianza

---

## Flujo de la demo: "Aficiones trasnochadoras"

```
1. Usuario pide: "Aficiones trasnochadoras para el Mundial 2026"
2. Agente lee context.md → sabe qué fuentes usar
3. Agente ejecuta en bucle:
   a. get_schedule(todas_las_selecciones)
   b. query_country(id) → obtiene zona horaria de cada país
   c. filter_matches(hora_local entre 2AM-6AM)
   d. compare_metrics(selecciones, partidos_madrugada)
4. Agente genera visualización con componentes disponibles
5. Sistema descompone la visualización en componentes guardables
6. Redacción revisa, aprueba y publica en el hub
7. La pieza también se extrae como satélite (artículo autónomo)
8. Agente actualiza context.md con el ángulo publicado
```

---

## Anti-patrones a evitar

- **Agente como router:** No usar el agente solo para elegir qué función llamar. Debe operar en bucle hasta lograr un resultado.
- **Herramientas con lógica de negocio:** No meter decisiones editoriales dentro de las herramientas. El juicio va en el prompt.
- **Request/response:** No diseñar para una sola ida y vuelta. El agente itera hasta completar.
- **Paridad total:** En FIFE el agente NO tiene paridad total con el usuario. La redacción mantiene el control editorial. Esto es una decisión de diseño, no una limitación.

---

## Referencia

Arquitectura basada en "Agent-native Architectures" de Dan Shipper & Claude (Every.to):
https://every.to/guides/agent-native