# FIFE — Hub temático ensamblado por agentes

**Hackaton de IA y Agentes · El Confidencial · Abril 2026**

## Pitch en una frase

Un hub editorial para grandes coberturas (mundial, elecciones, JJOO, Oscars…) construido sobre una capa de datos enriquecida, una librería de componentes visuales reutilizables y agentes de IA que detectan historias y mantienen el hub vivo. Lo estrenamos con el Mundial 2026.

---

## Problema

Cada vez que El Confidencial aborda un gran evento recurrente, hay tres fricciones:

1. **Producción lenta y casi desde cero.** Cada cobertura especial se monta con mucho trabajo manual: recolectar datos, diseñar piezas a medida, coordinar textos y visuales. Se reutiliza algo del trabajo previo, pero el coste sigue siendo alto, y la mayor parte muere con el evento. No construimos infraestructura editorial reutilizable.

2. **Experiencia de lector fragmentada.** La cobertura se dispersa en decenas de noticias sueltas. El lector que quiere seguir "lo que está pasando" no encuentra un lugar donde la historia esté hilada: previa, durante y post. No hay hub.

3. **Radar editorial limitado.** El radar editorial depende del tiempo que los redactores puedan dedicar a explorar los datos. Con eventos densos en información (un mundial cruza deporte, política, economía, cultura, demografía), muchos ángulos interesantes se pierden simplemente porque nadie los detectó a tiempo.

---

## Solución: tres capas

### Capa 1 — Datos

Un modelo común del evento. Para el mundial: selecciones, jugadores, partidos, sedes, horarios, indicadores país. Alimentada por APIs públicas y enriquecida con contexto editorial.

### Capa 2 — Librería de componentes reutilizables

Piezas autocontenidas que funcionan como bloques del hub y como artículos extraíbles. Cada componente es una plantilla: hoy se rellena con datos del mundial, mañana con datos de otra cobertura.

### Capa 3 — Agentes de IA

Dos roles, ninguno autor de contenido editorial:

- **Agente detective de ángulos.** Cruza la capa de datos, detecta patrones, contrastes y oportunidades narrativas, y las presenta a la redacción como sugerencias de historias con los datos ya preparados.
- **Agente de datos vivos.** Mantiene la capa de datos y los componentes del hub sincronizados con APIs externas: resultados, alineaciones, cambios de horario, clasificaciones.

**Dónde NO entra el agente:** no escribe texto editorial, no firma piezas, no decide el tono. La autoría y el criterio son de la redacción.

---

## Ejemplos de piezas (Mundial 2026)

| Pieza | Descripción | Plantilla reutilizable |
|-------|-------------|----------------------|
| Calendario filtrable | Fechas, horarios, sedes por selección | Calendarios electorales, JJOO, temporada cultural |
| Mapa de jugadores | Nacidos fuera del país que representan | Orígenes de candidatos, migraciones |
| Comparativa de países | Población, PIB, superficie (ej. Curazao) | Comparativa territorial para cualquier cobertura |
| Aficiones trasnochadoras | Qué aficiones ven partidos de madrugada | Lifestyle + datos |
| Bracket de predicciones | Cruces, eliminatorias, pronósticos del lector | Cualquier torneo |
| Crónica en vídeo del día | Highlights + ficha de partido | Formato vídeo deportivo |

---

## Reutilización

### Satélites intra-cobertura
Cada pieza del hub puede extraerse como artículo autónomo con su propia URL, metadatos y hilo editorial ampliado. El mapa de jugadores se convierte en un reportaje sobre multiculturalismo; la tabla de trasnoche, en una pieza de lifestyle.

### Reutilización inter-cobertura
Las plantillas no mueren con el mundial. Mapa comparativo de países → mapa comparativo de circunscripciones electorales. Calendario filtrable → calendario electoral. Ficha de jugador → ficha de candidato.

---

## MVPs para la hackathon

### Componentes (MVP)
1. Pedir datos → generar visualización → desgranar en componentes → guardar para reutilizar
2. Poder elegir qué componentes usar para una petición

### Búsqueda de datos (MVP)
1. Pautar fuentes de datos autorizadas para cada cobertura

### Búsqueda de datos (futuro)
- Sistema de búsqueda de datos reutilizable
- Guardar búsquedas para reutilización
- Integración con APIs externas

### Demo
**"Aficiones trasnochadoras para el Mundial 2026"** — Qué aficiones tienen que levantarse de madrugada para ver a su selección. Lifestyle + datos. Cruza partidos, sedes, horarios y zonas horarias.