# Ride Wars League

**RPG 8-bit para ciclistas MTB** — registre seus pedais, acumule XP, derrote bosses semanais e compita com amigos.

Desenvolvido por **Zaphyx Labs**.

🔗 **App:** https://ride-wars-league.vercel.app

---

## O que é

Ride Wars League transforma o hábito de pedalar em um jogo retrô. Você registra seus pedais, ganha XP, sobe de nível, cumpre missões diárias e semanais, derrota bosses, cria grupos e lança desafios para seus rivais — tudo com estética 8-bit dos anos 80.

---

## Funcionalidades

- Cadastro, login e recuperação de senha
- Registro manual de pedais (km, tempo, elevação, velocidade)
- Verificação via link do Strava (opcional)
- Sistema de XP com multiplicadores de streak (1.5x em 3–6 dias, 2x em 7+ dias)
- 6 níveis: Iniciante → Amador → Veterano → Expert → Elite → Lenda
- 13 badges desbloqueáveis por km, streak e nível
- Boss semanal com barra de HP e contagem regressiva
- 3 missões diárias + 2 missões semanais com XP de recompensa
- Resumo semanal automático na abertura do app
- Alerta de streak em risco antes da meia-noite
- Season 01 — ranking global com meta de XP e prazo
- Grupos com código de convite (público ou privado)
- Desafios de volume (km) e elevação entre membros
- Sistema de provocações 8-bit entre rivais
- 8 avatares pixel art com raridade e desbloqueio por métricas
- Perfil público com gráfico SVG de km por semana
- PWA instalável (iOS e Android)
- Painel admin para gerenciamento de usuários (`/admin`)

---

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend + Backend | Next.js 16.2.6 (App Router, React 19) |
| Banco de dados + Auth | Supabase (`@supabase/ssr`) |
| Estilo | Tailwind CSS v4 + Press Start 2P |
| Hospedagem | Vercel |
| Testes | Vitest 4.1.6 — 69 testes |

---

## Rodar localmente

```bash
git clone https://github.com/Josiane-Goncalves/ride-wars-league.git
cd ride-wars-league
npm install
```

Crie `.env.local` na raiz:

```env
NEXT_PUBLIC_SUPABASE_URL=sua_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key
ADMIN_EMAIL=seu_email_admin
```

```bash
npm run dev   # http://localhost:3000
npm test      # 69 testes
```

---

## Deploy

```bash
vercel --prod --yes
```

Adicione todas as variáveis do `.env.local` nas configurações do projeto no Vercel antes do deploy.

---

## Estrutura

```
src/
  app/
    page.js                 login / cadastro
    dashboard/              HUD principal
    register-ride/          registrar pedal
    rides/                  histórico de pedais
    profile/                perfil próprio
    profile/[userId]/       perfil público
    groups/                 lista de grupos + busca
    groups/[id]/            detalhe + desafios + feed
    groups/explore/         grupos públicos
    season/1/               ranking Season 01
    join/[code]/            entrada por link de convite
    admin/                  painel admin (protegido)
    api/admin/              rotas de gerenciamento
  components/
    Avatar.js               sprite pixel art + picker
    Toast.js                notificações
    TauntAlert.js           modal de provocação
    Onboarding.js           boas-vindas (4 telas)
    WeeklySummary.js        resumo semanal
  lib/
    xp.js                   cálculo de XP e nível
    badges.js               sistema de badges
    bosses.js               boss semanal e countdown
    missions.js             missões diárias e semanais
    taunts.js               mensagens de provocação
scripts/
  delete_user.sql           exclusão segura de usuário (Supabase SQL Editor)
```

---

## Testes

```bash
npm test
```

69 testes em 6 arquivos: `xp`, `avatares`, `badges`, `bosses`, `missões`, `provocações`.

---

*Zaphyx Labs · 2026*
