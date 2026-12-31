// A mesa do menu: um tabuleiro de verdade, sempre a um encaixe de distância. Só regra, sem tela: quem desenha é cena.js. Roda igual no navegador e no Node.
//
// Quem resolve cada jogada é o core.js, com os materiais de caixa/materiais.js: a mesa não imita o jogo, ela é o jogo. Se uma regra mudar lá, muda aqui.
//
//   CENAS     as jogadas ensaiadas. Cada uma: { poe: as peças que já estão [forma, cor, linha, coluna], peca: a que falta [forma, cor, linha, coluna],
//             m: o material dela, pede: o que a pessoa precisa ter descoberto, linhas: quanto cada etapa limpa }
//   roteiro   a ordem das jogadas pra esta pessoa: as de sempre, com os materiais que ela descobriu no meio
//   joga      monta uma delas e resolve: { antes, peca, sombra, ev }
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, C = node ? require('../core.js') : root.Core, N = 8;

  // ==================== Mexa aqui ====================
  // Cor: 0 vermelho, 1 amarelo, 2 verde, 3 azul. A linha 7 é a do chão. A peça que falta entra sempre por cima, sem passar por dentro de nada
  const CENAS = {
    encaixe: { poe: [['i4h', 0, 7, 0], ['i3h', 3, 7, 5], ['i3h', 2, 6, 0], ['d2h', 0, 6, 6]], peca: ['t4a', 1, 6, 3], linhas: [2] },
    linha: { poe: [['o2', 2, 6, 0], ['i3h', 3, 7, 5]], peca: ['l4h', 0, 6, 2], linhas: [1] },
    gancho: { poe: [['i4h', 3, 7, 0], ['i3h', 2, 7, 4], ['i5h', 0, 6, 0]], peca: ['l4f', 1, 6, 5], linhas: [2], cristal: [6, 2] },
    cadeia: { poe: [['l3c', 2, 6, 0], ['i4h', 0, 7, 1], ['l3b', 2, 6, 6], ['i3h', 3, 6, 4], ['m1', 1, 5, 5]], peca: ['d2h', 1, 6, 2], linhas: [1, 1], casa: 4 },   // casa: a peça que vira casinha pra quem já viu a Cidade
    tripla: { poe: [['r23', 2, 6, 0], ['i3h', 0, 5, 0], ['i4h', 3, 7, 3], ['o2', 1, 5, 3], ['o2', 0, 5, 5]], peca: ['i3v', 3, 5, 7], linhas: [3] },
    areia: { poe: [['i3h', 0, 7, 0], ['i3h', 3, 6, 0], ['m1', 2, 7, 4], ['o2', 2, 6, 6]], peca: ['r23', 1, 5, 3], m: 'areia', pede: 'areia', linhas: [2] },
    espelho: { poe: [['i3h', 0, 7, 1], ['i3h', 2, 7, 4], ['i4h', 1, 6, 2]], peca: ['l3c', 3, 6, 0], m: 'espelho', pede: 'espelho', linhas: [2] },
    semente: { poe: [['i4h', 0, 7, 0], ['d2h', 3, 7, 5], ['i4h', 3, 6, 0], ['i3h', 1, 6, 5], ['m1', 0, 5, 7]], peca: ['m1', 2, 7, 4], m: 'semente', pede: 'semente', linhas: [1, 1] },
  };
  const SEMPRE = ['encaixe', 'linha', 'gancho', 'cadeia', 'tripla'];

  // ---------- Virar a jogada de lado: a mesma lição, com outra cara ----------
  const formas = Object.keys(C.SHAPES), virada = s => { const v = C.SHAPES[s].map(l => [...l].reverse().join('')).join('/'); return formas.find(f => C.SHAPES[f].join('/') === v); };
  const vira = ([s, cor, r, c]) => [virada(s), cor, r, N - c - C.DIMS[s].w];
  const casas = (s, r, c) => C.CELLS[s].map(([a, b]) => (r + a) * N + c + b);
  // quantas fileiras a jogada ocupa, com a peça esperando em cima
  const altura = id => { const Q = CENAS[id]; return N - Math.min(...Q.poe.map(p => p[2])) + C.DIMS[Q.peca[0]].h; };

  // Em que coluna a peça espera: umas três casas pro lado de onde ela entra, pra que ir até lá seja arrastar, e não cair. livre: até que coluna dá pra esperar
  function espera(c, w, livre) { let melhor = 0, nota = 99; for (let d = .25; d + w <= N - .2; d += .5) { const longe = Math.abs(d - c), n = Math.abs(longe - 2.8) + (longe < 1.6 ? 20 : 0) + Math.max(0, d + w - livre) * 6; if (n < nota) { nota = n; melhor = d; } } return melhor; }

  // tem: { materiais: ['areia'...] }. fileiras: quantas cabem entre o nome e o botão. Devolve [[id, virada]]
  function roteiro(tem = {}, fileiras = 9) {
    const cabe = id => altura(id) + .5 <= fileiras, mats = Object.keys(CENAS).filter(id => CENAS[id].pede && (tem.materiais || []).includes(CENAS[id].pede) && cabe(id)), l = SEMPRE.filter(cabe), volta = [];
    // uma de sempre, uma de material: nunca dois materiais seguidos, e todos os descobertos aparecem uma vez por volta
    l.forEach((id, i) => { volta.push(id); if (mats[i]) volta.push(mats[i]); });
    return [...volta.map(id => [id, false]), ...volta.map(id => [id, true])];
  }

  // Monta a jogada e resolve com o núcleo. o: { virada, cristal: a pessoa já achou as Minas, casa: já achou a Cidade, livre: até que coluna a peça pode esperar }
  function joga(id, o = {}) {
    const Q = CENAS[id], lado = o.virada ? vira : p => p, S = C.newRun({ seed: 7, colorsOn: true, numColors: 4 });
    Object.assign(S, { status: 'play', target: 1e9, left: 99, mat: new Array(N * N).fill(0), board: new Array(N * N).fill(-1), pid: new Array(N * N).fill(0), nextPid: 0, simula: true });
    const casinha = []; Q.poe.map(lado).forEach(([s, cor, r, c], i) => { const n = ++S.nextPid; for (const k of casas(s, r, c)) { S.board[k] = cor; S.pid[k] = n; if (o.casa && i === Q.casa) casinha.push(k); } });
    if (o.cristal && Q.cristal) { S.cristal = Q.cristal[0] * N + (o.virada ? N - 1 - Q.cristal[1] : Q.cristal[1]); S.cristais = []; }
    const [s, cor, r, c] = lado(Q.peca), p = { s, c: cor, ...(Q.m ? { m: Q.m } : {}) }, antes = { b: S.board.slice(), mat: S.mat.slice(), pid: S.pid.slice(), casa: casinha, cristal: S.cristal != null ? S.cristal : -1 };
    S.hand = [p, null, null]; const ev = C.place(S, 0, r, c); if (!ev) throw new Error('a jogada ' + id + ' não cabe');
    const encaixe = casas(s, r, c), brotou = (ev.brotos || []).map(q => q.k);
    // a sombra mostra onde os blocos param de verdade: a areia no fundo, a cópia do espelho do outro lado, o broto em cima
    const sombra = Q.m === 'areia' ? ev.areia.map(q => q.k) : [...encaixe, ...(ev.reflexo || []), ...brotou];
    const de = espera(c, C.DIMS[s].w, o.livre || N), topo = Math.min(...Q.poe.map(q => q[2]));
    return { id, virada: !!o.virada, antes, peca: { s, cor, m: Q.m || '', r, c, w: C.DIMS[s].w, h: C.DIMS[s].h, casas: C.CELLS[s], encaixe, de, espera: topo - C.DIMS[s].h - .5 }, sombra, copia: ev.reflexo || [], brotou, ev, linhas: ev.steps.map(st => st.rows.length + st.cols.length) };
  }

  const Mesa = { N, CENAS, SEMPRE, altura, roteiro, joga };
  if (node) module.exports = Mesa; else root.MenuMesa = Mesa;
})(typeof globalThis !== 'undefined' ? globalThis : this);
