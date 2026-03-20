import { createClient, type SupabaseClient } from '@supabase/supabase-js'

function getSupabaseConfig(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anonKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY',
    )
  }
  return { url, anonKey }
}

/**
 * Use in Client Components (`'use client'`).
 * Creates a new client per call; safe for browser usage.
 */
export function createBrowserSupabaseClient(): SupabaseClient {
  const { url, anonKey } = getSupabaseConfig()
  return createClient(url, anonKey)
}

/**
 * Use in Server Components, Route Handlers, and Server Actions.
 * Uses the anon key; swap to `@supabase/ssr` + cookies when you add auth.
 */
export function createServerSupabaseClient(): SupabaseClient {
  const { url, anonKey } = getSupabaseConfig()
  return createClient(url, anonKey)
}

/**
 * Server-only (Route Handlers, cron). Uses the service role key — bypasses RLS.
 */
export function createServiceRoleSupabaseClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceRoleKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY',
    )
  }
  return createClient(url, serviceRoleKey)
}
