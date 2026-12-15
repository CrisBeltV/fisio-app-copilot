import { createClient } from "@supabase/supabase-js";

// Ambas son públicas por diseño (la seguridad la da RLS). NUNCA pongas aquí claves del modelo ni la service_role.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const configurado = Boolean(url && key);
export const supabase = configurado ? createClient(url, key) : null;
