import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

async function verificarAdmin(cookieStore) {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { cookies: { getAll: () => cookieStore.getAll() } }
  )
  const { data: { user } } = await supabase.auth.getUser()
  return user?.email === process.env.ADMIN_EMAIL ? user : null
}

export async function GET() {
  const cookieStore = await cookies()
  const admin = await verificarAdmin(cookieStore)
  if (!admin) return NextResponse.json({ error: 'Acesso negado' }, { status: 401 })

  const service = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  const { data, error } = await service.auth.admin.listUsers({ perPage: 1000 })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const ids = data.users.map(u => u.id)
  const { data: profiles } = await service
    .from('profiles')
    .select('id, nickname, xp')
    .in('id', ids)

  const profileMap = Object.fromEntries((profiles || []).map(p => [p.id, p]))

  const users = data.users.map(u => ({
    id: u.id,
    email: u.email,
    created_at: u.created_at,
    nickname: profileMap[u.id]?.nickname || null,
    xp: profileMap[u.id]?.xp || 0,
  }))

  return NextResponse.json({ users })
}
