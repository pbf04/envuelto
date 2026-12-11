import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Cliente con SUPABASE_SECRET_KEY: se salta RLS.
 * Solo se usa en rutas del servidor para leer/escribir `secretos` y gestionar el estado de las citas.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SECRET_KEY");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
