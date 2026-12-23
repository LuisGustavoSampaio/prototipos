// ---------- O prédio: 200 andares de vidro espelhado em pixel art, da lua até a mesa do Bob ----------
const Predio2D = (() => {
  const { mix, bay, tela, R, sorte, acaso, liso, entre, degrade, luz, marca, escreve, linha, tons, mapa } = Px;
  // P: altura de um andar em pixels. PARA: quanto o reflexo anda em relação à fachada
  const P = 15, TOPO = 200, CHAO = -1, GONDOLA = 117, SOBRE = 203.6, BAIXO = 3.6, ZFIM = 120, PARA = .30;
  const T_TOPO = 3, T_DESCE = 12.6, T_PARA = .5, T_ZOOM = 2.6, DURA = T_TOPO + T_DESCE + T_PARA + T_ZOOM;
  let W = 0, H = 0, cols = [], acc = [], acc2 = [], bw = 0, ceu, refl, RW = 0, faixa, faixa2, camadas = [], nuvens = [], estrelas = [], salas = [], salas2 = [], telhado, terreo, terreoG, chao1, chao2, moldura, borda, mini;
  const poe = (g, c, x, y, a) => { if (a !== undefined) g.globalAlpha = a; g.drawImage(c, Math.round(x), Math.round(y)); g.globalAlpha = 1; };

  // ---- a câmera: q em segundos desde o corte pro prédio
  function camera(q) {
    const y1 = 201.4; let y = entre(SOBRE, y1, liso(0, T_TOPO, q)), z = P, e = 0;
    if (q > T_TOPO) { const u = Math.min(1, (q - T_TOPO) / T_DESCE), a = .16, b = .38, V = 1 / (1 - a / 2 - b / 2), s = u < a ? V * u * u / (2 * a) : u < 1 - b ? V * (u - a / 2) : 1 - V * (1 - u) * (1 - u) / (2 * b); y = entre(y1, BAIXO, s); }
    const qz = q - T_TOPO - T_DESCE - T_PARA; if (qz > 0) { e = liso(0, T_ZOOM, qz); z = P * Math.pow(ZFIM / P, e); y = 1.5 + entre((BAIXO - 1.5) * P, 0, e) / z; }
    return { x: Math.sin(q * .40 + .5) * 4 * (1 - e), y, z, e, andar: Math.max(2, Math.min(TOPO, Math.round(y))) };
  }

  // ================= o cenário =================
  function fazCeu() {
    const h = Math.round(H * 3.4), [c, g] = tela(W, h), q = sorte(4); degrade(g, 0, 0, W, h, ['#040a1c', '#071230', '#0b1e4a', '#113872', '#1d5c9f', '#3c8abf', '#77b5d1', '#b0d3d5', '#e6d6ba', '#f8c79a', '#f3a981'], 7);
    // via láctea bem de leve e as estrelas
    for (let i = 0; i < W * 2.2; i++) { const x = q() * W, y = q() * h * .34, f = Math.abs((x - W * .2) * .8 - (y - H * .1)) / W; if (f < .22 && q() < .5) R(g, x, y, 1, 1, '#16284f'); }
    for (let i = 0; i < W * 1.1; i++) { const y = Math.pow(q(), 1.5) * h * .40, v = q(); R(g, q() * W, y, 1, 1, v < .12 ? '#ffffff' : v < .4 ? '#a9c3e6' : v < .7 ? '#5f7fb0' : '#38527f'); }
    // a lua
    const r = W < 170 ? 13 : 18, mx = Math.round(W * (W < 170 ? .20 : .17)), my = Math.round(H * .30); luz(g, mx, my, r * 4, '#9fc0ff', .34); luz(g, mx, my, r * 2, '#dfeaff', .30);
    const cr = [[-.35, -.30, .24], [.28, .02, .30], [-.12, .42, .20], [.40, -.46, .14], [-.55, .18, .13], [.08, -.12, .10]]; tons(g, mx - r, my - r, r * 2 + 1, r * 2 + 1, ['#7f93b8', '#a9b9d2', '#cfd9e4', '#eceee8', '#fffdf2'], (x, y) => { const a = (x - r) / r, b = (y - r) / r, d = Math.hypot(a, b); if (d > 1) return null; let v = 3.7 - (a * .9 + b * .7) * 1.1 - Math.pow(d, 6) * .8; for (const [i, j, k] of cr) { const e = Math.hypot(a - i, b - j) / k; if (e < 1) v -= .9 * (1 - e * .4); else if (e < 1.25 && a - i + b - j > 0) v += .5; } return v; });
    return c;
  }
  // nuvem de verdade: tufos que se fundem uns nos outros, luz de cima à esquerda, em tons chapados
  function nuvem(w, sem, pal) {
    const q = sorte(sem), h = Math.round(w * .50) + 8, base = h * .78, b = [], n = 4 + Math.round(w / 45), [c, g] = tela(w, h);
    for (let i = 0; i < n; i++) { const k = i / (n - 1), m = Math.sin(Math.PI * (.09 + k * .82)), r = w * (.085 + .125 * m * (.7 + q() * .55)); b.push([w * (.14 + .72 * k) + (q() - .5) * w * .06, base - r * .50 - m * w * q() * .06, r]); }
    for (let i = 0; i < n + 3; i++) { const k = .08 + q() * .84, r = w * (.045 + q() * .055); b.push([w * (.16 + .68 * k), base - Math.sin(Math.PI * k) * w * (.13 + q() * .15), r]); }
    tons(g, 0, 0, w, h, pal, (x, y) => { let f = 0, nx = 0, ny = 0; for (const [a, e, r] of b) { const dx = x + .5 - a, dy = (y + .5 - e) * (y > e ? 1.6 : 1), d = 1 - (dx * dx + dy * dy) / (r * r * 1.35); if (d > 0) { const p = d * d; f += p; nx += p * dx / r; ny += p * dy / r; } } if (f < .10) return null; const l = -nx / f * .42 - ny / f * .80; return (pal.length - 1) * (.60 + l * .78 - Math.max(0, (y - base * .62) / h) * 1.15 + Math.max(0, (base * .5 - y) / h) * .35); }, true); return c;
  }
  const NOITE = ['#16305f', '#24457d', '#3a639d', '#5f8abf', '#93b6da', '#c9dff0'], MANHA = ['#7ea3c4', '#9dbfd6', '#c0d9e4', '#dfedee', '#f6faf4', '#fffef6'];
  // um prédio da cidade; pal: corpo, quina clara, lado de sombra, janela apagada, janela acesa
  function torre(w, h, sem, pal, nevoa) {
    const q = sorte(sem), t = 30, [c, g] = tela(w, h + t), som = Math.round(w * .24), tipo = Math.floor(q() * 4), topo = q(); R(g, 0, t, w, h, pal[0]); R(g, w - som, t, som, h, pal[2]); R(g, 0, t, w > 22 ? 2 : 1, h, pal[1]); R(g, 0, t, w, 1, pal[1]);
    if (topo < .28 && w > 12) { const a = Math.round(w * .2), k = 5 + Math.round(q() * 6); R(g, a, t - k, w - a * 2, k, pal[0]); R(g, a, t - k, w - a * 2, 1, pal[1]); R(g, w - a - Math.round(som * .7), t - k, Math.round(som * .7), k, pal[2]); if (w > 20) { R(g, a * 2, t - k - 5, w - a * 4, 5, pal[0]); R(g, a * 2, t - k - 5, w - a * 4, 1, pal[1]); } } else if (topo < .5) { const x = Math.round(w * .5); R(g, x, 6, 1, t - 6, pal[2]); R(g, x - 1, 14, 3, 1, pal[2]); R(g, x - 2, 22, 5, 1, pal[2]); R(g, x, 5, 1, 2, '#ff6a55'); } else if (topo < .72 && w > 16) { for (const [x, l, k] of [[.12, .3, 5], [.55, .22, 8]]) { R(g, w * x, t - k, w * l, k, pal[2]); R(g, w * x, t - k, w * l, 1, pal[1]); } } else if (w > 14) for (let i = 0; i < w; i++) { const k = Math.round((w - i) * .34); R(g, i, t - k, 1, k, i > w - som ? pal[2] : pal[0]); R(g, i, t - k, 1, 1, pal[1]); }
    for (let y = t + 4; y < t + h; y += tipo === 1 ? 5 : 4) { const cheio = q() < .06; for (let x = 3; x < w - 2; x += tipo === 2 ? 3 : 4) { const l = tipo === 1 ? 3 : 2, a = q(), acesa = cheio ? a < .8 : a < .13; if (tipo === 3 && x % 8 > 4) continue; R(g, x, y, Math.min(l, w - 2 - x), tipo === 2 ? 3 : 2, acesa ? (a < .05 ? '#fff3cf' : pal[4]) : x > w - som - 1 ? mix(pal[3], pal[2], .6) : pal[3]); } }
    if (nevoa) { g.globalCompositeOperation = 'source-atop'; for (let y = 0; y < h; y++) { const k = Math.pow(y / h, 1.6) * nevoa[1]; if (k > .02) R(g, 0, t + y, w, 1, nevoa[0], k); } g.globalCompositeOperation = 'source-over'; } return c;
  }
  // os prédios da mesma rua, mais perto: pilastras, andares marcados e janelas com vidro
  function vizinho(w, h, sem, pal) {
    const [co, cl, es, vi, fr] = pal, q = sorte(sem), t = 30, [c, g] = tela(w, h + t), v = 8 + Math.floor(q() * 2), som = Math.round(w * .22), pares = Math.floor(q() * 2); R(g, 0, t, w, h, co); R(g, 3, t - 4, w - 6, 4, es); R(g, 3, t - 4, w - 6, 1, cl); const a = 5 + Math.round(q() * (w - 22)); R(g, a, t - 13, 10, 9, es); R(g, a, t - 13, 10, 1, cl); R(g, a + 1, t - 16, 8, 3, mix(es, '#000000', .3)); R(g, w - 9, 4, 1, t - 8, es); R(g, w - 9, 3, 1, 2, '#ff6a55'); R(g, 0, t, w, 2, cl);
    for (let y = t + 5; y < t + h; y += v) { const cheio = q() < .05; R(g, 0, y - 2, w, 1, es); R(g, 0, y - 1, w, 1, mix(co, cl, .35)); for (let x = 3; x < w - 5; x += 7) { const k = q(), ac = cheio ? k < .85 : k < .17; R(g, x, y, 5, v - 4, ac ? '#ffd68a' : vi); if (ac) { R(g, x, y, 5, 1, '#fff0c4'); if (k < .05) R(g, x + 1, y + 1, 2, v - 5, '#5a4a3a'); else if (k < .09) R(g, x, y, 5, 2, '#d9b06a'); } else { R(g, x, y, 5, 1, mix(vi, '#9fd0f5', .30)); if (k > .7) R(g, x + 1, y + 1, 1, v - 5, mix(vi, '#9fd0f5', .22)); } if (pares) R(g, x + 2, y, 1, v - 4, fr); R(g, x, y + v - 4, 5, 1, mix(es, '#000000', .25)); } }
    for (let x = 1; x < w; x += 7) { R(g, x, t + 2, 1, h, mix(co, cl, .55)); R(g, x + 1, t + 2, 1, h, es); } R(g, 0, t, 2, h, cl); R(g, w - som, t, som, h, '#050a18', .32); g.globalCompositeOperation = 'source-atop'; for (let y = 0; y < h; y++) { const k = Math.pow(y / h, 2.2) * .30; if (k > .02) R(g, 0, t + y, w, 1, '#d99a7c', k); } g.globalCompositeOperation = 'source-over'; return c;
  }
  // três distâncias de cidade; cada uma anda numa velocidade
  function fazCidade() {
    const q = sorte(17), fila = (p, min, max, hmin, hmax, pal, nevoa, vao) => { const l = []; for (let x = -14; x < W + 14;) { const w = Math.round(entre(min, max, q())), h = Math.round(entre(hmin, hmax, q() * q())); l.push([x, torre(w, h, 1 + q() * 9999 | 0, pal, nevoa), h]); x += w + Math.round(q() * vao); } return { p, l }; };
    camadas = [fila(.26, 10, 20, 50, 340, ['#7ba6c4', '#9cc0d4', '#6a94b6', '#6e99ba', '#e9dcb6'], ['#f1cfae', .85], 3), fila(.44, 14, 28, 80, 560, ['#456f95', '#6b95b5', '#365b80', '#3a6188', '#ffd994'], ['#e2b79c', .62], 7)];
    // os vizinhos de rua, um de cada lado
    const l = [], pal = [['#2c4b70', '#6f97bd', '#1b3150', '#15283f', '#3f6288'], ['#5b4147', '#a67a72', '#3b2a33', '#1a2636', '#b89a86'], ['#46586c', '#93a8ba', '#2d3c4d', '#1a2b3d', '#71889c'], ['#244058', '#5c8aa8', '#162a3d', '#122234', '#35586f']]; for (const k of [-1, 1]) { let x = W / 2 + k * (bw / 2 + 6); for (let i = 0; i < 7 && (k < 0 ? x > -20 : x < W + 20); i++) { const w = 30 + 7 * Math.round(q() * 3), h = Math.round(300 + q() * 560); l.push([k < 0 ? x - w : x, vizinho(w, h, 77 + i * 13 + k * 5, pal[(i * 2 + (k > 0 ? 1 : 0) + (i >> 1)) % 4]), h]); x += k * (w + 3 + Math.round(q() * 10)); } } camadas.push({ p: .78, l });
  }

  // ================= a fachada =================
  // o mundo que aparece no vidro: céu em cima, a cidade do outro lado da rua embaixo
  function fazReflexo() {
    RW = bw + 84; const h = Math.ceil(SOBRE * P * PARA) + H + 50, [c, g] = tela(RW, h), q = sorte(23); degrade(g, 0, 0, RW, h, ['#07153c', '#0a2057', '#0d2f7c', '#1246a6', '#1a66cc', '#3189e4', '#5daef1', '#8fd0f7', '#c4e6f6', '#f0dcb8', '#f4bf92'], 8);
    for (let i = 0; i < 9; i++) { const x = q() * RW, l = 5 + q() * 20; R(g, x, 0, l, h, q() < .55 ? '#bfe6ff' : '#031033', .05 + q() * .06); }
    for (let i = 0; i < 9; i++) { const n = nuvem(Math.round(40 + q() * 60), 300 + i, ['#3f7fd0', '#5f9fe2', '#8cc3f0', '#b9e0f8', '#dcf1fb']); g.globalAlpha = .55; g.drawImage(n, q() * RW - 26, h * (.20 + .36 * q())); g.globalAlpha = 1; }
    const fila = (n, wa, wb, ya, yb, cs) => { for (let i = 0; i < n; i++) { const w = Math.round(entre(wa, wb, q())), x = Math.round(-8 + (RW + 10) * (i + q() * .6) / n), y = Math.round(h * entre(ya, yb, q())), [co, cl, ja, br] = cs[i % cs.length]; R(g, x, y, w, h, co); R(g, x, y, 1, h, cl); R(g, x, y, w, 1, cl); R(g, x + w - Math.round(w * .25), y, Math.round(w * .25), h, '#020a24', .30); if (q() < .5) R(g, x + (w >> 1), y - 12, 1, 12, cl); for (let j = y + 3; j < h; j += 4) for (let k = x + 2; k < x + w - 2; k += 3) { const a = q(); R(g, k, j, 2, 2, a < .035 ? '#ffe2a0' : a < .5 ? ja : br); } } };
    fila(7, 16, 26, .40, .62, [['#245cb4', '#5d9be6', '#1d4e9e', '#2f6cc6'], ['#1f53a8', '#4f8cd8', '#194690', '#2a63ba']]); fila(6, 20, 36, .52, .80, [['#122f74', '#2f62bd', '#0e2660', '#1a3f92'], ['#0f2a68', '#2a58ae', '#0b2154', '#173a86'], ['#17398a', '#3a70cc', '#122e72', '#1f489f']]);
    return c;
  }
  // moldura de um andar: caixilhos, laje e a sombra que arredonda o prédio
  function fazFaixa(ac) {
    const [c, g] = tela(bw + 1, P), n = ac.length - 1, esc = [.30, .15, .05], dir = [.62, .42, .25, .11]; for (let k = 0; k < n; k++) { const x = ac[k], w = ac[k + 1] - x; R(g, x, 0, w - 1, 1, '#010718', .52); R(g, x, 1, w - 1, 1, '#010718', .20); R(g, x, 1, 1, P - 4, '#dff3ff', .22); R(g, x + w - 2, 1, 1, P - 4, '#010718', .16); const s = Math.max(k < 3 ? esc[k] : 0, n - 1 - k < 4 ? dir[n - 1 - k] : 0); if (s) R(g, x, 0, w, P - 3, '#020a24', s); R(g, x + w - 1, 0, 1, P, '#050f2b'); }
    R(g, 0, P - 3, bw, 1, '#5b93d8'); R(g, 0, P - 2, bw, 1, '#1b3d7e'); R(g, 0, P - 1, bw, 1, '#08142f'); for (let k = 0; k < n; k++) { const s = Math.max(k < 3 ? esc[k] : 0, n - 1 - k < 4 ? dir[n - 1 - k] : 0); if (s) R(g, ac[k], P - 3, ac[k + 1] - ac[k], 3, '#020a24', s); R(g, ac[k + 1] - 1, P - 3, 1, 3, '#050f2b'); } R(g, 0, 0, 1, P, '#a8d6ff', .85); R(g, bw - 1, 0, 1, P, '#02081a'); return c;
  }
  // salas acesas vistas de longe: 16×12, dois quadros, todo mundo no mesmo ritmo
  function salinha(i, f) {
    const [c, g] = tela(16, 12), a = i % 2, s = '#38443c', m = '#232c28'; R(g, 0, 0, 16, 12, '#aebb8c'); R(g, 0, 0, 16, 5, '#c6d1a2'); R(g, 0, 8, 16, 4, '#8a9670'); R(g, 0, 0, 16, 1, '#7a8763'); R(g, 3, 0, 5, 1, '#fdffe6'); R(g, 10, 0, 4, 1, '#fdffe6'); R(g, 3, 1, 5, 1, '#e9f0cd');
    const gente = (x, d) => { R(g, x, 3 + f, 3, 3, s); R(g, x - 1, 6 + f, 5, 4, s); R(g, x + (d > 0 ? 5 : -4), 5, 4, 3, m); R(g, x + (d > 0 ? 5 : -3), 6, 1, 1, '#9fe0ff'); R(g, x + (d > 0 ? 7 : -2), 8, 1, 2, m); };
    if (i < 2) { gente(a ? 9 : 4, a ? -1 : 1); R(g, 0, 10, 16, 2, '#6d5a40'); R(g, 0, 10, 16, 1, '#a08158'); } else if (i === 2) { gente(3, 1); gente(11, 1); R(g, 0, 10, 16, 2, '#6d5a40'); R(g, 0, 10, 16, 1, '#a08158'); } else if (i === 3) { gente(5, 1); R(g, 0, 10, 16, 2, '#6d5a40'); for (let y = 1; y < 8; y += 2) R(g, 0, y, 16, 1, '#e7ecd0'); } else if (i === 4) { R(g, 2, 3, 5, 4, '#3a453a'); R(g, 3, 4, 3, 2, '#ebe5d6'); R(g, 11, 8, 3, 4, '#7a5238'); R(g, 10, 4, 5, 4, '#3f7a4e'); R(g, 11, 3, 2, 2, '#63a869'); } else { R(g, 0, 0, 16, 12, '#16222b'); for (const x of [1, 6, 11]) { R(g, x, 1, 4, 10, '#0a1218'); R(g, x, 1, 4, 1, '#2f4654'); for (let y = 3; y < 10; y += 2) { R(g, x + 1, y, 1, 1, (y + x + f) % 3 ? '#34d399' : '#4fb3ff'); R(g, x + 2, y, 1, 1, (y + f) % 4 ? '#1f5f4a' : '#ffc53d'); } } } return c;
  }
  // as mesmas salas, com o dobro de detalhe, pra quando a câmera chega perto
  function salona(i) {
    const [c, g] = tela(32, 24), s = '#364239', o = '#46544a', m = '#232c28'; degrade(g, 0, 0, 32, 24, ['#ccd6a8', '#b3bf90', '#8f9b75'], 4); R(g, 0, 0, 32, 2, '#5f6b53'); for (const x of [4, 20]) { R(g, x, 1, 9, 1, '#fdffe6'); R(g, x + 1, 2, 7, 1, '#eef4d4'); } R(g, 0, 16, 32, 8, '#7d8a66'); R(g, 0, 16, 32, 1, '#a5b288');
    const gente = (x, d) => { R(g, x, 6, 6, 6, s); R(g, x + 1, 5, 4, 1, s); R(g, x, 6, 1, 5, o); R(g, x + 1, 12, 4, 1, s); R(g, x - 2, 13, 10, 7, s); R(g, x - 2, 13, 1, 6, o); const k = x + (d > 0 ? 10 : -10); R(g, k, 10, 8, 7, m); R(g, k + 1, 11, 6, 5, '#8fd0ea'); R(g, k + 2, 13, 4, 1, '#4b86a0'); R(g, k + 3, 17, 2, 3, m); };
    if (i < 2) gente(i ? 18 : 8, i ? -1 : 1); else if (i === 2) { gente(4, 1); R(g, 25, 6, 5, 6, s); R(g, 23, 13, 9, 7, s); } else if (i === 3) { gente(9, 1); for (let y = 3; y < 15; y += 3) R(g, 0, y, 32, 1, '#e4eacb'); } else if (i === 4) { R(g, 4, 6, 11, 8, '#3a453a'); R(g, 5, 7, 9, 6, '#ebe5d6'); marca(g, 7, 8, 5, '#2f5f73'); R(g, 23, 17, 5, 5, '#7a5238'); for (const [x, y, w, h] of [[21, 9, 9, 7], [23, 6, 5, 4]]) { R(g, x, y, w, h, '#3f7a4e'); R(g, x, y, w, 1, '#6bb06f'); } } else { R(g, 0, 0, 32, 24, '#131e26'); for (const x of [1, 12, 23]) { R(g, x, 2, 9, 21, '#0a1218'); R(g, x, 2, 9, 1, '#33505f'); for (let y = 5; y < 21; y += 3) for (let k = 0; k < 3; k++) R(g, x + 2 + k * 2, y, 1, 1, ['#34d399', '#4fb3ff', '#1f5f4a', '#ffc53d'][(y + x + k * 3) % 4]); } return c; }
    R(g, 0, 20, 32, 4, '#6d4a30'); R(g, 0, 20, 32, 1, '#b07c50'); return c;
  }
  // a janela do Bob vista lá de longe
  function fazMini() { const [c, g] = tela(21, 12); R(g, 0, 0, 21, 12, '#cbd5a6'); R(g, 0, 0, 21, 1, '#7a8763'); R(g, 2, 0, 6, 1, '#fdffe6'); R(g, 12, 0, 6, 1, '#fdffe6'); R(g, 0, 8, 21, 4, '#8a9670'); R(g, 3, 3, 7, 6, '#f4f0e6'); R(g, 2, 4, 2, 4, '#5d626b'); R(g, 9, 4, 2, 4, '#5d626b'); R(g, 4, 4, 5, 2, '#d6a77c'); R(g, 5, 5, 1, 1, '#121016'); R(g, 7, 5, 1, 1, '#121016'); R(g, 6, 7, 1, 2, '#2b6cc4'); R(g, 13, 2, 7, 7, '#c9c2ac'); R(g, 14, 3, 5, 5, '#071014'); for (const [x, y, k] of [[14, 7, '#ff6b57'], [15, 7, '#ff6b57'], [16, 7, '#ffc53d'], [16, 6, '#ffc53d'], [18, 4, '#4fb3ff']]) R(g, x, y, 1, 1, k); R(g, 0, 9, 21, 1, '#c08c58'); R(g, 0, 10, 21, 2, '#6e4a30'); return c; }
  function fazBorda(w, h) { const [c, g] = tela(w, h), im = g.createImageData(w, h), d = im.data; for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) { const r = Math.hypot((x / w - .5) * 1.72, (y / h - .5) * 1.84), a = Math.min(1, Math.max(0, (r - .70) * 1.4)); d[k] = 3; d[k + 1] = 6; d[k + 2] = 14; d[k + 3] = Math.floor(a * a * (3 - 2 * a) * 12 + bay(x, y)) * 11; } g.putImageData(im, 0, 0); return c; }

  // ---- o terraço: parapeito de metal, casa de máquinas, guindaste do limpador, antena e o quadrado da empresa
  const TA = 78;   // altura do desenho do terraço acima da laje
  function fazTelhado() {
    const l = bw + 24, [c, g] = tela(l, TA + 8), x0 = 12, m = x0 + (bw >> 1), caixa = (x, w, h, k = '#5d6b7d') => { R(g, x, TA - 4 - h, w, h, k); R(g, x, TA - 4 - h, w, 1, mix(k, '#ffffff', .35)); R(g, x, TA - 4 - h, 1, h, mix(k, '#ffffff', .18)); R(g, x + w - Math.max(1, w >> 2), TA - 4 - h, Math.max(1, w >> 2), h, mix(k, '#050a18', .4)); };
    caixa(x0 + 7, 32, 14); for (let i = 0; i < 3; i++) for (let y = 0; y < 4; y++) R(g, x0 + 10 + i * 9, TA - 15 + y * 2, 6, 1, '#2f3b4c'); caixa(x0 + 12, 9, 20, '#6b788a'); caixa(x0 + 43, 8, 7, '#7b8798'); caixa(x0 + bw - 24, 15, 9); R(g, x0 + bw - 21, TA - 11, 9, 1, '#2f3b4c'); R(g, x0 + bw - 21, TA - 9, 9, 1, '#2f3b4c');
    // antena listrada
    const ax = x0 + bw - 30; for (let y = 6; y < TA - 4; y++) { const w = y > TA - 24 ? 3 : 1; R(g, ax - (w >> 1), y, w, 1, Math.floor(y / 8) % 2 ? '#e6e9ec' : '#d9483c'); if (w === 3 && y % 4 < 2) R(g, ax, y, 1, 1, '#5d6b7d'); } for (const [y, w] of [[14, 5], [24, 7], [34, 9]]) R(g, ax - (w >> 1), y, w, 1, '#8b9bb0');
    // letreiro: o quadrado em pé, com a estrutura atrás
    for (const k of [-12, 11]) { R(g, m + k, TA - 12, 2, 9, '#3a4658'); R(g, m + k, TA - 12, 1, 9, '#74849a'); } linha(g, m - 12, TA - 5, m + 11, TA - 12, '#2f3b4c'); linha(g, m - 12, TA - 12, m + 11, TA - 5, '#2f3b4c'); const L = 34, lx = m - 17, ly = TA - 12 - L; R(g, lx + 2, ly + 2, L, L, '#0a1022', .55); marca(g, lx, ly, L, '#f7f1e2'); R(g, lx, ly, L, 1, '#ffffff'); R(g, lx + L - 1, ly + 1, 1, L - 1, '#b9b19c'); R(g, lx, ly + L - 1, L, 1, '#9c947f'); R(g, lx + 7, ly + 7, L - 14, 1, '#a39b86'); R(g, lx + 7, ly + 7, 1, L - 14, '#b9b19c');
    // parapeito
    R(g, x0 - 3, TA - 4, bw + 6, 9, '#8f8772'); R(g, x0 - 3, TA - 4, bw + 6, 1, '#fff4d8'); R(g, x0 - 3, TA - 3, bw + 6, 3, '#cbbf9f'); R(g, x0 - 3, TA + 3, bw + 6, 2, '#4b4636'); for (let x = x0 + 9; x < x0 + bw; x += 14) R(g, x, TA - 3, 1, 6, '#6f6853'); for (let i = 0; i < 4; i++) R(g, x0 + bw + 2 - Math.round((bw * [.05, .10, .17, .26][i])), TA - 3, Math.round(bw * [.05, .10, .17, .26][i]) + 1, 7, '#050a18', .13); return c;
  }

  // ================= a rua =================
  // tudo é desenhado numa escala k: 1 pra longe, 2 e 4 pra quando a câmera chega
  function fazTerreo(k) {
    const l = bw + 14, h = 30, [c, g] = tela(l * k, h * k), Q = (x, y, w, a, cor, o) => R(g, x * k, y * k, w * k, a * k, cor, o), m = l / 2, q = sorte(6), y0 = 11, hv = h - y0;
    // o saguão iluminado, visto pelo vidro
    tons(g, 7 * k, y0 * k, bw * k, hv * k, ['#5a3a24', '#7b5233', '#a06d43', '#c68f5b', '#e7b981', '#ffe3b4'], (x, y) => { const X = x / k, Y = y / k, d = Math.abs(((X + 7) % 14) - 7); return 2.1 + 2.2 * Math.exp(-(d * d) / 14 - Y * .16) - Y * .045 + (Math.floor(X * 1.0) % 7 === 0 ? -.45 : 0); }); Q(7, h - 5, bw, 5, '#8d7d6c'); Q(7, h - 5, bw, 1, '#d8c4a4'); for (let x = 9; x < bw; x += 14) { Q(x + 4, y0, 4, .5, '#fffbe6'); Q(x + 5, h - 4, 2, 3, '#f5e3c0', .35); }
    // recepção, com o quadrado na parede
    marca(g, Math.round((m - 3.5) * k), Math.round((y0 + 1) * k), 7 * k, '#f7f1e2'); Q(m - 15, h - 10, 30, 6, '#4a2f1f'); Q(m - 15, h - 10, 30, k > 1 ? .5 : 1, '#f1d6a8'); for (const x of [-9, 6]) { Q(m + x, h - 14, 3, 4, '#1d2836'); Q(m + x + .5, h - 16.5, 2, 2.5, '#c98f68'); Q(m + x + .5, h - 16.5, 2, .8, '#1c1512'); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = m + s * (24 + i * 9); if (Math.abs(x - m) > bw / 2 - 6) continue; Q(x, h - 8, 2, 4, '#39454f'); Q(x, h - 8, 2, .5, '#9fb4c2'); } for (const s of [-1, 1]) { const x = m + s * (bw / 2 - 9); Q(x - 2, h - 7, 4, 3, '#3b4650'); Q(x - 2, h - 7, 4, .6, '#7f93a3'); for (const [a, b, l] of [[-3.2, -1.2, 5], [-1.6, -2.2, 6], [0, -2.6, 7], [1.6, -2.2, 6], [3.2, -1.2, 5]]) for (let i = 0; i < l * k; i++) { const v = i / (l * k); R(g, (x + a * v * (1.6 - v * .5)) * k, (h - 7 - l * 1.25 * v + v * v * Math.abs(a) * .9) * k, Math.max(1, k * .8), 1, v > .6 ? '#5fa763' : '#2f7049'); } }
    // caixilhos do vidro e a porta de quatro folhas
    for (let x = 7; x <= 7 + bw; x += 14) if (Math.abs(x - m) > 15) { Q(x - .5, y0, 1, hv, '#10182a'); if (k > 1) R(g, (x - .5) * k, y0 * k, 1, hv * k, '#51688c'); } for (const x of [-14, -7, 0, 7, 14]) { Q(m + x - .5, y0 + 2, 1, hv - 2, '#0c1322'); if (k > 1) R(g, (m + x - .5) * k, (y0 + 2) * k, 1, (hv - 2) * k, '#6f88ad'); } for (const x of [-2, 1.2]) Q(m + x, h - 9, .8, 4, '#ffe2a0'); Q(7, y0 + 6, bw, k > 1 ? .5 : 1, '#10182a', .8); Q(7, y0, bw, hv, '#7fb6ff', .07); for (let i = 0; i < 7; i++) { const x = 9 + q() * bw * .9; for (let j = 0; j < hv * k; j++) R(g, x * k - j * .5, y0 * k + j, 2.5 * k, 1, '#ffffff', .05); }
    // testeira de metal com o quadrado, e a marquise
    Q(0, 0, l, y0, '#142440'); Q(0, 0, l, k > 1 ? .5 : 1, '#8fb4e6'); Q(0, 1, l, 1, '#2f4f86'); Q(0, y0 - 1, l, 1, '#070d1c'); for (let x = 7; x < l; x += 14) Q(x, 1, k > 1 ? .5 : 1, y0 - 2, '#0b152a'); for (let i = 0; i < 4; i++) Q(l - l * [.05, .11, .19, .28][i], 0, l * [.05, .11, .19, .28][i], y0, '#02081a', .16); marca(g, Math.round((m - 2) * k), 2 * k, 4 * k, '#f7f1e2'); Q(m - 27, y0 - 1, 54, 2.5, '#efe7d2'); Q(m - 27, y0 - 1, 54, k > 1 ? .5 : 1, '#ffffff'); Q(m - 27, y0 + 1, 54, .8, '#9d9480'); Q(m - 25, y0 + 1.5, 50, 1, '#fff3cf', .8); return c;
  }
  // árvore de copa redonda, com a mesma luz das nuvens
  function arvore(k, sem) {
    const w = 26 * k, h = 34 * k, [c, g] = tela(w, h), q = sorte(sem), b = []; R(g, 12 * k, 20 * k, 2.4 * k, 14 * k, '#4a3022'); R(g, 12 * k, 20 * k, k, 14 * k, '#7a5236'); linha(g, 13 * k, 24 * k, 8 * k, 18 * k, '#4a3022'); for (const [x, y, r] of [[13, 10, 9], [7, 14, 6.5], [19, 14, 6.5], [10, 7, 6], [17, 8, 5.5], [13, 17, 6]]) b.push([x * k + (q() - .5) * k * 2, y * k + (q() - .5) * k, r * k]);
    tons(g, 0, 0, w, 25 * k, ['#0d2f2a', '#174a38', '#25693f', '#3f8b48', '#6fb04f', '#a9d167'], (x, y) => { let z = 0, nx = 0, ny = 0; for (const [a, e, r] of b) { const dx = x + .5 - a, dy = y + .5 - e, d = r * r - dx * dx - dy * dy; if (d > 0 && Math.sqrt(d) > z) { z = Math.sqrt(d); nx = dx / r; ny = dy / r; } } if (!z) return null; const l = nx * -.5 + ny * -.75 + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * .35; return 2.3 + l * 2.3 + (acaso(Math.floor(x / k / 1.5), Math.floor(y / k / 1.5), sem) - .5) * 1.5; }, true); return c;
  }
  const carros = {};
  // carro de lado, nas cores dos blocos
  function carro(k, cor, ida) {
    const chave = k + cor + ida; if (carros[chave]) return carros[chave]; const [c, g] = tela(30 * k, 13 * k), Q = (x, y, w, h, q, o) => R(g, x * k, y * k, w * k, h * k, q, o), cl = mix(cor, '#ffffff', .45), es = mix(cor, '#0a0f1c', .45); Q(1, 6, 28, 5, cor); Q(0, 7, 30, 3, cor); Q(1, 6, 28, k > 1 ? .5 : 1, cl); Q(0, 9, 30, 1.5, es); Q(7, 2, 14, 4, es); Q(6, 3, 17, 3, es); Q(8, 1.5, 12, 1, cor); Q(8, 1.5, 12, .5, cl); Q(8, 3, 5, 3, '#a9d3e8'); Q(14, 3, 6, 3, '#86b7d2'); Q(8, 3, 5, .6, '#e2f3fa'); Q(13, 2.5, 1, 3.5, cor); Q(28, 7, 2, 1.5, '#fff3cf'); Q(0, 7, 1.5, 1.5, '#ff5a48'); for (const x of [4, 20]) { Q(x, 8.5, 6, 4, '#0b0e14'); Q(x + 1, 8, 4, 5, '#0b0e14'); Q(x + 2, 9.5, 2, 2, '#aab4bd'); }
    if (ida) return carros[chave] = c; const [d, e] = tela(30 * k, 13 * k); e.translate(30 * k, 0); e.scale(-1, 1); e.drawImage(c, 0, 0); return carros[chave] = d;
  }
  // quem chega pra trabalhar: todo mundo igual, dois passos
  const GENTE = { '.': 0, h: '#1f1916', s: '#d0a07a', d: '#a87755', t: '#22314a', l: '#33476a', w: '#eef0ea', g: '#2f5f73', p: '#151d2c', b: '#6b4a34', c: '#8f6546', k: '#0a0d14' };
  const PASSO = [['...hhhh....', '...hhhhh...', '...sssdh...', '...ssssd...', '....sd.....', '..lttwwtt..', '.llttgwttt.', '.lttttgttt.', '.lttttgttt.', '.ltttttttt.', '.sttttttts.', '..ttttttbbb', '..pppppcbbb', '..ppp.ppbbb', '..pp..ppp..', '.ppp...pp..', '.pp....ppp.', '.kkk....kk.'], ['...hhhh....', '...hhhhh...', '...sssdh...', '...ssssd...', '....sd.....', '..lttwwtt..', '.llttgwttt.', '.lttttgttt.', '.lttttgttt.', '.ltttttttt.', '.sttttttts.', '..ttttttbbb', '...ppppcbbb', '...ppppbbbb', '...ppppp...', '....pppp...', '....ppp....', '....kkkk...']];
  let gente; function fazGente() { const p2 = PASSO.map(p => mapa(p, GENTE)), p1 = p2.map(c => { const [d, g] = tela(6, 9); for (let y = 0; y < 9; y++) for (let x = 0; x < 6; x++) g.drawImage(c, x * 2, y * 2 + (y === 0 ? 1 : 0), 1, 1, x, y, 1, 1); return d; }), vira = c => { const [d, g] = tela(c.width, c.height); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return d; }; gente = { 1: [p1, p1.map(vira)], 2: [p2, p2.map(vira)] }; }
  // calçada, avenida e a calçada de cá. Zero é a linha da porta
  const FUNDO = 26;    // quanto o desenho da rua sobe acima da linha da porta
  function fazChao(k) {
    const l = Math.ceil(W * 1.12) + 40, h = FUNDO + 150, [c, g] = tela(l * k, h * k), m = l / 2, Q = (x, y, w, a, cor, o) => R(g, x * k, (y + FUNDO) * k, w * k, a * k, cor, o), q = sorte(88);
    // muro baixo e lojas dos lados
    for (const s of [-1, 1]) { let x = m + s * (bw / 2 + 9); for (let i = 0; i < 7; i++) { const w = 26 + Math.round(q() * 16), a = 15 + Math.round(q() * 10), x0 = s < 0 ? x - w : x, co = ['#6b4a44', '#4b5a6b', '#7a5a45', '#3f5560'][i % 4], to = ['#ff6b57', '#ffc53d', '#34d399', '#4fb3ff'][(i + (s > 0 ? 2 : 0)) % 4]; Q(x0, -a, w, a, co); Q(x0, -a, w, 1, mix(co, '#ffffff', .4)); Q(x0 + w - 3, -a, 3, a, '#0a0f1c', .3); for (let j = 3; j < w - 5; j += 7) if (a > 19) { Q(x0 + j, -a + 3, 4, 4, q() < .6 ? '#ffe2a0' : '#26343f'); } Q(x0 + 2, -9, w - 4, 9, '#ffe9bd'); Q(x0 + 2, -9, w - 4, 1, '#fffbe6'); for (let j = 4; j < w - 4; j += 6) { Q(x0 + j, -5, 3, 5, '#a9744c'); } Q(x0 + 2, -4, w - 4, .6, '#7a5a45'); for (let j = 0; j < w; j += 4) { Q(x0 + j, -12, 2, 3, to); Q(x0 + j + 2, -12, 2, 3, '#f6f1e4'); } Q(x0, -9.4, w, .7, '#0a0f1c', .35); x += s * (w + 1); } }
    // calçada com juntas em perspectiva
    Q(0, 0, l, 14, '#a9adb0'); Q(0, 0, l, 1, '#5e6670'); Q(0, 1, l, 2, '#8f959c'); for (const [y, a] of [[3, .5], [6, .6], [10, .8]]) Q(0, y, l, a, '#8a9097'); for (let i = -30; i < 31; i++) for (let y = 1; y < 14; y += 1 / k) R(g, (m + i * 9 * (1 + y * .035)) * k, (y + FUNDO) * k, 1, 1, '#8a9097'); Q(0, 12, l, 1.4, '#d7dadb'); Q(0, 13.4, l, 2.6, '#5c636c');
    for (let y = 3; y < 11; y += 1 / k) { const p = 1 + y * .05, a = 13 * p, b = 7 * p, borda1 = y < 4.6 || y > 9.2; if (borda1) R(g, (m - a) * k, (y + FUNDO) * k, 2 * a * k, 1, '#3f7288'); else { R(g, (m - a) * k, (y + FUNDO) * k, (a - b) * .7 * k, 1, '#3f7288'); R(g, (m + a - (a - b) * .7) * k, (y + FUNDO) * k, (a - b) * .7 * k, 1, '#3f7288'); } }
    // avenida
    Q(0, 16, l, 46, '#2a303b'); for (let i = 0; i < l * 2.2 * k; i++) R(g, q() * l * k, (16 + q() * 46 + FUNDO) * k, 1, 1, q() < .5 ? '#323946' : '#232831'); Q(0, 16, l, 1, '#1a1e26'); Q(0, 17.5, l, .8, '#c9cdd0', .7); for (let x = m % 22 - 22; x < l; x += 22) Q(x, 37.5, 12, 1.3, '#ffc53d'); Q(0, 59.4, l, .9, '#c9cdd0', .7); for (let y = 19; y < 59; y += 1 / k) { const p = 1 + (y - 19) * .016; for (let i = -4; i < 4; i++) R(g, (m + (i * 6 + 1) * p) * k, (y + FUNDO) * k, 3.4 * p * k, 1, '#dfe2e2'); }
    // calçada de cá
    Q(0, 62, l, 2, '#5c636c'); Q(0, 62, l, .8, '#cfd3d5'); Q(0, 64, l, 90, '#8d9298'); for (const y of [70, 80, 95, 117]) Q(0, y, l, 1, '#767c83'); for (let i = -30; i < 31; i++) for (let y = 64; y < 124; y += 1 / k) R(g, (m + i * 16 * (1 + (y - 64) * .012)) * k, (y + FUNDO) * k, 1, 1, '#767c83'); return c;
  }

  function prepara(w, h) {
    W = w; H = h; cols = W > 300 ? [5, 8, 12, 14, 15, 15, 16, 15, 15, 14, 12, 8, 5] : [5, 9, 13, 15, 16, 15, 13, 9, 5]; acc = [0]; cols.forEach(c => acc.push(acc[acc.length - 1] + c)); bw = acc[acc.length - 1]; acc2 = acc.slice(); acc2[cols.length >> 1] -= 3; acc2[(cols.length >> 1) + 1] += 3;   // acc2: o andar do Bob, com a janela dele mais larga
    ceu = fazCeu(); fazCidade(); refl = fazReflexo(); faixa = fazFaixa(acc); faixa2 = fazFaixa(acc2); telhado = fazTelhado(); terreo = fazTerreo(1); terreoG = fazTerreo(4); chao1 = fazChao(1); chao2 = fazChao(2); borda = fazBorda(W, H); mini = mini || fazMini(); if (!gente) fazGente(); if (!salas.length) for (let i = 0; i < 6; i++) { salas.push([salinha(i, 0), salinha(i, 1)]); salas2.push(salona(i)); }
    const q = sorte(61); estrelas = Array.from({ length: 14 }, () => [q() * W, q() * H * .9, q() * 6]); nuvens = []; const bota = (n, h0, h1, wmin, wmax, p, pal, frente) => { for (let i = 0; i < n; i++) nuvens.push({ x: q(), h: entre(h0, h1, (i + q()) / n), p, c: nuvem(Math.round(entre(wmin, wmax, q())), 500 + nuvens.length, pal), frente, v: (q() < .5 ? -1 : 1) * (1.2 + q() * 2.2) }); }; const L = W / 130;
    bota(Math.ceil(3 * L), 172, 199, 34, 62, .40, NOITE, false); bota(Math.ceil(5 * L), 142, 166, 60, 110, .55, NOITE.map((k, i) => mix(k, MANHA[i], .55)), false); bota(Math.ceil(5 * L), 78, 138, 44, 92, .50, MANHA, false); bota(Math.ceil(4 * L), 34, 76, 34, 66, .42, MANHA.map(k => mix(k, '#ffd9b0', .30)), false);
    // o mar de nuvens que a câmera atravessa
    bota(Math.ceil(7 * L), 144, 157, 74, 120, 1.12, NOITE.map((k, i) => mix(k, MANHA[i], .75)), true); bota(Math.ceil(4 * L), 144, 158, 120, 170, 1.45, NOITE.map((k, i) => mix(k, MANHA[i], .9)), true);
  }

  // ================= montando o quadro =================
  function fundo(g, cam, t) {
    const k = Math.max(0, Math.min(1, (SOBRE - cam.y) / (SOBRE - BAIXO))), s = cam.z / P; g.drawImage(ceu, 0, -Math.round(k * (ceu.height - H))); if (cam.y > 165) for (const [x, y, f] of estrelas) { const a = Math.sin(t * 2.2 + f); if (a > .3) { R(g, x, y - k * (ceu.height - H), 1, 1, '#ffffff', a); if (a > .85) { R(g, x - 1, y - k * (ceu.height - H), 3, 1, '#cfe2ff', .5); R(g, x, y - 1 - k * (ceu.height - H), 1, 3, '#cfe2ff', .5); } } }
    // avião piscando lá em cima
    if (cam.y > 178) { const x = (t * 9) % (W + 60) - 30, y = H * .15 + x * .06 - (SOBRE - cam.y) * 3; R(g, x, y, 1, 1, '#dfe9f7'); if (Math.floor(t * 2) % 2) R(g, x - 2, y, 1, 1, '#ff6a55'); R(g, x + 2, y, 1, 1, '#7dffb0'); }
    const Yg = H / 2 + (BAIXO - CHAO) * P; g.save(); if (s > 1) { const e = 1 + (s - 1) * .55; g.translate(W / 2, H / 2); g.scale(e, e); g.translate(-W / 2, -H / 2); } for (const { p, l } of camadas) { const y0 = Yg + (cam.y - BAIXO) * P * p; for (const [x, c, h] of l) { const y = Math.round(y0 - h - 30); if (y < H + 40 && y + c.height > -40) g.drawImage(c, Math.round(x + cam.x * p * .9), y); } } g.restore();
  }
  function ceuNuvens(g, cam, t, frente) { for (const n of nuvens) { if (n.frente !== frente) continue; const y = H / 2 - (n.h - cam.y) * P * n.p - n.c.height / 2; if (y > H || y < -n.c.height) continue; const larg = W + n.c.width, x = ((n.x * larg + t * n.v * n.p * 2.4) % larg + larg) % larg - n.c.width; poe(g, n.c, x + cam.x * n.p, y); } }

  const grossa = z => Math.max(1, Math.round(entre(3 * z / P, .085 * z - 1, liso(43, 56, z))));
  function fachada(g, cam, t) {
    const z = cam.z, s = z / P, meio = W / 2 + cam.x, yy = h => Math.round(H / 2 - (h - cam.y) * z), X = u => Math.round(meio + (u - bw / 2) * s), desl = (SOBRE - cam.y) * P * PARA, F = { yy, X, s, meioC: cols.length >> 1 };
    const n0 = Math.max(2, Math.floor(cam.y - H / 2 / z)), n1 = Math.min(TOPO, Math.ceil(cam.y + H / 2 / z) + 1), nc = cols.length, meioC = F.meioC, laje = grossa(z), mu = Math.max(1, Math.round(s)), bate = Sala.tabuleiro(t).bate < .17 ? 1 : 0;
    if (X(bw) < 0) return F; for (let n = n0; n <= n1; n++) {
      const a = yy(n), b = yy(n - 1), gh = b - a - laje; if (b < 0 || a > H) continue;
      if (n % 40 === 0 && n < TOPO) { tecnico(g, F, n, a, b, t); continue; }
      const ac = n === 2 ? acc2 : acc, cheio = acaso(n, 7) > .93 && n < 188, prob = n > 190 ? .02 : cheio ? .74 : .05 + .36 * (1 - liso(3, 30, n));
      for (let c = 0; c < nc; c++) {
        const x = X(ac[c]), w = X(ac[c + 1]) - x - mu; if (x + w < 0 || x > W || w < 1) continue; const r = acaso(n, c, 3), presid = n === TOPO && c === meioC, eu = n === 2 && c === meioC;
        if (n === 2 && z > 22) continue;
        if (eu) { g.drawImage(mini, 0, 0, 21, 12, x, a, w, gh); continue; }
        if (presid) { R(g, x, a, w, gh, '#081a30'); R(g, x + 4, a + 3, 7, 5, '#bfe8ff'); R(g, x + 5, a + 4, 5, 3, '#123240'); R(g, x + 6, a + 5, 2, 1, '#34d399'); R(g, x + 7, a + 8, 1, 1, '#7fa9bd'); R(g, x + 2, a + 9, 11, 1, '#24425a'); luz(g, x + 7, a + 5, 9, '#7fd0ff', .5); continue; }
        if (n !== 3 && r < prob || n === 2) { const i = Math.floor(acaso(n, c, 5) * 6), la = ac[c + 1] - ac[c] - 1; if (s > 1.4) g.drawImage(salas2[i], (16 - la), 0, la * 2, 24, x, a, w, gh); else g.drawImage(salas[i][(bate + n) & 1], (16 - la) >> 1, 0, la, 12, x, a, w, gh); const sx = Math.max(0, Math.min(RW - w, x - meio + RW / 2)), sy = Math.max(0, Math.min(refl.height - gh, a + desl)); g.globalAlpha = .14; g.drawImage(refl, sx, sy, w, gh, x, a, w, gh); g.globalAlpha = 1; continue; }
        const curva = c < 3 ? 3 - c : c > nc - 4 ? nc - 4 - c : 0, jx = Math.round((acaso(n, c, 1) - .5) * 2.4) + curva * 2, jy = Math.round((acaso(n, c, 2) - .5) * 3), sx = Math.max(0, Math.min(RW - w, x - meio + RW / 2 + jx)), sy = Math.max(0, Math.min(refl.height - gh, a + desl + jy)); g.drawImage(refl, sx, sy, w, gh, x, a, w, gh);
        const k = acaso(n, c, 4); if (k < .20) R(g, x, a, w, gh, '#04153a', .20); else if (k > .86) R(g, x, a, w, gh, '#dff2ff', .12); if (k > .955 && s < 1.4 && w > 9) for (let i = 0; i < 7; i++) { R(g, x + 2 + i, a + 9 - i, 1, 1, '#ffffff', .75); R(g, x + 5 + i, a + 10 - i, 1, 1, '#ffffff', .4); }
      }
      if (z < 60 && n !== 2) { g.globalAlpha = 1 - liso(50, 60, z); g.drawImage(faixa, 0, 0, bw, P, X(0), a, X(bw) - X(0), b - a); g.globalAlpha = 1; }
    }
    return F;
  }
  // andar técnico: venezianas, a plaquinha do número e as luzes de obstáculo
  function tecnico(g, F, n, a, b, t) {
    const s = F.s, x = F.X(0), w = F.X(bw) - x, h = b - a; R(g, x, a, w, h, '#0e1a30'); for (let j = 1; j < P - 2; j += 2) { R(g, x, a + j * s, w, Math.max(1, s), '#2a4266'); R(g, x, a + j * s, w * .3, Math.max(1, s), '#4a6c9c', .45); } for (let c = 1; c < cols.length; c++) R(g, F.X(acc[c]) - 1, a, Math.max(1, s), h, '#070e1e'); R(g, x + w * .72, a, w * .28, h, '#02081a', .35); R(g, x, a, w, 1, '#6c93c8'); R(g, x, b - 2, w, 2, '#050b1a');
    const m = F.X(bw / 2); R(g, m - 13, a + 2, 27, 11, '#050b16'); R(g, m - 12, a + 3, 25, 9, '#0d2230'); escreve(g, String(n), m + 1, a + 5, '#ffc53d', false, 1, .5); luz(g, m, a + 7, 16, '#ffc53d', .25); const p = Math.floor(t * 1.4) % 2; for (const k of [x - 1, x + w]) { R(g, k, a + 5, 2, 3, p ? '#ff6a55' : '#5b2420'); if (p) luz(g, k + 1, a + 6, 9, '#ff5a48', .7); }
  }
  function topo(g, F, t) {
    const y = F.yy(TOPO); if (y < -10 || y > H + TA) return; const x = F.X(0) - 12, m = F.X(bw / 2);
    luz(g, m, y - 30, 62, '#bcd4ff', .42); poe(g, telhado, x, y - TA); const p = Math.floor(t * 1.4) % 2, ax = F.X(bw) - 30; R(g, ax, y - TA + 4, 1, 2, p ? '#ff8a78' : '#6b2a24'); if (p) luz(g, ax, y - TA + 5, 13, '#ff5a48', .9);
    // as luzes do coroamento escorrendo pelos primeiros andares
    for (let c = 1; c < cols.length; c++) { const k = F.X(acc[c]) - 1; for (let j = 0; j < 46; j++) { const a = .55 * (1 - j / 46); if (a > .04) R(g, k, y + 5 + j, 1, 1, '#9fe4ff', Math.ceil(a * 6) / 6); } } for (let i = 0; i < 3; i++) { const v = (t * .35 + i / 3) % 1; R(g, F.X(16 + i) + Math.sin(v * 7 + i) * 2, y - 26 - v * 18, 2 + v * 3, 2, '#cfe0f2', .28 * (1 - v)); }
  }
  // gôndola do limpador de vidros, presa no guindaste do terraço
  function gondola(g, F, t) {
    const a = F.yy(GONDOLA), y0 = Math.max(0, F.yy(TOPO)), x = F.X(bw / 2) - 24; if (a < -30 || F.s > 1) return; for (const k of [3, 37]) R(g, x + k, y0, 1, Math.min(H, a - 13) - y0, '#04091a', .8); if (a > H + 30) return;
    R(g, x + 4, Math.max(y0, a - 90), 33, Math.min(90, a - y0) - 14, '#e6f6ff', .13); const m = Math.sin(t * 3.2), px = x + 15 + Math.round(Math.sin(t * .7) * 9); R(g, x, a, 41, 4, '#c98a22'); R(g, x, a, 41, 1, '#ffe09a'); R(g, x, a + 3, 41, 1, '#6b4510'); R(g, x + 2, a + 4, 37, 2, '#02081a', .4); R(g, x, a - 13, 41, 1, '#ffcf6b'); R(g, x, a - 7, 41, 1, '#b57f2a'); for (const k of [0, 13, 27, 40]) R(g, x + k, a - 13, 1, 13, '#e2a93a');
    R(g, x + 33, a - 5, 5, 5, '#4f7ea6'); R(g, x + 33, a - 5, 5, 1, '#d6ecfa'); R(g, px + 1, a - 6, 2, 6, '#1f2b3f'); R(g, px + 4, a - 6, 2, 6, '#1f2b3f'); R(g, px, a - 14, 7, 8, '#e0662f'); R(g, px, a - 14, 7, 1, '#ff9a5c'); R(g, px, a - 10, 7, 1, '#fff0a8'); R(g, px + 1, a - 18, 5, 4, '#c98d62'); R(g, px, a - 20, 7, 3, '#f7f2e6'); R(g, px, a - 18, 8, 1, '#c9c1ae'); const bx = px + 9 + Math.round(m * 3), by = a - 23 + Math.round(Math.cos(t * 3.2) * 4); linha(g, px + 6, a - 13, bx, by + 2, '#e0662f'); linha(g, px + 6, a - 12, bx, by + 3, '#a8481c'); R(g, bx - 4, by, 10, 1, '#0d1626'); R(g, bx - 4, by + 1, 10, 1, '#eaf7ff'); for (let i = 0; i < 3; i++) { const v = (t * 1.6 + i * .33) % 1; R(g, bx - 3 + i * 3, by + 3 + v * 14, 1, 2, '#dff2ff', .7 * (1 - v)); }
  }
  const tampado = (x, y) => { const d = refl.pontos || (refl.pontos = refl.getContext('2d').getImageData(0, 0, RW, refl.height).data), k = (Math.max(0, Math.min(refl.height - 1, Math.round(y))) * RW + Math.max(0, Math.min(RW - 1, Math.round(x)))) * 4; return d[k + 1] < 88; };
  // o sol batendo no vidro: some atrás das nuvens e dos prédios do outro lado
  function sol(g, cam, F, q, t) {
    if (cam.z > P + .1) return; const x = F.X(bw * .66 - q * .9), y = Math.round(H * .42 + Math.sin(q * .3) * 3), d = (SOBRE - cam.y) * P * PARA; let f = liso(140, 128, cam.y) * (1 - liso(20, 8, cam.y)); if (f < .03) return; let livre = 0; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) livre += tampado(x - W / 2 - cam.x + RW / 2 + i * 4, y + d + j * 5) ? 0 : .04; f *= .10 + .90 * livre; const alto = cam.y + (H / 2 - y) / P; f *= liso(.45, 1.3, Math.abs(alto + .5 - Math.round((alto + .5) / 40) * 40)); f *= .88 + .12 * Math.sin(t * 9); luz(g, x, y, 46, '#ffd9a0', .70 * f); luz(g, x, y, 20, '#fff4d8', .9 * f); R(g, x - 2, y - 2, 5, 5, '#ffffff', f); for (const [i, j, l] of [[1, 0, 26], [0, 1, 34], [1, 1, 12], [1, -1, 12]]) for (let k = 3; k < l; k++) { const a = f * Math.pow(1 - k / l, 1.5); if (a < .05) break; R(g, x + i * k, y + j * k, 1, 1, '#fff6e0', a); R(g, x - i * k, y - j * k, 1, 1, '#fff6e0', a); }
  }
  function passaros(g, cam, t, q) { for (let i = 0; i < 9; i++) { const v = i < 5 ? 1 : -1, h = (i < 5 ? 134 : 62) + ((i * 7) % 5) * 1.3, x = i < 5 ? (q - 5.6) * 30 + i * 9 - 30 - (i % 2) * 4 : W - (q - 9.4) * 26 - i * 9 + 60, y = H / 2 - (h - cam.y) * P * .9 + Math.sin(t * 1.4 + i) * 2, a = Math.floor(t * 7 + i * .7) % 3; if (x < -8 || x > W + 8 || y < -8 || y > H) continue; const k = v > 0 ? '#1b2c48' : '#33465f'; R(g, x, y, 2, 1, k); for (const s of [-1, 1]) { R(g, x + (s > 0 ? 2 : -2), y - (a === 0 ? 1 : a === 1 ? 0 : -1), 2, 1, k); if (a !== 1) R(g, x + (s > 0 ? 4 : -3), y - (a === 0 ? 2 : -2), 1, 1, k); } } }

  // ---- a rua
  function rua(g, cam, F, t) {
    const y = F.yy(CHAO), s = F.s, k = s > 1.4 ? 2 : 1, m = F.X(bw / 2); if (F.yy(1) > H) return; const c = k === 2 ? chao2 : chao1, e = s / k, l = c.width * e; g.drawImage(c, Math.round(m - l / 2), Math.round(y - FUNDO * s), Math.round(l), Math.round(c.height * e));
    const T = s > 1.2 ? terreoG : terreo, kt = s > 1.2 ? 4 : 1, tw = T.width * s / kt; g.imageSmoothingEnabled = s > 1.2 && s < 4; g.drawImage(T, Math.round(m - tw / 2), F.yy(1), Math.round(tw), y - F.yy(1) + 1); g.imageSmoothingEnabled = false; if (y > H + 20) return;
    const Q = (c, x, b, kk) => { const q = s / kk; g.drawImage(c, Math.round(m + x * s), Math.round(y + b * s - c.height * q), Math.round(c.width * q), Math.round(c.height * q)); }, V = (x, b, w, h, cor, o) => R(g, m + x * s, y + b * s, Math.max(1, w * s), Math.max(1, h * s), cor, o);
    // jardineiras, árvores e postes da calçada da firma
    for (const d of [-1, 1]) { for (let i = 0; i < 2; i++) { const x = d * (30 + i * 13) - 5; V(x, 0, 11, 4, '#4b5561'); V(x, 0, 11, .8, '#8b97a3'); for (let j = 0; j < 3; j++) { V(x + j * 3.6, -3.4 + (j % 2), 3.6, 4, ['#25693f', '#2f7d47', '#1d5636'][(i + j) % 3]); V(x + j * 3.6 + .5, -3.4 + (j % 2), 2, 1, '#6fb04f'); } } for (let i = 0; i * 46 < W; i++) { const x = d * (bw / 2 + 8 + i * 46); V(x - 5, 5, 11, 2.4, '#3a2a20'); Q(arvores[k][(i + (d > 0 ? 1 : 0)) % 3], x - 13, 6.5, k); const lx = d * (bw / 2 + 31 + i * 46); V(lx, -30, 1.4, 38, '#1a2433'); V(lx, -30, .6, 38, '#51637c'); V(lx - 4, -31, 9, 1.4, '#1a2433'); V(lx - 4, -29.6, 3, .8, '#fff3cf'); V(lx + 2, -29.6, 3, .8, '#fff3cf'); } }
    // gente chegando pra trabalhar, toda igual, toda no mesmo passo
    const p = gente[k], passo = Math.floor(t * 5) % 2; for (let i = 0; i < 10; i++) { const d = i % 2 ? 1 : -1, u = (t * .040 + i * .1 + (i % 2) * .05) % 1, x = d * entre(Math.max(80, W / 2) + 16, 3, u), b = entre(9.5 - (i % 3) * 2, 1, liso(.72, 1, u)); if (u > .975) continue; V(x - 2.4, b - .6, 6, 1, '#4a5058', .45); Q(p[d > 0 ? 1 : 0][(passo + (i & 1)) & 1], x - 2.75, b, k); }
    // carros nas cores dos blocos
    const CORES = ['#ff6b57', '#ffc53d', '#34d399', '#4fb3ff', '#e9e3d2', '#3f5b86']; for (let i = 0; i < 6; i++) { const ida = i % 2 === 0, L = Math.max(260, W * 1.5), x = ((i * L / 3 + (ida ? 1 : -1) * t * (ida ? 34 : 28)) % L + L) % L - L / 2, b = ida ? 55 : 33; V(x - 14, b - 1, 30, 1.6, '#0b0e14', .55); Q(carro(k, CORES[i], ida), x - 15, b, k); }
  }
  let arvores;

  // ================= o andar do Bob: a sala tem fundo de verdade =================
  // o Bob e a mesa em 4×, pra ficarem nítidos enquanto a câmera chega
  let nitida, nk, nUlt = -1; function ampliada(art, t) { const n = Math.floor(t * 12); if (!nitida) { [nitida, nk] = tela(1008, 480); nk.imageSmoothingEnabled = false; } if (n !== nUlt) { nUlt = n; nk.clearRect(0, 0, 1008, 480); nk.drawImage(art, 0, 120, 252, 120, 0, 0, 1008, 480); } return nitida; }
  // cada camada encolhe conforme a distância; no fim, tudo cai certinho na grade de pontos
  function sala(g, cam, F, t) {
    const z = cam.z, v = liso(15.5, 21, z), a = F.yy(2), b = F.yy(1), X0 = F.X(0), X1 = F.X(bw), caixilho = () => { if (z < 60 && b > 0 && a < H) { g.globalAlpha = 1 - liso(50, 60, z); g.drawImage(faixa2, 0, 0, bw, P, X0, a, X1 - X0, b - a); g.globalAlpha = 1; } }; if (v <= 0) return caixilho();
    const Df = H / ZFIM / .82842, D = H / z / .82842, x0 = Math.max(0, X0), x1 = Math.min(W, X1), gh = b - a - grossa(z), cx = W / 2 + cam.x, esc = d => z * D / (D + d), Y = (h, d) => H / 2 - (h - cam.y) * esc(d), tam = (d, final) => esc(d) * final / (ZFIM * Df / (Df + d)), parado = z === ZFIM; g.save(); g.beginPath(); g.rect(x0, a, x1 - x0, gh); g.clip(); g.globalAlpha = v; g.imageSmoothingEnabled = !parado;
    // teto e piso em perspectiva
    const yp = Math.round(Y(1.97, 2.4)), yb = Math.round(Y(1.03, 2.4)); perspectiva(g, x0, x1, Math.max(a, 0), yp, yb, Math.min(H, a + gh), cam, D, cx);
    // parede do fundo e colegas: a mesma sala se repete, espelhada, até o fim do andar
    const art = Sala.camadas(t), camada = (l, d, r) => { const e = tam(d, 1), w = 252 * e, y = Math.round(H / 2 - (1.5 - cam.y) * esc(d) - r * e), h = Math.round(60 * e); for (let i = Math.floor((x0 - cx) / w - .5); i * w - w / 2 + cx < x1; i++) { const k0 = Math.round(cx + i * w - w / 2), k1 = Math.round(cx + (i + 1) * w - w / 2); g.save(); if (i & 1) { g.translate(k0 + k1, 0); g.scale(-1, 1); } g.drawImage(art, 0, l * 60, 252, 60, k0, y, k1 - k0, h); g.restore(); } return y + h; }; camada(0, 2.4, 30); const pe = camada(1, 1.45, 21.4); R(g, x0, pe, x1 - x0, Math.max(1, Math.round(z / 60)), '#1a241c', .55 * v); g.globalAlpha = v;
    // o fundo um pouco mais escuro: quem fica na frente é o Bob
    R(g, x0, a, x1 - x0, gh, '#10231c', .20 * v); g.globalAlpha = v; const perto = ampliada(art, t), um = (l, d) => { const e = tam(d, 2), y = H / 2 - (1.5 - cam.y) * esc(d) - 30 * e; g.drawImage(perto, 0, l * 240, 1008, 240, Math.round(cx - 126 * e), Math.round(y), Math.round(252 * e), Math.round(60 * e)); }; um(0, .66); um(1, .42); g.imageSmoothingEnabled = false;
    // o vidro: um resto de reflexo em cada janela e dois riscos de luz
    const o = (.24 * (1 - liso(22, 84, z)) + .05) * v, de = (SOBRE - cam.y) * P * PARA, sy = Math.max(0, Math.min(refl.height - gh, a + de)); g.globalAlpha = o; for (let c = 0; c < cols.length; c++) { const x = F.X(acc2[c]), w = Math.min(RW, F.X(acc2[c + 1]) - x); if (x + w < 0 || x > W) continue; g.globalAlpha = c === F.meioC ? o * .5 : o; g.drawImage(refl, Math.max(0, Math.min(RW - w, x - cx + RW / 2)), sy, w, gh, x, a, w, gh); } g.globalAlpha = 1;
    for (let j = 0; j < gh; j++) { const d = Math.round((gh - j) * .62), k = z / 60; R(g, cx - 66 * k + d, a + j, 9 * k, 1, '#ffffff', .07 * v); R(g, cx - 52 * k + d, a + j, 3 * k, 1, '#ffffff', .07 * v); } g.restore(); caixilho();
  }
  // teto com placas de luz e piso quadriculado, ponto a ponto
  let persp, pk, pChave = ''; function perspectiva(g, x0, x1, yt, yp, yb, fim, cam, D, cx) {
    const w = x1 - x0, h = fim - yt; if (w < 1 || h < 1) return; const chave = [x0, x1, yt, fim, cam.z.toFixed(2), cam.y.toFixed(3)].join(); if (chave !== pChave) { pChave = chave; if (!persp || persp.width !== w || persp.height !== h) [persp, pk] = tela(w, h); const im = pk.createImageData(w, h), d = im.data, z = cam.z; for (let y = 0; y < h; y++) { const Yp = y + yt + .5, dv = (H / 2 - Yp) / z, alto = cam.y + dv > 1.5, plano = alto ? 1.97 : 1.03, p = Math.max(0, (plano - cam.y - dv) * D / (dv || 1e-6)); if (Yp > yp + 1 && Yp < yb - 1) continue; const f = Math.abs(p / .95 + .15 - Math.round(p / .95 + .15)), claro = Math.max(.45, 1 - p * .16); for (let x = 0; x < w; x++) { const q = (x + x0 + .5 - cx) / z * (D + p) / D, fx = q / 1.05 - Math.round(q / 1.05), k = (y * w + x) * 4; let r, gg, b; if (alto) { if (Math.abs(fx) < .32 && f < .17) { r = 250; gg = 255; b = 232; } else { r = 104 * claro; gg = 119 * claro; b = 92 * claro; } } else { const c = (Math.floor(q / .7) + Math.floor(p / .7)) & 1; r = (c ? 84 : 72) * claro; gg = (c ? 97 : 84) * claro; b = (c ? 80 : 70) * claro; } d[k] = r; d[k + 1] = gg; d[k + 2] = b; d[k + 3] = 255; } } pk.putImageData(im, 0, 0); } g.drawImage(persp, x0, yt);
  }
  // a moldura de perto: aletas de metal, vigas, peitoril e a testeira com o quadrado da empresa
  const MH = [.27, 4.9]; function fazMoldura() {
    const w = bw * 4, h = Math.round((MH[1] - MH[0]) * 60), [c, g] = tela(w, h), y = a => Math.round((MH[1] - a) * 60);
    const viga = a => { const t = y(a + .085), n = 10; R(g, 0, t, w, n, '#1c222c'); R(g, 0, t, w, 1, '#93a0ae'); R(g, 0, t + 1, w, 2, '#3b4553'); R(g, 0, t + 3, w, 1, '#28303b'); R(g, 0, t + n - 2, w, 2, '#0a0d13'); };
    // cada aleta mostra a frente clara e o lado virado pro centro, que aparece mais nas pontas
    const aleta = (u, a, b) => { const k = Math.round(u * 4), d = k - w / 2, l = Math.min(7, 1 + Math.round(Math.abs(d) / 44)), t = y(a), n = y(b) - t, F = ['#91a1b5', '#66768b', '#59687c', '#4b596c', '#3a4657']; F.forEach((q, i) => R(g, d < 0 ? k - 3 + i : k - 2 + i, t, 1, n, q)); R(g, d < 0 ? k + 2 : k - 2 - l, t, l, n, '#0c111a'); R(g, d < 0 ? k + 2 : k - 3, t, 1, n, '#1b2330'); };
    viga(4); viga(3); for (const u of acc) aleta(u, MH[1], 2.08); for (const u of acc2) aleta(u, 1.915, 1.085); viga(2); viga(1); R(g, 0, y(1.085) - 1, w, 1, '#c3ccd4'); g.save(); g.beginPath(); g.rect(0, y(1.085) - 1, w, h); g.clip(); luz(g, w / 2, y(1.085) + 6, 90, '#cfe0a8', .16); g.restore();
    tons(g, 0, y(.915), w, h - y(.915), ['#060a14', '#0b1322', '#121d33', '#1b2a47', '#27395c'], (X, Y) => 3.4 - Y * .062 + (acaso(X >> 3, Y, 5) - .5) * .25); for (const u of acc) { R(g, u * 4 - 1, y(.915), 1, h, '#04070e'); R(g, u * 4, y(.915), 1, h, '#34486c'); }
    const m = w / 2 - 7, k = y(.867); marca(g, m + 1, k + 1, 14, '#04070e'); marca(g, m, k, 14, '#cfc7b0'); R(g, m, k, 14, 1, '#f3ecd8'); R(g, m, k + 13, 14, 1, '#8d8672');
    const [d, e] = tela(w * 2, h * 2); e.imageSmoothingEnabled = false; e.drawImage(c, 0, 0, w * 2, h * 2); return d;
  }
  function perto(g, cam) { const z = cam.z, v = liso(43, 54, z); if (v <= 0) return; if (!moldura || moldura.width !== bw * 8) moldura = fazMoldura(); const e = z / 120, w = moldura.width * e; g.globalAlpha = v; g.imageSmoothingEnabled = z !== ZFIM; g.drawImage(moldura, Math.round(W / 2 + cam.x - w / 2), Math.round(H / 2 - (MH[1] - cam.y) * z), Math.round(w), Math.round(moldura.height * e)); g.globalAlpha = 1; g.imageSmoothingEnabled = false; }
  // cantoneiras douradas em volta da janela dele, enquanto a câmera procura
  function mira(g, cam, F, t) { const o = liso(16, 6, cam.y) * (1 - liso(20, 34, cam.z)); if (o <= 0) return; const c = F.meioC, s = F.s, x = F.X(acc2[c]) - 2 * s, w = F.X(acc2[c + 1]) - F.X(acc2[c]) + 3 * s, y = F.yy(2) - 2 * s, h = P * s + 2 * s, e = Math.max(1, Math.round(s)), l = 6 * s, r = Math.round((1 - liso(16, 6, cam.y)) * 14); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = i ? x + w + r : x - r, Y = j ? y + h + r : y - r; R(g, i ? X - l : X, Y - (j ? e : 0), l, e, '#ffc53d', o); R(g, X - (i ? e : 0), j ? Y - l : Y, e, l, '#ffc53d', o); } }

  function pinta(g, q, t) {
    const cam = camera(q); g.imageSmoothingEnabled = false; arvores = arvores || { 1: [1, 2, 3].map(i => arvore(1, i * 7)), 2: [1, 2, 3].map(i => arvore(2, i * 7)) }; fundo(g, cam, t); if (cam.z < P + 1) ceuNuvens(g, cam, t, false);
    const F = fachada(g, cam, t); topo(g, F, t); sol(g, cam, F, q, t); gondola(g, F, t); rua(g, cam, F, t); sala(g, cam, F, t); perto(g, cam); mira(g, cam, F, t); if (cam.z < P + 1) { passaros(g, cam, t, q); ceuNuvens(g, cam, t, true); } const n = Math.exp(-Math.pow((cam.y - 151) / 5.5, 2)) * .34; if (n > .02) R(g, 0, 0, W, H, '#e8f1f5', Math.round(n * 24) / 24); g.drawImage(borda, 0, 0); return cam;
  }
  return { prepara, camera, pinta, DURA };
})();
