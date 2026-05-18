import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

async function verificarAdmin(token) {
  if (!token) return null
  const service = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
  const { data: { user } } = await service.auth.getUser(token)
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim()
  return user?.email?.toLowerCase().trim() === adminEmail ? user : null
}

export async function POST(request) {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '')
  const admin = await verificarAdmin(token)
  if (!admin) return NextResponse.json({ error: 'Acesso negado' }, { status: 401 })

  const { userId } = await request.json()
  if (!userId) return NextResponse.json({ error: 'userId obrigatório' }, { status: 400 })

  const s = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  // 1. Participações em desafios
  await s.from('challenge_participants').delete().eq('user_id', userId)

  // 2. Registros independentes
  await Promise.all([
    s.from('boss_defeats').delete().eq('user_id', userId),
    s.from('mission_completions').delete().eq('user_id', userId),
    s.from('taunts').delete().or(`from_user_id.eq.${userId},to_user_id.eq.${userId}`),
  ])

  // 3. Sair de grupos como membro
  await s.from('group_members').delete().eq('user_id', userId)

  // 4. Pedais
  await s.from('rides').delete().eq('user_id', userId)

  // 5. Grupos criados pelo usuário — limpa todos os desafios/membros antes
  const { data: grupos } = await s.from('groups').select('id').eq('created_by', userId)
  if (grupos?.length) {
    const gids = grupos.map(g => g.id)
    const { data: desafios } = await s.from('challenges').select('id').in('group_id', gids)
    if (desafios?.length) {
      const dids = desafios.map(d => d.id)
      await s.from('challenge_participants').delete().in('challenge_id', dids)
    }
    await s.from('challenges').delete().in('group_id', gids)
    await s.from('group_members').delete().in('group_id', gids)
    await s.from('groups').delete().in('id', gids)
  }

  // 6. Desafios criados pelo usuário em grupos de terceiros (FK challenges.created_by → profiles)
  const { data: desafiosRestantes } = await s.from('challenges').select('id').eq('created_by', userId)
  if (desafiosRestantes?.length) {
    const dids = desafiosRestantes.map(d => d.id)
    await s.from('challenge_participants').delete().in('challenge_id', dids)
    await s.from('challenges').delete().in('id', dids)
  }

  // 7. Perfil
  await s.from('profiles').delete().eq('id', userId)

  // 7. Remover de auth.users (requer service role)
  const { error } = await s.auth.admin.deleteUser(userId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ ok: true })
}
