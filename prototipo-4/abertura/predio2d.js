// ---------- O prédio em 2D: 200 andares de vidro espelhado, no mesmo estilo das telas ----------
// Cada janela mostra um pedaço de um "mundo refletido" que anda mais devagar que a fachada: é isso que dá o espelho.
const Predio2D = (() => {
  const { mix, bay, tela, R, sorte, acaso, liso, entre, degrade, luz, linha, marca, escreve } = Px;
  const P = 13, TOPO = 200, CHAO = -.62, GONDOLA = 117, SOBRE = 203.4;          // P = altura de um andar em pixels
  const T_TOPO = 3, T_DESCE = 12.6, T_PARA = .5, T_ZOOM = 2.6, DURA = T_TOPO + T_DESCE + T_PARA + T_ZOOM, ZFIM = 120;
  let W = 0, H = 0, cols = [], acc = [], acc2 = [], bw = 0, ceu, refl, RW = 0, longe, perto, nuvens = [], frente = [], salas = [], torres = [], ant, meio, gm;

  // ---- a câmera: q em segundos desde o corte pro prédio
  function camera(q) {
    const y1 = 201.6, y2 = 3.2; let y = entre(SOBRE, y1, liso(0, T_TOPO, q)), z = P, e = 0;
    if (q > T_TOPO) { const u = Math.min(1, (q - T_TOPO) / T_DESCE), a = .16, b = .38, V = 1 / (1 - a / 2 - b / 2), s = u < a ? V * u * u / (2 * a) : u < 1 - b ? V * (u - a / 2) : 1 - V * (1 - u) * (1 - u) / (2 * b); y = entre(y1, y2, s); }
    const qz = q - T_TOPO - T_DESCE - T_PARA; if (qz > 0) { e = liso(0, T_ZOOM, qz); z = P * Math.pow(ZFIM / P, e); y = 1.5 + entre((y2 - 1.5) * P, 0, e) / z; }
    return { y, z, e, andar: Math.max(2, Math.min(TOPO, Math.round(y))) };
  }

  // ---- figuras prontas
  function nuvem(w, sem, claro = '#eaf4f6', escuro = '#a9cbdd') { const q = sorte(sem), h = Math.round(w * .34) + 5, [c, g] = tela(w, h); const b = []; for (let i = 0; i < 6; i++) b.push([w * (.18 + .64 * i / 5) + (q() - .5) * 6, h - 5 - (1 - Math.abs(i - 2.5) / 3) * h * .34 * (.6 + q() * .6), h * (.22 + q() * .2)]); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let d = 9; for (const [a, k, r] of b) d = Math.min(d, Math.hypot((x - a) * .8, y - k) / r); if (y > h - 6 && x > w * .1 && x < w * .9) d = Math.min(d, .6 + (y - h + 6) * .09 + Math.abs(x / w - .5) * .7); if (d < 1 && (d < .82 || bay(x, y) > (d - .82) * 5.5)) R(g, x, y, 1, 1, y > h * .62 + bay(x, y) * 4 ? escuro : claro); } return c; }
  function salinha(i) { // janela acesa vista de longe: a mesma pessoa, na mesma mesa, em todo andar
    const q = sorte(50 + i), [c, g] = tela(12, 11), v = q(); R(g, 0, 0, 12, 11, mix('#cdd6a8', '#a9b58e', v * .5)); R(g, 0, 0, 12, 1, '#f3f7d6'); R(g, 3, 1, 6, 1, '#fbfde6'); const s = mix('#3d4a3f', '#2d3833', q()), m = i % 2 ? 2 : 4; R(g, m + 1, 3, 3, 3, s); R(g, m, 6, 5, 4, s); R(g, 0, 9, 12, 2, '#6f7758'); R(g, m === 2 ? 8 : 0, 5, 3, 4, '#2b332c'); R(g, m === 2 ? 8 : 2, 6, 1, 2, '#8fd0ea'); if (i > 5) for (let j = 1; j < 5; j += 2) R(g, 0, j, 12, 1, '#8d9678'); return c; }

  function prepara(w, h) {
    W = w; H = h; cols = W > 300 ? [6, 9, 12, 13, 13, 13, 13, 13, 13, 13, 12, 9, 6] : [7, 10, 13, 13, 13, 13, 13, 10, 7]; acc = [0]; cols.forEach(c => acc.push(acc[acc.length - 1] + c)); bw = acc[acc.length - 1]; acc2 = acc.slice(); acc2[cols.length >> 1] -= 3; acc2[(cols.length >> 1) + 1] += 3;   // acc2: o andar do Bob, com a janela dele mais larga
   
    [meio, gm] = tela(W, H); ant = tela(W, H); salas = Array.from({ length: 8 }, (_, i) => salinha(i));
    // céu de manhã cedo: azul fundo lá em cima, claro e quente perto da rua
    { const n = Math.ceil(H + (SOBRE + 4) * P * .22); const [c, g] = tela(W, n), q = sorte(4); degrade(g, 0, 0, W, n, ['#0a1733', '#12305f', '#1d5490', '#3f86b8', '#84b9cf', '#e6cfa6', '#f0a873'], 6); for (let i = 0; i < W * 1.1; i++) { const y = q() * q() * n * .42; R(g, q() * W, y, 1, 1, '#e8f1fb', .25 + q() * .6 * (1 - y / n * 2)); } ceu = c; }
    // cidade ao fundo, em duas distâncias
    const cidade = (alt, min, cor, claro, sem, passo) => { const [c, g] = tela(W, alt), q = sorte(sem); let x = -6; while (x < W) { const w = passo[0] + q() * passo[1] | 0, a = min + q() * (alt - min - 14) | 0, y = alt - a, b = mix(cor, claro, q() * .5); R(g, x, y, w, a, b); R(g, x, y, 1, a, mix(b, '#ffffff', .14)); R(g, x + w - 2, y, 2, a, mix(b, '#000000', .16)); R(g, x, y, w, 1, mix(b, '#ffffff', .2)); const t = q(); if (t < .3) R(g, x + w / 2, y - 12, 1, 12, b); else if (t < .6) { R(g, x + 3, y - 4, w - 6, 4, b); } for (let j = y + 4; j < alt; j += 5) for (let i = x + 2; i < x + w - 3; i += 4) { const k = q(); if (k < .11) R(g, i, j, 2, 2, '#f7dfa0'); else if (k < .6) R(g, i, j, 2, 2, mix(b, k < .3 ? '#ffffff' : '#0a1a30', .16)); } x += w + (q() * 5 | 0); } return c; };
    longe = cidade(330, 90, '#6d9cbd', '#a7c6d4', 21, [15, 13]); perto = cidade(560, 150, '#335a80', '#4f7ba0', 33, [22, 18]);
    // o mundo refletido: céu bem azul, nuvens e as torres do outro lado da rua, como na foto
    RW = Math.max(W, bw) + 90; const rh = Math.ceil(H + (SOBRE + 4) * P * .30) + 40; { const [c, g] = tela(RW, rh), q = sorte(12); degrade(g, 0, 0, RW, rh, ['#0b2f78', '#1257b8', '#1f7fdc', '#4aa9ee', '#8fd0f4', '#d9e6d6', '#ffd49c'], 7);
      for (let i = 0; i < 12; i++) { const n = nuvem(46 + q() * 60 | 0, 70 + i, '#e4f3fb', '#8fc4ea'); g.globalAlpha = .9; g.drawImage(n, q() * RW - 30 | 0, 30 + i * rh / 13 + q() * 20 | 0); g.globalAlpha = 1; }
      const cx = RW / 2; torres = [[cx - bw * .62, bw * .50, 118, '#0f3f97', 1], [cx + bw * .26, bw * .42, 316, '#0c2f77', 0], [cx - bw * .30, bw * .34, 455, '#184fae', 1], [cx - bw * .95, bw * .44, 520, '#0a2a69', 0], [cx + bw * .02, bw * .30, 640, '#123c8c', 1], [cx + bw * .56, bw * .5, 210, '#dbe7ee', 0]];
      for (const [x, w, y, cor, curva] of torres) { const claro = cor === '#dbe7ee'; for (let i = 0; i < w; i++) { const k = curva ? Math.round(Math.max(0, w * .46 - Math.sqrt(Math.max(0, w * w * .21 - Math.pow(Math.max(0, i - w * .54), 2)))) * 1.1) : Math.max(0, Math.round((8 - i) * .8)); const f = i / w, b = claro ? mix(cor, '#ffffff', f < .4 ? .5 : 0) : mix(cor, f > .7 ? '#3f86dd' : '#06173f', f > .7 ? .34 : f < .12 ? .3 : 0); R(g, x + i, y + k, 1, rh - y - k, b); R(g, x + i, y + k, 1, 2, claro ? '#8fa9ba' : '#4e8fdc'); if (i % 5 === 4) R(g, x + i, y + k + 2, 1, rh, claro ? '#9fb7c6' : mix(b, '#041031', .55)); } for (let j = y + 6; j < rh; j += 4) for (let i = 0; i < w; i++) { const k = curva && i > w * .54 ? w * .46 - Math.sqrt(Math.max(0, w * w * .21 - Math.pow(i - w * .54, 2))) : 0; if (j > y + k * 1.1 + 2) R(g, x + i, j, 1, 1, claro ? '#a9c0cd' : '#071a45', claro ? .8 : .55); } }
      refl = c; }
    nuvens = []; { const q = sorte(8); for (let i = 0; i < 15; i++) nuvens.push({ c: nuvem(40 + q() * 64 | 0, 100 + i, '#dbeaf2', '#8fb7d2'), x: q() * (W + 60) - 50, h: 60 + i * 9.6 + q() * 6, k: .45 + q() * .25, v: 1 + q() * 2 }); }
    frente = []; { const q = sorte(15); for (let i = 0; i < 13; i++) frente.push({ c: nuvem((W > 300 ? 170 : 96) + q() * 70 | 0, 200 + i, '#f4f9fa', '#bcd8e6'), x: (i % 2 ? W * .42 : -W * .18) + (q() - .5) * W * .7 - 20, h: 141 + i * 1.9, k: 1.45, v: 2 + q() * 3 }); }
  }
  // o ponto da fachada onde o sol bate está no céu ou atrás de uma torre refletida?
  const tampado = (x, y) => torres.some(([a, w, b, c]) => c !== '#dbe7ee' && x > a - 2 && x < a + w + 2 && y > b);

  function fachada(g, cam, t) {
    const z = cam.z, s = z / P, yy = h => Math.round(H / 2 - (h - cam.y) * z), X = u => Math.round(W / 2 + (u - bw / 2) * s), desl = (SOBRE - cam.y) * P * .30;
    const n0 = Math.max(2, Math.floor(cam.y - H / 2 / z)), n1 = Math.min(TOPO, Math.ceil(cam.y + H / 2 / z) + 1), mu = Math.max(1, Math.round(s)), nc = cols.length, meioC = nc >> 1;
    for (let n = n0; n <= n1; n++) {
      const a = yy(n), b = yy(n - 1), la = Math.max(1, Math.round((b - a) * 2 / 13)), gh = b - a - la;
      if (n % 40 === 0 && n < TOPO) { R(g, X(0), a, X(bw) - X(0), b - a, '#14253f'); for (let j = 1; j < 12; j += 2) R(g, X(0), a + j * s, X(bw) - X(0), Math.max(1, s), '#27405f'); R(g, W / 2 - 9 * s, a + 2 * s, 18 * s, 9 * s, '#0b1830'); if (z < 20) escreve(g, String(n), W >> 1, a + 4, '#a9c6e6', false, 1, .5); continue; }
      const cheio = acaso(n, 7) > .93 && n < 190, prob = n > 192 ? 0 : cheio ? .7 : .035 + .40 * (1 - liso(3, 26, n));
      for (let c = 0; c < nc; c++) {
        const ac = n === 2 ? acc2 : acc, x = X(ac[c]), w = X(ac[c + 1]) - x - mu, larg = Math.min(12, ac[c + 1] - ac[c] - 1), borda = c < 3 ? 3 - c : c > nc - 4 ? nc - 4 - c : 0, r = acaso(n, c, 3), eu = n === 2 && c === meioC; if (x + w < 0 || x > W) continue;
        const jx = Math.round((acaso(n, c, 1) - .5) * 3) + borda * 9, jy = Math.round((acaso(n, c, 2) - .5) * 5), sx = Math.max(0, Math.min(RW - w, x - W / 2 + RW / 2 + jx)), sy = Math.max(0, Math.min(refl.height - gh, a + desl + jy));
        const presid = n === TOPO && c === meioC;
        if ((r < prob || n === 2) && !presid && z < 60) { g.drawImage(salas[Math.floor(acaso(n, c, 5) * 8)], borda > 0 ? 12 - larg : 0, 0, larg, 11, x, a, w, gh); g.globalAlpha = .16; g.drawImage(refl, sx, sy, w, gh, x, a, w, gh); g.globalAlpha = 1; }
        else { g.drawImage(refl, sx, sy, w, gh, x, a, w, gh); const k = acaso(n, c, 4); if (k < .22) R(g, x, a, w, gh, '#061a44', .20); else if (k > .86) R(g, x, a, w, gh, '#dff2ff', .13); if (k > .955 && z < 20 && w > 8) { for (let i = 0; i < 6; i++) { R(g, x + 2 + i, a + 8 - i, 1, 1, '#ffffff', .75); R(g, x + 5 + i, a + 9 - i, 1, 1, '#ffffff', .4); } } }
        // no último andar, um computador ligado e ninguém na sala
        if (presid) { R(g, x, a, w, gh, '#081a30'); R(g, x + 3, a + 3, 6, 4, '#bfe8ff'); R(g, x + 4, a + 4, 4, 2, '#123240'); R(g, x + 5, a + 7, 2, 1, '#7fa9bd'); R(g, x + 2, a + 8, 8, 1, '#24425a'); }
        // a sua janela
        if (eu && z < 60) { const e = x + 3 * s; R(g, x, a, w, gh, '#0c1c26'); R(g, e + 2 * s, a + 2 * s, 8 * s, 6 * s, '#bfe8ff'); R(g, e + 3 * s, a + 3 * s, 6 * s, 4 * s, '#123240'); [['#ff6b57', 3, 6], ['#ff6b57', 4, 6], ['#ffc53d', 5, 5], ['#34d399', 5, 6], ['#4fb3ff', 7, 6], ['#4fb3ff', 8, 6]].forEach(([k, i, j]) => R(g, e + i * s, a + j * s, Math.ceil(s), Math.ceil(s), k)); R(g, e + 5 * s, a + 8 * s, 2 * s, s, '#7fa9bd'); }
      }
      R(g, X(0), b - la, X(bw) - X(0), la, '#0a1b3b'); R(g, X(0), b - la, X(bw) - X(0), Math.max(1, Math.round(s * .5)), '#2f66b0');
    }
    const top = Math.max(0, yy(TOPO)), bas = Math.min(H, yy(1)); if (bas > top) {
      const divide = Math.min(bas, Math.max(top, yy(2))); for (let c = 0; c < nc; c++) { R(g, X(acc[c + 1]) - mu, top, mu, divide - top, '#081633'); R(g, X(acc2[c + 1]) - mu, divide, mu, bas - divide, '#081633'); }
      const som = [.44, .24, .09]; for (let i = 0; i < 3; i++) { R(g, X(acc[i]), top, X(acc[i + 1]) - X(acc[i]), bas - top, '#040c22', som[i]); R(g, X(acc[nc - 1 - i]), top, X(acc[nc - i]) - X(acc[nc - 1 - i]), bas - top, '#040c22', som[i] * .8 + .08); }
      R(g, X(0) - mu, top, mu, bas - top, '#5f9be0'); R(g, X(bw), top, mu, bas - top, '#050d22');
    }
    return { yy, X, s, meioC, mu };
  }

  function telhado(g, F, t) { const y = F.yy(TOPO), x = W >> 1; if (y > H + 4) return;
    // antena com luz de avião
    const ax = x + Math.round(bw * .33); R(g, ax, y - 58, 1, 55, '#8fa6bf'); R(g, ax + 1, y - 40, 1, 37, '#5c728c'); for (const j of [16, 28, 40]) R(g, ax - 3 + (j > 30 ? 1 : 0), y - j - 6, j > 30 ? 5 : 8, 1, '#8fa6bf'); const pisca = t % 1.6 < .8; R(g, ax - 1, y - 60, 3, 3, pisca ? '#ff6b57' : '#7a2f2c'); if (pisca) luz(g, ax, y - 59, 11, '#ff4a3a', .8);
    // casa de máquinas
    const mx = x - Math.round(bw * .40); R(g, mx, y - 12, 26, 10, '#3b5273'); R(g, mx, y - 12, 26, 1, '#86a5cb'); for (let i = 0; i < 4; i++) R(g, mx + 3 + i * 6, y - 9, 4, 4, '#1c2f4c'); R(g, mx + 6, y - 16, 6, 4, '#56708f'); R(g, mx + 16, y - 18, 3, 6, '#56708f');
    // o quadrado da empresa
    const L = 24; R(g, x - 7, y - 10, 2, 8, '#1a2b45'); R(g, x + 5, y - 10, 2, 8, '#1a2b45'); luz(g, x, y - 10 - L / 2, 30, '#cfe3ee', .34); marca(g, x - L / 2, y - 10 - L, L, '#e6e0d0'); R(g, x - L / 2, y - 10 - L, L, 1, '#ffffff'); R(g, x - L / 2, y - 11, L, 1, '#b3ad9c');
    // parapeito
    R(g, x - (bw >> 1) - 4, y - 3, bw + 8, 4, '#4c678a'); R(g, x - (bw >> 1) - 4, y - 3, bw + 8, 1, '#a5c2e2'); R(g, x - (bw >> 1) - 2, y + 1, bw + 4, 2, '#0a1b3b'); }

  function gondola(g, F, t) { const a = F.yy(GONDOLA), topo = Math.max(0, F.yy(TOPO)), x = (W >> 1) - 20; if (a < -30) return; for (const k of [2, 30]) R(g, x + k, topo, 1, Math.min(H, a - 11) - topo, '#0a1226', .85); if (a > H + 24) return;
    // faixa limpa que ele já passou
    R(g, x + 3, Math.max(topo, a - 74), 27, Math.min(74, a - topo) - 12, '#e6f6ff', .16); const m = Math.sin(t * 3.2), px = x + 13 + Math.round(Math.sin(t * .7) * 7); R(g, x, a - 1, 33, 3, '#e2a93a'); R(g, x, a - 1, 33, 1, '#ffd987'); R(g, x, a - 11, 33, 1, '#c98f2c'); for (const k of [0, 11, 21, 32]) R(g, x + k, a - 11, 1, 10, '#c98f2c');
    R(g, px, a - 12, 5, 7, '#e0662f'); R(g, px, a - 5, 2, 4, '#25344a'); R(g, px + 3, a - 5, 2, 4, '#25344a'); R(g, px + 1, a - 15, 3, 3, '#c98d62'); R(g, px, a - 17, 5, 2, '#f4f0e6'); const bx = px + 6 + Math.round(m * 2), by = a - 19 + Math.round(Math.cos(t * 3.2) * 3); linha(g, px + 4, a - 11, bx, by + 1, '#e0662f'); R(g, bx - 3, by, 8, 1, '#0d1626'); R(g, bx - 3, by + 1, 8, 1, '#dff2ff'); R(g, x + 28, a - 5, 3, 4, '#5f7fa8'); }

  function rua(g, cam, F, t) { const s = F.s, y = F.yy(CHAO), x = W / 2; if (y > H + 40 * s && F.yy(1) > H) return; const Q = (a, b, w, h, c, o) => R(g, x + a * s, y - b * s, Math.ceil(w * s), Math.ceil(h * s), c, o), bh = (1 - CHAO) * P, m = bw / 2;
    // térreo de vidro
    Q(-m - 3, bh, bw + 6, bh, '#182a45'); Q(-m - 3, bh, bw + 6, 3, '#3f5f8a'); Q(-m - 3, bh, bw + 6, 1, '#9cbbe0'); Q(-m - 3, bh - 3, bw + 6, 1, '#0a1630'); for (let k = -m + 3; k < m - 8; k += 11) if (Math.abs(k + 4) > 17) { Q(k, 15, 9, 13, '#cdd6a8'); Q(k, 15, 9, 1, '#f3f7d6'); Q(k, 7, 9, 5, '#a9b58e'); if (acaso(k | 0, 3) > .55) { Q(k + 3, 9, 3, 2, '#3d4a3f'); Q(k + 2, 7, 5, 5, '#3d4a3f'); } }
    Q(-17, 17, 34, 17, '#0f1c30'); for (const k of [-15, -7, 1, 9]) { Q(k, 14, 6, 14, '#e3e9bd'); Q(k, 14, 6, 1, '#fdfff0'); Q(k + 4, 8, 1, 2, '#6f7758'); } Q(-20, 18.5, 40, 2.5, '#e6e0d0'); Q(-20, 16.2, 40, .8, '#8d8775');
    // calçada, rua e postes
    Q(-W / s, 0, 2 * W / s, 4, '#8b9aa6'); Q(-W / s, 0, 2 * W / s, 1, '#c3ced4'); Q(-W / s, -4, 2 * W / s, 200, '#28323f'); for (let k = -Math.ceil(W / 2 / 22) * 22 - 11; k < W / 2 + 22; k += 22) Q(k, -12, 11, 1, '#c9b978'); for (const l of [-1, 1]) for (let k = m + 11; k < W / 2 + 40; k += 62) { Q(l * k, 26, 1, 26, '#24374f'); Q(l * k - (l > 0 ? 5 : 0), 27, 6, 1, '#24374f'); Q(l * k - l * 5 - 1, 26, 4, 1, '#ffe6a8'); }
    // gente chegando pra trabalhar, toda igual
    for (let i = 0; i < 8; i++) { const l = i % 2 ? 1 : -1, u = ((t * .045 + i * .125 + (i % 2) * .06) % 1), k = l * entre(Math.max(66, W / 2) + 12, 3, u), p = Math.floor(t * 5 + i) % 2; if (u > .97) continue; const c = ['#1c2a3f', '#26364d', '#1a2436'][i % 3]; Q(k, 11, 3, 3, '#caa07a'); Q(k, 12, 3, 1.4, '#231d1c'); Q(k - 1, 8, 5, 5, c); Q(k + 1, 8, 1, 3, '#e6e0d0'); Q(k - (p ? 1 : 0), 3, 1.5, 3, '#141d2c'); Q(k + 2 + (p ? 1 : 0), 3, 1.5, 3, '#141d2c'); Q(k - l * 3, 5, 3, 2, '#5b4030'); }
  }

  // o Bob na sala dele: só aparece de verdade quando a câmera encosta no vidro
  function sala(g, cam, F, t) { const v = liso(17, 34, cam.z); if (v <= 0) return; const a = F.yy(2), b = F.yy(1), la = Math.max(1, Math.round((b - a) * 2 / 13)), gh = b - a - la, k = cam.z / 60, w = 252 * k, x = Math.round(W / 2 - w / 2), art = Sala.pinta(t); g.save(); g.beginPath(); g.rect(F.X(acc[2]), a, F.X(acc[cols.length - 2]) - F.X(acc[2]), gh); g.clip(); g.globalAlpha = v; g.drawImage(art, 0, 0, 252, 60, x, a, Math.round(w), Math.round(60 * k)); g.drawImage(art, 0, 60, 252, 60, x, a, Math.round(w), Math.round(60 * k)); g.globalAlpha = 1;
    // o reflexo vai sumindo conforme a gente chega perto
    const o = .34 * (1 - liso(40, 108, cam.z)) + .07 - .05 * liso(96, 120, cam.z); g.globalAlpha = o; const desl = (SOBRE - cam.y) * P * .30; g.drawImage(refl, Math.max(0, (RW - W) / 2), Math.min(refl.height - gh, a + desl), Math.min(W, RW), gh, 0, a, Math.min(W, RW), gh); g.globalAlpha = 1;
    const u = Math.max(1, Math.round(k)); for (let j = 0; j < gh; j += u) { const d = Math.round((gh - j) * .62 / u) * u; R(g, W / 2 - 66 * k + d, a + j, 9 * u, u, '#ffffff', .11); R(g, W / 2 - 52 * k + d, a + j, 3 * u, u, '#ffffff', .11); } g.restore();
    const mu = Math.max(1, Math.round(cam.z / P * .7)); for (let c = 2; c < cols.length - 1; c++) R(g, F.X(acc2[c]) - mu, a, mu, b - a, '#081633'); }

  function brilhoSol(g, cam, F, q, t) { const x = Math.round(W / 2 + bw * .17 - q * .5), y = Math.round(H * .40 + Math.sin(q * .3) * 2), desl = (SOBRE - cam.y) * P * .30, top = F.yy(TOPO); if (cam.z > P + .1 || y < top + 4 || cam.andar % 40 === 0) return; let f = Math.min(1, (y - top) / 26); if (tampado(x - W / 2 + RW / 2, y + desl)) f *= .12; f *= 1 - liso(18, 7, cam.y); if (f < .05) return; f *= .86 + .14 * Math.sin(t * 9);
    luz(g, x, y, 34, '#ffe9c4', .62, f); luz(g, x, y, 12, '#ffffff', 1, f); const n = Math.round(23 * f); for (let i = 1; i <= n; i++) { const o = Math.pow(1 - i / (n + 1), 1.4); for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) if (o > bay(x + a, y + b) * .8) R(g, x + a, y + b, 1, 1, '#ffffff', Math.min(1, o + .25)); if (i <= n * .5) for (const [a, b] of [[i, i], [-i, -i], [i, -i], [-i, i]]) if (o > bay(x + a, y + b)) R(g, x + a, y + b, 1, 1, '#fff3d6', o); } R(g, x - 2, y - 1, 5, 3, '#ffffff', f); R(g, x - 1, y - 2, 3, 5, '#ffffff', f); }

  function passaros(g, cam, t, q) { for (let i = 0; i < 6; i++) { const h = 176 + (i % 3) * 1.6, x = ((q - 3.2) * 24 + i * 11 - 20 + (i % 2) * 5), y = H / 2 - (h - cam.y) * P * .85 + Math.sin(t * 1.4 + i) * 2, a = Math.floor(t * 7 + i * .7) % 2; if (x < -6 || x > W + 6 || y < -6 || y > H) continue; R(g, x, y, 1, 1, '#14233c'); R(g, x - 2, y - (a ? 1 : -0), 2, 1, '#14233c'); R(g, x + 1, y - (a ? 1 : -0), 2, 1, '#14233c'); } }

  let ultimo = null;
  function pinta(g, q, t) {
    const cam = camera(q), z = cam.z, s = z / P; g.imageSmoothingEnabled = false;
    g.drawImage(ceu, 0, Math.round(Math.max(0, (SOBRE - Math.min(SOBRE, cam.y)) * P * .22)), W, H, 0, 0, W, H);
    const nuv = (l, extra) => { for (const n of l) { const y = Math.round(H / 2 - (n.h - cam.y) * P * n.k), w = n.c.width, x = Math.round(((n.x + q * n.v + 200) % (W + 260)) - 200 + (extra || 0)); if (y > -n.c.height && y < H + 4 && x > -w && x < W) g.drawImage(n.c, x, y - (n.c.height >> 1)); } };
    nuv(nuvens);
    const camada = (c, k) => { const f = 1 + (s - 1) * k * .5, y0 = Math.round(H / 2 + cam.y * P * k + 1.5 * P * (1 - k) - CHAO * P); if (y0 - c.height * f > H) return; const w = W * f, h = c.height * f; g.drawImage(c, Math.round(W / 2 - w / 2), Math.round(y0 - h), Math.round(w), Math.round(h)); }; camada(longe, .30); camada(perto, .62);
    // fachada num quadro separado: em velocidade alta, mistura com o quadro anterior pra não piscar
    gm.clearRect(0, 0, W, H); const F = fachada(gm, cam, t); g.drawImage(meio, 0, 0);
    if (ultimo && Math.abs(q - ultimo.q) < .12 && cam.e === 0) { const v = Math.abs(cam.y - ultimo.y) * P; if (v > 2.6) { g.globalAlpha = Math.min(.42, (v - 2.6) * .14); g.drawImage(ant[0], 0, 0); g.globalAlpha = 1; } } ant[1].clearRect(0, 0, W, H); ant[1].drawImage(meio, 0, 0); ultimo = { q, y: cam.y };
    telhado(g, F, t); gondola(g, F, t); if (z < 60) rua(g, cam, F, t); else terreo(g, F);
    if (z < 34) { const c = F.meioC, a = F.yy(2), x = F.X(acc2[c]), w = F.X(acc2[c + 1]) - x, o = (1 - liso(16, 30, z)) * liso(16, 5, cam.y); if (o > 0) { const e = Math.max(1, Math.round(s)); R(g, x - e, a - e, w + e, e, '#ffc53d', o); R(g, x - e, F.yy(1) - e, w + e, e, '#ffc53d', o); R(g, x - e, a - e, e, F.yy(1) - a + e, '#ffc53d', o); R(g, x + w - e, a - e, e, F.yy(1) - a + e, '#ffc53d', o); } }
    sala(g, cam, F, t); brilhoSol(g, cam, F, q, t); passaros(g, cam, t, q); nuv(frente); return cam;
  }
  // de perto, o térreo vira só a marquise
  function terreo(g, F) { const s = F.s, y = F.yy(1); R(g, 0, y, W, H - y, '#182a45'); R(g, 0, y, W, 3 * s, '#3f5f8a'); R(g, 0, y, W, s, '#9cbbe0'); R(g, 0, y + 3 * s, W, s, '#0a1630'); R(g, W / 2 - 17 * s, y + 4 * s, 34 * s, H, '#0f1c30'); R(g, W / 2 - 20 * s, y + 2.6 * s, 40 * s, 2.5 * s, '#e6e0d0'); for (const k of [-15, -7, 1, 9]) R(g, W / 2 + k * s, y + 7 * s, 6 * s, H, '#e3e9bd'); }
  return { prepara, pinta, camera, DURA };
})();
