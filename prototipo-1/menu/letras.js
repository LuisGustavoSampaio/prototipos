// O alfabeto do letreiro: letras de 7 casas de altura, feitas de quadradinhos, como as peças do tabuleiro. O nome fica em nome.js.
(function (root) {
  'use strict';
  const L = {
    A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '####.|#...#|#...#|####.|#...#|#...#|####.', C: '.###.|#...#|#....|#....|#....|#...#|.###.', D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
    E: '####|#...|#...|###.|#...|#...|####', F: '####|#...|#...|###.|#...|#...|#...', G: '.###.|#...#|#....|#.###|#...#|#...#|.###.', H: '#...#|#...#|#...#|#####|#...#|#...#|#...#', I: '###|.#.|.#.|.#.|.#.|.#.|###',
    J: '..##|...#|...#|...#|...#|#..#|.##.', K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '#...|#...|#...|#...|#...|#...|####', M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '#...#|##..#|##..#|#.#.#|#..##|#..##|#...#',
    O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.', P: '####.|#...#|#...#|####.|#....|#....|#....', Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#', S: '.####|#....|#....|.###.|....#|....#|####.',
    T: '#####|..#..|..#..|..#..|..#..|..#..|..#..', U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.', V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..', W: '#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#', X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
    Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', Z: '#####|....#|...#.|..#..|.#...|#....|#####', 0: '.###.|#...#|#..##|#.#.#|##..#|#...#|.###.', 1: '.#.|##.|.#.|.#.|.#.|.#.|###', 2: '.###.|#...#|....#|..##.|.#...|#....|#####', 3: '####.|....#|....#|.###.|....#|....#|####.',
    4: '#..#.|#..#.|#..#.|#####|...#.|...#.|...#.', 5: '#####|#....|####.|....#|....#|#...#|.###.', 6: '.###.|#....|#....|####.|#...#|#...#|.###.', 7: '#####|....#|...#.|...#.|..#..|..#..|..#..', 8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.', 9: '.###.|#...#|#...#|.####|....#|....#|.###.',
    '&': '.##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#', '!': '#|#|#|#|#|.|#', '?': '###.|...#|...#|.##.|.#..|....|.#..', '-': '...|...|...|###|...|...|...', '.': '.|.|.|.|.|.|#', "'": '#|#|.|.|.|.|.', ':': '.|.|#|.|#|.|.',
  };
  // o que vai em cima da letra, em [coluna contada do meio, linha]
  const ACENTO = { '\u0301': [[1, -3], [0, -2]], '\u0300': [[-1, -3], [0, -2]], '\u0302': [[0, -3], [-1, -2], [1, -2]], '\u0303': [[-1, -3], [1, -3], [0, -2], [2, -2]], '\u0308': [[-1, -2], [1, -2]] };
  const pronto = new Map();
  // Uma linha do letreiro. Devolve { w, topo, pe, casas: [{ x, y, l: que letra, tipo: 'corpo' | 'acento' | 'cedilha' }], cedilha: { x, y } ou null, letras: [{ x, w }] }
  function monta(texto) {
    if (pronto.has(texto)) return pronto.get(texto); const casas = [], letras = []; let x = 0, topo = 0, pe = 0, cedilha = null;
    for (const ch of String(texto).normalize('NFC')) {
      if (ch === ' ') { x += 2; continue; } const d = ch.normalize('NFD'), G = (L[d[0]] || L['?']).split('|'), w = G[0].length, l = letras.length, meio = x + ((w - 1) >> 1);
      G.forEach((r, y) => [...r].forEach((c, i) => { if (c === '#') casas.push({ x: x + i, y, l, tipo: 'corpo' }); }));
      for (const m of d.slice(1)) { if (m === '\u0327') { cedilha = { x: meio, y: 7, l }; pe = 2; } else if (ACENTO[m]) { topo = 3; for (const [a, b] of ACENTO[m]) casas.push({ x: meio + a, y: b, l, tipo: 'acento' }); } }
      letras.push({ x, w }); x += w + 1;
    }
    const R = { w: Math.max(1, x - 1), h: 7, topo, pe, casas, cedilha, letras }; pronto.set(texto, R); return R;
  }
  // Parte uma linha em peças de até 4 casas, sem furo e sem sobra, sempre do mesmo jeito. Devolve [[índices das casas]]
  function emPecas(M) {
    const de = new Map(M.casas.map((c, i) => [c.x + ',' + c.y, i])), dono = new Array(M.casas.length).fill(-1), P = []; let s = 7 + M.casas.length; const sorte = n => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor(s / 4294967296 * n); };
    const viz = i => { const c = M.casas[i]; return [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([a, b]) => de.get((c.x + a) + ',' + (c.y + b))).filter(j => j != null && dono[j] < 0 && M.casas[j].tipo === c.tipo && M.casas[j].l === c.l); };
    M.casas.map((c, i) => i).sort((a, b) => M.casas[b].y - M.casas[a].y || M.casas[a].x - M.casas[b].x).forEach(i => {
      if (dono[i] >= 0) return; const p = [i], quer = 3 + sorte(2); dono[i] = P.length;
      while (p.length < quer) { const l = p.flatMap(viz).filter((x, q, t) => t.indexOf(x) === q); if (!l.length) break; l.sort((a, b) => viz(a).length - viz(b).length); const j = l[sorte(Math.min(2, l.length))]; dono[j] = P.length; p.push(j); } P.push(p);
    });
    // uma casa que ficou sozinha entra na peça vizinha
    for (let q = P.length - 1; q >= 0; q--) if (P[q].length === 1) { const c = M.casas[P[q][0]], j = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([a, b]) => de.get((c.x + a) + ',' + (c.y + b))).find(j => j != null && dono[j] !== q && M.casas[j].l === c.l && P[dono[j]].length < 5); if (j != null) { P[dono[j]].push(P[q][0]); dono[P[q][0]] = dono[j]; P[q] = null; } }
    return P.filter(Boolean);
  }
  root.Letras = { monta, emPecas };
})(typeof globalThis !== "undefined" ? globalThis : this);
