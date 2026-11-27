# Guion de Demo — PunoMóvil (3 minutos)

> **Frase central para el jurado:**
> *"PunoMóvil no solo te dice qué combi tomar: conecta a pasajeros, conductores y empresas. Cuando un conductor reporta un bloqueo, todos lo ven al instante en su mapa, y cada reporte se convierte en datos para mejorar el transporte de la región."*

---

## Preparación previa (2 minutos antes de presentar)
1. Tener abiertas **3 pestañas** en Chrome (o 2 pestañas + 1 celular):
   - **Pestaña 1 (SEO + Pasajero)**: `http://localhost:3000/rutas/puno/linea-12` (o URL de producción en Vercel).
   - **Pestaña 2 (Conductor)**: `http://localhost:3000/conductor` (unidad `PUN-INT-301` o `PUN-L12-034` ya seleccionada).
   - **Pestaña 3 (Admin)**: `http://localhost:3000/admin`.
2. *(Opcional)* Tener impresa o abierta la hoja de QR en `/dev/qr` para escanear `PUN-L12-034`.

---

## Paso 1 — SEO: "Cómo llegar" en Google (25 s)
- **URL**: `/rutas/puno/linea-12`
- **Qué mostrar**: Hacer scroll rápido por los paraderos ordenados, tarifa referencial (`S/ 1.50`), frecuencia (`cada 6 min`), semáforo vial, preguntas frecuentes generadas automáticamente y el mapa debajo.
- **Frase al jurado**: *"Hoy nadie encuentra en Google qué combi tomar en Puno. Con PunoMóvil, cada ciudad, ruta y empresa tiene su propia página indexable con datos estructurados JSON-LD e imagen Open Graph lista para WhatsApp."*
- **Clic final**: Pulsar **"Ver combis en vivo"** → navega a `/pasajero`.

---

## Paso 2 — Pasajero busca su ruta y ve las combis moverse (30 s)
- **URL**: `/pasajero`
- **Clics**:
  1. Abrir el panel inferior **"¿A dónde vas? Buscar rutas y alertas"**.
  2. Elegir Origen: **Terminal Terrestre de Puno** → Destino: **Ciudad Universitaria UNA Puno**.
  3. Tocar la tarjeta **L12** para resaltarla en el mapa.
- **Frase al jurado**: *"En segundos sabes qué línea tomar, dónde subir, cuánto cuesta, en cuántos minutos llega la próxima unidad y si la vía está libre."*
- **Plan B**: Si falla la geolocalización, seleccionar los paraderos directamente del selector.

---

## Paso 3 — Conductor reporta un bloqueo por voz (30 s)
- **URL**: Pestaña 2 → `/conductor`
- **Clics**:
  1. Pulsar el botón gigante **"🚨 Reportar incidente"**.
  2. Tocar **"Hablar"** (micrófono) y dictar: *"Hay un bloqueo con piedras en la salida a Juliaca, pasando el óvalo"*.
  3. Mostrar cómo la IA clasifica automáticamente **Bloqueo · Alta** con acción sugerida.
  4. Pulsar **"Enviar alerta"**.
- **Frase al jurado**: *"El conductor no necesita escribir ni distraerse: habla, la IA clasifica el incidente y en un toque alerta a toda la región."*
- **Plan B**: Si el micrófono falla o no hay permiso en el navegador, usar directamente el botón rápido de 1 toque **"Bloqueo"** en la pantalla principal del conductor.

---

## Paso 4 — Alerta instantánea en el mapa del pasajero (25 s)
- **URL**: Volver a Pestaña 1 (`/pasajero`)
- **Qué mostrar**: El banner rojo animado en la parte superior, el toast de alerta y el marcador pulsante en el mapa + cambio de estado de la vía en el semáforo.
- **Frase al jurado**: *"En menos de un segundo, todos los pasajeros y el panel de control reciben la alerta en vivo — incluso sin GPS propietario, usando Supabase Realtime con respaldo local."*
- **Plan B**: Si la red del auditorio bloquea WebSockets de Supabase, `BroadcastChannel` mantiene la sincronización instantánea entre pestañas del mismo navegador.

---

## Paso 5 — Identidad de unidad con QR, calificación y Viaje Seguro (35 s)
- **URL**: Pestaña 1 (`/pasajero`)
- **Clics**:
  1. Pulsar el botón flotante **"Escanear unidad"** (o abrir `/pasajero?unidad=PUN-L12-034`).
  2. Mostrar la ficha de la unidad (`PUN-L12-034`, placa `Z1A-934`, conductor, empresa y estrellas).
  3. Tocar **"Calificar"** → 5 estrellas + chip **"Puntual"** → enviar.
  4. Tocar **"Viaje seguro"** → mostrar botón de WhatsApp y abrir la vista previa `/viaje/[token]` con la posición en vivo y el botón **"Llamar al 105 (PNP)"**.
- **Frase al jurado**: *"Cada unidad tiene identidad y reputación pública. Además, cualquier pasajero puede compartir un enlace de viaje seguro con su familia sin exponer datos personales."*
- **Plan B**: Si la cámara no está disponible, usar el botón rápido **`PUN-L12-034`** en la pestaña "Ingresar código".

---

## Paso 6 — Panel Admin: gestión, mapa de calor, analítica y ranking (35 s)
- **URL**: Pestaña 3 → `/admin`
- **Clics**:
  1. Mostrar los **5 KPIs** superiores y el nuevo incidente resaltado arriba en la **Bandeja**.
  2. Tocar el incidente → en el panel lateral cambiar su estado a **"En atención"**.
  3. Pasar a la pestaña **"Mapa de calor"** (concentración de incidentes + semáforo).
  4. Pasar a **"Analítica"** (4 gráficos con conclusiones automáticas) y **"Ranking"** (empresas con enlace público y conductores con alerta *"⚠️ Requiere revisión"*).
- **Frase al jurado**: *"Cada reporte ciudadano y cada alerta de conductor se convierten en datos accionables para empresas y municipalidades, con transparencia pública para toda la región Puno."*

---

## URLs de referencia rápida
- Landing: `/`
- SEO Ciudad: `/rutas/puno` · `/rutas/juliaca` · `/rutas/ilave` · `/rutas/desaguadero`
- SEO Ruta: `/rutas/puno/linea-12` · `/rutas/puno/lacustre-muelle-uros`
- SEO Empresa: `/empresas/titikaka-express`
- SEO Alertas: `/alertas`
- App Pasajero: `/pasajero` (QR directo: `/pasajero?unidad=PUN-L12-034`)
- App Conductor: `/conductor`
- App Admin: `/admin`
- Pruebas internas (`noindex`): `/dev/mapa` · `/dev/tiempo-real` · `/dev/qr`
