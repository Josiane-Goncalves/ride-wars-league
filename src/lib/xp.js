const NIVEIS = [
  { nivel: 1, xpNecessario: 0,       titulo: 'Iniciante' },
  { nivel: 2, xpNecessario: 3000,    titulo: 'Amador'    },
  { nivel: 3, xpNecessario: 12000,   titulo: 'Veterano'  },
  { nivel: 4, xpNecessario: 30000,   titulo: 'Expert'    },
  { nivel: 5, xpNecessario: 75000,   titulo: 'Elite'     },
  { nivel: 6, xpNecessario: 150000,  titulo: 'Lenda'     },
]

// 1 km = 10 XP base; streak aumenta o multiplicador
export function calcularXPdoPedal(km, streakDias) {
  const xpBase = Math.floor(km * 10)
  const multiplicador = streakDias >= 7 ? 2 : streakDias >= 3 ? 1.5 : 1
  return Math.floor(xpBase * multiplicador)
}

export function calcularNivel(xpTotal) {
  let nivelAtual = NIVEIS[0]

  for (const n of NIVEIS) {
    if (xpTotal >= n.xpNecessario) nivelAtual = n
    else break
  }

  const proximoNivel = NIVEIS[nivelAtual.nivel] || null
  const xpParaProximo = proximoNivel ? proximoNivel.xpNecessario - xpTotal : 0
  const xpBase = nivelAtual.xpNecessario
  const xpTopo = proximoNivel ? proximoNivel.xpNecessario : xpBase
  const progresso = proximoNivel
    ? Math.floor(((xpTotal - xpBase) / (xpTopo - xpBase)) * 100)
    : 100

  return {
    nivel: nivelAtual.nivel,
    titulo: nivelAtual.titulo,
    xpTotal,
    xpParaProximo,
    progresso: Math.min(progresso, 100),
  }
}
