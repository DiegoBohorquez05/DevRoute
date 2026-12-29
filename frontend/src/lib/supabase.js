import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const clave = import.meta.env.VITE_SUPABASE_ANON_KEY

// Si falta la configuración (frontend/.env.local), la app arranca igual y
// los formularios muestran un aviso claro en lugar de romperse.
export const supabase = url && clave ? createClient(url, clave) : null