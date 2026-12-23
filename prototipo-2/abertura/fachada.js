// ---------- Cena 3: a fábrica de verdade. O cartaz abaixa, a câmera sobe até o letreiro e o letreiro mente ----------
const Fachada = (() => {
  const { mix, tela, R, sorte, acaso, seg, liso, entre, arranca, mola, degrade, tons, luz, linha, disco, escreve, larg, poe, zebra, mapa } = Px;
  const NOME = 'RECIBLOCO';
  let W = 0, H = 0, cx = 0, HB = 0, y0 = 0, y1 = 0, yc = 0, k = 3, ceu, fabrica, frente, madrugada;

  function prepara(w, h) {
    if (w === W && h === H) return; W = w; H = h; cx = W >> 1; k = Math.max(3, Math.min(5, Math.floor((W - 6) / 51))); HB = Math.max(292, Math.round(H * 1.12)); y0 = Math.round(H * .8); y1 = Math.round(H * .4) + HB; yc = HB + 130;
    ceu = fazCeu(); fabrica = fazFabrica(); frente = fazFrente(); madrugada = null;
  }

  // ---- o céu da manhã, com fumaça velha parada no ar. É o mesmo céu do começo do jogo
  function fazCeu() {
    const h = H + 120, [c, g] = tela(W, h), q = sorte(9); degrade(g, 0, 0, W, h, ['#2f2f44', '#4d4650', '#7d5c55', '#b77a55', '#e0a468', '#f4c98a'], 7);
    for (let n = 0; n < 16; n++) { const y = h * (.05 + q() * .8), x = q() * W, l = 26 + q() * 60, t = y / h; for (let i = 0; i < 5; i++) disco(g, x + (q() - .5) * l, y + (q() - .5) * 7, l * (.2 + q() * .3), 2 + q() * 4, mix('#3d3a4a', '#c98a5e', t), .4); R(g, x - l * .4, y + 5, l * .8, 1, mix('#8a6a66', '#ffe0a4', t), .5); } return c;
  }

  // ---- a fábrica: x conta do meio da tela, a altura conta do chão
  function fazFabrica() {
    const hc = yc + Math.round(H * .24) + 8, [c, g] = tela(W, hc), q = sorte(41), B = (x, h, l, a, cor, t) => R(g, cx + x, yc - h - a, l, a, cor, t), m = W / 2 + 4, TOPO = HB - 74, T = ['#1a1116', '#2e1c1e', '#472a27', '#643c32', '#835140', '#a2694f', '#c48a68'];
    // chaminés atrás de tudo
    for (const [x, a, l] of [[-m * .70, HB + 66, 20], [m * .62, HB + 44, 17], [m * .86, HB + 8, 13]]) { tons(g, cx + x, yc - a, l, a - TOPO + 20, T, (i, j) => 4.6 - i / l * 3 + (j % 4 === 3 ? -.7 : 0) - j * .004 + ((i + (j >> 2) * 3) % 6 === 0 ? -.4 : 0)); B(x - 2, a, l + 4, 5, '#7a4c3c'); B(x - 2, a + 4, l + 4, 1, '#d69a72'); B(x, a - 26, l, 8, '#c9b8a4'); B(x + l * .6, a - 26, l * .4, 8, '#8d7a6c'); }
    // telhado em dente de serra, com vidro sujo pegando o sol
    const D = 46; for (let n = -Math.ceil(m / D) - 1; n <= m / D + 1; n++) { const x = n * D - 10; for (let i = 0; i < D; i++) { const a = Math.round((1 - i / D) * 30); B(x + i, TOPO, 1, a, i < 2 ? '#2a2226' : mix('#4d4648', '#2f2a30', i / D)); B(x + i, TOPO + a - 1, 1, 2, '#8a746c'); } tons(g, cx + x - 5, yc - TOPO - 30, 6, 28, ['#3a2f35', '#7d5648', '#c9804f', '#f3b56c', '#ffe2a0'], (i, j) => 3.6 - j * .07 - (j % 7 === 6 ? 2.6 : 0) - (i === 5 ? 1 : 0) - (acaso(n, j / 7 | 0, 3) > .72 ? 2.4 : 0), true); B(x - 6, TOPO + 28, 8, 2, '#5c4c4c'); }
    // paredão de tijolo
    tons(g, 0, yc - TOPO, W, TOPO, T, (x, y) => { const X = x - cx, h = TOPO - y, f = y >> 2, lin = y % 4 === 3, jun = ((x + (f & 1 ? 4 : 0)) % 8) === 0; let v = 2.9 + (h / TOPO) * .9 - Math.abs(X) / m * .5; v += (acaso(Math.floor((x + (f & 1 ? 4 : 0)) / 8), f, 1) - .5) * 1.1; if (lin || jun) v -= .8; const p = ((X + 1000 * 56 + 28) % 56); if (p < 7) v += .9 - p * .1; else if (p < 9) v -= 1.2; const fu = Math.sin(x * .13) * Math.sin(x * .041 + 2); if (fu > .45 && acaso(x, 0, 6) > .35) v -= (h / TOPO) * .7; return v; });
    // letreiro pintado que a chuva levou quase todo
    const yp = TOPO - 30, lp = larg('DESDE 1962', true, 2), [t2, k2] = tela(lp + 4, 20); escreve(k2, 'DESDE 1962', 2, 3, '#e2cfb4', true, 2); for (let i = 0; i < 300; i++) k2.clearRect(q() * (lp + 4) | 0, q() * 20 | 0, 1 + q() * 3 | 0, 1); poe(g, t2, cx - lp / 2, yc - yp - 14, .55);
    // cornijas
    for (const h of [TOPO - 6, 84]) { B(-m, h, m * 2, 6, '#4a2f2a'); B(-m, h + 5, m * 2, 1, '#d09a76'); B(-m, h, m * 2, 1, '#20151a'); for (let x = -m; x < m; x += 7) B(x, h - 3, 4, 3, '#6b4539'); }
    // fileiras de janelão: vidro quebrado, tábua, e uma ou outra acesa
    const andares = Math.max(1, Math.round((TOPO - 44 - 96) / 66)), passo = (TOPO - 44 - 96) / andares; for (let a = 0; a < andares; a++) for (let n = -Math.ceil(m / 56); n <= m / 56; n++) janelao(g, cx + n * 56 + 8 - 28 + 16, yc - 96 - a * passo, 32, Math.min(58, passo - 12), n, a);
    // canos e escorridos de ferrugem
    const cano = (x, h0, h1) => { B(x, h0, 5, h1 - h0, '#5b5250'); B(x, h0, 1, h1 - h0, '#a8958a'); B(x + 4, h0, 1, h1 - h0, '#332c2f'); for (let h = h0 + 14; h < h1; h += 34) { B(x - 1, h, 7, 3, '#7a6d68'); B(x - 1, h + 2, 7, 1, '#c9b6a8'); } for (let j = 0; j < 40; j++) if (q() < .6) B(x + 5 + q() * 2, h0 + q() * (h1 - h0), 1, 2 + q() * 5, '#a5562f', .5); }; for (const x of [-144, -90, 80, 136, 192, -200]) if (Math.abs(x) < m) cano(x, 0, x === -144 || x === 192 ? TOPO - 60 : TOPO - 8);
    ruaEPorta(g, B, m, q); return c;
  }
  function janelao(g, x, y, l, a, n, f) {
    const s = (i, j) => acaso(n * 31 + i, f * 17 + j, 12), x0 = Math.round(x - l / 2), y0 = Math.round(y - a), aceso = s(9, 9) > .84; R(g, x0 - 2, y0 - 2, l + 4, a + 4, '#2a1a1c'); R(g, x0 - 3, y0 + a, l + 6, 3, '#8f6a58'); R(g, x0 - 3, y0 + a, l + 6, 1, '#dba783'); R(g, x0 - 2, y0 - 3, l + 4, 2, '#7a4e3e');
    const cl = 4, ln = Math.max(3, Math.round(a / 11)), lw = l / cl, lh = a / ln; for (let j = 0; j < ln; j++) for (let i = 0; i < cl; i++) { const v = s(i, j), px = Math.round(x0 + i * lw), py = Math.round(y0 + j * lh), w = Math.round(x0 + (i + 1) * lw) - px - 1, h = Math.round(y0 + (j + 1) * lh) - py - 1; let cor = aceso ? mix('#f4b45a', '#ffe3a0', v) : mix('#3b4452', '#6d6c74', v * .8 + (1 - j / ln) * .3); if (v > .78) cor = '#120d13'; R(g, px, py, w, h, cor); if (v <= .78) { R(g, px, py, w, 1, mix(cor, '#ffd9a0', .4)); if (v > .3 && v < .5) for (let d = 0; d < Math.min(w, h) - 1; d++) R(g, px + d, py + h - 1 - d, 1, 1, mix(cor, '#ffffff', .4)); } else if (v < .9) { R(g, px, py + h - 2, 2, 2, '#59606c'); R(g, px + w - 2, py, 2, 2, '#59606c'); } }
    if (s(5, 5) > .66) for (const [d, inc] of [[.24, 3], [.52, -4], [.78, 2]]) for (let i = -3; i < l + 3; i++) { const yy = Math.round(y0 + a * d + inc * (i / l - .5)); R(g, x0 + i, yy, 1, 5, '#7d5a42'); R(g, x0 + i, yy, 1, 1, '#b98d68'); R(g, x0 + i, yy + 4, 1, 1, '#4b3428'); }
    for (let i = 0; i < 7; i++) if (s(i, 20) > .4) R(g, x0 + 2 + s(i, 21) * (l - 4), y0 + a + 3, 1, 4 + s(i, 22) * 16, '#1c1115', .5);
  }
  // rente ao chão: portão de carga, porta da recepção, lixeiras das quatro cores e o pátio molhado
  let porta = [0, 0]; function ruaEPorta(g, B, m, q) {
    const xg = -Math.min(26, W * .13), lg = Math.min(92, W * .52), ag = 66; B(xg - lg / 2 - 5, 0, lg + 10, ag + 6, '#3a2523'); B(xg - lg / 2 - 5, ag + 5, lg + 10, 1, '#c08c6c'); zebra(g, cx + xg - lg / 2 - 5, yc - ag - 5, lg + 10, 5); B(xg - lg / 2, 0, lg, ag, '#0d0a10'); tons(g, cx + xg - lg / 2, yc - ag, lg, ag - 17, ['#3c3a42', '#5a5a62', '#7d7d82', '#a39f9c', '#c9c0b4'], (x, y) => 2.1 - x / lg * .9 + (y % 6 === 0 ? 1.3 : y % 6 === 5 ? -1.2 : 0) + (acaso(x >> 3, y >> 2, 9) > .9 ? -.8 : 0), true); B(xg - lg / 2, 14, lg, 3, '#2a2529'); escreve(g, 'CARGA', cx + xg, yc - 46, '#3a2b2c', true, 2, .5); escreve(g, 'CARGA', cx + xg, yc - 47, '#d8a13c', true, 2, .5);
    for (let i = 0; i < 5; i++) { const f = i % 4; R(g, cx + xg - lg / 2 + 6 + i * 15, yc - 9, 11, 9, mix(Cinema.COR[f], '#120d13', .55)); R(g, cx + xg - lg / 2 + 6 + i * 15, yc - 9, 11, 1, mix(Cinema.COR[f], '#120d13', .2)); }
    // porta da recepção, com a única lâmpada que funciona
    const xp = Math.min(m - 26, xg + lg / 2 + 27), px = cx + xp; porta = [px, xg]; R(g, px - 14, yc - 45, 29, 45, '#2c1b1c'); R(g, px - 14, yc - 45, 29, 1, '#c08c6c'); R(g, px - 11, yc - 42, 23, 42, '#3f6a63'); R(g, px - 11, yc - 42, 23, 1, '#7fb0a4'); R(g, px - 11, yc - 42, 1, 42, '#5d8d83'); R(g, px + 11, yc - 42, 1, 42, '#294842'); R(g, px - 7, yc - 38, 15, 14, '#ffdf9a'); R(g, px - 7, yc - 38, 15, 1, '#fff4cf'); R(g, px, yc - 38, 1, 14, '#3f6a63'); R(g, px - 7, yc - 31, 15, 1, '#3f6a63'); R(g, px + 7, yc - 19, 2, 4, '#e8c66a'); R(g, px - 8, yc - 14, 17, 9, '#355a54'); R(g, px - 16, yc, 33, 3, '#8d7a70'); R(g, px - 16, yc, 33, 1, '#d8c0ad');
    R(g, px - 18, yc - 57, 37, 9, '#1b2528'); R(g, px - 18, yc - 57, 37, 1, '#51676b'); escreve(g, 'RECEPÇÃO', px + .5, yc - 54, '#ffe08a', false, 1, .5);
    // lixeiras
    const x0 = xg - lg / 2 - 20; for (let i = 0; i < 4; i++) { const x = cx + x0 - 11 - i * 13, cor = mix(Cinema.COR[i], '#2a1d22', .22); if (x < -12) break; R(g, x, yc - 17, 11, 17, cor); R(g, x, yc - 17, 1, 17, mix(cor, '#ffffff', .35)); R(g, x + 9, yc - 17, 2, 17, mix(cor, '#000000', .35)); R(g, x - 1, yc - 20, 13, 3, mix(cor, '#ffffff', .18)); R(g, x - 1, yc - 20, 13, 1, mix(cor, '#ffffff', .5)); R(g, x + 3, yc - 12, 5, 5, mix(cor, '#ffffff', .7)); R(g, x + 1, yc - 1, 3, 2, '#150f12'); R(g, x + 7, yc - 1, 3, 2, '#150f12'); }
    // pátio: barro, poça e a luz da porta no chão
    const ch = g.canvas.height - yc; tons(g, 0, yc, W, ch, ['#1c1518', '#2e2424', '#443532', '#5d4a42', '#7a6354'], (x, y) => 2.7 - y / ch * 1.5 + (acaso(x >> 2, y, 14) - .5) * .9 + (y === 0 ? 1.4 : 0)); for (let i = 0; i < W / 16; i++) { const x = q() * W, y = yc + 8 + q() * (ch - 12), l = 10 + q() * 26, a = 1.5 + (y - yc) * .07; disco(g, x, y, l, a, '#1d1b26'); disco(g, x, y, l - 2, a - .8, mix('#8d6257', '#4d4650', q())); R(g, x - l * .5, y - a * .3, l * .7, 1, '#e0a468', .8); } for (let i = 0; i < W / 5; i++) R(g, q() * W, yc + 4 + q() * ch, 2 + q() * 5, 1, q() < .16 ? Cinema.COR[q() * 4 | 0] : '#2a2020');
    for (let j = 0; j < 22; j++) R(g, px - 8 - j * .8, yc + 3 + j, 17 + j * 1.6, 1, '#ffcf7a', .30 * (1 - j / 22));
  }
  // montes de lixo na frente, quase silhueta
  function fazFrente() {
    const h = Math.round(H * .34), [c, g] = tela(W, h), q = sorte(77); for (let x = 0; x < W; x++) { const d = Math.abs(x - cx) / (W / 2), a = Math.max(0, Math.pow(Math.max(0, d - .42) / .58, 1.25)) * h * .82 + Math.sin(x * .31) * 2 + Math.sin(x * .11 + 1) * 3; if (d < .44) continue; for (let y = 0; y < a; y++) { const v = acaso(x >> 1, y >> 1, 5); R(g, x, h - a + y, 1, 1, y < 2 ? '#a9745a' : v > .955 ? mix(Cinema.COR[acaso(x >> 1, y >> 1, 6) * 4 | 0], '#1a1216', .3) : v > .7 ? '#33252a' : v > .4 ? '#261a20' : '#1b1218'); } }
    for (const l of [-1, 1]) { const x = cx + l * W * .46, y = h * .36; R(g, x - 9, y, 18, 13, '#2a1d22'); R(g, x - 9, y, 18, 1, '#b98062'); R(g, x - 6, y + 4, 12, 6, '#171016'); } return c;
  }

  // ---- o letreiro. on: quanto cada letra está acesa. cai: o quanto o sexto "O" está pendurado
  function letreiro(g, x, y, on, cai = 0, brilho = 1) {
    const l = larg(NOME, true, k), a = 7 * k, bx = Math.round(x - l / 2) - k - 2, by = Math.round(y - a / 2) - k - 1, bl = l + k * 2 + 4, ba = a + k * 2 + 2; // treliça
    for (const p of [.06, .34, .66, .94]) { const X = bx + bl * p; R(g, X - 1, by + ba, 3, 40, '#2b2a30'); R(g, X - 1, by + ba, 1, 40, '#8a746c'); } for (const [p, r] of [[.06, .34], [.34, .06], [.66, .94], [.94, .66]]) linha(g, bx + bl * p, by + ba, bx + bl * r, by + ba + 26, '#3a363c');
    R(g, bx + 3, by + 3, bl, ba, '#120d12', .5); R(g, bx, by, bl, ba, '#1b2528'); R(g, bx, by, bl, 1, '#7d979b'); R(g, bx, by, 1, ba, '#51676b'); R(g, bx, by + ba - 1, bl, 1, '#0c1315'); for (let i = 4; i < bl; i += 16) { R(g, bx + i, by + 1, 1, 1, '#8fa3a6'); R(g, bx + i, by + ba - 2, 1, 1, '#51676b'); }
    let X = bx + k + 2; const Y = by + k + 1, total = on.reduce((s, v) => s + v, 0) / 9; if (total > 0) R(g, bx + 1, by + 1, bl - 2, ba - 2, '#6b4a1c', .35 * total);
    [...NOME].forEach((c, i) => { const v = on[i], lw = larg(c, true, k), solto = i === 6 ? cai : 0, [t, h] = letra(c, v > 0); if (v > 0) luz(g, X + lw / 2, Y + a / 2, k * 7, '#ff9d2e', .42, v * brilho); for (let s = 0; s < lw; s++) { const dy = Math.round(solto * (k * .9 + s * .26)); g.globalAlpha = v > 0 ? .35 + .65 * v : 1; if (v > 0 && v < 1) { g.globalAlpha = 1; g.drawImage(letra(c, false)[0], s, 0, 1, a, X + s, Y + dy, 1, a); g.globalAlpha = v; } g.drawImage(t, s, 0, 1, a, X + s, Y + dy, 1, a); } g.globalAlpha = 1; if (v > .5) luz(g, X + lw / 2, Y + a / 2, k * 4, '#ffe9a8', .26, v * brilho); X += lw + k; });
  }
  const letras = {}; function letra(c, acesa) { const ch = c + acesa + k; if (letras[ch]) return letras[ch]; const l = larg(c, true, k), [t, h] = tela(l, 7 * k), [m] = tela(l, 7 * k), mk = m.getContext('2d'); escreve(mk, c, 0, 0, '#ffffff', true, k); const d = mk.getImageData(0, 0, l, 7 * k).data, tem = (x, y) => x >= 0 && y >= 0 && x < l && y < 7 * k && d[(y * l + x) * 4 + 3] > 0; for (let y = 0; y < 7 * k; y++) for (let x = 0; x < l; x++) { if (!tem(x, y)) continue; const b = !tem(x - 1, y) || !tem(x + 1, y) || !tem(x, y - 1) || !tem(x, y + 1); R(h, x, y, 1, 1, acesa ? (b ? '#ffc13d' : '#fff4c8') : !tem(x, y - 1) || !tem(x - 1, y) ? '#566a70' : b ? '#2c3a3e' : '#3b4a4c'); } return letras[ch] = [t, h]; }

  // ---- fumaça das chaminés e pombos no letreiro
  function fumaca(g, vida, yG) { const m = W / 2 + 4; for (const [x, a, r, s] of [[-m * .70 + 10, HB + 72, 6, 1], [m * .62 + 8, HB + 50, 5, 2]]) for (let i = 0; i < 12; i++) { const f = (vida * .16 + i / 12 + s * .3) % 1, X = cx + x + f * 46 + Math.sin(f * 7 + i) * 4, Y = yG - a - f * 74, l = r + f * 17; disco(g, X, Y, l, l * .8, mix('#241c22', '#8a6a62', f), .5 * (1 - f)); disco(g, X - l * .25, Y - l * .3, l * .55, l * .4, mix('#4a3a3c', '#c0917a', f), .35 * (1 - f)); } }
  function pombos(g, u, yL) { const meio = larg(NOME, true, k) / 2, alto = yL - 3.5 * k - k - 2; for (const [i, p] of [-.72, -.2, .56, .66].entries()) { const d = u - 4.86 - i * .05, x = cx + p * meio; if (d < 0) { const b = Math.floor(u * 2 + i * 1.7) % 4 === 0 ? 1 : 0; R(g, x, alto - 4, 4, 3, '#4b4654'); R(g, x + 3, alto - 6 + b, 2, 3, '#6d6678'); R(g, x + 5, alto - 5 + b, 1, 1, '#e0a468'); R(g, x + 1, alto - 1, 1, 1, '#c9473d'); } else if (d < 1.6) { const lado = p < 0 ? -1 : 1, X = x + lado * (d * 70 + d * d * 30), Y = alto - 5 - d * 64 + Math.sin(d * 9 + i) * 3, a = Math.floor(d * 16 + i) % 2; R(g, X, Y, 4, 2, '#5b5566'); R(g, X + 1, Y + (a ? -3 : 1), 2, 3, '#8a8296'); } } }
  // faísca caindo de quando queima
  function faisca(g, x, y, d, n, s) { if (d < 0 || d > .8) return; for (let i = 0; i < n; i++) { const a = acaso(i, 1, s) * 6.28, v = 22 + acaso(i, 2, s) * 52, X = x + Math.cos(a) * v * d, Y = y + Math.sin(a) * v * d * .6 + 120 * d * d; R(g, X, Y, 1, 1 + (i % 2), d < .3 ? '#fff6d0' : '#ffb13d', 1 - d / .8); } if (d < .07) luz(g, x, y, k * 9, '#e8f4ff', .9); }

  // ================= os tempos da cena =================
  const VIRA = .35, ABAIXA = 1.55, SOBE = [2.35, 4.6], LIGA = 4.8, QUEIMA = 7.5, RICO = 8.35, CARA1 = 9.1, POP = 10.75, CARA2 = 11.75, ANDA = 12.95, FIM = 14.6;
  const MORRE = { 1: QUEIMA, 4: QUEIMA + .16, 5: QUEIMA + .28, 2: QUEIMA + .46, 6: QUEIMA + .66, 8: POP + .42 };
  // quanto cada letra está acesa no tempo u
  function acesas(u) { return [...NOME].map((_, i) => { const t = LIGA + .16 + i * .07, m = MORRE[i]; if (u < t) return u > LIGA && u < LIGA + .1 ? .5 : 0; if (m !== undefined && u >= m) return 0; if (u < t + .16) return Math.floor((u - t) * 40) % 2 ? .35 : 1; if (m !== undefined && u > m - .34) return Math.floor((u - m) * 31 + 40) % 3 === 0 ? .25 : 1; return 1; }); }
  function placa(g, u, vida, yG) { const y = yG - HB, l = larg(NOME, true, k), on = acesas(u), c = u >= MORRE[6] ? mola(Math.min(1, (u - MORRE[6]) / .9)) : 0; pombos(g, u, y); letreiro(g, cx, y, on, c, u > LIGA + .8 && u < QUEIMA ? .94 + Math.sin(vida * 40) * .06 : 1); let X = cx - l / 2; [...NOME].forEach((q, i) => { const lw = larg(q, true, k); if (MORRE[i] !== undefined) faisca(g, X + lw / 2, y, u - MORRE[i], i === 8 ? 26 : 12, i); X += lw + k; }); if (u > MORRE[8]) { const d = u - MORRE[8], X8 = cx + l / 2 - 2.5 * k; for (let i = 0; i < 5; i++) { const f = d * .9 - i * .12; if (f > 0 && f < 1.2) disco(g, X8 + Math.sin(f * 6 + i) * 2, y - 4 * k - f * 26, 1.5 + f * 4, 1.5 + f * 3, '#8a7d80', .5 * (1 - f / 1.2)); } } }

  function mundo(g, u, vida, yG) { const p = (yG - y0) / (y1 - y0); poe(g, ceu, 0, -120 + Math.round(p * 118)); fumaca(g, vida, yG); poe(g, fabrica, 0, yG - yc); placa(g, u, vida, yG); }

  // o cartaz na frente da câmera, com as patas segurando. noite: 1 é o quarto escuro, 0 é a manhã
  function segura(g, y, noite, vida) {
    const c = Porta.cartaz(), x = cx - 60 + Math.round(Math.sin(vida * 1.6)), Y = Math.round(y); R(g, x + 4, Y + 5, 120, 168, '#0b0710', .35); poe(g, c, x, Y); if (noite > 0) R(g, x, Y, 120, 168, '#0a1030', .52 * noite); else R(g, x, Y, 120, 168, '#ffb060', .06);
    for (const l of [-1, 1]) pata(g, l < 0 ? x - 7 : x + 107, Y + 136, l, noite);
  }
  const PATINHA = ['.....kkkkkkk......', '...kkwwwwwwwkk....', '..kwwwwwwwwwwwk...', '.kwwwwwwwwwwwwwk..', '.kwwwwwwwwwwwwwsk.', 'kwwwwwwwwwwwwwwsk.', 'kwwkwwwwkwwwwkwssk', 'kwwkwwwwkwwwwkwssk', 'kwwkwwwwkwwwwkwssk', '.kkwwwwwkwwwwwsssk', '..kkkkkkwwwwwwsssk', '......kwwwwwwwsssk']; let patas;
  function pata(g, x, y, l, noite) {
    if (!patas) { const [c, q] = tela(44, 170), P = { k: '#1d1a1c', w: '#f4f0e6', s: '#d3cbbd' }; for (let j = 10; j < 170; j++) { const a = 23 - Math.round((j - 10) * .13) - (j % 13 === 6 ? 1 : 0), w = 13 + Math.round((j - 10) * .05); R(q, a - 1, j, w + 2, 1, P.k); R(q, a, j, w, 1, P.w); R(q, a + w - 4, j, 4, 1, P.s); if (j % 13 === 9) R(q, a + 2, j, 1, 3, P.s); if (j > 26 && j < 42) R(q, a + 1 + (j % 3), j, w - 5, 1, '#a9adb3'); if (j > 29 && j < 39) R(q, a + 3, j, w - 8, 1, '#7d828b'); } q.drawImage(mapa(PATINHA, P), 17, 0); patas = c; }
    g.save(); if (l > 0) { g.translate(Math.round(x) * 2 + 20, 0); g.scale(-1, 1); } const X = Math.round(x) - 19; g.drawImage(patas, X, y); if (noite > 0) { g.globalAlpha = .5 * noite; g.drawImage(patasNoite(), X, y); g.globalAlpha = 1; } g.restore();
  }
  let pn; const patasNoite = () => pn = pn || Px.vulto(patas, '#0a1030');

  // o rosto do Bob olhando pra cima, com a luz do letreiro em cima dele
  let fundoBob; function rosto(g, u, vida, op, brilho) {
    const z = 3, w = Math.ceil(W / z), h = Math.ceil(H / z), pe = Math.round(h * (w < 90 ? .66 : .74)), sx = w * (w < 90 ? .8 : .76), sy = pe - (w < 90 ? 47 : 21);
    if (!fundoBob || fundoBob.w !== w || fundoBob.h !== h) {
      const [c, k2] = tela(w, h), q = sorte(6); degrade(k2, 0, 0, w, pe, ['#5d4a55', '#94675a', '#c98a5e', '#eab981'], 5); disco(k2, sx, sy, 7, 7, '#ffdf9e'); disco(k2, sx, sy, 5, 5, '#fff3cc');
      for (const [am, b, cor, cl] of [[7, 15, '#8a6058', '#b98468'], [6, 7, '#5a3f41', '#8f6455']]) for (let x = 0; x < w; x++) { const a = b + Math.sin(x * .1 + b) * am * .6 + Math.sin(x * .27 + b * 2) * am * .3; R(k2, x, pe - a, 1, a, cor); R(k2, x, pe - a, 1, 1, cl); if (b < 10 && q() < .4) R(k2, x, pe - a + 2 + q() * (a - 3), 1, 1, mix(Cinema.COR[q() * 4 | 0], cor, .35)); }
      R(k2, 0, pe - 2, w, h, '#4a3833'); R(k2, 0, pe - 2, w, 1, '#8a6a58'); for (let i = 0; i < w * .7; i++) R(k2, q() * w, pe + q() * (h - pe), 2 + q() * 5, 1, q() < .5 ? '#3a2c2a' : '#5a463d'); disco(k2, w * .2, pe + 7, 13, 2.2, '#8d6257'); disco(k2, w * .2, pe + 6.6, 10, 1.2, '#d79a63'); fundoBob = Object.assign(c, { w, h });
    }
    g.save(); g.scale(z, z); poe(g, fundoBob, 0, 0); if (brilho > 0) luz(g, w / 2, pe - 52, Math.round(w * .62), '#ffab35', .5, brilho); disco(g, w / 2, pe + 1, 17, 2.4, '#1d1619', .55); Elenco.poeBob(g, w / 2, pe + 1 + (op.dy || 0), op); if (brilho > 0) luz(g, w / 2, pe - 34, 19, '#ffc04a', .28, brilho); g.restore(); Cinema.vinheta(g);
  }

  // ================= a cena =================
  function pinta(g, u, vida) {
    const calmo = Cinema.calmo; if (u < ABAIXA + .75) {
      const n = 1 - liso(VIRA, ABAIXA - .1, u), d = seg(ABAIXA, ABAIXA + .7, u), yq = (H - 168) / 2 + 2 + arranca(d) * (H * .95) - Math.sin(d * 3.14) * 6; mundo(g, u, vida, y0); // névoa da manhã, que some quando o cartaz desce
      const nev = 1 - liso(ABAIXA + .05, ABAIXA + .7, u); if (nev > 0) { madrugada = madrugada || (() => { const [a, b] = tela(W, H); degrade(b, 0, 0, W, H, ['#d9a878', '#e9c08a', '#f3d6a4', '#d9a878'], 5); const [e, f] = tela(W, H); degrade(f, 0, 0, W, H, ['#070b18', '#111a33', '#1b2747', '#0b1020'], 6); for (let i = 0; i < 26; i++) { const r = 5 + acaso(i, 3) * 13; disco(f, acaso(i, 1) * W, acaso(i, 2) * H, r, r, ['#ffcf7a', '#7fa9e8', '#ff8f6b'][i % 3], .08 + acaso(i, 4) * .08); } return [a, e]; })(); g.globalAlpha = Math.ceil(nev * 10) / 10; g.drawImage(madrugada[0], 0, 0); g.globalAlpha = 1; if (n > 0) { g.globalAlpha = Math.ceil(n * 16) / 16; g.drawImage(madrugada[1], 0, 0); g.globalAlpha = 1; } }
      if (d < 1) segura(g, yq, n, vida); Cinema.vinheta(g); return;
    }
    if (u >= CARA1 && u < POP) { const s = u - CARA1; return rosto(g, u, vida, s < .32 ? { olho: 'brilha', vy: -1 } : { cara: 'feliz', dy: Math.floor(s * 7) % 2 ? -1 : 0 }, 1); }
    if (u >= CARA2 && u < ANDA) { const s = u - CARA2; return rosto(g, u, vida, { vy: s < .55 ? -1 : 0, olho: (s > .34 && s < .44) || (s > .55 && s < .63) ? 'fecha' : s > .63 ? 'desconfia' : 'normal' }, .25); }
    if (u >= ANDA) return entra(g, u, vida);
    const s = calmo ? (u > 3.2 ? 1 : 0) : liso(SOBE[0], SOBE[1], u), yG = Math.round(entre(y0, y1, s)); mundo(g, u, vida, yG); if (s < 1) poe(g, frente, 0, H - frente.height + Math.round(s * (y1 - y0) * 1.2)); Cinema.vinheta(g);
  }
  // o Bob, pequenininho, indo pra porta da recepção
  function entra(g, u, vida) {
    const d = u - ANDA; mundo(g, FIM, vida, y0); const px = porta[0], x0 = px - Math.min(96, W * .5), a = seg(.1, 1.2, d), n = 5, pulo = Math.abs(Math.sin(a * Math.PI * n)) * 5 * (a < 1 ? 1 : 0), x = entre(x0, px, a), y = y0 + entre(15, 2, a), abre = liso(1.0, 1.25, d); if (abre > 0) { R(g, px - 11, y0 - 42, 23, 42, '#ffe0a0'); R(g, px - 11, y0 - 42, Math.round(23 * (1 - abre)), 42, '#3f6a63'); luz(g, px, y0 - 20, 34, '#ffc460', .5, abre); }
    if (d < 1.42) { const c = Elenco.miniCostas(); R(g, x - 5, y, 11, 1, '#120c10', .5); poe(g, c, x - 6, y - 13 - pulo); if (d > 1.3) R(g, px - 11, y0 - 42, 23, 42, '#ffe0a0', .4); } poe(g, frente, 0, H - frente.height); Cinema.vinheta(g);
  }
  return { prepara, pinta, ABAIXA, SOBE, LIGA, QUEIMA, RICO, CARA1, POP, CARA2, ANDA, FIM, MORRE };
})();
