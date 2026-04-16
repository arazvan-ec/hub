# FIFE · Sistema de diseño — Carbon Design System
## Inventario completo de componentes

---

## Instalación

```bash
npm install carbon-components-svelte        # componentes UI
npm install @carbon/charts-svelte           # charts/dataviz
npm install carbon-icons-svelte             # iconos
```

## Enlaces

| Recurso | URL |
|---------|-----|
| Carbon (repo principal) | https://github.com/carbon-design-system/carbon |
| Carbon Svelte (repo) | https://github.com/carbon-design-system/carbon-components-svelte |
| Carbon Svelte (docs) | https://carbon-components-svelte.onrender.com/ |
| Carbon Charts (repo) | https://github.com/carbon-design-system/carbon-charts |
| Carbon Charts Svelte (npm) | https://www.npmjs.com/package/@carbon/charts-svelte |
| Carbon Icons Svelte (npm) | https://www.npmjs.com/package/carbon-icons-svelte |
| Carbon componentes Svelte (npm) | https://www.npmjs.com/package/carbon-components-svelte |
| Guía de dataviz | https://carbondesignsystem.com/data-visualization/simple-charts/ |

---

## Catálogo completo de Carbon Components Svelte

> **Leyenda:**
> - **FIFE** → Lo necesitamos en el proyecto. Se indica para qué bloque o función.
> - **—** → No lo necesitamos en el MVP.

### Accordion & Disclosure

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | Accordion | |
| — | AccordionItem | |
| — | AccordionSkeleton | |

### Button & Acciones

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Button | Acciones: guardar pieza, generar, nueva pieza, filtros |
| **FIFE** | ButtonSet | Grupo de botones (ej. métricas switchable en comparativa) |
| — | ButtonSkeleton | |
| — | CopyButton | |

### Breadcrumb

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | Breadcrumb | |
| — | BreadcrumbItem | |
| — | BreadcrumbSkeleton | |

### Check Inputs

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Checkbox | Selección de fuentes de datos autorizadas |
| **FIFE** | CheckboxGroup | Grupo de fuentes |
| — | CheckboxSkeleton | |

### Code Snippet

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | CodeSnippet | |
| — | CodeSnippetSkeleton | |

### Combo Box

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | ComboBox | |

### Composed Modal

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | ComposedModal | |
| — | ModalBody | |
| — | ModalFooter | |
| — | ModalHeader | |

### Content Switcher

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | ContentSwitcher | Alternar vistas: por grupo / general (Bloque 2) |
| **FIFE** | Switch | Cada opción dentro del switcher |

### Context Menu

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | ContextMenu | |
| — | ContextMenuDivider | |
| — | ContextMenuGroup | |
| — | ContextMenuOption | |
| — | ContextMenuRadioGroup | |

### Data Table

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | DataTable | Bloque 2: clasificación general (sorting, filtro, paginación) |
| **FIFE** | DataTableSkeleton | Loading state de la clasificación |
| **FIFE** | Table | Tabla base |
| **FIFE** | TableBody | Cuerpo de la tabla |
| **FIFE** | TableCell | Celda |
| **FIFE** | TableContainer | Contenedor con título |
| **FIFE** | TableHead | Cabecera |
| **FIFE** | TableHeader | Cada columna de cabecera |
| **FIFE** | TableRow | Fila |

### Date Picker

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | DatePicker | |
| — | DatePickerInput | |
| — | DatePickerSkeleton | |

### Dropdown

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Dropdown | Selector de selección en calendario filtrable (futuro) |
| — | DropdownSkeleton | |

### File Uploader

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | FileUploader | |
| — | FileUploaderButton | |
| — | FileUploaderDropContainer | |
| — | FileUploaderItem | |
| — | FileUploaderSkeleton | |
| — | Filename | |

### Form Elements

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | FluidForm | |
| — | Form | |
| — | FormGroup | |
| — | FormItem | |
| — | FormLabel | |

### Grid & Layout

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Grid | Estructura hub entero (16 columnas responsive) |
| **FIFE** | Row | Filas del layout |
| **FIFE** | Column | Columnas con breakpoints (sm, md, lg, xlg) |
| **FIFE** | AspectRatio | Mantener ratio en imágenes/escudos |
| **FIFE** | Stack | Apilar elementos con espaciado consistente |

### Headings & Typography

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Heading | Títulos con jerarquía semántica (nombre del hub, secciones) |
| **FIFE** | Section | Agrupación semántica de contenido |

### Image Loading

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | ImageLoader | Carga de escudos y fotos de jugadores con fallback |

### Inline Loading

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | InlineLoading | Indicador inline de "actualizando datos..." (datos vivos) |

### Links

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Link | Enlace a artículo completo / satélite (Bloque 5) |
| **FIFE** | OutboundLink | Enlace a fuente externa (referencia WaPo, etc.) |

### List Box

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | ListBox | |
| — | ListItem | |

### Lists

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | ContainedList | |
| — | OrderedList | |
| — | RecursiveList | |
| **FIFE** | StructuredList | Alternativa sobria para stats de jugadores (Bloque 3) |
| **FIFE** | UnorderedList | Lista de noticias en texto (Bloque 5 alternativa) |

### Loading & Progress

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Loading | Spinner mientras el agente trabaja |
| **FIFE** | ProgressBar | Barra de minuto del partido 0→90+ (Bloque 1) |
| — | ProgressIndicator | |
| — | ProgressStep | |

### Modal

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Modal | Detalle expandido de un dato curioso o insight del detective |

### Notifications

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | InlineNotification | Badge "Detectado por IA", "Nuevo ángulo" (Bloque 4) |
| — | NotificationActionButton | |
| — | NotificationButton | |
| — | NotificationIcon | |
| — | NotificationQueue | |
| **FIFE** | ToastNotification | Confirmación "Pieza guardada en biblioteca" |

### Number Input

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | NumberInput | |
| — | NumberInputSkeleton | |

### Overflow Menu

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | OverflowMenu | |
| — | OverflowMenuItem | |

### Pagination

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Pagination | Paginación de la clasificación si hay muchos equipos (Bloque 2) |
| — | PaginationNav | |

### Password Input

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | PasswordInput | |

### Popover

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Popover | Tooltip rico sobre un dato o jugador al hacer hover |

### Portal

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | Portal | |
| — | FloatingPortal | |

### Radio Button

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | RadioButton | |
| — | RadioButtonGroup | |

### Search

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Search | Filtrar por selección en clasificación (Bloque 2) |

### Select Dropdown

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Select | Selector de grupo en clasificación (Bloque 2) |
| **FIFE** | SelectItem | Cada opción del selector |
| — | SelectItemGroup | |

### Skeleton Loaders

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | SkeletonIcon | |
| **FIFE** | SkeletonPlaceholder | Placeholder de imagen mientras cargan escudos |
| **FIFE** | SkeletonText | Placeholder de texto mientras carga feed (Bloque 5) |

### Slider

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | Slider | |

### Tabs

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Tabs | Navegación del hub (Crear pieza / Biblioteca / Hub) |
| **FIFE** | Tab | Cada pestaña |
| **FIFE** | TabContent | Contenido de cada pestaña |

### Tags

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Tag | Badges de estado: "En juego", "Descanso", "Final" (B1). Tags de tipo: "datos", "lifestyle", "historia" |
| **FIFE** | SelectableTag | Tags seleccionables para filtrar biblioteca por tipo |

### Text Area

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | TextArea | Input de prompt para el agente detective |
| — | TextAreaSkeleton | |

### Text Input

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | TextInput | |
| — | TextInputSkeleton | |

### Tiles

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Tile | Contenedor base: marcador (B1), card jugador (B3), noticia (B5) |
| **FIFE** | ClickableTile | Noticia con enlace (B5), dato que lleva a satélite (B4) |
| **FIFE** | ExpandableTile | Dato curioso que se despliega con detalle (B4) |
| — | RadioTile | |
| **FIFE** | SelectableTile | Seleccionar componentes guardados para reutilizar |
| — | SelectableTileGroup | |
| — | TileGroup | |

### Time Picker

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | TimePicker | |
| — | TimePickerSelect | |

### Toggle

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Toggle | Activar/desactivar fuentes de datos, modo oscuro |

### Tooltip

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Tooltip | Info contextual sobre un dato al hacer hover |
| **FIFE** | TooltipDefinition | Definición inline (ej. "PIB: Producto Interior Bruto") |
| — | TooltipFooter | |
| **FIFE** | TooltipIcon | Icono con tooltip (ej. "i" junto a una métrica) |

### Tree View

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| — | TreeView | |

### UI Shell

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | Header | Barra superior del hub (branding FIFE + navegación) |
| **FIFE** | HeaderAction | Acciones en el header |
| — | HeaderActionLink | |
| **FIFE** | HeaderGlobalAction | Acciones globales (ej. toggle tema) |
| **FIFE** | HeaderNav | Navegación principal |
| **FIFE** | HeaderNavItem | Cada item de navegación |
| — | HeaderNavMenu | |
| — | HeaderPanelDivider | |
| — | HeaderPanelLink | |
| — | HeaderPanelLinks | |
| — | HeaderSearch | |
| — | HeaderUtilities | |
| — | SideNav | |
| — | SideNavDivider | |
| — | SideNavItems | |
| — | SideNavLink | |
| — | SideNavMenu | |
| — | SideNavMenuItem | |
| **FIFE** | SkipToContent | Accesibilidad: saltar al contenido principal |

### Utilities & Helpers

| Estado | Componente | Uso en FIFE |
|--------|-----------|-------------|
| **FIFE** | LocalStorage | Persistencia de biblioteca de componentes guardados |
| — | SessionStorage | |
| **FIFE** | Theme | Gestión de tema (light/dark) |
| **FIFE** | Truncate | Truncar textos largos en cards de noticias (Bloque 5) |
| — | breakpointObserver | |
| — | breakpoints | |
| — | filterTreeById | |
| — | filterTreeByText | |
| — | filterTreeNodes | |
| — | toHierarchy | |
| — | truncate | |

---

## Catálogo completo de @carbon/charts-svelte

| Estado | Chart | Uso en FIFE |
|--------|-------|-------------|
| **FIFE** | RadarChart | Polígono de stats de jugador: goles, asistencias, pases (B3) |
| **FIFE** | BarChartSimple | Barras horizontales: comparativa países pop/PIB/sup (B4) |
| **FIFE** | BarChartGrouped | Barras agrupadas: comparar dos jugadores stat a stat (B3) |
| **FIFE** | DonutChart | Distribución: continentes representados, grupos (B4) |
| **FIFE** | GaugeChart | Indicador: % de partidos de madrugada (B4) |
| **FIFE** | LineChart | Evolución temporal si se añade serie histórica (futuro) |
| — | AlluvialChart | |
| — | AreaChart | |
| — | BarChartStacked | |
| — | BoxplotChart | |
| — | BubbleChart | |
| — | BulletChart | |
| — | ChoroplethChart | |
| — | CirclePackChart | |
| — | ComboChart | |
| — | HeatmapChart | |
| — | HistogramChart | |
| — | LollipopChart | |
| — | MeterChart | |
| — | PieChart | |
| — | ScatterChart | |
| — | StackedAreaChart | |
| — | TreeChart | |
| — | TreemapChart | |
| — | WordCloudChart | |

---

## Resumen

| | Total | Necesitamos |
|---|-------|------------|
| Carbon Components Svelte | ~155 | ~60 |
| Carbon Charts Svelte | 25 | 6 |

### Componentes FIFE por bloque

| Bloque | Componentes Carbon |
|--------|-------------------|
| **B1 · Resultado** | Tile, Grid/Row/Column, ProgressBar, Tag |
| **B2 · Clasificación** | DataTable + familia Table, Search, Toolbar, Pagination, ContentSwitcher, Select |
| **B3 · Duelo** | Grid, Tile, RadarChart, BarChartGrouped, StructuredList |
| **B4 · Dato curioso** | ExpandableTile, ClickableTile, BarChartSimple, DonutChart, InlineNotification |
| **B5 · Noticias** | Tile/ClickableTile, Grid, SkeletonText, Link, Truncate |
| **Transversal** | Header, Tabs, Grid, Theme, LocalStorage, Loading, Modal, Tooltip |

---

## Componentes custom (fife-hub.jsx — ya construidos)

### Datos

| Componente | Descripción |
|-----------|-------------|
| `C` | BD de 48 selecciones (población, PIB, superficie, tz, bandera, grupo, continente) |
| `MM` | Calendario fase de grupos (fecha, equipos, sede, hora ET) |
| `SOURCES` | 3 fuentes configurables (FIFA API, Banco Mundial, TimeZoneDB) |
| `TEMPLATES` | 4 prompts predefinidos (trasnochadoras, comparativa, debutantes, asimetrías) |

### Utilidades

| Función | Descripción |
|---------|-------------|
| `lH(et, tz)` | Hora local desde hora evento + timezone |
| `isM(h)` | Es madrugada? (0-7 AM) |
| `fH(h)` | Formatear hora ("3AM", "11:30PM") |
| `fN(n)` | Formatear número (129e6 → "129M") |

### Agente detective

| Componente | Descripción |
|-----------|-------------|
| `detective(key)` | Análisis local: 4 insights por tema |
| `buildDataSummary()` | Prepara datos para Claude API |
| Claude API call | `claude-sonnet-4-20250514` + fallback local |

### Widgets de visualización

| Widget | Descripción |
|--------|-------------|
| `WTras` | Aficiones trasnochadoras (ranking + drill-down) |
| `WComp` | Comparativa de países (barras switchable) |
| `WDeb` | Debutantes del mundial (fichas 4 países) |
| `WAsim` | Gigantes vs pequeños (top 8 asimetrías) |

### UI

| Componente | Descripción |
|-----------|-------------|
| `IC` | Insight Card (hallazgo del detective) |
| `Hub` | Componente principal (tabs Crear/Biblioteca) |
| `Header` | Branding + navegación |

### Estilos

| Token | Valor |
|-------|-------|
| Tipografía UI | DM Sans |
| Tipografía datos | DM Mono |
| Principal | `#1a1a1a` |
| Éxito | `#059669` |
| Alerta | `#dc2626` |
| Warning | `#f59e0b` |
| Detective | `#dbeafe` |
