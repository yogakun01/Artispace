/**
 * supabase-admin.ts
 *
 * ⛔ BACKEND ONLY — JANGAN diimpor dari komponen React atau file yang di-bundle ke browser.
 *
 * File ini menggunakan SUPABASE_SERVICE_ROLE_KEY yang memiliki hak akses penuh (bypass RLS).
 * Hanya boleh digunakan di dalam:
 *   - app/api/** (Next.js API Routes)
 *   - Midtrans Webhook handler
 *   - Server Actions (jika ditandai 'use server')
 */
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!serviceRoleKey) {
  throw new Error(
    '[supabase-admin] SUPABASE_SERVICE_ROLE_KEY is not set. ' +
    'This module must only be used in server-side code.'
  )
}

export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})
