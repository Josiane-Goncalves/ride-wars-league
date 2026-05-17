# Ride Wars League

**Zaphyx Labs** — app web responsivo para ciclistas de MTB que transforma o acompanhamento de performance em uma experiência de RPG retrô 8-bit.

O diferencial: não é mais um app de métricas — é um jogo para ciclistas.

---

## O que está implementado (MVP)

- Cadastro e login de usuário via Supabase Auth
- Perfil com apelido único, bike, gênero e avatar 8-bit pixel art
- 8 avatares com sistema de raridade e desbloqueio por métricas
- Registro manual de pedal: km, tempo, elevação, velocidade máx/média
- Verificação de atividade via link do Strava
- Sistema de XP com multiplicadores de streak (1.5x em 3–6 dias, 2x em 7+ dias)
- Progressão de 6 níveis: Iniciante (0) → Amador (3k) → Veterano (12k) → Expert (30k) → Elite (75k) → Lenda (150k XP)
- Dashboard com KM da semana (meta: 50 km)/mês/total, barra de progresso de XP e rankings
- Ranking global top 3 por XP e ranking semanal top 5 por km
- Boss semanal com emoji, barra de HP e contagem regressiva até reset
- 3 missões diárias com status de conclusão e XP de recompensa
- Alerta de streak em risco quando falta pouco para meia-noite sem pedal registrado
- Season 01 — barra de progresso com meta de 30.000 XP (prazo: 30/06/2026)
- Grupos de amigos com código de convite de 6 caracteres
- Desafios de volume (quem pedala mais km no período) dentro dos grupos
- 5 badges básicas: 1º Pedal, 100 KM, Streak 7, Amador, Veterano
- 23 testes automatizados com Vitest

---

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend + Backend | Next.js 16.2.6 (App Router) |
| Banco de dados + Auth | Supabase |
| Estilo | Tailwind CSS v4 |
| Fonte | Press Start 2P (Google Fonts) |
| Testes | Vitest 4.1.6 |
| Deploy | Vercel |

---

## Rodar localmente

### Pré-requisitos
- Node.js LTS instalado
- Conta e projeto criado no Supabase

### Configuração

1. Clone o repositório e instale as dependências:
```bash
git clone <url-do-repositorio>
cd ride-wars-league
npm install
```

2. Crie o arquivo `.env.local` na raiz com as chaves do Supabase:
```
NEXT_PUBLIC_SUPABASE_URL=sua_project_url_aqui
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key_aqui
```
As chaves ficam em **Settings → API** no painel do Supabase.

3. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```
Acesse em `http://localhost:3000`.

---

## Testes

```bash
npm test          # roda uma vez e mostra resultado
npm run test:watch  # modo watch para desenvolvimento
```

23 testes passando:
- `src/lib/xp.test.js` — cálculo de XP, streak, níveis e progresso
- `src/components/Avatar.test.js` — estrutura, lookup e critérios de desbloqueio dos avatares

---

## Estrutura de arquivos

```
src/
  app/
    page.js                  — login / cadastro
    dashboard/page.js        — tela principal (HUD)
    register-ride/page.js    — registrar pedal
    profile/page.js          — perfil do usuário
    groups/page.js           — lista de grupos
    groups/[id]/page.js      — detalhe do grupo + desafios
    auth/callback/route.js   — callback OAuth Supabase
  components/
    Avatar.js                — sprite 8-bit + AvatarPicker
  lib/
    supabase.js              — cliente Supabase
    xp.js                    — cálculo de XP e nível
    avatar-data.js           — dados dos avatares
  proxy.js                   — autenticação de rotas
```

---

## Deploy

O deploy é automático via Vercel. Adicione as variáveis do `.env.local` nas configurações do projeto no painel do Vercel antes do primeiro deploy.

---

*Ride Wars League — Zaphyx Labs, 2026*
