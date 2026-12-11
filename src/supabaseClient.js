import { createClient } from '@supabase/supabase-js'

/*
 * Клиент Supabase.
 *
 * Значения берутся только из переменных окружения:
 *   VITE_SUPABASE_URL
 *   VITE_SUPABASE_ANON_KEY
 *
 * Локально они хранятся в .env.local (файл не попадает в Git).
 * На Vercel добавьте их в Environment Variables проекта.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Не заданы VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY. ' +
      'Скопируйте .env.example в .env.local и заполните значения из Supabase.',
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
})
