// A paisagem das Minas do Eco: tudo que fica parado (a encosta, a parede do portão, as galerias, os trilhos, os cristais).
// Mesmo contrato de vale.js: cria(reg, largura) devolve a imagem pronta e as coisas que se mexem.
//   · embaixo, a encosta roxa do fim do Vale, com a mesma grama, as mesmas árvores e o mesmo portão;
//   · a parede da frente é uma folha à parte (frente): o jogador nasce atrás dela e aparece por cima;
//   · lá dentro só existe o que foi escavado em volta dos caminhos: o resto é pedra maciça.
// Medidas em pixels da arte, com x = 0 na esquerda da coluna do meio (224).
(function (root) {
  'use strict';
  const T = root.Tinta, V = root.Vale, { R, entre, mix, escala, numero, papel, folha, xy, ponto, oval, chanfro, ladrilho, halo, dado } = T;
  const LARGO = V.LARGO, MEIO = V.MEIO, sen = Math.sin, cos = Math.cos, abs = Math.abs;   // PE: o chão do portão. TOPO: a beirada da parede dele

  // ==================== Peças da mina ====================
  const AGUA = ['#0b2b42', '#0f6d84', '#22bdbf', '#7df3e4', '#eafffb'];   // contorno, sombra, meio, luz, brilho
  // um cristal em pé: ponta em cima, faces clara e escura. torto: quanto a ponta foge do pé
  function lasca(x, y, w, h, torto = 0, p = AGUA) {
    const m = w / 2; for (const c of [1, 0]) for (let j = 0; j < h; j++) {
      const f = j / h, u = Math.max(.5, Math.min(m, (j + 1) * m / (w * .8))), X = x + torto * (1 - f), a = R(X - u), b = R(X + u);
      if (c) { xy(a - 1, y - h + j - (j ? 0 : 1), b - a + 2, j ? 1 : 2, p[0]); continue; }
      xy(a, y - h + j, b - a, 1, p[2]); xy(R(X + u * .25), y - h + j, b - R(X + u * .25), 1, p[1]); if (j > 1) ponto(a, y - h + j, p[3]); if (w > 5 && j > h * .2 && j < h * .7) ponto(a + 1, y - h + j, p[3]);
    }
    ponto(R(x + torto), y - h, p[4]); if (w > 4) ponto(R(x + torto * .7) - 1, y - h + 3, p[4]);
  }
  function cristais(x, y, s, D) {
    oval(x, y, R(11 * s), R(3 * s), '#0a1c3066'); const l = [[-7, 5, 11, -3], [7, 5, 13, 4], [-3, 6, 18, -2], [3, 7, 23, 1], [0, 5, 9, 0]]; for (const [a, w, h, k] of l) lasca(x + a * s, y + (a ? 0 : 1), Math.max(3, R(w * s)), R((h + D.rola(-2, 2)) * s), k * s);
  }
  function vagonete(x, y, cheio) {
    oval(x, y + 2, 15, 3, '#0a102466'); if (cheio) { for (const [a, w, h, k] of [[-6, 5, 9, -2], [5, 5, 10, 2], [0, 6, 13, 0]]) lasca(x + a, y - 11, w, h, k); }
    xy(x - 13, y - 14, 26, 12, '#15162f'); xy(x - 12, y - 13, 24, 4, '#6f7fa8'); xy(x - 12, y - 13, 24, 1, '#b9c9e6'); xy(x - 11, y - 9, 22, 6, '#46527c'); xy(x - 11, y - 9, 2, 6, '#6f7fa8'); for (const a of [-5, 3]) xy(x + a, y - 9, 2, 6, '#2c3357');
    for (const a of [-7, 7]) { oval(x + a, y - 1, 4, 3, '#15162f'); oval(x + a, y - 1, 2, 2, '#8b98bd'); ponto(x + a, y - 1, '#15162f'); }
  }
  // uma galeria antiga, fechada: a moldura de madeira e o escuro atrás
  function boca(x, y) {
    xy(x - 11, y - 18, 22, 19, '#0d0b22'); for (const s of [-1, 1]) { xy(x + s * 10 - 3, y - 18, 6, 19, '#2a1a2e'); xy(x + s * 10 - 2, y - 17, 4, 18, '#7d4a37'); xy(x + s * 10 - 2, y - 17, 1, 18, '#b87547'); }
    xy(x - 15, y - 22, 30, 6, '#2a1a2e'); xy(x - 14, y - 21, 28, 4, '#925539'); xy(x - 14, y - 21, 28, 1, '#d08d53'); for (const [a, b] of [[-6, -9], [1, -5], [-3, -12]]) { xy(x + a - 1, y + b - 1, 9, 4, '#2a1a2e'); xy(x + a, y + b, 7, 2, '#6b4036'); }
  }
  const ELOS = 8;   // de quanto em quanto vem um dormente
  function trilhos(l, D) {
    const n = l.length, dir = i => { const a = l[Math.max(0, i - 5)], b = l[Math.min(n - 1, i + 5)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; };
    for (let i = 0; i < n; i += 2) oval(l[i][0], l[i][1] + 1, 12, 8, '#1a183a'); for (let i = 0; i < n; i += 2) oval(l[i][0], l[i][1], 11, 7, '#2f2c55');
    for (let i = 0; i < n; i++) if (D() < .8) { const a = D.rola(-10, 9), b = D.rola(-6, 5); xy(l[i][0] + a, l[i][1] + b, D.rola(1, 3), 1, D.pega(['#4a4676', '#5d588c', '#232048'])); }
    for (let i = 4; i < n - 2; i += ELOS) { const [dx, dy] = dir(i), [x, y] = l[i]; for (const c of [1, 0]) for (let k = -8; k <= 8; k++) { const X = x - dy * k, Y = y + dx * k; if (c) xy(X - 1, Y - 1, 4, 5, '#1f1530'); else { xy(X, Y, 2, 3, '#7a4a3a'); ponto(X, Y, '#b97a4c'); } } }
    for (const c of [1, 0]) for (const s of [-5, 5]) for (let i = 0; i < n; i++) { const [dx, dy] = dir(i), X = l[i][0] - dy * s, Y = l[i][1] + dx * s; if (c) xy(X - 1, Y - 1, 4, 4, '#14152f'); else { xy(X, Y - 1, 2, 3, '#7787b0'); xy(X, Y - 1, 2, 1, '#dbe8fb'); } }
  }

  // ==================== O mundo inteiro ====================
  const CHAO = [[0, '#22536a'], [124, '#2d6378'], [262, '#2f5474'], [390, '#364b76'], [520, '#413f72'], [654, '#4b3f73'], [744, '#523f74']], PEDRA = [[0, '#2f6a80'], [262, '#3a5480'], [520, '#514881'], [744, '#64498a']], MASSA = [[0, '#0f2a3e'], [262, '#141f40'], [520, '#1b1a40'], [744, '#241b47']];
  const NEVOA = [[0, '#153a4c'], [200, '#1b3a57'], [420, '#262f5c'], [640, '#30295a'], [800, '#3b3068']];
  const SALA = { fase: [48, 34, 2], forja: [46, 42, -6], bau: [46, 42, -6], loja: [54, 44, -8], chefe: [94, 60, -8] };   // o vão em volta de cada lugar: meia largura, meia altura e quanto sobe
  // tem(id): se um lugar com `pede` existe nesta aventura (a escada pra Cidade). Sem ela, a mina é desenhada exatamente como era antes
  // Sai em passos, como o Vale (veja lá)
  function cria(...o) { const p = passos(...o); for (;;) { const q = p.next(); if (q.done) return q.value; } }
  function* passos(reg, largura, tem = () => false) {
    const extra = reg.extra || 0, ALTO = 944 + extra, PE = 812 + extra, TOPO = 744 + extra;
    reg = { ...reg, nos: Object.fromEntries(Object.entries(reg.nos).filter(([id, n]) => !n.pede || tem(id))) }; reg.caminhos = Object.fromEntries(Object.entries(reg.caminhos).filter(([k]) => k.split('>').every(id => reg.nos[id])));
    const ox = Math.max(8, Math.ceil((largura - LARGO) / 2) + 8), W = LARGO + ox * 2, F = folha(W, ALTO, null, true), g = F.g, X0 = -ox, X1 = LARGO + ox, D = dado(2718), antes = papel(g); g.setTransform(1, 0, 0, 1, ox, 0);
    const trilhas = {}; for (const k in reg.caminhos) trilhas[k] = V.trilha(reg.caminhos[k]); const nos = Object.values(reg.nos).filter(n => n.tipo !== 'inicio'), lampioes = [], brasas = [];

    // ---------- O que foi escavado ----------
    // casas de 3 px: dentro = dá pra andar. Tudo que não está perto de um caminho ou de um lugar é pedra
    const Q = 3, cols = Math.ceil(W / Q) + 1, lins = Math.ceil(ALTO / Q) + 1, vao = new Uint8Array(cols * lins), pontos = Object.values(trilhas).flatMap(l => l.filter((p, i) => i % 6 === 0));
    for (let j = 0; j < lins; j++) for (let i = 0; i < cols; i++) {
      if (!i && j % 7 === 6) yield;
      const x = X0 + i * Q + 1, y = j * Q + 1, o = 4 * sen(x * .1 + y * .06) + 3.5 * cos(y * .12 - x * .045) + 2 * sen(x * .31 - y * .2); if (y > TOPO + 24) continue;
      let v = 0; for (const [a, b] of pontos) { const dx = a - x, dy = (b - 6 - y) * 1.1; if (dx * dx + dy * dy < (31 + o) ** 2) { v = 1; break; } }
      if (!v) for (const n of nos) { const [rx, ry, s] = SALA[n.tipo] || SALA.fase, a = (n.x - x) / (rx + o), b = (n.y + s - y) / (ry + o); if (a * a + b * b < 1) { v = 1; break; } } vao[j * cols + i] = v;
    }
    const dentro = (x, y) => y >= 0 && y < ALTO && !!vao[Math.floor(y / Q) * cols + entre(Math.floor((x - X0) / Q), 0, cols - 1)];
    const naTrilha = new Float32Array(cols * lins).fill(99); for (const [a, b] of Object.values(trilhas).flatMap(l => l.filter((p, i) => i % 3 === 0))) for (let j = Math.max(0, Math.floor((b - 30) / Q)); j <= Math.min(lins - 1, (b + 30) / Q); j++) for (let i = Math.max(0, Math.floor((a - 30 - X0) / Q)); i <= Math.min(cols - 1, (a + 30 - X0) / Q); i++) { const d = Math.hypot(X0 + i * Q + 1 - a, j * Q + 1 - b), k = j * cols + i; if (d < naTrilha[k]) naTrilha[k] = d; }
    const doTrilho = (x, y) => naTrilha[entre(Math.floor(y / Q), 0, lins - 1) * cols + entre(Math.floor((x - X0) / Q), 0, cols - 1)], doLugar = (x, y, m = 0) => nos.some(n => abs(x - n.x) < 34 + m && y > n.y - 44 - m && y < n.y + 34 + m);

    // ---------- Chão e pedra ----------
    { const im = g.createImageData(W, ALTO), px = new Uint32Array(im.data.buffer);
      for (let y = 0; y < ALTO; y++) { if (y % 32 === 31) yield; const c = escala(y, CHAO), m = escala(y, MASSA), n = [mix(c, '#0a0c2c', .42), mix(c, '#10143a', .24), mix(c, '#141a44', .1), c, mix(c, '#a7e8ff', .12)].map(numero), p = [m, mix(m, '#060818', .3), mix(m, '#7f8fd0', .08)].map(numero);
        for (let x = X0 - (X0 & 1); x < X1; x += 2) { const o = sen(x * .035 + y * .06) + cos(x * .12 - sen(y * .123) * 2) + sen(y * .1 + x * .043) + cos(x * .094 + y * .181) * .51, v = dentro(x, y) ? n[entre(Math.floor(2.6 + o * .62), 0, 4)] : p[o > 1.6 ? 2 : o < -1.4 ? 1 : 0], q = y * W + x + ox; px[q] = v; if (x + 1 < X1) px[q + 1] = v; } }
      g.putImageData(im, 0, 0); }
    yield;
    // a pedra maciça: blocos grandes, quase da cor do fundo, e uns veios de cristal
    for (let i = 0; i < W * TOPO / 210; i++) { const x = D.rola(X0, X1), y = D.rola(4, TOPO - 8), w = D.rola(6, 15), h = D.rola(5, 10); if ([[0, 0], [w, 0], [0, h], [w, h], [w >> 1, h + 4], [w >> 1, -3]].some(([a, b]) => dentro(x + a, y + b))) continue; const m = escala(y, MASSA); chanfro(x, y, w, h, 2, mix(m, '#04050f', .45)); chanfro(x, y, w - 1, h - 1, 2, mix(m, '#8f9fe0', .1)); xy(x + 2, y, w - 5, 1, mix(m, '#b9c8ff', .24)); if (D() < .13) { xy(x + 3, y + 3, 2, 2, AGUA[1]); ponto(x + 3, y + 3, AGUA[3]); } }
    // chão solto: pedrinhas e lascas
    yield;
    for (let i = 0; i < W * TOPO / 70; i++) { const x = D.rola(X0, X1), y = D.rola(20, TOPO + 6); if (!dentro(x, y) || !dentro(x, y - 14) || doTrilho(x, y) < 13) continue; const c = escala(y, CHAO); if (i % 9) xy(x, y, D.rola(1, 3), 1, D.pega([mix(c, '#080a24', .4), mix(c, '#c9e6ff', .22)])); else { chanfro(x - 1, y - 1, 6, 5, 1, mix(c, '#080a24', .55)); chanfro(x, y - 1, 4, 3, 1, mix(c, '#c9e6ff', .3)); } }

    // ---------- As bordas do vão ----------
    // parede que olha pra quem joga: 17 px de pedra talhada. Do outro lado, só a quina clara
    const beira = x => { const l = []; for (let y = 1; y < TOPO + 20; y++) if (dentro(x, y) && !dentro(x, y - 1)) l.push(y); return l; }, FACE = 17;
    for (let x = X0; x < X1; x++) { if (x % 24 === 0) yield; for (const y of beira(x)) { const p = escala(y, PEDRA); xy(x, y - 3, 1, 3, mix(p, '#dff2ff', .3)); xy(x, y - 3, 1, 1, mix(p, '#f2fbff', .55)); xy(x, y, 1, FACE, mix(p, '#0a0a22', .42)); xy(x, y, 1, 2, mix(p, '#05061a', .62)); xy(x, y + FACE, 1, 5, '#06081c55'); } }
    yield; for (let x = X0; x < X1;) { if (x % 5 === 0) yield; const w = D.rola(4, 9); for (const y of beira(Math.min(X1 - 1, x + 1))) { const p = escala(y, PEDRA), a = D.rola(7, 13), b = y + 2; xy(x, b, w - 1, a, p); xy(x, b, w - 1, 1, mix(p, '#e2f4ff', .34)); xy(x, b + 1, 1, a - 2, mix(p, '#e2f4ff', .18)); xy(x, b + a - 1, w - 1, 1, mix(p, '#070820', .4)); if (b + a < y + FACE - 2) xy(x + 1, b + a + 1, w - 2, y + FACE - b - a - 2, mix(p, '#0a0a22', .24)); } x += w; }
    for (let x = X0; x < X1; x++) for (let y = 1; y < TOPO + 18; y++) { if (y === 1 && x % 60 === 0) yield; if (!dentro(x, y) && dentro(x, y - 1)) { const p = escala(y, PEDRA); xy(x, y - 1, 1, 1, '#0a0b2288'); xy(x, y, 1, 2, mix(p, '#cfe6ff', .22)); xy(x, y + 2, 1, 1, mix(p, '#070820', .3)); } }
    for (let y = 1; y < TOPO + 18; y++) for (let x = X0 + 1; x < X1; x++) { if (x === X0 + 1 && y % 70 === 0) yield; if (dentro(x, y) !== dentro(x - 1, y)) { const e = dentro(x, y), p = escala(y, PEDRA); xy(e ? x - 2 : x, y, 2, 1, mix(p, '#cfe6ff', e ? .06 : .2)); xy(e ? x : x - 1, y, 1, 1, '#0a0b2299'); } }

    // ---------- O fundo da câmara do Guardião ----------
    const chefe = nos.find(n => n.tipo === 'chefe'); if (chefe) { for (const [a, w, h, k] of [[-70, 9, 26, -4], [70, 9, 27, 4], [-56, 11, 38, -4], [57, 11, 36, 4], [-41, 12, 48, -3], [42, 12, 47, 3], [-62, 7, 17, -5], [63, 7, 18, 5]]) lasca(chefe.x + a, chefe.y - 40 + abs(a) * .24, w, h, k); halo(chefe.x, chefe.y - 20, 92, '#5ff0e42e'); }

    if (reg.nos.salao) {
      const { x, y } = reg.nos.salao;
      for (const lado of [-1, 1]) {
        halo(x + lado * 35, y - 12, 31, '#3fe0d044');
        lasca(x + lado * 34, y - 4, 9, 29, lado * 5);
        lasca(x + lado * 41, y - 2, 7, 16, lado * 4);
      }
    }
    if (reg.nos.quartzo) {
      const { x, y } = reg.nos.quartzo;
      for (const lado of [-1, 1]) {
        halo(x + lado * 38, y - 9, 28, '#a8dfff66');
        lasca(x + lado * 37, y + 1, 11, 34, lado * 8);
        lasca(x + lado * 44, y + 4, 8, 21, lado * 10);
        lasca(x + lado * 30, y + 3, 6, 13, lado);
      }
    }
    // ---------- Trilhos ----------
    yield;
    for (const k in trilhas) if (!k.endsWith('>subida')) trilhos(trilhas[k], D);

    // ---------- Coisas da mina ----------
    yield;
    const ocupa = []; const vaga = (x, y, r) => dentro(x - r, y) && dentro(x + r, y) && dentro(x, y + 4) && dentro(x, y - 16) && doTrilho(x, y) > 13 + r * .5 && !doLugar(x, y, 2) && !ocupa.some(([a, b, c]) => Math.hypot(a - x, (b - y) * 1.3) < c + r + 4);
    for (let i = 0; i < 900 && ocupa.length < 26; i++) { const x = D.rola(6, LARGO - 6), y = D.rola(60, TOPO - 20), s = D.rola(6, 11) * .1; if (!vaga(x, y, 9 * s)) continue; ocupa.push([x, y, 9 * s]); if (D() < .62) cristais(x, y, s, D); else V.pedra(x, y, s * 1.5); }
    yield;
    // as paredes também dão cristal: uns cachos na beirada da pedra
    for (let i = 0, n = 0; i < 400 && n < 16 + ox / 6; i++) { const x = D.rola(X0 + 6, X1 - 6), l = beira(x); if (!l.length) continue; const y = D.pega(l); if (y < 30 || doLugar(x, y + 8) || doTrilho(x, y + 10) < 18) continue; cristais(x, y - 1, D.rola(5, 9) * .1, D); n++; }
    for (const [x, y] of [[26, 606], [198, 446], [30, 372], [186, 236]]) { const l = beira(x).filter(v => abs(v - y) < 46); if (l.length) boca(x, l[0] + FACE); }
    for (const [x, y, c] of [[150, 664, 1], [22, 446, 0], [196, 372, 1], [152, 224, 0]]) if (dentro(x, y) && dentro(x - 12, y) && dentro(x + 12, y)) vagonete(x, y, c);
    for (const n of nos) if (n.tipo === 'forja') for (let i = 0; i < 5; i++) brasas.push([n.x - 8 + D.rola(-7, 7), n.y - 22, D() * 7]);
    const luz = [[112, 700], [40, 676], [132, 616], [112, 540], [20, 500], [204, 500], [92, 446], [158, 440], [84, 372], [176, 330], [118, 300], [44, 232], [118, 206], [38, 156], [186, 156]];
    for (let [x, y] of luz) { if (y >= 300) y += extra; for (let k = 0; k < 14 && !(dentro(x, y - 8) && dentro(x, y) && doTrilho(x, y) > 14); k++) x += x < MEIO ? (k % 2 ? -k * 2 : k * 2) : (k % 2 ? k * 2 : -k * 2); if (!dentro(x, y) || doTrilho(x, y) < 13) continue; halo(x, y - 6, 30, '#ffb0472e'); V.lampiao(x, y); lampioes.push([x, y - 13]); }

    // ---------- A encosta do Vale, do lado de fora ----------
    yield;
    const PASTO = [[80, '#594488'], [134, '#6e558f'], [168, '#8b698a'], [194, '#b0806c'], [217, '#cf9c57'], [260, '#98b757']], alt = y => y - PE + 98;   // a mesma altura no mundo do Vale
    for (let y = PE - 4; y < ALTO; y++) { const c = escala(alt(y), PASTO), n = [mix(c, '#103a55', .4), mix(c, '#145351', .24), mix(c, '#16694c', .1), c, mix(c, '#ffe981', .16)]; for (let x = X0 - (X0 & 1); x < X1; x += 2) { const o = sen(x * .035 + y * .06) + cos(x * .12 - sen(y * .123) * 2) + sen(y * .1 + x * .043) + cos(x * .094 + y * .181) * .51; xy(x, y, 2, 1, n[entre(Math.floor(2.8 + 1.5 - abs(108 - x) / 54 + o * .56), 0, 4)]); } }
    const estrada = []; for (let y = ALTO + 4; y > PE - 6; y--) estrada.push([MEIO + R(9 * sen((y - PE) * .028)), y]);
    [10, 8, 8, 7, 6].forEach((r, k) => { for (let i = 0; i < estrada.length; i += 2) oval(estrada[i][0], estrada[i][1] + [3, 2, 1, 0, 0][k], r, r, ['#30294e', '#493754', '#775965', '#bf8a79', '#e9b885'][k]); });
    yield; for (let i = 4; i < estrada.length; i += 7) { const [x, y] = estrada[i], u = D.rola(-3, 1), v = D.rola(-2, 1); chanfro(x + u - 2, y + v - 1, 7, 5, 1, '#d19b7e'); chanfro(x + u - 2, y + v - 2, 7, 5, 1, '#f4ca8a'); }
    for (let y = PE + 12; y < ALTO + 30; y += D.rola(10, 16)) for (let x = X0 - 8; x < X1 + 10; x += D.rola(13, 23)) { const s = D.rola(8, 13) * .1, d = Math.min(...estrada.map(p => abs(p[1] - y) < 26 ? abs(p[0] - x) : 99)); if (d < 26 + 11 * s || (y < PE + 40 && abs(x - MEIO) < 66) || D() < .25) continue; V.arvore(x, y + D.rola(-3, 3), s, alt(y) < 169 ? 5 : D.pega([5, 4, 3]), D() > .54, D); }
    for (const s of [-1, 1]) { V.lampiao(MEIO + s * 48, PE + 14); lampioes.push([MEIO + s * 48, PE + 1]); }

    // ---------- A parede do portão ----------
    yield;
    // outra folha: é pintada por cima do jogador, que nasce atrás dela
    g.setTransform(1, 0, 0, 1, 0, 0); const Y0 = TOPO - 14, P = folha(W, PE + 6 - Y0); papel(P.g); P.g.setTransform(1, 0, 0, 1, ox, -Y0);
    const crista = x => { x = Math.floor(x / 3) * 3; return R(TOPO + sen(x * .05 + 1) * 4 + cos(x * .133) * 2 - 5 * entre(1 - abs(x - MEIO) / 60)); };
    for (let x = X0; x < X1; x++) { const y = crista(x); xy(x, y, 1, PE - y, '#2b2347'); xy(x, y - 2, 1, 2, '#b485bd'); xy(x, y, 1, 3, '#8967ab'); xy(x, y + 3, 1, 1, '#584477'); xy(x, PE - 3, 1, 5, '#1a1636'); xy(x, PE + 2, 1, 3, '#1a163655'); }
    for (let j = 0; j < 7; j++) for (let x = X0 - D.rola(0, 9); x < X1;) { const w = D.rola(8, 17), y = TOPO + 7 + j * 9; if (y > crista(entre(x + (w >> 1), X0, X1)) + 4 && y < PE - 6) { const c = D.pega(['#45305b', '#4d3566', '#553b70', '#3e2c55']); chanfro(x, y, w - 1, 8, 1, c); xy(x + 1, y, w - 3, 1, mix(c, '#d9b6ea', .34)); xy(x + 1, y + 7, w - 3, 1, '#2a2145'); } x += w; }
    for (const [x, y, s] of [[14, 771 + extra, .6], [205, 778 + extra, .7], [-22, 782 + extra, .7], [246, 770 + extra, .6]]) if (x > X0 + 6 && x < X1 - 6) cristais(x, y, s, D);
    P.g.setTransform(1, 0, 0, 1, 0, 0); papel(antes); const pronta = folha(W, ALTO); pronta.g.drawImage(F.c, 0, 0);
    return { c: pronta.c, ox, w: W, alto: ALTO, trilhas, cruza: {}, brilhos: [], quedas: [], lampioes, faiscas: [], brasas, nevoa: NEVOA, corDe: y => y, frente: { c: P.c, y: Y0 }, porta: [MEIO, PE - 3] };
  }

  root.Mina = { cria, passos, lasca, AGUA };
})(typeof globalThis !== 'undefined' ? globalThis : this);
