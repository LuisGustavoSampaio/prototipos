// O que se anota de uma fase. É o mesmo caderno pra gente e pra robô: as definições são estas e não mudam entre os dois.
// Os tempos não entram aqui: só existem pra quem joga na tela (lab/tela/medidor.js).
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, M = node ? require('../../mapa/mapa.js') : root.Mapa, C = M.nucleo;
  const cheias = S => { let n = 0; for (const v of S.board) if (v !== -1) n++; return n / S.board.length; };

  // Começa a folha de uma fase
  const abre = (S, lugar) => ({
    lugar, chefe: S.boss || null, meta: S.target, pecas: S.piecesTotal,
    jogadas: 0,        // peças encaixadas
    limpezas: 0,       // jogadas que limparam pelo menos uma linha (o Molde conta)
    linhas: 0, cadeias: 0, brotos: 0,   // cadeias: jogadas em que uma queda fechou outra linha. brotos: em que uma planta fechou linha (não é queda)
    semEncaixe: !C.anyFits(S),   // nenhuma peça da primeira mão cabia (só acontece no tabuleiro apertado)
    soltos: 0, bloquinhos: 0, devolvidas: 0,   // blocos soltos pela Fragilidade; bloquinhos da Reciclagem usados e quantos voltaram
    primeira: 0,       // em que peça veio a primeira limpeza (0 = não veio)
    combos: 0,         // limpezas feitas com o combo já em ×2 ou mais
    maiorCombo: 0, maiorJogada: 0, pontos: 0,
    ocupMax: 0,        // a maior ocupação do tabuleiro na hora de decidir a próxima jogada (0 a 1)
    cristais: 0, cristaisTem: S.cristal == null ? 0 : 1 + (S.cristais || []).length, eco: 0,   // mina: cristais quebrados, quantos a fase tinha e os pontos que o Eco deu
    reliquias: {},     // quantas vezes cada uma contou numa limpeza
    itens: {},         // usos de cada consumível
    resultado: null, motivo: null, restantes: 0, moedas: null,
  });
  // Depois de cada peça encaixada (ou do Molde). ev é o que o núcleo devolveu
  function jogada(F, S, ev, peca = true) {
    if (!ev) return F; if (peca) F.jogadas++;
    if (ev.steps.length) {
      F.limpezas++; if (!F.primeira) F.primeira = F.jogadas; F.linhas += ev.steps.reduce((a, s) => a + s.lines, 0); if (ev.steps.some((s, i) => i && s.causa === 'queda')) F.cadeias++; if (ev.steps.some(s => s.causa === 'broto')) F.brotos++;
      const maior = Math.max(...ev.steps.map(s => s.combo)); F.maiorCombo = Math.max(F.maiorCombo, maior); if (maior >= 2) F.combos++; F.maiorJogada = Math.max(F.maiorJogada, ev.points);
      for (const s of ev.steps) for (const p of s.parts) if (p.relic != null && S.relics[p.relic]) { const id = S.relics[p.relic].id; F.reliquias[id] = (F.reliquias[id] || 0) + 1; }
      for (const s of ev.steps) { F.soltos += s.quebrou.length; for (const id of s.ativou) if (id !== 'recicla') F.reliquias[id] = (F.reliquias[id] || 0) + 1; }   // as que não somam pontos
      if (ev.reciclou) F.devolvidas++; F.cristais += ev.steps.filter(s => s.cristal >= 0).length; F.eco += ev.eco || 0;
    }
    F.pontos = S.score; if (S.status === 'play') F.ocupMax = Math.max(F.ocupMax, cheias(S)); return F;
  }
  const item = (F, id) => { if (id === 'bloco') { F.bloquinhos++; F.reliquias.recicla = (F.reliquias.recicla || 0) + 1; return F; } F.itens[id] = (F.itens[id] || 0) + 1; return F; };
  // A fase acabou. motivo: 'espaco' (nenhuma peça cabe), 'pecas' (acabaram) ou 'abandono'
  function fecha(F, S, abandono) {
    F.pontos = S.score; F.restantes = C.remaining(S);
    if (abandono) { F.resultado = 'abandono'; F.motivo = 'abandono'; } else if (S.status === 'lost') { F.resultado = 'derrota'; F.motivo = S.lostReason; F.ocupMax = Math.max(F.ocupMax, cheias(S)); } else F.resultado = 'vitoria';
    if (F.resultado === 'vitoria' && S.status === 'shop' && S.lastReward) { const r = S.lastReward; F.moedas = { base: r.base, sobra: r.leftover, juros: r.interest, extra: r.extra || 0, total: r.total }; if (r.interest && S.relics.some(x => x.id === 'juros')) F.reliquias.juros = 1; }
    return F;
  }
  const Registro = { abre, jogada, item, fecha, cheias };
  if (node) module.exports = Registro; else (root.Lab = root.Lab || {}).Registro = Registro;
})(typeof globalThis !== 'undefined' ? globalThis : this);
