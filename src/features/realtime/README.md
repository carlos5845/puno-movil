# Feature: `realtime` (Módulo M7 — Tiempo Real)

## Responsabilidad
- Suscripción a cambios en vivo sobre la tabla `incidents` (habilitada en `supabase_realtime`) cuando `isUsingSupabase()` es `true`.
- Modo simulado / polling local limpio cuando la app corre sin Supabase, para que las notificaciones en vivo funcionen igual en la demo.

## Reglas obligatorias
- Encapsular la suscripción en hooks/servicios dentro de `src/features/realtime/` para que ningún componente de UI importe clientes de Supabase directamente.
- Notificar nuevas alertas críticas mediante `sonner`.
