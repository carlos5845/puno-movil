# 🚌 PunoMóvil — Plan General del Proyecto

> Plataforma web inteligente de transporte público para toda la región Puno.
> Proyecto para concurso de vibe coding, desarrollado con varios agentes de IA en paralelo.

---

## Índice

1. [La idea](#1-la-idea)
2. [Alcance regional](#2-alcance-regional)
3. [Actores y roles](#3-actores-y-roles)
4. [Ganchos innovadores](#4-ganchos-innovadores)
5. [Mapa general de módulos](#5-mapa-general-de-módulos)
6. [Detalle de cada módulo](#6-detalle-de-cada-módulo)
   - [M0 · Núcleo y arquitectura](#m0--núcleo-y-arquitectura)
   - [M1 · Mapa y monitoreo](#m1--mapa-y-monitoreo)
   - [M2 · Pasajero](#m2--pasajero)
   - [M3 · SEO y páginas públicas](#m3--seo-y-páginas-públicas)
   - [M4 · Conductor](#m4--conductor)
   - [M5 · Admin y analítica](#m5--admin-y-analítica)
   - [M6 · IA y tiempo real](#m6--ia-y-tiempo-real)
7. [Cómo se conectan los módulos](#7-cómo-se-conectan-los-módulos)
8. [Arquitectura técnica](#8-arquitectura-técnica)
9. [Modelo de datos](#9-modelo-de-datos)
10. [Estados y reglas de negocio](#10-estados-y-reglas-de-negocio)
11. [Stack tecnológico](#11-stack-tecnológico)
12. [Mapa de pantallas y rutas](#12-mapa-de-pantallas-y-rutas)
13. [Orden de ejecución de los prompts](#13-orden-de-ejecución-de-los-prompts)
14. [Flujo de la demo](#14-flujo-de-la-demo-3-minutos)
15. [Riesgos y planes B](#15-riesgos-y-planes-b)
16. [Mejoras futuras](#16-mejoras-futuras)

---

## 1. La idea

**PunoMóvil** es una plataforma web que conecta a **pasajeros, conductores y empresas o autoridades** del transporte público en **toda la región Puno**. Sirve para:

- **Moverse:** saber qué ruta tomar, dónde está el vehículo y cuánto tarda en llegar.
- **Viajar seguro:** calificar al conductor, reportar abusos, recuperar objetos olvidados y compartir el viaje con la familia.
- **Gestionar:** los conductores reportan incidentes y los pasajeros reciben la alerta al instante. Cada reporte se convierte en datos para mejorar el servicio.

### Problema que resuelve

| Problema | Cómo lo resuelve PunoMóvil |
|---|---|
| No existen mapas digitales de rutas ni paraderos | Mapa regional de rutas + páginas en Google para cada ruta |
| No se sabe cuándo llega la combi | Vehículos en el mapa con tiempo estimado de llegada |
| Maltrato, cobros indebidos (incluido el pasaje escolar) y conducción peligrosa | Calificación y reportes con evidencia por unidad (QR) |
| Paros y bloqueos que nadie comunica a tiempo | El conductor reporta y todos los pasajeros reciben la alerta al instante |
| Objetos olvidados que nunca se recuperan | Registro vinculado a la unidad y seguimiento por estados |
| Las autoridades no tienen datos para fiscalizar | Panel con indicadores, mapa de calor y ranking de conductores y empresas |
| Inseguridad en viajes nocturnos o interprovinciales | Enlace de "viaje seguro" para la familia |

### Propuesta de valor por actor

| Actor | Valor |
|---|---|
| Pasajero | Sabe qué tomar, cuándo llega y viaja más seguro |
| Conductor | Comunica problemas en segundos y gana reputación por buen servicio |
| Empresa / municipalidad | Información centralizada para atender reportes y fiscalizar |
| Ciudadanía | Transparencia: calificaciones y estado de las vías públicos |

### Frase central para el jurado
> *"PunoMóvil no solo te dice qué combi tomar: conecta a pasajeros, conductores y empresas. Cuando un conductor reporta un bloqueo, todos lo ven al instante en su mapa, y cada reporte se convierte en datos para mejorar el transporte de la región."*

---

## 2. Alcance regional

| Tipo de transporte | Descripción | Rutas de demo |
|---|---|---|
| **Urbano** | Combis y micros dentro de una ciudad | Puno: Línea 12, 18 y 22 · Juliaca: Línea 3 y 7 |
| **Interurbano** | Entre ciudades cercanas | Puno ↔ Juliaca |
| **Interprovincial** | Entre provincias | Puno ↔ Desaguadero |
| **Lacustre** | Lanchas en el lago Titicaca | Muelle de Puno ↔ Islas de los Uros |

**Ciudades de demo:** Puno, Juliaca, Ilave y Desaguadero.
**Importante:** todos los datos son referenciales de demostración y las empresas son ficticias.

---

## 3. Actores y roles

| Actor | Acceso | Qué puede hacer |
|---|---|---|
| **Visitante de Google** | Páginas públicas, sin cuenta | Ver rutas, paraderos, tarifas, horarios, estado de las vías y reputación de empresas |
| **Pasajero** | `/pasajero` | Buscar rutas, ver vehículos en vivo, escanear el QR de la unidad, calificar, reportar, registrar objetos olvidados y compartir su viaje |
| **Conductor** | `/conductor` | Elegir su unidad, reportar incidentes (rápido, completo o por voz) y gestionar los objetos olvidados en su unidad |
| **Admin** | `/admin` | Ver indicadores, atender reportes e incidentes, cambiar estados, ver el mapa de calor, gráficos y rankings, exportar datos |

En la demo **no hay login**: un selector de rol en el encabezado permite cambiar entre Pasajero, Conductor y Admin.

---

## 4. Ganchos innovadores

| # | Gancho | Qué lo hace diferente | Módulos | Prioridad |
|---|---|---|---|---|
| 1 | **Alertas en vivo conductor → pasajero** | Un "Waze" del transporte público: el reporte del conductor llega al instante a todos los mapas | M4 → M6 → M1/M2/M5 | ⭐ Imprescindible |
| 2 | **"Cómo llegar" en Google** | Cada ruta tiene su propia página indexada; hoy esa información no existe en internet | M3 | ⭐ Imprescindible |
| 3 | **Clasificación de reportes con IA** | Texto libre → tipo, gravedad y acción sugerida, sin formularios largos | M6 → M2/M4/M5 | ⭐ Imprescindible |
| 4 | **Reportes por voz** | El conductor habla en lugar de escribir; quechua y aimara como propuesta a futuro | M6 → M4/M2 | Alta |
| 5 | **Semáforo regional de vías** | Cada ruta se pinta 🟢 libre · 🟡 riesgo · 🔴 bloqueada según los incidentes | M1 → M2/M3/M5 | Alta |
| 6 | **Viaje seguro con QR** | Enlace para la familia con la placa, el conductor y la posición | M2 | Media |
| 7 | **Mapa de calor de incidentes** | Dónde se concentran los problemas, para priorizar la fiscalización | M1 → M5 | Media |
| 8 | **Ranking público de conductores y empresas** | Reputación transparente que incentiva el buen servicio | M5 / M3 | Media |
| 9 | **PWA instalable** | Se instala en el celular como una app | M0 | Opcional |

---

## 5. Mapa general de módulos

| # | Módulo | Resumen | Agente / Prompt | Carpeta |
|---|---|---|---|---|
| **M0** | Núcleo y arquitectura | Base del proyecto, contrato de tipos, datos y layout | P0 | `src/lib`, `src/data`, `src/app`, `supabase/` |
| **M1** | Mapa y monitoreo | Mapa regional, vehículos simulados, alertas, semáforo y mapa de calor | P1 | `src/features/map` |
| **M2** | Pasajero | Búsqueda de rutas, escaneo de unidad, calificación, reportes, objetos olvidados y viaje seguro | P2 | `src/features/passenger` |
| **M3** | SEO y páginas públicas | Páginas indexables de ciudades, rutas, empresas y alertas | P3 | `src/features/seo`, `src/app/(public)` |
| **M4** | Conductor | Reporte de incidentes (rápido, completo, por voz) y objetos olvidados | P4 | `src/features/driver` |
| **M5** | Admin y analítica | Indicadores, bandeja de reportes, mapa de calor, gráficos y rankings | P5 | `src/features/admin` |
| **M6** | IA y tiempo real | Clasificación con IA, voz a texto y alertas en vivo | P6 | `src/features/ai`, `src/features/realtime` |
| — | Integración y QA | Unir todo, probar y preparar la demo | P7 | Todo el proyecto |

---

## 6. Detalle de cada módulo

---

### M0 · Núcleo y arquitectura

**Objetivo:** construir la base técnica sobre la que trabajan todos los demás agentes sin pisarse.

**Descripción:** crea el proyecto Next.js 16, define el **contrato de tipos** (cómo son los datos), la **capa de datos** (cómo se leen y guardan) con respaldo local, los **datos de prueba** de la región, la base de datos en Supabase, el diseño visual base, el selector de rol y la configuración de SEO global. No implementa funcionalidades de negocio: deja preparadas las carpetas y los nombres que usará cada módulo.

**Funcionalidades:**

| # | Funcionalidad | Detalle |
|---|---|---|
| 0.1 | Proyecto base | Next.js 16 (App Router), React 19, TypeScript estricto, Tailwind v4, shadcn/ui, pnpm, versiones fijas |
| 0.2 | Contrato de tipos | `src/lib/types.ts`: ciudades, empresas, rutas, paraderos, conductores, vehículos, calificaciones, reportes, objetos olvidados, incidentes, clasificación IA y estadísticas |
| 0.3 | Validaciones | `src/lib/schemas.ts`: esquemas zod de cada formulario con mensajes en español |
| 0.4 | Capa de datos | `src/lib/data/`: funciones de lectura y escritura; usa Supabase si está configurado o los datos de prueba en memoria si no |
| 0.5 | Server Actions | `src/lib/data/actions.ts`: guardar calificaciones, reportes, objetos e incidentes, y cambiar estados |
| 0.6 | Base de datos | `supabase/schema.sql` (tablas, índices, permisos, tiempo real en `incidents`) y `supabase/seed.sql` |
| 0.7 | Datos de prueba | 4 ciudades, 4 empresas ficticias, 8 rutas con recorrido y paraderos, 12 conductores, 12 vehículos, 25 calificaciones, 15 reportes, 6 objetos y 10 incidentes |
| 0.8 | Estado global | Zustand: rol actual, unidad del conductor, ciudad seleccionada |
| 0.9 | Diseño base | Colores (azul Titicaca y ámbar), tipografía, componentes compartidos: `RoleSwitcher`, `AppHeader`, `EmptyState`, `StatusBadge`, `SeverityBadge`, `StarRating` |
| 0.10 | Landing | Página de inicio con la propuesta de valor, accesos por rol y ciudades |
| 0.11 | SEO global | Metadata base, `robots.ts` (bloquea las zonas privadas) y `sitemap.ts` |
| 0.12 | Documentación | `ARCHITECTURE.md`, README por módulo y `REQUESTS.md` para pedidos entre agentes |

**Datos que produce:** todos los tipos y funciones que consumen M1 a M6.

**Dependencias:** ninguna. Bloquea a todos los demás.

**Criterios de aceptación:**
- `pnpm lint` y `pnpm build` sin errores.
- La landing, el selector de rol y los placeholders funcionan **sin Supabase**.
- Las 8 rutas de prueba tienen recorrido y paraderos coherentes.

---

### M1 · Mapa y monitoreo

**Objetivo:** mostrar el transporte de la región de forma visual y en movimiento.

**Descripción:** componente de mapa 2D reutilizable (MapLibre) que dibuja las rutas, paraderos, vehículos e incidentes. Como no hay GPS real, **simula** el movimiento de los vehículos sobre su recorrido. Calcula el **tiempo estimado de llegada** y el **estado de cada vía** (semáforo). Ofrece una capa de **mapa de calor** para el admin. Lo usan Pasajero, SEO, Conductor y Admin.

**Funcionalidades:**

| # | Funcionalidad | Detalle |
|---|---|---|
| 1.1 | Mapa regional | Mapa 2D gratuito (OpenFreeMap), vista inicial de la región Puno, zoom, geolocalización y escala; funciona con gestos en el celular |
| 1.2 | Rutas | Líneas con el color de cada ruta; la seleccionada resaltada y las demás atenuadas; rutas lacustres con línea discontinua |
| 1.3 | Paraderos | Círculos con popup (nombre y orden); se pueden resaltar los de origen y destino |
| 1.4 | Vehículos simulados | Se mueven cada segundo sobre su ruta, con ícono según el tipo (combi, bus, lancha) y rotación según el rumbo; ida y vuelta |
| 1.5 | Velocidades realistas | Urbano 18 km/h · interurbano 50 · interprovincial 60 · lacustre 12, con variación; multiplicador de tiempo para la demo |
| 1.6 | Detención por bloqueo | Si hay un bloqueo activo a menos de 300 m por delante, el vehículo se detiene |
| 1.7 | Tiempo estimado de llegada | Minutos hasta un paradero según la distancia sobre la ruta y la velocidad |
| 1.8 | Incidentes en el mapa | Marcadores pulsantes con color por gravedad y popup (tipo, descripción, hace cuánto) |
| 1.9 | Semáforo de vías | Cada ruta: 🟢 libre, 🟡 riesgo o 🔴 bloqueada según los incidentes cercanos |
| 1.10 | Leyenda del semáforo | Con el conteo de rutas por estado |
| 1.11 | Mapa de calor | Capa de concentración de incidentes ponderada por gravedad |
| 1.12 | Eventos | Clic en vehículo, en paradero o en el mapa, para que otros módulos reaccionen |

**Reglas del semáforo:**
- 🔴 **Bloqueada:** bloqueo o accidente no resuelto a ≤ 300 m de la ruta.
- 🟡 **Riesgo:** otro incidente no resuelto de gravedad media o mayor a ≤ 300 m.
- 🟢 **Libre:** ningún incidente activo relevante.

**API pública:** `RegionMap`, `useSimulatedVehicles`, `estimateEtaMinutes`, `computeRoadStatus`, `RoadStatusLegend`.

**Datos que usa:** rutas, paraderos, vehículos e incidentes (recibidos por props).

**Dependencias:** M0. Recibe los incidentes en vivo de M6 a través de los módulos que lo usan.

**Criterios de aceptación:**
- La página `/dev/mapa` muestra rutas, vehículos en movimiento, incidentes, semáforo y mapa de calor.
- Fluido con 30 vehículos; el build no se rompe por el renderizado en servidor.

---

### M2 · Pasajero

**Objetivo:** que el pasajero sepa cómo moverse y pueda viajar más seguro.

**Descripción:** pantalla principal del pasajero con el mapa en vivo, un buscador de rutas origen → destino, alertas en tiempo real y el botón **"Escanear unidad"**. Al escanear el QR (o escribir el código) de un vehículo, el pasajero ve la ficha de la unidad y puede **calificar**, **reportar al conductor**, **registrar un objeto olvidado** o **compartir su viaje seguro**.

**Funcionalidades:**

| # | Funcionalidad | Detalle |
|---|---|---|
| 2.1 | Vista principal | Mapa a pantalla completa con rutas, vehículos e incidentes en vivo, más un panel inferior deslizable |
| 2.2 | Selector de ciudad | Puno, Juliaca, Ilave, Desaguadero |
| 2.3 | Buscador de rutas | Origen y destino con búsqueda de paraderos; botón "Usar mi ubicación" que elige el paradero más cercano |
| 2.4 | Rutas directas | Rutas que pasan por ambos paraderos en orden (o a ≤ 400 m) |
| 2.5 | Rutas con transbordo | Si no hay directa, propone 1 transbordo en un paradero compartido o cercano (≤ 300 m) |
| 2.6 | Tarjeta de resultado | Línea, tipo, tarifa, dónde subir y bajar, número de paraderos, próxima llegada y estado de la vía |
| 2.7 | Alertas en vivo | Banner animado y notificación cuando llega un incidente de gravedad alta o crítica |
| 2.8 | Escanear unidad | Lectura de QR con la cámara o ingreso manual del código (ej. `PUN-L12-034`); si no hay permiso de cámara, pasa a manual |
| 2.9 | Ficha de la unidad | Placa, conductor, empresa, ruta, calificación promedio y número de calificaciones |
| 2.10 | ⭐ Calificar | 1 a 5 estrellas, comentario opcional y etiquetas rápidas ("Amable", "Puntual", "Música alta", "No respetó paradero") |
| 2.11 | 🚨 Reportar conductor | Categoría, descripción (texto o voz), gravedad y foto opcional; botón "Clasificar con IA" que precompleta categoría y gravedad |
| 2.12 | 🎒 Objeto olvidado | Descripción, foto opcional y contacto; devuelve un número de seguimiento y muestra el estado |
| 2.13 | 🛡️ Viaje seguro | Genera un enlace `/viaje/[token]` para compartir por WhatsApp o copiar |
| 2.14 | Página de viaje seguro | La familia ve la unidad, la ruta, la posición simulada y un botón para llamar al 105 (PNP) |
| 2.15 | Acceso directo por QR | La URL `/pasajero?unidad=CODIGO` abre directamente la ficha de esa unidad |

**Categorías de reporte:** maltrato · conducción peligrosa · cobro indebido · incumplimiento de ruta · acoso · otro.

**Reglas:**
- Los reportes son **anónimos**; el contacto solo se pide para objetos olvidados.
- Máximo 3 toques para enviar un reporte.
- La IA sugiere, pero el pasajero puede cambiar la categoría y la gravedad.

**API pública:** `PassengerView`, `ScanUnitDialog`, `RouteSearch`.

**Datos que usa:** rutas, paraderos, vehículos, incidentes; crea calificaciones, reportes y objetos olvidados.

**Dependencias:** M0, M1 (mapa), M6 (IA, voz y alertas en vivo).

**Criterios de aceptación:**
- Se puede buscar una ruta, abrir una unidad por código, calificar, reportar, registrar un objeto y abrir el enlace de viaje seguro, todo sin Supabase.

---

### M3 · SEO y páginas públicas

**Objetivo:** que PunoMóvil aparezca en Google cuando alguien busca cómo moverse en Puno.

**Descripción:** páginas públicas renderizadas en el servidor, rápidas e indexables, para cada **ciudad**, **ruta** y **empresa**, más una página del **estado de las vías**. Incluyen metadata única, datos estructurados (JSON-LD), preguntas frecuentes generadas desde los datos e imágenes para compartir en WhatsApp.

**Funcionalidades:**

| # | Funcionalidad | Detalle |
|---|---|---|
| 3.1 | Página de ciudad | `/rutas/[ciudad]`: rutas agrupadas por tipo con color, código, tarifa y frecuencia, más un mapa |
| 3.2 | Página de ruta | `/rutas/[ciudad]/[linea]`: paraderos en orden, tarifa, frecuencia, horario, empresa, estado de la vía e incidentes activos |
| 3.3 | Preguntas frecuentes | Generadas desde los datos: ¿cuánto cuesta?, ¿cada cuánto pasa?, ¿dónde tomarla?, ¿a qué hora empieza? |
| 3.4 | Página de empresa | `/empresas/[slug]`: rutas que opera, calificación, reportes, posición en el ranking y puntaje |
| 3.5 | Estado de las vías | `/alertas`: semáforo por ruta, incidentes activos y hora de actualización |
| 3.6 | Metadata única | Título, descripción, canonical, Open Graph y Twitter por página |
| 3.7 | Datos estructurados | JSON-LD: `BusTrip` / `BoatTrip`, `BreadcrumbList`, `FAQPage`, `Organization` con `AggregateRating` |
| 3.8 | Imagen para compartir | Imagen Open Graph dinámica por ruta (nombre, origen → destino, tarifa, marca) |
| 3.9 | Breadcrumbs | Inicio › Rutas › Ciudad › Ruta |
| 3.10 | Sitemap y robots | Sitemap con prioridades y frecuencias; robots que bloquea `/pasajero`, `/conductor`, `/admin`, `/api`, `/viaje` |
| 3.11 | Actualización periódica | Rutas se regeneran cada 60 s y alertas cada 30 s |
| 3.12 | Llamado a la acción | "Ver combis en vivo" → `/pasajero` |

**Búsquedas objetivo:** "qué combi me lleva a la UNA Puno", "transporte Puno Juliaca horario", "lancha a los Uros precio", "línea 12 Puno paraderos".

**Reglas:**
- Todo el contenido principal en HTML del servidor; el mapa es lo único que se carga en el cliente.
- Un solo `<h1>` por página y HTML semántico.
- Cada página indica "Información referencial de demostración".

**API pública:** `buildRouteMetadata`, `RouteJsonLd`, `CompanyJsonLd`.

**Dependencias:** M0, M1 (mapa y semáforo), M5 (estadísticas de empresas, vía la capa de datos).

**Criterios de aceptación:**
- El build genera las páginas estáticas; cada página tiene título, descripción y canonical únicos.
- Se leen correctamente con JavaScript desactivado (salvo el mapa).
- Lighthouse SEO ≥ 95.

---

### M4 · Conductor

**Objetivo:** que el conductor comunique problemas en segundos y sin distraerse.

**Descripción:** pantalla simple, con botones grandes, donde el conductor elige su unidad y reporta incidentes de tres formas: **botones rápidos de un toque**, **formulario completo** o **por voz**. Cada incidente se guarda con su ubicación y se envía **al instante** a los pasajeros. También gestiona los objetos olvidados que los pasajeros reportaron en su unidad.

**Funcionalidades:**

| # | Funcionalidad | Detalle |
|---|---|---|
| 4.1 | Selección de unidad | Lista con buscador (código, placa, ruta); se recuerda en el dispositivo y se puede cambiar |
| 4.2 | Encabezado | Unidad, ruta, nombre del conductor y su calificación promedio |
| 4.3 | Mapa compacto | Su ruta y la posición simulada de su unidad |
| 4.4 | Botón principal | "🚨 Reportar incidente", de todo el ancho y al menos 72 px de alto |
| 4.5 | Botones rápidos | 🚧 Bloqueo · 🚗 Accidente · 🔧 Falla mecánica · 🐌 Congestión; crean el incidente en un toque con la ubicación actual |
| 4.6 | Formulario completo | Tipo (tarjetas con ícono), descripción, gravedad, ubicación y foto opcional |
| 4.7 | Reporte por voz | Mantener presionado el micrófono para dictar; la IA precompleta el tipo y la gravedad |
| 4.8 | Ubicación automática | Posición simulada de la unidad, o GPS real si el navegador lo permite; mini mapa de confirmación |
| 4.9 | Envío y difusión | Guarda el incidente y lo envía en vivo a todos los mapas; notificación "Alerta enviada a los pasajeros" y vibración |
| 4.10 | Mis reportes de hoy | Lista con el estado de cada incidente (reportado, en atención, resuelto) |
| 4.11 | Objetos olvidados | Lista de los reportados en su unidad; cambia el estado: encontrado → en coordinación → devuelto; al marcar "encontrado" ve el contacto del pasajero |
| 4.12 | Modo conducción | Botones más grandes, menos texto y fondo oscuro de alto contraste |

**Tipos de incidente:** accidente · falla mecánica · congestión · bloqueo · seguridad · clima · otro.

**Reglas:**
- Reporte rápido en máximo **2 toques**; reporte completo en menos de 20 segundos.
- Aviso visible: "Reporta solo cuando el vehículo esté detenido".
- Si la IA o la voz fallan, el formulario sigue funcionando de forma manual.

**API pública:** `DriverView`, `IncidentReportForm`.

**Datos que usa:** vehículos, conductores, rutas, objetos olvidados; crea incidentes y cambia estados de objetos.

**Dependencias:** M0, M1 (mapa), M6 (voz, IA y difusión en vivo).

**Criterios de aceptación:**
- Se elige una unidad, se envía un incidente rápido y uno completo, ambos aparecen en "Mis reportes" y en el sistema, y se cambia el estado de un objeto olvidado, todo sin Supabase.

---

### M5 · Admin y analítica

**Objetivo:** dar a la empresa o municipalidad una visión completa para actuar.

**Descripción:** panel de control con **indicadores clave**, una **bandeja unificada** para atender incidentes, reportes y objetos olvidados, un **mapa de calor**, **gráficos** con conclusiones automáticas y **rankings** de conductores y empresas. Los incidentes nuevos llegan en vivo.

**Funcionalidades:**

| # | Funcionalidad | Detalle |
|---|---|---|
| 5.1 | Filtros globales | Ciudad, empresa y periodo (24 h, 72 h, 7 días); aplican a todo el panel |
| 5.2 | Indicadores (KPIs) | Incidentes activos (con variación frente al periodo anterior), reportes pendientes, calificación promedio, objetos devueltos / total, rutas bloqueadas o en riesgo |
| 5.3 | Bandeja unificada | Tabla de incidentes, reportes y objetos con tipo, categoría, gravedad, unidad, ruta, descripción, clasificación IA, estado y antigüedad |
| 5.4 | Orden y filtros | Ordenada por gravedad y fecha; filtros por tipo, estado y gravedad; búsqueda de texto; paginación |
| 5.5 | Detalle | Panel lateral con toda la información, foto de evidencia, ubicación en mini mapa y botones para cambiar el estado |
| 5.6 | Entradas en vivo | Los incidentes nuevos aparecen arriba resaltados y con notificación |
| 5.7 | Mapa | Mapa de calor de incidentes, marcadores activos y semáforo de todas las rutas |
| 5.8 | Gráfico: reportes por categoría | Barras |
| 5.9 | Gráfico: incidentes por ruta y tipo | Barras apiladas |
| 5.10 | Gráfico: actividad por hora | Línea de incidentes y reportes por hora del día (horas punta) |
| 5.11 | Gráfico: distribución de calificaciones | Dona de 1 a 5 estrellas |
| 5.12 | Conclusiones automáticas | Una frase por gráfico, ej. "La mayoría de los reportes son por cobro indebido (40 %)" |
| 5.13 | Ranking de conductores | Mejores y peores: calificación, reportes y puntaje de 0 a 100; etiqueta "⚠️ Requiere revisión" con 3 o más reportes graves |
| 5.14 | Ranking de empresas | Puntaje, calificación, reportes e incidentes, con enlace a su página pública |
| 5.15 | Exportar CSV | Descarga de la tabla filtrada |

**Fórmula de puntaje:** `calificación promedio × 20 − número de reportes × 3`, acotado entre 0 y 100.

**Reglas:**
- No se muestran datos personales de pasajeros, salvo el contacto en el detalle de objetos olvidados.
- La información no depende solo del color: siempre lleva texto o ícono.
- En el celular, la tabla se convierte en tarjetas.

**API pública:** `AdminDashboard`.

**Datos que usa:** todo: incidentes, reportes, objetos, calificaciones, estadísticas de conductores y empresas; cambia estados.

**Dependencias:** M0, M1 (mapa de calor y semáforo), M6 (incidentes en vivo y etiqueta de IA).

**Criterios de aceptación:**
- Con los datos de prueba se ven los KPIs, la bandeja con filtros, el detalle con cambio de estado, el mapa de calor, los 4 gráficos y los rankings, todo sin Supabase.

---

### M6 · IA y tiempo real

**Objetivo:** hacer la plataforma inteligente e instantánea.

**Descripción:** dos servicios que usan los demás módulos.
1. **IA:** clasifica textos libres de pasajeros y conductores en categoría, gravedad y acción sugerida; convierte la voz en texto.
2. **Tiempo real:** hace que un incidente nuevo llegue al instante a todos los mapas abiertos.

Ambos tienen **plan B**: si no hay API key se usan reglas por palabras clave, y si no hay Supabase las alertas viajan entre pestañas del mismo navegador.

**Funcionalidades — IA:**

| # | Funcionalidad | Detalle |
|---|---|---|
| 6.1 | Endpoint de clasificación | `POST /api/ai/clasificar` con `{ text, kind: 'reporte' \| 'incidente' }` |
| 6.2 | Salida estructurada | Categoría, gravedad, acción sugerida (máx. 120 caracteres) y confianza (0 a 1), validadas con zod |
| 6.3 | Proveedor configurable | Claude o Gemini mediante el AI SDK; la API key solo en el servidor |
| 6.4 | Contexto local | Prompt con criterios de gravedad y jerga de Puno ("combi", "cobrador", "pasaje", "no paró en el paradero") |
| 6.5 | Respaldo por reglas | Clasificador por palabras clave cuando no hay key, hay error o se excede el tiempo (8 s) |
| 6.6 | Límite de uso | Máximo de solicitudes por minuto por IP |
| 6.7 | Función cliente | `classifyText` nunca falla: si todo cae, devuelve la clasificación por reglas |
| 6.8 | Voz a texto | Hook `useSpeechToText` con la Web Speech API en español de Perú |
| 6.9 | Botón de micrófono | `VoiceInputButton` con animación de ondas y texto en vivo; se oculta si el navegador no lo soporta |
| 6.10 | Idiomas | Español activo; quechua y aimara como "próximamente" |
| 6.11 | Etiqueta de IA | `AIClassificationBadge`: "IA · 92 %" o "Reglas", con la acción sugerida |

**Criterios de gravedad:**

| Gravedad | Cuándo |
|---|---|
| 🔴 Crítica | Riesgo inmediato para la vida: accidente con heridos, conductor ebrio, agresión física, acoso |
| 🟠 Alta | Conducta peligrosa o abuso directo: conducción temeraria, bloqueo total, maltrato a escolares, cobro indebido con agresión |
| 🟡 Media | Afecta el servicio sin riesgo directo: no paró en el paradero, desvío de ruta, congestión fuerte |
| 🟢 Baja | Molestias menores: música alta, demora leve, unidad sucia |

**Funcionalidades — Tiempo real:**

| # | Funcionalidad | Detalle |
|---|---|---|
| 6.12 | Publicar incidente | `publishIncidentEvent`: con Supabase envía un evento por el canal `incidentes`; sin Supabase usa `BroadcastChannel` entre pestañas |
| 6.13 | Escuchar incidentes | `useLiveIncidents`: lista en vivo sin duplicados, el último incidente (`latest`), si está conectado y el modo (Supabase o local) |
| 6.14 | Filtros | Por ruta o ciudad |
| 6.15 | Indicador "En vivo" | Punto verde pulsante (Supabase) o gris (local) |
| 6.16 | Página de prueba | `/dev/tiempo-real` para probar con dos pestañas |

**API pública:** `classifyText`, `useSpeechToText`, `VoiceInputButton`, `AIClassificationBadge`, `useLiveIncidents`, `publishIncidentEvent`, `LiveIndicator`.

**Dependencias:** M0. Lo consumen M2, M4 y M5.

**Criterios de aceptación:**
- El endpoint responde con y sin API key.
- Un incidente simulado en una pestaña aparece en la otra en menos de 1 segundo.
- La voz funciona en Chrome.

---

## 7. Cómo se conectan los módulos

### Flujo principal: del conductor al pasajero y al admin

```
 CONDUCTOR (M4)                IA (M6)                 TIEMPO REAL (M6)          PASAJERO (M2) / ADMIN (M5)
 ─────────────                 ───────                 ────────────────          ─────────────────────────
 Dicta: "hay un bloqueo  ──►  Clasifica:
 en la salida a Juliaca"      bloqueo · alta
        │                           │
        ▼                           ▼
 Confirma y envía ──► createIncident (M0) ──► publishIncidentEvent ──► useLiveIncidents
                                                                             │
                                                                             ▼
                                                          Mapa (M1): marcador + vía 🔴
                                                          Pasajero: banner + toast
                                                          Admin: nueva fila resaltada
                                                          SEO /alertas: se actualiza en ≤ 30 s
```

### Flujo del pasajero con la unidad

```
 Escanea QR ──► getVehicleByCode ──► Ficha de la unidad
                                         ├─ ⭐ Calificar ──────► ratings ──► Ranking (M5) y página de empresa (M3)
                                         ├─ 🚨 Reportar ──► IA ──► passenger_reports ──► Bandeja admin (M5)
                                         ├─ 🎒 Objeto olvidado ─► lost_items ──► Conductor (M4) y Admin (M5)
                                         └─ 🛡️ Viaje seguro ───► /viaje/[token] (familia)
```

### Matriz de dependencias

| Módulo ↓ usa → | M0 | M1 | M2 | M3 | M4 | M5 | M6 |
|---|---|---|---|---|---|---|---|
| **M1 Mapa** | ✅ | — | | | | | |
| **M2 Pasajero** | ✅ | ✅ | — | | | | ✅ |
| **M3 SEO** | ✅ | ✅ | | — | | | |
| **M4 Conductor** | ✅ | ✅ | | | — | | ✅ |
| **M5 Admin** | ✅ | ✅ | | | | — | ✅ |
| **M6 IA y tiempo real** | ✅ | | | | | | — |

---

## 8. Arquitectura técnica

```
┌───────────────────────── Next.js 16 (App Router) ─────────────────────────┐
│  (public)  SSR/SSG + SEO        │  (app)  Cliente, noindex                 │
│  /  /rutas/...  /empresas/...   │  /pasajero  /conductor  /admin           │
│  /alertas                       │  /viaje/[token]                          │
├─────────────────────────────────┴──────────────────────────────────────────┤
│  features/  map · passenger · driver · admin · ai · realtime · seo         │
├────────────────────────────────────────────────────────────────────────────┤
│  lib/types.ts (CONTRATO)   lib/data/ (repositorio)   lib/store.ts (Zustand) │
│                                 │                                           │
│                     ┌───────────┴───────────┐                               │
│                 Supabase                seed.ts                             │
│          Postgres + Realtime       (respaldo en memoria)                    │
│             + Storage                                                       │
├────────────────────────────────────────────────────────────────────────────┤
│  app/api/ai/clasificar → AI SDK (Claude o Gemini) — key solo en servidor     │
└────────────────────────────────────────────────────────────────────────────┘
```

### Principios
1. **Contrato primero:** `src/lib/types.ts` es la única fuente de verdad. Solo el Arquitecto lo modifica.
2. **Repositorio único:** ningún componente llama a Supabase directamente; todo pasa por `@/lib/data`.
3. **Respaldo local:** sin Supabase, la app funciona con los datos de prueba. La demo nunca se cae.
4. **Una carpeta por agente** dentro de `src/features/`, con un `index.ts` como API pública.
5. **Mapa solo en el cliente:** `"use client"` + `dynamic(..., { ssr: false })`.
6. **Secretos solo en el servidor:** la API key de la IA nunca lleva prefijo `NEXT_PUBLIC_`.
7. **Degradación elegante:** cada servicio externo (IA, voz, Supabase, cámara) tiene un plan B.

### Estructura de carpetas
```
src/
├─ app/
│  ├─ (public)/
│  │  ├─ page.tsx                          Landing
│  │  ├─ rutas/[ciudad]/page.tsx
│  │  ├─ rutas/[ciudad]/[linea]/page.tsx   (+ opengraph-image.tsx)
│  │  ├─ empresas/[slug]/page.tsx
│  │  └─ alertas/page.tsx
│  ├─ (app)/
│  │  ├─ layout.tsx                        Header + RoleSwitcher, noindex
│  │  ├─ pasajero/page.tsx
│  │  ├─ conductor/page.tsx
│  │  ├─ admin/page.tsx
│  │  └─ dev/ mapa · tiempo-real · qr      Páginas de prueba
│  ├─ viaje/[token]/page.tsx
│  ├─ api/ai/clasificar/route.ts
│  ├─ sitemap.ts · robots.ts · layout.tsx · not-found.tsx · error.tsx
├─ features/
│  ├─ map/ passenger/ driver/ admin/ ai/ realtime/ seo/
├─ components/ ui (shadcn) · shared
├─ lib/ types.ts · schemas.ts · constants.ts · store.ts · utils.ts · supabase/ · data/
├─ data/seed.ts
supabase/ schema.sql · seed.sql
ARCHITECTURE.md · REQUESTS.md · DEMO.md
```

### API pública acordada entre módulos

| Módulo | Exporta desde `index.ts` |
|---|---|
| `features/map` | `RegionMap`, `useSimulatedVehicles`, `estimateEtaMinutes`, `computeRoadStatus`, `RoadStatusLegend` |
| `features/passenger` | `PassengerView`, `ScanUnitDialog`, `RouteSearch` |
| `features/driver` | `DriverView`, `IncidentReportForm` |
| `features/admin` | `AdminDashboard` |
| `features/ai` | `classifyText`, `useSpeechToText`, `VoiceInputButton`, `AIClassificationBadge` |
| `features/realtime` | `useLiveIncidents`, `publishIncidentEvent`, `LiveIndicator` |
| `features/seo` | `buildRouteMetadata`, `RouteJsonLd`, `CompanyJsonLd` |

### Funciones de la capa de datos (`@/lib/data`)

| Lectura | Escritura (Server Actions) |
|---|---|
| `getCities`, `getCityBySlug` | `createRating` |
| `getCompanies`, `getCompanyBySlug` | `createPassengerReport` |
| `getRoutes`, `getRouteBySlug`, `getStops` | `createLostItem`, `updateLostItemStatus` |
| `getVehicles`, `getVehicleByCode`, `getDrivers` | `createIncident`, `updateIncidentStatus` |
| `getRatings`, `getReports`, `getLostItems`, `getIncidents` | `updateReportStatus` |
| `getDriverStats`, `getCompanyStats`, `isUsingSupabase` | |

---

## 9. Modelo de datos

| Tabla | Campos principales | Usada por |
|---|---|---|
| `cities` | id, slug, name, lat, lng | Todos |
| `companies` | id, slug, name, city_slug, phone | M3, M5 |
| `routes` | id, slug, code, name, city_slug, company_id, type, color, fare, path (jsonb), frequency_min, schedule | M1, M2, M3 |
| `stops` | id, route_id, name, lat, lng, order | M1, M2, M3 |
| `drivers` | id, name, company_id, license_number, photo_url | M2, M4, M5 |
| `vehicles` | id, code, plate, route_id, company_id, driver_id, capacity | M1, M2, M4 |
| `ratings` | id, vehicle_id, driver_id, stars, comment, created_at | M2 → M5, M3 |
| `passenger_reports` | id, vehicle_id, driver_id, category, severity, description, photo_url, status, ai (jsonb), created_at | M2 → M5 |
| `lost_items` | id, vehicle_id, description, photo_url, contact, status, created_at | M2 → M4, M5 |
| `incidents` | id, vehicle_id, driver_id, route_id, type, description, lat, lng, severity, status, source, ai (jsonb), created_at | M4 → M1, M2, M3, M5 |

**Relaciones:**
```
cities 1─* routes *─1 companies 1─* drivers
routes 1─* stops
routes 1─* vehicles *─1 drivers
vehicles 1─* ratings · passenger_reports · lost_items · incidents
```

---

## 10. Estados y reglas de negocio

### Ciclos de vida

| Entidad | Estados | Quién cambia el estado |
|---|---|---|
| Reporte de pasajero | `pendiente → en_atencion → resuelto` o `descartado` | Admin |
| Objeto olvidado | `pendiente → encontrado → en_coordinacion → devuelto` | Conductor y Admin |
| Incidente | `reportado → en_atencion → resuelto` | Admin (y el conductor puede marcar resuelto) |

### Reglas principales
1. Un incidente **no resuelto** afecta el semáforo de las rutas a ≤ 300 m.
2. Un vehículo se detiene si tiene un bloqueo activo a ≤ 300 m por delante.
3. El puntaje de conductores y empresas va de 0 a 100: `calificación × 20 − reportes × 3`.
4. "⚠️ Requiere revisión": conductor con 3 o más reportes de gravedad alta o crítica.
5. Los reportes de pasajeros son anónimos.
6. La IA sugiere; la persona siempre puede corregir la categoría y la gravedad.
7. El enlace de viaje seguro no contiene datos personales del pasajero.

---

## 11. Stack tecnológico

| Capa | Herramientas | Para qué |
|---|---|---|
| Framework | **Next.js 16.x** (App Router, Turbopack), React 19, TypeScript estricto, pnpm | SSR/SSG para SEO, Server Actions, Route Handlers |
| UI | Tailwind CSS v4, shadcn/ui, Motion, lucide-react, sonner | Diseño profesional, animaciones, íconos, notificaciones |
| Formularios | react-hook-form + zod | Validación de reportes y calificaciones |
| Mapa | MapLibre GL JS v6 + react-map-gl, OpenFreeMap, Turf.js, heatmap nativo | Mapa 2D, simulación, distancias, mapa de calor |
| Dashboard | shadcn/ui Charts (Recharts), TanStack Table | Gráficos y bandeja de reportes |
| Datos | Supabase (Postgres, Realtime, Storage) + `@supabase/ssr`, Zustand | Base de datos, alertas en vivo, fotos, estado global |
| IA | AI SDK de Vercel + Claude o Gemini, Web Speech API | Clasificación estructurada y voz a texto |
| QR | `qrcode.react`, `@yudiel/react-qr-scanner` | Generar y leer QR de las unidades |
| SEO | `generateMetadata`, `generateStaticParams`, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, JSON-LD | Posicionamiento en Google |
| Despliegue | Vercel | Link público para el jurado |

> Fijen versiones exactas en `package.json`. No usen `latest` en un proyecto con varios agentes.

---

## 12. Mapa de pantallas y rutas

| URL | Pantalla | Módulo | Pública / indexable |
|---|---|---|---|
| `/` | Landing | M0 | ✅ |
| `/rutas/[ciudad]` | Rutas de una ciudad | M3 | ✅ |
| `/rutas/[ciudad]/[linea]` | Detalle de una ruta | M3 | ✅ |
| `/empresas/[slug]` | Reputación de una empresa | M3 | ✅ |
| `/alertas` | Estado de las vías | M3 | ✅ |
| `/pasajero` | Mapa, buscador y escaneo de unidad | M2 | ❌ noindex |
| `/pasajero?unidad=CODIGO` | Ficha de una unidad (desde el QR) | M2 | ❌ |
| `/viaje/[token]` | Viaje seguro para la familia | M2 | ❌ |
| `/conductor` | Panel del conductor | M4 | ❌ |
| `/admin` | Panel de administración | M5 | ❌ |
| `/api/ai/clasificar` | Endpoint de IA | M6 | ❌ |
| `/dev/mapa`, `/dev/tiempo-real`, `/dev/qr` | Páginas de prueba | M1, M6, P7 | ❌ |

---

## 13. Orden de ejecución de los prompts

| Fase | Prompt | Agente | Depende de |
|---|---|---|---|
| 1 | **P0** | Arquitecto — inicializar el proyecto | — |
| 2 (paralelo) | **P1** | Mapa y monitoreo | P0 |
| 2 (paralelo) | **P2** | Pasajero | P0 |
| 2 (paralelo) | **P3** | SEO y páginas públicas | P0 |
| 2 (paralelo) | **P4** | Conductor | P0 |
| 2 (paralelo) | **P5** | Admin y analítica | P0 |
| 2 (paralelo) | **P6** | IA y tiempo real | P0 |
| 3 | **P7** | Integración, QA y demo | P1 a P6 |

### Reglas para todos los agentes
1. Leer `ARCHITECTURE.md` y `src/lib/types.ts` antes de escribir código.
2. Trabajar **solo** en su carpeta de `features/` y en la página de su ruta.
3. No modificar `lib/types.ts`, `lib/data/*` ni `data/seed.ts`. Si falta algo, dejarlo en `REQUESTS.md` y seguir.
4. Importar los módulos de otros agentes por los nombres acordados, aunque todavía sean placeholders.
5. Interfaz en español y mobile-first.
6. Al terminar: `pnpm lint` y `pnpm build` sin errores, y un informe con el formato pedido.
7. Commits pequeños en una rama propia (`feat/m1-map`, `feat/m2-passenger`, etc.).

---

## 14. Flujo de la demo (3 minutos)

| Paso | Qué se muestra | Módulos | Frase para el jurado |
|---|---|---|---|
| 1 | Página `/rutas/puno/linea-12` con paraderos, tarifa y mapa | M3, M1 | "Hoy nadie encuentra en Google qué combi tomar en Puno. Con PunoMóvil, cada ruta tiene su página." |
| 2 | Pasajero busca "Terminal Terrestre → Ciudad Universitaria UNA" y ve la combi moverse | M2, M1 | "Sabes qué tomar y en cuántos minutos llega." |
| 3 | Conductor (otra pestaña u otro celular) dicta "hay un bloqueo en la salida a Juliaca" | M4, M6 | "El conductor no escribe: habla, y la IA clasifica el incidente." |
| 4 | Al pasajero le llega la alerta, la vía se pone 🔴 | M6, M1, M2 | "Todos los pasajeros de esa ruta lo saben al instante." |
| 5 | Pasajero escanea el QR, califica y comparte su viaje seguro | M2 | "Cada unidad tiene identidad y reputación." |
| 6 | Admin ve el incidente, cambia su estado y muestra gráficos, mapa de calor y ranking | M5 | "Cada reporte se convierte en datos para mejorar el transporte." |

---

## 15. Riesgos y planes B

| Riesgo | Plan B |
|---|---|
| Supabase no se configura a tiempo | Datos de prueba en memoria + BroadcastChannel entre pestañas |
| Sin API key de IA o sin internet | Clasificador por palabras clave |
| El navegador no soporta voz | Campo de texto y botones rápidos |
| La cámara no lee el QR | Ingresar el código de la unidad manualmente |
| El mapa base no carga | Estilo raster de OpenStreetMap |
| Conflictos entre agentes | Carpetas separadas, contrato fijo y `REQUESTS.md` |
| Algo falla durante la demo | Botón "Reiniciar demo" en `/admin` y guion con planes B en `DEMO.md` |

---

## 16. Mejoras futuras

Para mencionar al jurado como hoja de ruta:

- GPS real en las unidades (app del conductor o dispositivo en el vehículo).
- Reportes por voz en **quechua y aimara**.
- Predicción de tiempos de llegada y de congestión con Machine Learning.
- Lectura automática de noticias y redes para anticipar paros (PLN).
- Pago digital del pasaje y control del pasaje escolar.
- Integración con la municipalidad y la SUTRAN para fiscalización.
- App nativa y notificaciones push.
