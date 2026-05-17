export const MENSAGENS_PROVOCACAO = [
  { id: 'po',       texto: 'VOU TE DEIXAR NO PÓ! 🏆' },
  { id: 'lenta',    texto: 'SUA BIKE É MUITO LENTA! ⚡' },
  { id: 'avoh',     texto: 'MINHA VOVÓ PEDALA MAIS QUE VC! 👵' },
  { id: 'streak',   texto: 'SEU STREAK TÁ QUASE QUEBRANDO! 🔥' },
  { id: 'ultimo',   texto: 'SAUDADES DO ÚLTIMO LUGAR? 😏' },
  { id: 'passa',    texto: 'VOU TE ULTRAPASSAR HOJE! 💨' },
  { id: 'boss',     texto: 'NEM O BOSS VOCÊ DERROTA! 💀' },
  { id: 'desculpa', texto: 'HOJE VOCÊ PEDALA OU DÁ DESCULPA? 😤' },
  { id: 'ranking',  texto: 'O RANKING NÃO VAI TE ESPERAR! ⚔' },
  { id: 'dormir',   texto: 'ACORDA, A TRILHA NÃO PEDALA SOZINHA! 🛌' },
]

export function getMensagemById(id) {
  return MENSAGENS_PROVOCACAO.find(m => m.id === id) || MENSAGENS_PROVOCACAO[0]
}
