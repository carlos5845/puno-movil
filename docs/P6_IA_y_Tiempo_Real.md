# PROMPT 6 — IA y tiempo real (M6)

> Ejecutar después de P0. Puede correr en paralelo con P1 a P5.

---

## ROL
Eres un Ingeniero de IA y Backend Senior, experto en el AI SDK de Vercel (salidas estructuradas con zod), Route Handlers de Next.js 16, Web Speech API y Supabase Realtime. Construyes integraciones robustas que **siempre** tienen un plan B cuando falla la red, la API key o el navegador.

## CONTEXTO
- Proyecto **PunoMóvil**: plataforma de transporte público para toda la región Puno (Perú). Lee primero `ARCHITECTURE.md`, `src/lib/types.ts` y los README de `src/features/ai/` y `src/features/realtime/`.
- Dos ganchos del proyecto dependen de ti:
  1. **IA:** el pasajero o el conductor escribe o dicta libremente y la IA devuelve categoría, gravedad y acción sugerida.
  2. **Tiempo real:** cuando un conductor reporta un incidente, todos los mapas abiertos (pasajeros y admin) lo reciben al instante.
- Los consumen en paralelo: Pasajero (M2), Conductor (M4) y Admin (M5), con estos nombres exactos:
  - `@/features/ai`: `classifyText`, `useSpeechToText`, `VoiceInputButton`, `AIClassificationBadge`
  - `@/features/realtime`: `useLiveIncidents`, `publishIncidentEvent`
- Variables de entorno (solo servidor): `AI_PROVIDER` (`anthropic` | `google`), `AI_API_KEY`, `AI_MODEL`. Supabase: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`. La capa de datos ya expone `isUsingSupabase()`.

## TAREA

### A. IA (`src/features/ai/`)

1. **Route Handler** `src/app/api/ai/clasificar/route.ts` (POST):
   - Entrada validada con zod: `{ text: string (5–1000 caracteres), kind: 'reporte' | 'incidente' }`.
   - Usa el AI SDK (`generateObject`) con el proveedor según `AI_PROVIDER` y un esquema zod de salida equivalente a `AIClassification`:
     - Para `reporte`: `category` ∈ `ReportCategory`.
     - Para `incidente`: `category` ∈ `IncidentType`.
     - `severity` ∈ `Severity`, `suggestedAction` (máx. 120 caracteres, en español), `confidence` 0–1.
   - Prompt de sistema con criterios de gravedad claros y ejemplos (pocos ejemplos, contexto de transporte en Puno, incluyendo jerga local como "combi", "cobrador", "pasaje", "no paró en el paradero").
   - Tiempo máximo de 8 s. Si no hay API key, hay error o se excede el tiempo → **clasificador por reglas** (palabras clave con pesos) en `features/ai/lib/rules.ts`, con `source: 'reglas'`.
   - Límite simple de solicitudes por IP en memoria (ej. 20 por minuto).

2. **`classifyText(text, kind)`**: función cliente que llama al endpoint y nunca lanza error (si todo falla, devuelve la clasificación por reglas calculada en el cliente).

3. **`useSpeechToText({ lang = 'es-PE' })`**: hook sobre Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) que devuelve `{ supported, listening, transcript, interim, start, stop, error }`.

4. **`VoiceInputButton`**: botón de micrófono (mantener presionado o tocar para iniciar/detener), con animación de ondas mientras escucha, texto parcial en vivo y callback `onTranscript(text)`. Si el navegador no lo soporta, no se muestra.
   - Selector de idioma con español (activo) y una nota "Quechua y aimara: próximamente", como propuesta de valor.

5. **`AIClassificationBadge`**: chip que muestra "IA · 92 %" o "Reglas" con un tooltip con la acción sugerida.

### B. Tiempo real (`src/features/realtime/`)

1. **`publishIncidentEvent(incident)`**:
   - Con Supabase: no hace falta enviar nada extra (la inserción en `incidents` ya dispara Realtime), pero envía también un evento `broadcast` en el canal `incidentes` para baja latencia.
   - Sin Supabase: emite el incidente por **`BroadcastChannel('punomovil-incidentes')`**, para que funcione entre pestañas del mismo navegador en la demo.

2. **`useLiveIncidents(initial: Incident[], options?: { routeId?, citySlug? })`**:
   - Devuelve `{ incidents, latest, connected, mode: 'supabase' | 'local' }`.
   - Con Supabase: suscripción a `postgres_changes` (INSERT y UPDATE) en `incidents` + el canal `broadcast`, sin duplicados (por `id`).
   - Sin Supabase: escucha el `BroadcastChannel`.
   - `latest` cambia con cada incidente nuevo (para que M2 y M5 muestren toasts y animaciones).
   - Limpia las suscripciones al desmontar.

3. **Indicador** `LiveIndicator` (punto verde pulsante "En vivo" o gris "Local"), exportado para usarlo en los headers.

4. **Página de prueba** `src/app/(app)/dev/tiempo-real/page.tsx` (noindex): botón "Simular incidente" y lista en vivo, para probar con dos pestañas abiertas.

## RESTRICCIONES Y REGLAS
- Trabaja SOLO en `src/features/ai/`, `src/features/realtime/`, `src/app/api/ai/` y la página de prueba. No toques `lib/types.ts`, `lib/data/*` ni `data/seed.ts`; usa `REQUESTS.md` si necesitas algo.
- La API key NUNCA llega al cliente. Nada de prefijo `NEXT_PUBLIC_` en las claves de IA.
- Toda la funcionalidad debe degradar con elegancia: sin key → reglas; sin Supabase → BroadcastChannel; sin soporte de voz → se oculta el botón.
- No guardes el texto de los usuarios en logs del servidor.
- La salida de la IA siempre se valida con zod antes de devolverla; si no es válida, usa las reglas.
- Textos en español. TypeScript estricto.
- Criterio de aceptación: `pnpm lint` y `pnpm build` pasan; `POST /api/ai/clasificar` responde en ambos modos (con y sin key); en `/dev/tiempo-real` un incidente simulado en una pestaña aparece en la otra en menos de 1 s; la voz funciona en Chrome.

## FORMATO DE SALIDA
1. Crea los archivos en el proyecto.
2. Responde con un informe en Markdown:
   - **Resumen**
   - **Archivos creados**
   - **API pública** (tabla: nombre, parámetros, retorno, modo de respaldo)
   - **Prompt de sistema usado** (texto completo)
   - **Cómo probar** (pasos para el modo con Supabase y el modo local)
   - **Pedidos en REQUESTS.md**
   - **Checklist de aceptación** ✅ / ❌

## EJEMPLOS

Solicitud y respuesta del endpoint:
```http
POST /api/ai/clasificar
{ "text": "el cobrador no quiso aceptar pasaje escolar y le gritó a mi hijo", "kind": "reporte" }
```
```json
{
  "category": "cobro_indebido",
  "severity": "alta",
  "suggestedAction": "Notificar a la empresa y registrar la unidad para fiscalización del pasaje escolar.",
  "confidence": 0.9,
  "source": "llm"
}
```

Criterios de gravedad para el prompt de sistema:
```
- critica: riesgo inmediato para la vida (accidente con heridos, conductor ebrio, agresión física, acoso).
- alta: conducta peligrosa o abuso directo (conducción temeraria, bloqueo total, maltrato a escolares, cobro indebido con agresión).
- media: afecta el servicio sin riesgo directo (no paró en el paradero, desvío de ruta, congestión fuerte).
- baja: molestias menores (música alta, demora leve, unidad sucia).
```

Uso del hook en el mapa del pasajero:
```tsx
const { incidents, latest, mode } = useLiveIncidents(initialIncidents, { citySlug: 'puno' });

useEffect(() => {
  if (latest && ['alta', 'critica'].includes(latest.severity)) {
    toast.warning(`Nueva alerta: ${INCIDENT_LABELS[latest.type]}`);
  }
}, [latest]);
```
