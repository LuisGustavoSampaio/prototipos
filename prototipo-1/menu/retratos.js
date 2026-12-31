// Os retratos da Coleção: cada chefe e uma paisagem pequena de cada região, feitos com os desenhos do próprio mapa.
(function (root) {
  'use strict';
  const T = root.Tinta, Arte = root.MenuArte, { R, folha, papel, xy, oval, dado } = T, uma = Arte.uma;
  // o Guardião é o mesmo desenho do mapa, montado aqui porque o de lá não sai sozinho
  function golem(x, y) {
    const G = ['...QQQQQ...', '..QQQQQQQ..', '..Q..Q..Q..', '.AQQQQQQQA.', 'AAA.Q.Q.AAA', 'AAAAAAAAAAA', 'AA.AAAAA.AA', '...AA.AA...'], s = 9, px = i => x + (i - 5) * s - 4, py = j => y - 3 - (8 - j) * s; oval(x, y, 44, 6, '#06182866'); xy(px(2), py(1), s * 7, s * 3, '#0b1226'); xy(px(0) + 4, py(5), s * 10, s * 2, '#0b1226');
    G.forEach((l, j) => [...l].forEach((c, i) => { if (c === '.') return; const k = (i * 5 + j * 3) % 7; T.carimbo(px(i), py(j), c === 'Q' ? (k === 1 ? '#e3f8fb' : k === 4 ? '#a3d3e6' : '#c3e9f2') : (k === 2 ? '#5f7fb8' : k === 5 ? '#3f5890' : '#4d6aa3'), s); }));
    for (const i of [3, 6]) { const X = px(i), Y = py(2); xy(X, Y, s * 2, s, '#0b1226'); xy(X + 5, Y + 3, 8, 5, '#ffd66b'); xy(X + 6, Y + 2, 6, 7, '#ffd66b'); xy(X + 8, Y + 4, 3, 4, '#0b1226'); for (let q = 0; q < s * 2; q++) xy(X + q, Y, 1, 1 + R((i === 3 ? q / 18 : 1 - q / 18) * 4), '#0b1226'); } for (const [a, b] of [[-41, -25], [0, -20], [41, -25]]) root.Cena.joia(x + a, y + b, 11, 17, false);
  }
  // A folha sai justa no desenho: nada de sobra em volta, senão a criatura encolhe à toa na estante
  function justa(F) { const { w, h } = F, d = F.g.getImageData(0, 0, w, h).data; let a = w, b = h, c = 0, e = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); } const N = folha(c - a + 1, e - b + 1); N.g.drawImage(F.c, -a, -b); return N; }
  const chefe = id => uma('chefe-' + id, () => { const [w, a] = { guardiao: [116, 100], carregador: [132, 150] }[id] || [90, 90], F = folha(w, a), antes = papel(F.g); root.Cena.usa(F.g); if (id === 'carregador') root.Cena.gigante(w >> 1, a - 10, 0, { lado: .3, pouso: 0, acordado: true, parado: true }); else if (id === 'guardiao') golem(w >> 1, a - 10); else root.Cena.cranio(w >> 1, a - 10, id, 700, { acordado: true, parado: true, olha: [w >> 1, a + 40] }); papel(antes); return justa(F); });

  const TARDE = { ceu: [[0, '#173a55'], [.22, '#345a7c'], [.44, '#7b7aa0'], [.62, '#d98f8c'], [.8, '#ffbb87'], [1, '#ffe6b0']], nuvem: ['#a67b98', '#f5b9a4', '#ffe9cf'], serra: ['#7f6d98', '#64608c'], mato: ['#12403f', '#1a5648', '#2c7350', '#4d9454', '#84b557'], agua: ['#27788a', '#58b2ad'] };
  // torre: o desenho do Farol da pessoa. Na paisagem do Vale quem está lá é a torre dela, do jeito que está
  const paisagem = (id, torre) => uma('regiao-' + id + (id === 'vale' && torre ? torre.blocos.length + (torre.acesa ? 'a' : '') : ''), () => {
    const w = 116, a = 64, F = folha(w, a), p = papel(F.g), D = dado(id.length * 7 + 3), L = TARDE;
    if (id === 'vale') {
      Arte.degrade(F, 0, 0, w, a, L.ceu, 12); for (let i = 0; i < 2; i++) F.g.drawImage(Arte.nuvem(30, D, L.nuvem).c, 8 + i * 56, 5 + i * 7); const m = (y0, amp, f, c, c2) => { for (let x = 0; x < w; x++) { const y = R(y0 + amp * Math.sin(x * f + y0)); xy(x, y, 1, a - y, c); xy(x, y, 1, 1, c2); } }; m(a * .58, 5, .09, L.serra[1], L.serra[0]); m(a * .72, 4, .06, L.mato[2], L.mato[4]);
      for (let i = 0; i < 9; i++) { const x = D.rola(2, w - 2); if (Math.abs(x - w * .74) > 13) root.Vale.arvore(x, R(a * .74) + D.rola(0, 4), .5, D.rola(0, 2), D() < .5, D); } if (torre && torre.blocos.length) { const FA = root.FarolArte, Q = folha(FA.LARGO, FA.ALTO), q = papel(Q.g); FA.torre(xy, torre, { luz: torre.acesa ? 1 : 0, telhado: torre.pronta ? 1 : 0 }); papel(q); F.g.imageSmoothingEnabled = false; F.g.drawImage(Q.c, 0, 0, FA.LARGO, FA.ALTO, R(w * .74) - 13, a - 60, 27, 53); } m(a - 9, 2, .11, L.mato[1], L.mato[3]);
      for (let y = R(a * .76); y < a; y++) { const k = (y - a * .76) / (a * .24), l = 3 + k * 16; xy(w * .36 - l / 2 + Math.sin(k * 3) * 6, y, l, 1, L.agua[y % 3 ? 0 : 1]); }
    } else if (id === 'mina') {
      Arte.degrade(F, 0, 0, w, a, [[0, '#0b1230'], [.5, '#1b2c58'], [1, '#1f5470']], 9, (x, y) => .25 * Math.max(0, 1 - Math.hypot(x - w * .5, y - a * .7) / 46)); for (let x = 0; x < w; x += D.rola(4, 9)) { const n = D.rola(5, 20), l = D.rola(4, 9); for (let j = 0; j < n; j++) xy(x + (j * l) / n / 2, j, Math.max(1, l * (1 - j / n)), 1, j < 3 ? '#2a2450' : '#3b3068'); } T.halo(w >> 1, a - 16, 40, '#3fe6d866');
      for (const [x, y, l, n, t] of [[.12, 1, 9, 26, -3], [.2, 1, 7, 16, 2], [.5, .99, 13, 36, 1], [.42, 1, 8, 22, -4], [.6, 1, 9, 25, 4], [.86, 1, 10, 30, 3], [.78, 1, 7, 17, -2]]) root.Mina.lasca(w * x, a * y - 3, l, n, t); xy(0, a - 7, w, 7, '#241f45'); for (let x = 0; x < w; x += 7) xy(x, a - 4, 4, 3, '#5a3a35'); xy(0, a - 5, w, 1, '#8b98bd'); xy(0, a - 2, w, 1, '#8b98bd');
    } else {
      Arte.degrade(F, 0, 0, w, a, [[0, '#3d4f95'], [.4, '#7a72b8'], [.7, '#e79a94'], [1, '#ffd09a']], 12); const N = ['#a98ab8', '#ffcfb8', '#fff3dc']; for (let i = 0; i < 4; i++) F.g.drawImage(Arte.nuvem(26 + i * 6, D, N).c, i * 34 - 8, 34 - i * 6 + (i & 1) * 12); const C = root.CidadeMundo;
      for (const [x, y, rx, l] of [[30, 38, 20, [[-7, 13, 2, 0], [8, 12, 1, 2]]], [86, 30, 24, [[-11, 12, 1, 1], [2, 14, 3, 3], [15, 11, 1, 0]]]]) { C.ilha(x, y, rx, 22, D); for (const [dx, cw, n, c] of l) C.casa(x + dx, y + 1, cw, n, D, { cor: c, chamine: n > 1 }); } for (let i = 0; i < 3; i++) F.g.drawImage(Arte.nuvem(34, D, N).c, i * 44 - 10, a - 14 + (i & 1) * 3);
    } papel(p); return F;
  });
  root.Retratos = { chefe, paisagem };
})(typeof globalThis !== 'undefined' ? globalThis : this);
