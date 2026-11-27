# Feature: `ai` (Módulo M6 — Inteligencia Artificial)

## Responsabilidad
- Implementar `POST /api/ai/clasificar` (`src/app/api/ai/clasificar/route.ts`) para clasificar reportes de pasajeros devolviendo `AIClassification` (`category`, `severity`, `suggestedAction`, `confidence`).
- Soporte de dictado por voz en cliente (Web Speech API con fallback limpio) y clasificación automática con fallback heurístico si `AI_API_KEY` no está configurada.

## Reglas obligatorias
- **NUNCA** exponer `AI_API_KEY` en el cliente (sin prefijo `NEXT_PUBLIC_`).
- Toda llamada a modelos de IA (`ai` SDK) debe vivir en Route Handlers / servidor.
- Persistir la clasificación usando `updateReportAI` desde `@/lib/data`.
