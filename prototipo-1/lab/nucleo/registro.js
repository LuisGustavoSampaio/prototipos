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
    ...(S.predio ? { predio: S.predio, virada: !!S.virada } : null),
    ...(S.mapa && S.mapa.r === 2 ? { ptsQueda: 0, etapas: 0, vazios: 0, especiais: 0 } : null),   // Cidade: pontos do que caiu, a maior cascata, quantas vezes o tabuleiro ficou vazio, peças da Caixa encaixadas
    ...(S.ombro != null ? { ombros: 0, ombroSegurou: 0, ombroFechou: 0, ombroPts: 0, alivioPts: 0, espiadas: 0 } : null),       // Carregador: trocas, vezes em que ele segurou, trocas que fecharam linha e os pontos delas, quanto a meta desceu, toques pra espiar
    ...(C.hasRelic(S, 'fragil') ? { golpes: 0, estilhacos: 0, ptsFragil: 0 } : null),   // Fragilidade: linhas que só fecharam porque a peça quebrou, estilhaços que saíram numa linha e os pontos que não viriam sem ela
    reliquias: {},     // quantas vezes cada uma contou numa limpeza
    itens: {},         // usos de cada consumível
    resultado: null, motivo: null, restantes: 0, moedas: null,
  });
  // Depois de cada peça encaixada (ou do Molde). ev é o que o núcleo devolveu
  function jogada(F, S, ev, peca = true) {
    if (!ev) return F; if (peca) F.jogadas++;
    if (F.ptsQueda != null) { if (ev.m) F.especiais++; F.etapas = Math.max(F.etapas, ev.steps.length); F.ptsQueda += ev.steps.filter(s => s.causa === 'queda' || s.causa === 'ombro').reduce((a, s) => a + s.points, 0); if (ev.steps.length && S.board.every(v => v === -1)) F.vazios++; }
    if (ev.ombro && F.ombros != null) { if (ev.ombro.segurou) F.ombroSegurou++; else { F.ombros++; const l = ev.steps.slice(ev.ombro.etapa); if (l.length) { F.ombroFechou++; F.ombroPts += l.reduce((a, s) => a + s.points, 0); } } if (ev.ombro.alivio) F.alivioPts += ev.ombro.alivio; }
    if (F.golpes != null) for (const s of ev.steps) { if (s.est.length) F.golpes++; F.estilhacos += s.cacos; const p = s.parts.find(x => x.relic >= 0 && S.relics[x.relic] && S.relics[x.relic].id === 'fragil'); if (p) F.ptsFragil += Math.round(s.points * p.v / (p.k === 'chips' ? s.chips : s.mult)); }
    if (ev.steps.length) {
      F.limpezas++; if (!F.primeira) F.primeira = F.jogadas; F.linhas += ev.steps.reduce((a, s) => a + s.lines, 0); if (ev.steps.some((s, i) => i && (s.causa === 'queda' || s.causa === 'ombro'))) F.cadeias++; if (ev.steps.some(s => s.causa === 'broto')) F.brotos++;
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
