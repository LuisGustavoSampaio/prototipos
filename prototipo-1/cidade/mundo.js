// A paisagem da Cidade Suspensa: céu, nuvens, ilhas, casas empilhadas, pontes de corda e pedaços soltos no ar.
// Mesmo contrato de vale.js e mina.js: cria(reg, largura) devolve a imagem pronta e as coisas que se mexem.
// As casas são o bloco do tabuleiro esticado (Tinta.bloco), nas cores do jogo: a cidade é feita das mesmas peças que a pessoa encaixa.
// Medidas em pixels da arte, com x = 0 na esquerda da coluna do meio (224).
(function (root) {
  'use strict';
  const T = root.Tinta, V = root.Vale, { R, entre, mix, claro, escuro, escala, papel, folha, xy, ponto, oval, chanfro, bloco, carimbo, halo, dado, CORES } = T;
  const LARGO = V.LARGO, MEIO = V.MEIO, sen = Math.sin, cos = Math.cos, abs = Math.abs;

  const CEU = [[0, '#26366b'], [130, '#3d4f95'], [290, '#7a72b8'], [450, '#c98aa6'], [590, '#f6ab8c'], [720, '#ffd09a'], [944, '#ffeec9']];
  const NUVEM = [[0, '#5a68ac'], [220, '#8c8bc6'], [430, '#e2abb8'], [600, '#ffcfb0'], [760, '#fff0d4'], [944, '#ffffff']], NEVOA = [[0, '#6f7ab8'], [240, '#9a93c6'], [460, '#dcaabb'], [660, '#f8c9ae'], [944, '#ffe9c8']];
  const PAREDE = CORES.slice(0, 4).map((c, i) => mix(c, ['#ffd9b8', '#fff0c8', '#dff5d8', '#d8ecff'][i], .3));

  // ==================== Peças da cidade ====================
  function nuvem(x, y, s, D, forca = 1) {
    const c = escala(entre(y, 0, 944), NUVEM), luz = claro(c, .4 * forca), sombra = mix(c, '#6a5a9a', .22), l = []; const n = 4 + Math.floor(s * 3);
    for (let i = 0; i < n; i++) { const f = i / (n - 1), r = (5 + 7 * sen(f * Math.PI) + D.rola(-1, 2)) * s; l.push([x + (f - .5) * 40 * s, y - r * .45, r]); }
    for (const [a, b, r] of l) oval(a, b + 2, R(r), R(r * .62), sombra); for (const [a, b, r] of l) oval(a, b, R(r), R(r * .6), c); for (const [a, b, r] of l) oval(a - r * .15, b - r * .2, R(r * .72), R(r * .36), luz);
    xy(x - 22 * s, y + 3 * s, 44 * s, 2, sombra);
  }
  // uma ilha: o chão em cima, a pedra afinando embaixo, com raízes penduradas
  function ilha(x, y, rx, h, D) {
    const pedra = mix(escala(y, CEU), '#5b4376', .62), luz = claro(pedra, .22), fundo = escuro(pedra, .28);
    for (let j = 0; j < h; j++) { const f = j / h, w = rx * Math.pow(1 - f, .72) + 2.4 * sen(j * .8 + x), c = f < .16 ? luz : f > .62 ? fundo : pedra; if (w < 1) break; xy(x - w + 2 * sen(j * .5), y + 3 + j, w * 2, 1, c); if (j % 5 === 2) xy(x - w * .5, y + 3 + j, w * .4, 1, luz); if (j % 7 === 4) xy(x + w * .2, y + 3 + j, w * .5, 1, fundo); }
    for (let i = 0; i < 5; i++) { const a = x + D.rola(-R(rx * .7), R(rx * .7)), n = D.rola(4, 11); xy(a, y + 8, 1, n, '#6f9a58'); ponto(a, y + 8 + n, '#a6cf72'); }
    oval(x, y + 3, rx, R(rx * .27), fundo); oval(x, y + 1, rx, R(rx * .26), '#7fae5e'); oval(x, y, rx - 1, R(rx * .24), '#b7d77c'); oval(x - 1, y - 1, R(rx * .8), R(rx * .16), '#cfe58f');
    for (let i = 0; i < rx * .5; i++) { const a = D() * 6.28, q = D() * .9; ponto(x + cos(a) * rx * q, y + sen(a) * rx * .22 * q, D.pega(['#8dbd63', '#e6f3a8', '#f7d794'])); }
  }
  // Uma casa: andares que são blocos do jogo, às vezes desalinhados. y é o chão. quebrada: o andar de cima perdeu um pedaço
  function casa(x, y, w, andares, D, o = {}) {
    let b = y, fora = 0; const jan = '#ffe08a', mold = '#4b2f4a';
    for (let i = 0; i < andares; i++) { const h = D.rola(9, 12), cor = PAREDE[(i + (o.cor || 0)) % 4], ww = w - (i ? D.rola(0, 3) : 0); fora = i ? fora + D.rola(-2, 2) : 0; const a = R(x - ww / 2 + fora); b -= h + 1; bloco(a, b, ww, h, cor);
      for (let j = 0; j < Math.floor(ww / 9); j++) { const q = a + 3 + j * 9; if (q + 5 > a + ww - 1) break; xy(q, b + 3, 4, 5, mold); xy(q + 1, b + 4, 2, 3, D() < .72 ? jan : '#6d86b8'); }
      if (o.quebrada && i === andares - 1) { xy(a + ww - 5, b - 1, 6, 5, escala(b, CEU)); carimbo(a + ww + 2, b - 6, cor, 3); } }
    const tw = w + 4, tx = R(x + fora - tw / 2), telha = ['#c8503f', '#a8425a', '#b8663a'][D.rola(0, 2)]; if (!o.quebrada) { for (let j = 0; j < 8; j++) { const m = R(j * tw / 18); xy(tx + m - 1, b - j - 1, tw - m * 2 + 2, 1, '#3a1f2c'); xy(tx + m, b - j - 1, tw - m * 2, 1, j % 3 === 2 ? claro(telha, .2) : telha); } b -= 8; if (o.chamine) { xy(tx + tw - 9, b - 4, 5, 9, '#3a1f2c'); xy(tx + tw - 8, b - 3, 3, 8, '#9a6a5e'); xy(tx + tw - 9, b - 5, 5, 2, '#d9a58a'); } if (o.bandeira) { xy(x + fora, b - 11, 1, 11, '#4b2f4a'); for (let j = 0; j < 5; j++) xy(x + fora + 1, b - 11 + j, 8 - abs(j - 2) * 2, 1, CORES[(o.cor || 0) % 4]); } }
    return b;
  }
  // um varal entre dois postes, com a roupa balançando parada
  function varal(x1, y1, x2, y2, D) { const n = Math.max(8, R(abs(x2 - x1))), em = f => [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f + 7 * sen(f * Math.PI)]; for (let i = 0; i <= n; i++) ponto(...em(i / n), '#5a3f5e'); for (let i = 1; i < n / 9; i++) { const [a, b] = em(i * 9 / n), c = D.pega(CORES.slice(0, 4).concat('#fff6e3')), w = D.rola(4, 6), h = D.rola(5, 8); xy(a - 1, b, w + 2, h + 1, '#5a3f5e'); xy(a, b + 1, w, h - 1, claro(c, .25)); xy(a, b + 1, w, 1, claro(c, .6)); } for (const [a, b] of [[x1, y1], [x2, y2]]) { xy(a - 1, b - 2, 3, 14, '#3a2740'); xy(a, b - 1, 1, 12, '#b0785a'); } }
  // a ponte de corda por cima do vazio: tábuas atravessadas no caminho e duas cordas
  function ponteDeCorda(l) {
    const n = l.length, dir = i => { const a = l[Math.max(0, i - 6)], b = l[Math.min(n - 1, i + 6)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; };
    for (const c of [2, 1, 0]) for (let i = 3; i < n - 2; i += 5) { const [dx, dy] = dir(i), [x, y] = l[i]; for (let k = -8; k <= 8; k++) { const X = x - dy * k, Y = y + dx * k; if (c === 2) xy(X - 1, Y + 3, 4, 3, '#3a274055'); else if (c) xy(X - 1, Y - 1, 4, 5, '#45293f'); else { xy(X, Y, 2, 3, i % 15 < 5 ? '#c98a5a' : '#b0714a'); ponto(X, Y, '#efb97c'); } } }
    for (const s of [-9, 9]) for (let i = 0; i < n; i++) { const [dx, dy] = dir(i), X = l[i][0] - dy * s, Y = l[i][1] + dx * s - 5 + 2 * abs(sen(i * .12)); ponto(X, Y + 1, '#4b2f4a'); ponto(X, Y, '#ffe6b0'); if (i % 26 === 8) { xy(X - 1, Y - 2, 3, 9, '#45293f'); xy(X, Y - 1, 1, 7, '#d9a06a'); } }
  }
  // um pedaço da cidade solto no ar: uma peça do jogo em miniatura
  const SOLTAS = [[[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [1, 1], [1, 2]]];
  const solta = (x, y, s, D) => { const cor = CORES[D.rola(0, 3)]; for (const [a, b] of D.pega(SOLTAS)) carimbo(x + a * (s + 1), y + b * (s + 1), mix(cor, escala(y, CEU), s < 5 ? .34 : .1), s); };

  // ==================== O mundo inteiro ====================
  const CHAO = { predio: [46, 44], forja: [44, 40], bau: [44, 40], loja: [52, 46], chefe: [74, 60] };   // o tamanho da ilha de cada tipo de lugar
  function cria(reg, largura) {
    const extra = reg.extra || 0, ALTO = 944 + extra;
    const ox = Math.max(8, Math.ceil((largura - LARGO) / 2) + 8), W = LARGO + ox * 2, F = folha(W, ALTO), g = F.g, X0 = -ox, X1 = LARGO + ox, D = dado(4321), antes = papel(g); g.setTransform(1, 0, 0, 1, ox, 0);
    const trilhas = {}; for (const k in reg.caminhos) trilhas[k] = V.trilha(reg.caminhos[k]); const nos = Object.values(reg.nos).filter(n => n.tipo !== 'inicio'), lampioes = [], faiscas = [];
    const naTrilha = (x, y, m) => Object.values(trilhas).some(l => l.some((p, i) => i % 4 === 0 && Math.hypot(p[0] - x, (p[1] - y) * 1.2) < m)), noLugar = (x, y, m = 0) => nos.some(n => abs(n.x - x) < 40 + m && y > n.y - 62 - m && y < n.y + 42 + m);

    // ---------- Céu ----------
    for (let y = 0; y < ALTO; y += 2) { const c = escala(y, CEU); xy(X0, y, W, 2, c); if (y % 8 === 0) for (let x = X0 + (y % 16 ? 0 : 3); x < X1; x += 6) ponto(x, y, escala(y + 9, CEU)); }
    for (let i = 0; i < W * .34; i++) { const x = D.rola(X0, X1), y = D.rola(0, 250); ponto(x, y, D() < .3 ? '#ffffff' : '#b9c4ef'); }
    halo(MEIO, 120, 128, '#ffdf9e66'); halo(MEIO, 700, 150, '#fff3c455');
    // a cidade ao longe: silhuetas quase da cor do ar
    for (const [x, y, s] of [[18, 360, 1], [208, 330, .9], [-26, 470, 1.1], [252, 448, 1], [26, 120, .8], [204, 96, .9], [112, 452, .7], [8, 622, .8], [218, 640, .9], [-30, 240, .9], [258, 226, 1]]) {
      const c = mix(escala(y, CEU), '#4a4384', .3), w = R(17 * s); for (let j = 0; j < 14 * s; j++) xy(x - w * (1 - j / (16 * s)), y + j, 2 * w * (1 - j / (16 * s)), 1, c); for (let i = 0; i < 4; i++) { const a = x - w + 3 + i * w * .5, h = R(D.rola(7, 20) * s); xy(a, y - h, R(w * .42), h, c); xy(a + 1, y - h - 2, R(w * .42) - 2, 2, c); if (D() < .8) ponto(a + 2, y - h + 4, '#ffe9a8'); }
    }
    for (let i = 0; i < 34 + ox / 4; i++) { const y = D.rola(30, 800 + extra); nuvem(D.rola(X0, X1), y, .45 + D() * .7, D, .7); }

    // ---------- Pedaços soltos, atrás de tudo ----------
    for (let i = 0; i < 40 + ox / 3; i++) { const x = D.rola(X0 + 4, X1 - 8), y = D.rola(40, 780 + extra); if (!noLugar(x, y, 4) && !naTrilha(x, y, 20)) solta(x, y, D.rola(3, 4), D); }

    // ---------- As ilhas dos lugares, de cima pra baixo, com as casas atrás ----------
    const l = nos.slice().sort((a, b) => a.y - b.y);
    for (const n of l) { if (n.tipo === 'chefe') continue; const [rx, h] = CHAO[n.tipo] || CHAO.predio; ilha(n.x, n.y + 6, rx, h, D); const s = n.x < MEIO ? -1 : 1, q = n.x === MEIO ? 0 : s;
      if (n.tipo === 'loja') { casa(n.x - 42, n.y - 6, 17, 2, D, { cor: 1, chamine: 1 }); casa(n.x + 42, n.y - 5, 16, 3, D, { cor: 2, bandeira: 1 }); }
      else if (n.tipo !== 'predio') casa(n.x + (q || 1) * 32, n.y - 5, 15, 2, D, { cor: D.rola(0, 3), chamine: 1 });
      lampioes.push([n.x - (q || 1) * (rx - 8), n.y - 6]); V.lampiao(n.x - (q || 1) * (rx - 8), n.y + 7); }
    // bairros que não são parada: casas empilhadas, umas inteiras e outras já faltando pedaço
    for (let [x, y, k] of [[200, 676, 0], [14, 596, 1], [112, 478, 2], [212, 300, 3], [16, 314, 4], [190, 760, 5], [22, 742, 6], [-22, 420, 7], [248, 560, 8], [-28, 690, 9], [250, 392, 10]]) {
      y += extra;
      if (x < X0 - 10 || x > X1 + 10) continue; ilha(x, y, 25, 26, D); casa(x - 10, y - 1, 15, 2 + k % 3, D, { cor: k, chamine: k % 2, quebrada: k % 4 === 1 }); casa(x + 8, y + 2, 13, 1 + (k + 1) % 3, D, { cor: k + 2, bandeira: k % 3 === 0, quebrada: k % 5 === 2 }); if (D() < .9) solta(x + D.rola(-26, 20), y - D.rola(46, 60), 4, D);
    }
    varal(28, 566 + extra, 86, 560 + extra, D); varal(140, 452 + extra, 196, 458 + extra, D); varal(150, 700 + extra, 188, 696 + extra, D); varal(34, 262 + extra, 74, 258 + extra, D);
    if (reg.nos.distrito) {
      ilha(189, 292, 31, 29, D);
      casa(182, 290, 19, 3, D, { cor: 2, chamine: 1 });
      casa(199, 290, 16, 2, D, { cor: 1 });
      varal(116, 279, 176, 268, D);
    }

    // A água passa por dois arcos de cada lado da ilha e se perde nas nuvens.
    if (reg.nos.aqueduto) {
      const { x, y } = reg.nos.aqueduto;
      for (const lado of [-1, 1]) {
        const pedra = (d, a, w, h, c) => xy(x + lado * d - (lado < 0 ? w : 0), y + a, w, h, c);
        for (const d of [34, 55, 76]) {
          pedra(d, -4, 7, 23, '#593b59'); pedra(d + 1, -4, 5, 21, '#b77872');
          for (let i = 0; i < 4; i++) pedra(d + 1, i * 5, 4, 1, '#ffcf94');
          pedra(d - 1, 15, 9, 4, '#714967');
        }
        for (const d of [41, 62]) for (const a of [0, 1, 2]) {
          pedra(d, a * 2 - 1, 5 - a * 2, 2, '#80536d');
          pedra(d + 9 + a * 2, a * 2 - 1, 5 - a * 2, 2, '#80536d');
        }
        pedra(33, -7, 51, 7, '#563650'); pedra(34, -6, 49, 2, '#ffe3a2');
        pedra(35, -4, 48, 2, '#c78371'); pedra(34, -9, 51, 2, '#55d9eb');
        pedra(84, -8, 3, 27, '#55d9eb'); pedra(85, -7, 1, 17, '#dcffff');
        for (let i = 0; i < 6; i++) pedra(84 + (i % 3), 19 + 4 * i, 2, 3, i < 3 ? '#87e9f3bc' : '#dbfcff88');
      }
    }

    // ---------- Pontes de corda ----------
    for (const k in trilhas) if (!k.startsWith('inicio>')) ponteDeCorda(trilhas[k]);
    // o fim da escada: degraus que sobem das nuvens até a primeira ilha
    { const p = trilhas['inicio>telhados']; for (let i = 0; i < p.length; i += 9) { const [x, y] = p[i]; xy(x - 12, y + 4, 25, 4, '#5a3f5e44'); bloco(x - 11, y - 1, 22, 6, CORES[(i / 9) % 4]); } }

    // ---------- O lugar do Carregador ----------
    // ele fica de pé numa ilha larga, na frente do sol que se põe atrás das nuvens
    { const n = nos.find(n => n.tipo === 'chefe'); if (n) { halo(n.x, n.y - 40, 96, '#fff0b47a'); for (const [a, b, s] of [[-86, -20, .9], [84, -34, 1], [-70, -84, .7], [76, -96, .6]]) nuvem(n.x + a, n.y + b, s, D); ilha(n.x, n.y + 30, 72, 58, D); } }

    // ---------- Mar de nuvens ----------
    for (let y = 800 + extra; y < ALTO + 30; y += 17) for (let x = X0 - 10; x < X1 + 30; x += D.rola(24, 38)) nuvem(x, y + D.rola(-6, 6), .9 + D() * .6, D);
    for (let i = 0; i < 26; i++) faiscas.push([D.rola(X0 + 6, X1 - 6), D.rola(60, 780 + extra), D() * 7]);
    g.setTransform(1, 0, 0, 1, 0, 0); papel(antes);
    return { c: F.c, ox, w: W, alto: ALTO, trilhas, cruza: {}, brilhos: [], quedas: [], lampioes, faiscas, brasas: [], nevoa: NEVOA, corDe: y => y };
  }

  root.CidadeMundo = { cria, nuvem, ilha, casa, PAREDE };
})(typeof globalThis !== 'undefined' ? globalThis : this);
