# Ride Wars League — Documento de Definição do Projeto

**Marca:** Zaphyx Labs  
**Produto:** Ride Wars League  
**Data de criação:** 2026-05-15  
**Última atualização:** 2026-05-18  
**Status:** Beta aberto — ambiente limpo, pronto para primeiros ciclistas reais

---

## 1. Visão Geral

Ride Wars League é um app web responsivo (desktop e mobile) para ciclistas de MTB que transforma o acompanhamento de performance em uma experiência de RPG retrô 8-bit. O usuário registra seus pedais, acumula XP, sobe de nível, derrota bosses semanais, cumpre missões diárias e semanais, compete com amigos em grupos e desafios — tudo com estética de videogame retrô.

**Diferencial central:** não é mais um app de métricas — é um jogo para ciclistas.

---

## 2. Público-Alvo

- Ciclistas individuais de MTB de qualquer nível
- Pessoas que querem tornar o hábito de pedalar mais divertido e motivador
- Ciclistas que gostam de competição informal com amigos

---

## 3. Plataforma

- **Web responsiva** — funciona em qualquer tamanho de tela (desktop, tablet, celular)
- Prioridade de experiência: **mobile-first** (maioria dos acessos será pelo celular)
- **PWA** — instalável como app no iOS (Safari → Adicionar à tela de início) e Android (Chrome → Adicionar à tela inicial)

---

## 4. Estética Visual

- **100% 8-bit / pixel art** — estilo RPG retrô
- Paleta de cores vibrante, fontes pixeladas (Press Start 2P)
- Animações pixel art para eventos: subir de nível, derrotar boss, conquistar badge
- Cada elemento visual reforça a identidade de game: barras de HP, ícones de espada/estrela, sprites de ciclistas

---

## 5. Registro de Dados

### Entrada
- **Manual:** o usuário digita distância (km), tempo, elevação, velocidade máxima e média
- **Verificação:** link da atividade no Strava (campo opcional — sem OAuth, apenas URL para conferência)

### Veracidade
- Atividades sem link Strava: marcadas como **"não verificadas"**
- Atividades com link: marcadas como **"verificadas"** (badge 🔗 no histórico)
- Participantes de um grupo podem **contestar (denunciar)** um resultado suspeito *(planejado, não implementado)*

---

## 6. Sistema de XP e Níveis

### Ganho de XP
| Ação | XP |
|---|---|
| 1 km pedalado | 10 XP |
| Streak 3–6 dias | multiplicador 1.5x |
| Streak 7+ dias | multiplicador 2x |
| Missão diária cumprida | 50–400 XP (varia por missão) |
| Missão semanal cumprida | 250–500 XP (varia por missão) |
| Boss semanal derrotado | XP bônus por boss + registro em `boss_defeats` |

### Progressão de Nível
| Nível | XP necessário | Título |
|---|---|---|
| 1 | 0 | Iniciante |
| 2 | 3.000 | Amador |
| 3 | 12.000 | Veterano |
| 4 | 30.000 | Expert |
| 5 | 75.000 | Elite |
| 6 | 150.000 | Lenda |

O sistema calcula nível atual, progresso em % para o próximo nível e XP restante. Preview do XP calculado em tempo real na tela de registro.

---

## 7. Tela Principal (Dashboard)

### Implementado
- **Nível atual** com barra de progresso de XP
- **KM da semana** com meta configurável (padrão 50 km), barra de progresso visual
- **KM do mês** e **KM total** acumulado
- **Ranking global** top 3 por XP (links para perfil público de cada jogador)
- **Ranking semanal** top 5 por km pedalado na semana (links para perfil público)
- **Feed de atividade** (pedalou hoje, streak, meta semanal, nível)
- **Navegação inferior** fixa: Home · Grupos · Perfil
- **Boss semanal** com emoji, barra de HP, contagem regressiva até reset semanal
- **3 missões diárias** com status de conclusão e XP de recompensa
- **2 missões semanais** com reset toda segunda-feira e XP de recompensa
- **Alerta de streak em risco** — banner vermelho quando o streak pode quebrar à meia-noite
- **Season 01** — barra de progresso com meta de 30.000 XP, prazo 30/06/2026, link para ranking
- **Banner de encerramento** — aparece nos últimos 7 dias da season
- **Badges desbloqueadas** — exibe até 10 badges com status
- **Provocações recebidas** — lista com destaque para não lidas
- **Resumo semanal** — modal automático na abertura do app (uma vez por semana) com km e pedais da semana anterior
- **Onboarding** — modal de boas-vindas na primeira abertura (4 telas: BEM-VINDO, GANHE XP, BOSS SEMANAL, GRUPOS)
- **Alerta de provocação** — modal em destaque quando há provocações não lidas

---

## 8. Boss Semanal

- Cada semana aparece um **boss 8-bit** temático do universo ciclista
- 10 bosses na rotação: Pneu Furado, Corrente Enferrujada, A Vaca da Estrada, O Cachorro Feroz, O Calor Absurdo, A Subida Sem Fim, Chuva de Granizo, O Barro Pesado, O Vento Contra, Rei da Lama
- Cada boss tem **HP definido** em km — a barra de HP diminui conforme o usuário pedala
- **Individual:** cada usuário derrota o boss acumulando km; o dano causado aparece na tela de sucesso após registrar pedal
- Ao derrotar pela primeira vez na semana: XP bônus registrado na tabela `boss_defeats`
- Contagem regressiva até o reset semanal (domingo) visível no dashboard

---

## 9. Missões Diárias e Semanais

### Diárias
- **3 missões por dia**, selecionadas deterministicamente por data (mesma data = mesmas missões)
- Pool de 14 missões: pedalar hoje, pedal de 20/40/60 km+, streak 3/7 dias, 2/3 pedais na semana, meta 50/100/200 km semanal, 10%/50% do HP do boss, derrotar o boss
- Conclusões registradas em `mission_completions` com `mission_date = YYYY-MM-DD`
- XP concedido automaticamente ao cumprir

### Semanais
- **2 missões por semana**, selecionadas por seed da chave ISO da semana (`YYYY-WNN`)
- Pool de 6 missões: 5 pedais na semana, 150/280 km na semana, streak 5/10 dias, derrotar o boss
- Conclusões registradas em `mission_completions` com `mission_date = weekKey`
- Reset toda segunda-feira (início da semana ISO)

---

## 10. Desafios

### Implementado
- **Tipo volume (km):** quem pedala mais km no período
- **Tipo elevação (m):** quem acumula mais metros de subida
- Criado dentro de um grupo, com ranking em tempo real
- Todos os membros do grupo são inscritos automaticamente ao criar
- Barra de progresso coletiva + placar individual top 3
- Visualização separada: desafios ativos × encerrados
- **Criador do grupo pode encerrar desafio** antes da data fim (botão inline com confirmação)

### Planejado (pós-MVP)
| Template | Descrição |
|---|---|
| Frequência | Quem pedala mais dias consecutivos |
| Velocidade | Quem registra a maior velocidade máxima |
| Meta coletiva | O grupo soma X km até uma data |

---

## 11. Sistema de Provocação

### Implementado
- Dentro de um grupo, qualquer membro pode **provocar outro membro** com uma mensagem pré-definida 8-bit
- 10 mensagens disponíveis: "VOU TE DEIXAR NO PÓ!", "SUA BIKE É MUITO LENTA!", "MINHA VOVÓ PEDALA MAIS QUE VC!", etc.
- **Notificação em destaque:** modal em tela cheia aparece ao abrir o dashboard quando há provocações não lidas
- Provocações ficam listadas no dashboard com destaque para não lidas; marcadas como lidas após 3 segundos
- Botão ⚔ visível no ranking de cada grupo (botão roxo, tamanho adequado para mobile)

---

## 12. Perfil do Usuário

### Implementado
- **Apelido** customizável (único)
- **Avatar ciclista** 8-bit pixel art — 8 sprites com raridade e desbloqueio por métricas
- **Apelido da bike** customizável
- **Gênero do personagem** (feminino/masculino)
- **Estatísticas:** KM total, pedais, streak, XP, bosses derrotados, badges; **elevação total acumulada, melhor semana em km, pedais verificados**
- **Nível e título** calculados em tempo real
- **Gráfico SVG** de km por semana (últimas 6 semanas)
- **Badges por categoria** (KM · STREAK · NÍVEL) com ícone de cadeado para as bloqueadas
- **Compartilhar perfil** — link direto para o perfil público, com mensagem pré-formatada
- **Excluir conta** — dupla confirmação; apaga todos os dados do usuário
- Modo de edição: altera apelido, bike, avatar, gênero e meta semanal sem sair da página
- **Perfil público** acessível em `/profile/[userId]` — visível por qualquer usuário logado

---

## 13. Sistema de Avatar

Sprites pixel art 8-bit gerados via SVG (grid 16×16, escala 3px/pixel). 8 avatares com sistema de raridade e desbloqueio por métricas:

| Avatar | Raridade | Desbloqueio |
|---|---|---|
| CORVO NEON | COMUM | sempre desbloqueado |
| FANTASMA MTB | COMUM | sempre desbloqueado |
| LOBO SPRINT | RARO | 50 km total ou streak 3 dias |
| RAPOSA CIRCUITO | RARO | 50 km total ou streak 3 dias |
| CAVEIRA RIDER | ÉPICO | 200 km total ou nível 3 |
| COBRA NITRO | ÉPICO | 200 km total ou nível 3 |
| BYTE RACER | ÉPICO | 200 km total ou nível 3 |
| GLITCH RIDER | LENDÁRIO | streak 30 dias ou nível 6 |

Categorias: ANIMAL · CYBER · ARCADE

---

## 14. Badges

### Implementado (13 badges)
| Badge | Critério |
|---|---|
| 🚴 1º PEDAL | qualquer km registrado |
| 💯 100 KM | 100 km acumulados |
| 🛣️ 500 KM | 500 km acumulados |
| 🌍 1.000 KM | 1.000 km acumulados |
| 🚀 5.000 KM | 5.000 km acumulados |
| 🔥 STREAK 7 | 7 dias consecutivos |
| 🔥 STREAK 30 | 30 dias consecutivos |
| 💎 STREAK 100 | 100 dias consecutivos |
| ⭐ AMADOR | nível 2 |
| 🏆 VETERANO | nível 3 |
| 🎯 EXPERT | nível 4 |
| 👑 ELITE | nível 5 |
| 🌟 LENDA | nível 6 |

### Planejado (pós-MVP)
Arte pixel art com raridade, badges temáticas como "Pneu de Ferro", "Domador de Vacas", "Rei da Lama"

---

## 15. Grupos de Amigos

### Implementado
- Criação de grupo com nome e código de convite (6 caracteres, ex: `MTB123`)
- Opção **público** (aparece na página de exploração) ou **privado**
- Entrada por código — sem convite formal
- **Convite por link** — URL `/join/[code]` que aceita a entrada diretamente (funciona mesmo sem estar logado: mostra info do grupo + botão de login)
- **Página de exploração** `/groups/explore` — lista grupos públicos com botão de entrar
- **Busca de ciclistas** por apelido — campo de busca em `/groups` com até 5 resultados, links para perfil público
- Ranking interno por XP (com avatar e streak visíveis)
- **Ranking semanal por km** dentro do grupo
- **Feed de atividade** — últimos 10 pedais dos membros com data e XP ganho
- Desafios de volume e elevação criados dentro do grupo
- Código copiável com um clique
- **Criador pode encerrar desafio** antes do prazo (com confirmação inline)
- Sair do grupo com confirmação

---

## 16. Season 01 — TOMB SEASON

- Período: **01/01/2026 → 30/06/2026**
- Meta: **30.000 XP**
- Página `/season/1` com ranking top 10 por XP, barra de progresso individual, dias restantes
- Após encerramento: exibe "★ SEASON ENCERRADA ★" e mantém o ranking final
- Banner de alerta no dashboard nos últimos 7 dias

---

## 17. Funcionalidades de Auth

### Implementado
- Cadastro com email + senha + apelido + avatar
- Login com email + senha
- **Recuperação de senha** via email (link de reset)
- **Redefinição de senha** na página `/reset-password`
- Callback OAuth em `/auth/callback` com suporte a parâmetro `next` (redireciona após login)
- Auto-entrada em grupo após login via link `/join/[code]`

---

## 18. PWA e SEO

### Implementado
- **Manifest** — `manifest.webmanifest` com nome, cores e ícones
- **Ícones PWA** gerados dinamicamente via `next/og` (192×192 e 180×180)
- **OG Image** — `opengraph-image.js` 1200×630 com branding Ride Wars League
- **Meta tags** completas — Open Graph, Twitter Card, Apple Web App
- **Página de erro global** — tela "GAME OVER ☠" com botão "↺ TENTAR NOVAMENTE"
- **Página 404** — "GAME OVER" pixel art com retorno ao dashboard

---

## 19. MVP — Status Atual

| Item | Status |
|---|---|
| Cadastro e login | ✅ implementado |
| Recuperação de senha | ✅ implementado |
| Perfil com apelido, avatar e bike | ✅ implementado |
| Perfil público por usuário | ✅ implementado |
| Registro manual de pedal | ✅ implementado |
| Verificação via link do Strava | ✅ implementado |
| Detecção de novo recorde pessoal | ✅ implementado |
| Sistema de XP e nível (6 níveis) | ✅ implementado |
| 13 badges com critérios de desbloqueio | ✅ implementado |
| Dashboard com KM, nível, XP e rankings | ✅ implementado |
| Boss semanal com HP e contagem regressiva | ✅ implementado |
| 3 missões diárias com XP | ✅ implementado |
| 2 missões semanais com XP | ✅ implementado |
| Resumo semanal automático | ✅ implementado |
| Onboarding (primeira abertura) | ✅ implementado |
| Alerta de streak em risco | ✅ implementado |
| Season 01 — ranking e barra de progresso | ✅ implementado |
| Gráfico SVG de km semanal no perfil | ✅ implementado |
| Stats expandidos no perfil (elevação, melhor semana, verificados) | ✅ implementado |
| Excluir conta (dupla confirmação) | ✅ implementado |
| Grupos com código de convite | ✅ implementado |
| Grupos públicos + página explorar | ✅ implementado |
| Convite por link `/join/[code]` | ✅ implementado |
| Busca de ciclistas por apelido | ✅ implementado |
| Ranking semanal do grupo | ✅ implementado |
| Feed de atividade do grupo | ✅ implementado |
| Desafio de volume (km) entre amigos | ✅ implementado |
| Desafio de elevação (metros) entre amigos | ✅ implementado |
| Admin: encerrar desafio antes do prazo | ✅ implementado |
| Sistema de provocação com modal em destaque | ✅ implementado |
| PWA instalável (iOS e Android) | ✅ implementado |
| OG image + meta tags completas | ✅ implementado |
| Tela de erro global (Game Over) | ✅ implementado |
| Testes automatizados (69 testes) | ✅ implementado |
| Painel admin `/admin` (gerenciar e excluir usuários) | ✅ implementado |
| Exclusão segura em cascata (FK completo) | ✅ implementado |
| Sistema completo de badges com arte pixel art | ⬜ pós-MVP |
| Outros templates de desafio (frequência, velocidade) | ⬜ pós-MVP |
| Troféus de boss e desafio no perfil | ⬜ pós-MVP |
| Duelos (provocações com placar em tempo real) | ⬜ pós-MVP |
| Admin: remover membros do grupo | ⬜ pós-MVP |
| Assinatura paga (Stripe) | ⬜ pós-MVP |

---

## 20. Stack Técnica

| Camada | Tecnologia | Versão |
|---|---|---|
| Frontend + Backend | Next.js (React) | 16.2.6 |
| Banco de dados + Auth | Supabase (`@supabase/ssr`) | 0.10 |
| Estilo visual | Tailwind CSS | v4 |
| Fonte 8-bit | Press Start 2P (Google Fonts) | — |
| Hospedagem | Vercel | — |
| Testes | Vitest | 4.1.6 |
| Pagamentos (pós-MVP) | Stripe | — |

---

## 21. Banco de Dados (Supabase)

| Tabela | Campos principais |
|---|---|
| `profiles` | id, nickname, avatar_id, avatar_gender, bike_name, xp, streak_days, last_ride_date, weekly_goal |
| `rides` | user_id, km, duration_minutes, elevation_meters, max_speed, avg_speed, ride_date, xp_earned, strava_url, verified |
| `groups` | id, name, invite_code, created_by, is_public |
| `group_members` | group_id, user_id |
| `challenges` | id, group_id, title, type (volume/elevation), start_date, end_date, target_value, created_by |
| `challenge_participants` | id, challenge_id, user_id, total_value |
| `boss_defeats` | user_id, boss_week (chave ISO semana), xp_earned |
| `mission_completions` | user_id, mission_id, mission_date (YYYY-MM-DD ou YYYY-WNN), xp_earned |
| `taunts` | id, from_user_id, to_user_id, group_id, message_key, seen, created_at |

---

## 22. Testes Automatizados

Vitest com **69 testes passando** em 6 arquivos:

| Arquivo | Testes | Cobertura |
|---|---|---|
| `src/lib/xp.test.js` | 12 | `calcularXPdoPedal`, `calcularNivel` — multiplicadores, níveis, progresso |
| `src/components/Avatar.test.js` | 11 | `AVATARS`, `getAvatarById`, `isDesbloqueado` — todas as raridades |
| `src/lib/badges.test.js` | 14 | `calcularBadges` — desbloqueio por km, streak e nível |
| `src/lib/bosses.test.js` | 13 | `getWeekKey`, `getBossAtual`, `getSegundosAteFimDaSemana`, `formatarCountdown` |
| `src/lib/missions.test.js` | 12 | `getMissoesDaSemana`, `getMissoesDodia` — determinismo, unicidade, `checar` |
| `src/lib/taunts.test.js` | 7 | `getMensagemById` — lookup e fallback |

Executar: `npm test`

---

## 23. Estrutura de Arquivos

```
src/
  app/
    page.js                    — login / cadastro
    layout.js                  — layout raiz com meta tags e PWA
    error.js                   — tela global de erro (GAME OVER)
    not-found.js               — 404
    icon.js                    — ícone PWA (192×192, next/og)
    apple-icon.js              — ícone iOS (180×180, next/og)
    manifest.js                — manifest PWA
    opengraph-image.js         — OG image 1200×630
    dashboard/page.js          — HUD principal
    register-ride/page.js      — registrar pedal
    rides/page.js              — histórico de pedais
    profile/page.js            — perfil próprio
    profile/[userId]/page.js   — perfil público de outro usuário
    groups/page.js             — lista de grupos + busca de ciclistas
    groups/[id]/page.js        — detalhe do grupo + desafios + feed
    groups/explore/page.js     — explorar grupos públicos
    season/1/page.js           — ranking Season 01
    join/[code]/page.js        — entrada por link de convite
    forgot-password/page.js    — solicitar reset de senha
    reset-password/page.js     — definir nova senha
    auth/callback/route.js     — callback OAuth Supabase
    admin/page.js              — painel admin (protegido por email)
    api/admin/users/           — lista usuários (service role)
    api/admin/delete-user/     — exclusão segura em cascata (service role)
  components/
    Avatar.js                  — sprite 8-bit + AvatarPicker
    Avatar.test.js
    Toast.js                   — sistema de notificações toast
    TauntAlert.js              — modal de provocação em destaque
    Onboarding.js              — modal de boas-vindas (4 telas)
    WeeklySummary.js           — modal de resumo semanal
  lib/
    supabase.js                — cliente Supabase
    xp.js + xp.test.js         — cálculo de XP e nível
    avatar-data.js             — dados dos avatares (testável)
    badges.js + badges.test.js — definição e cálculo de badges
    bosses.js + bosses.test.js — bosses, weekKey, countdown
    missions.js + missions.test.js — pools e seleção de missões
    taunts.js + taunts.test.js — mensagens de provocação
scripts/
  delete_user.sql              — exclusão segura de usuário (Supabase SQL Editor)
```

---

## 24. Próximos Passos

1. ~~Validar e ajustar este documento~~ ✓
2. ~~Escolher a stack técnica~~ ✓
3. ~~Configurar ambiente de desenvolvimento~~ ✓
4. ~~Desenvolver MVP~~ ✓ (todos os 10 sprints concluídos)
5. ~~Testar com um grupo de ciclistas reais~~ ← **beta aberto em 2026-05-18**
6. **Iterar com base no feedback dos beta testers** ← estamos aqui
7. Implementar pós-MVP por prioridade:
   - Admin: remover membros do grupo
   - Troféus de boss e desafio no perfil
   - Outros templates de desafio (frequência, velocidade)
   - Sistema completo de badges com arte pixel art
   - Duelos (provocações com placar em tempo real)
   - Assinatura paga (Stripe)

---

## 25. Roteiro de Configuração do Ambiente

> Siga na ordem. Cada passo depende do anterior.

### Passo 1 — Instalar o Node.js
1. Acesse **nodejs.org** e baixe a versão **LTS**
2. Verifique: `node -v` no terminal

### Passo 2 — Instalar o VS Code
1. Acesse **code.visualstudio.com**
2. Extensões recomendadas: ESLint · Prettier · Tailwind CSS IntelliSense

### Passo 3 — Criar conta no GitHub
1. Acesse **github.com**
2. Instale o **GitHub Desktop** (desktop.github.com)

### Passo 4 — Criar conta no Vercel
1. Acesse **vercel.com** e entre com sua conta do GitHub

### Passo 5 — Criar conta no Supabase
1. Acesse **supabase.com**, crie projeto `ride-wars-league`
2. Região: **South America (São Paulo)**
3. Anote em **Settings → API:** `Project URL` e `anon public key`

### Passo 6 — Clonar o projeto
```bash
git clone https://github.com/Josiane-Goncalves/ride-wars-league.git
cd ride-wars-league
npm install
```

### Passo 7 — Conectar o Supabase
Crie `.env.local` na raiz:
```
NEXT_PUBLIC_SUPABASE_URL=sua_project_url_aqui
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key_aqui
```

### Passo 8 — Rodar localmente
```bash
npm run dev    # http://localhost:3000
npm test       # roda os 69 testes
```

### Passo 9 — Deploy no Vercel
```bash
vercel --prod --yes --scope josiane-goncalves-projects
```

---

*Documento criado via entrevista em 2026-05-15. Atualizado em 2026-05-18 — beta aberto, ambiente limpo, painel admin implementado.*
