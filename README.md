# FisioCasa (demo)

App móvil (React + Vite) con Supabase como "back": ejercicios por zona del cuerpo, terapeutas y citas. Datos inventados. La pestaña Chat es la fase 2 (agente).

## Levantarla
1. Supabase > SQL Editor: pega y ejecuta `supabase/schema.sql`, luego `seed.sql` y `mensajes.sql` (historial del chat).
2. Supabase > Authentication > Sign In / Providers > **Email** activado y **Confirm email** apagado (para la demo). La app usa registro e ingreso con correo y contraseña.
3. Copia `.env.example` a `.env.local` y pon la clave publishable en `VITE_SUPABASE_ANON_KEY`.
4. `npm install` y `npm run dev`. Ábrela en el celular o en el navegador con vista móvil (F12 > ícono de celular).

## Tablas
`zonas_cuerpo` > `afecciones` > `ejercicios` · `terapeutas` > `horarios` · `citas` (solo las ve su dueño) · `feedback` + vista `ejercicios_stats`.
Agendar y cancelar pasan por las funciones `agendar_cita` y `cancelar_cita` (validan y evitan doble reserva).
