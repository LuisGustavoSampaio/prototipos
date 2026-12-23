// ---------- Cena 5: o galpão gigante. Perspectiva de verdade, desenhada em blocos: tudo tem x, y, z em metros ----------
const Galpao = (() => {
  const { hx, mix, bay, tela, R, sorte, acaso, liso, entre, tons, luz, linha, poli, escreve, poe, zebra, tremor } = Px;
  const L = 15, ALTO = 15, FUNDO = 74, VAO = 9;               // meia largura, altura, comprimento e distância entre as colunas
  const TOM = ['#0b0810', '#17101a', '#291b20', '#432b27', '#64412f', '#8c5e3b', '#bb8248', '#e3ad60', '#ffdc98', '#fff3cf'].map(hx), NEVOA = '#c98d50';
  const LAMPADAS = [10, 19, 28, 37, 46, 55];                  // a que distância fica cada fileira de luz

  // ---- a câmera. px, py: onde um ponto do mundo cai na tela
  const lente = (w, h, X, Y, Z, f, hy) => ({ w, h, X, Y, Z, f, hy, cx: w / 2, s: z => f / Math.max(.05, z - Z), px(x, z) { return this.cx + (x - X) * this.s(z); }, py(y, z) { return this.hy - (y - Y) * this.s(z); } });
  const nevoa = z => Math.max(0, Math.min(.82, (z - 8) / 78));
  const cor = (c, z, cam, luzes) => { let v = 1 - .62 * (1 - claridade(z, luzes)); c = mix('#0b0810', c, v); return mix(c, NEVOA, nevoa(z - cam.Z) * (.35 + .5 * claridade(z, luzes))); };
  // o quanto as lâmpadas clareiam aquele pedaço do galpão
  const claridade = (z, luzes) => { let v = .26; LAMPADAS.forEach((l, i) => { v += (luzes[i] || 0) * Math.exp(-Math.pow((z - l) / 6.5, 2)) * .62; }); return Math.min(1, v); };

  // ---- o casco: chão, paredes, teto e a janelona do fundo, ponto a ponto
  function casco(g, cam, luzes) {
    const { w, h, X, Y, Z, f, hy, cx } = cam, im = g.createImageData(w, h), d = im.data, cl = new Float32Array(200); for (let i = 0; i < 200; i++) cl[i] = claridade(i * .5, luzes);
    for (let y = 0, k = 0; y < h; y++) { const dy = (hy - y - .5) / f, tv = dy < 0 ? -Y / dy : dy > 0 ? (ALTO - Y) / dy : 1e9; for (let x = 0; x < w; x++, k += 4) {
      const dx = (x + .5 - cx) / f, tp = dx < 0 ? (-L - X) / dx : dx > 0 ? (L - X) / dx : 1e9, tf = FUNDO - Z, t = Math.min(tv, tp, tf), wx = X + dx * t, wy = Y + dy * t, wz = Z + t, l = cl[Math.max(0, Math.min(199, (wz * 2) | 0))], nv = Math.max(0, Math.min(1, (wz - 6) / 72)); let v;
      if (t === tf) { // janelona: vidro em quadros, com o sol atrás
        const jx = Math.abs(wx) < 10.5 && wy > 2.2 && wy < 12.6, qx = ((wx + 60) % 2.1) < .22, qy = ((wy + 60) % 1.7) < .2; v = jx ? (qx || qy ? 5.6 : 8.6 - Math.hypot(wx * .10, (wy - 7) * .12)) : 4.6; }
      else if (t === tv && dy < 0) { // chão de cimento, com junta, mancha de óleo e reflexo do fundo
        const jz = ((wz + 90) % 4.5) < .09 + wz * .004, jj = Math.abs(((wx + 60) % 5) - 2.5) < .035 + wz * .002; v = 1.3 + l * 2.9 + nv * 2.9 + Math.exp(-wx * wx / 22) * nv * 2.2; if (jz || jj) v -= .8; const m = Math.sin(wx * .9 + Math.sin(wz * .6) * 1.4) * Math.sin(wz * .37 + wx * .2); if (m > .55) v -= .7; const sol = (wz + 90 - wx * .16) % VAO; if (sol > 2.2 && sol < 4.6 && wx > .4 && wx < 7.2) v += 1.5 * (1 - nv * .5); if (Math.abs(Math.abs(wx) - 4.2) < .11 + wz * .002) v += 1.2; }
      else if (t === tp) { // paredes de chapa, com janelas altas
        const on = ((wz + 90) % .8) < .22, j = wy > 8.4 && wy < 11.6 && ((wz + 92) % VAO) > 2 && ((wz + 92) % VAO) < 7.4; v = .75 + l * 2.3 + nv * 2.8 - (wy > 11.6 ? .7 : 0) + (on ? .35 : 0); if (j) { const q = ((wz + 90) % 1.35) < .16 || ((wy + 90) % 1.05) < .12; v = q ? v - .4 : dx > 0 ? 3.4 + nv * 2.6 : 5.4 + nv * 2; } if (wy < 1.5) v -= .5; }
      else { const on = ((wx + 60) % 1) < .2, tr = ((wz + 90) % VAO); v = .45 + l * 1.25 + nv * 2.9 + (on ? .3 : 0); if (wx < -5 && wx > -8.6 && tr > 1.4 && tr < 6.4) v = 6.2 + nv * 1.6 - (((wz + 90) % 1.25) < .15 ? 2 : 0); }
      v = Math.max(0, Math.min(9, v)); const i = Math.min(9, (v | 0) + (v % 1 > bay(x, y) ? 1 : 0)), c = TOM[i]; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; } }
    g.putImageData(im, 0, 0);
  }

  // ---- caixa: frente, um lado e o tampo. É com ela que se faz quase tudo aqui
  function caixa(g, cam, x0, x1, y0, y1, z0, z1, c, luzes, enfeite) {
    if (z0 - cam.Z < .7) return; const f = cor(c, z0, cam, luzes), ax = cam.px(x0, z0), bx = cam.px(x1, z0), ay = cam.py(y1, z0), by = cam.py(y0, z0); if (bx < -30 || ax > cam.w + 30) return;
    if (z1 > z0) { const cx1 = x1 < cam.X ? x1 : x0 > cam.X ? x0 : null; if (cx1 !== null) { const a = cam.px(cx1, z0), b = cam.px(cx1, z1); poli(g, [[a, cam.py(y1, z0)], [b, cam.py(y1, z1)], [b, cam.py(y0, z1)], [a, cam.py(y0, z0)]], mix(f, x1 < cam.X ? '#ffcf8a' : '#0b0810', x1 < cam.X ? .12 : .38)); } if (y1 < cam.Y) poli(g, [[ax, ay], [bx, ay], [cam.px(x1, z1), cam.py(y1, z1)], [cam.px(x0, z1), cam.py(y1, z1)]], mix(f, '#ffe2a8', .3)); }
    const X = Math.round(ax), Y = Math.round(ay), w = Math.max(1, Math.round(bx) - X), h = Math.max(1, Math.round(by) - Y); R(g, X, Y, w, h, f); if (enfeite) enfeite(X, Y, w, h, f); return f;
  }
  // fardo prensado: cor do material, brilho em cima e as cintas
  function fardo(g, cam, x, y, z, m, luzes, t = 1.25) { const c = mix(Cinema.COR[m], '#4a3428', .28); caixa(g, cam, x, x + t, y, y + t, z, z + t, c, luzes, (X, Y, w, h, f) => { if (w > 3) { R(g, X, Y, w, 1, mix(f, '#ffffff', .35)); R(g, X, Y + h - 1, w, 1, mix(f, '#000000', .4)); R(g, X + w - 1, Y, 1, h, mix(f, '#000000', .3)); } if (w > 6) { R(g, X + Math.round(w * .27), Y, 1, h, mix(f, '#000000', .42)); R(g, X + Math.round(w * .7), Y, 1, h, mix(f, '#000000', .42)); } if (w > 9) for (let i = 0; i < w; i += 3) R(g, X + i, Y + 2 + ((i * 7 + m) % Math.max(1, h - 4)), 2, 1, mix(f, i % 2 ? '#ffffff' : '#000000', .2)); }); }
  // máquina parada, coberta com lona: o futuro da fábrica
  function lona(g, cam, x, z, l, a, luzes, k) { const c = cor('#6b6f73', z, cam, luzes), e = mix(c, '#0b0810', .4), b = mix(c, '#ffe2a8', .32), x0 = cam.px(x, z), x1 = cam.px(x + l, z), y0 = cam.py(0, z), s = cam.s(z), n = Math.round(x1 - x0); if (z - cam.Z < 1) return; for (let i = 0; i < n; i++) { const u = i / n, topo = k === 0 ? (u > .2 && u < .5 ? 1 : .72) : k === 1 ? .7 + .3 * Math.sin(u * 3.14) : (u > .55 ? 1 : .62), h = Math.round((a * topo - Math.abs(Math.sin(u * 16)) * .12) * s), d = Math.sin(u * 21 + k * 2); R(g, x0 + i, y0 - h, 1, h, d > .55 ? e : d < -.5 ? b : c); R(g, x0 + i, y0 - h, 1, 1, b); } if (s > 4) for (const p of [.38, .7]) linha(g, x0, y0 - a * s * p * .7, x1, y0 - a * s * p * .74, mix('#a5743c', '#0b0810', .3)); }

  // ---- o que mora no galpão, do fundo pra frente
  const PILHAS = (() => { const q = sorte(19), p = []; for (const [z, lado, n, a] of [[60, -1, 6, 5], [58, 1, 5, 6], [50, -1, 6, 6], [47, 1, 6, 4], [41, -1, 5, 5], [38, 1, 6, 6], [32, -1, 6, 5], [23, -1, 6, 4], [14.5, -1, 5, 3]]) for (let j = 0; j < a; j++) for (let i = 0; i < n - (j >> 1); i++) if (q() > j * .07) p.push([lado < 0 ? -14 + i * 1.3 + (j & 1) * .3 : 13 - i * 1.3 - (j & 1) * .3, j * 1.25, z, q() * 4 | 0]); return p; })();
  // o monte de lixo é pintado uma vez por tamanho e depois só muda de lugar
  const montes = new Map(); function monte(g, cam, z, x0, x1, a, s, luzes) {
    const e = Math.round(cam.s(z) * 5) / 5, l = Math.max(4, Math.round((x1 - x0) * e)), alto = Math.ceil((a + .5) * e), luzM = Math.round(claridade(z, luzes) * 10), k = [s, l, alto, luzM].join(); let c = montes.get(k);
    if (!c) { let q; [c, q] = tela(l, alto); const T = [...Cinema.COR.slice(0, 4), '#5d4438', '#463229', '#33241f'].map(t => [cor(t, z, cam, luzes), cor(mix(t, '#ffd690', .35), z, cam, luzes)]); for (let x = 0; x < l; x++) { const u = x / l, h = Math.round((Math.sin(Math.pow(u, .8) * 3.14) * a + Math.sin(u * 23 + s) * .3 + Math.sin(u * 51 + s) * .16) * e); for (let j = 0; j < h; j++) { const v = acaso(x >> 1, j >> 1, s), t = v > .9 ? acaso(x >> 1, j >> 1, s + 1) * 4 | 0 : v > .6 ? 4 : v > .3 ? 5 : 6; q.fillStyle = T[t][j > h - 3 ? 1 : 0]; q.fillRect(x, alto - j - 1, 1, 1); } } if (montes.size > 40) montes.clear(); montes.set(k, c); }
    poe(g, c, cam.px(x0, z), cam.py(0, z) - alto);
  }
  function coluna(g, cam, x, z, luzes) { caixa(g, cam, x - .32, x + .32, 0, ALTO, z, z + .5, '#6a4a3a', luzes, (X, Y, w, h, f) => { if (w > 3) { R(g, X, Y, 1, h, mix(f, '#ffd9a0', .4)); R(g, X + w - 1, Y, 1, h, mix(f, '#000000', .4)); } const y = cam.py(2.2, z), s = cam.s(z); if (w > 2) zebra(g, X, y, w, Math.round(2.2 * s), 0, cor('#e0b03a', z, cam, luzes), cor('#241c1c', z, cam, luzes), 8); }); }
  function trelica(g, cam, z, luzes) { const c = cor('#5b4338', z, cam, luzes), y0 = cam.py(12.4, z), y1 = cam.py(ALTO - .2, z), a = cam.px(-L, z), b = cam.px(L, z), e = Math.max(1, Math.round(cam.s(z) * .16)); R(g, a, y0, b - a, e, c); R(g, a, y0, b - a, 1, mix(c, '#ffd9a0', .3)); R(g, a, y1, b - a, e, c); const n = 10; for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + .5) / n, r = a + (b - a) * (i + 1) / n; linha(g, p, y0, q, y1, c); linha(g, q, y1, r, y0, c); } }

  // tudo que não se mexe. As luzes mudam a cor de tudo, então o fundo é refeito quando uma acende
  function parado(g, cam, luzes, o = {}) {
    casco(g, cam, luzes); for (let i = 8; i >= 0; i--) {
      const z = 6 + i * VAO; if (z - cam.Z < 1) continue; trelica(g, cam, z, luzes); for (const [x, y, pz, m] of PILHAS) if (pz >= z && pz < z + VAO) fardo(g, cam, x, y, pz, m, luzes);
      if (i === 5) monte(g, cam, 52, 3, 14, 5.4, 3, luzes); if (i === 3) monte(g, cam, 34, 6, 15, 6, 7, luzes); if (i === 4) lona(g, cam, -5, 45, 5.5, 5, luzes, 0); if (i === 2) { lona(g, cam, 6.4, 25, 7, 5.2, luzes, 1); } if (i === 3) lona(g, cam, -7.4, 35, 5, 6, luzes, 2); if (i === 1) lona(g, cam, 7.6, 16, 6.4, 4.4, luzes, 2);
      if (i === 3 && !o.semPrensa) prensa(g, cam, 0, 36, luzes, 0); if (i === 1 && !o.semPatio) patio(g, cam, luzes); for (const x of [-9.4, 9.4]) coluna(g, cam, x, z, luzes);
    }
  }
  // o pátio de 8 por 8, pintado no chão: é aqui que o Bob vai trabalhar
  function patio(g, cam, luzes) { const z0 = 14, t = 1.05, x0 = -4 * t, a = cor('#ffcb3d', 16, cam, luzes), b = cor('#e9dfc4', 16, cam, luzes); for (let i = 0; i <= 8; i++) { const c = i % 8 ? b : a; linha(g, cam.px(x0 + i * t, z0), cam.py(0, z0), cam.px(x0 + i * t, z0 + 8 * t), cam.py(0, z0 + 8 * t), c, i % 8 ? .4 : 1); R(g, cam.px(x0, z0 + i * t), cam.py(0, z0 + i * t), (8 * t) * cam.s(z0 + i * t), 1, c, i % 8 ? .4 : 1); } }
  // a única máquina que ainda funciona
  function prensa(g, cam, x, z, luzes, desce) { const A = '#9a6a48', V = '#c9473d'; caixa(g, cam, x - 3, x - 2.2, 0, 7, z, z + 1.4, A, luzes); caixa(g, cam, x + 2.2, x + 3, 0, 7, z, z + 1.4, A, luzes); caixa(g, cam, x - 3.4, x + 3.4, 6.6, 8, z - .1, z + 1.5, A, luzes, (X, Y, w, h, f) => { R(g, X, Y, w, 1, mix(f, '#ffe2a8', .5)); if (h > 5) zebra(g, X, Y + h - 3, w, 3, 0, cor('#ffcb3d', z, cam, luzes), cor('#241c1c', z, cam, luzes), 6); }); const y = entre(4.2, 1.4, desce); caixa(g, cam, x - .4, x + .4, y + .9, 6.6, z + .3, z + .6, '#c3ccd0', luzes); caixa(g, cam, x - 2.1, x + 2.1, y, y + 1, z + .1, z + 1.2, V, luzes); caixa(g, cam, x - 3.4, x + 3.4, 0, .9, z - .1, z + 1.5, '#5b5f63', luzes); }

  // ---- o que se mexe: lâmpadas, esteira alta com blocos, fachos de sol e poeira
  function lampadas(g, cam, luzes) { for (let i = LAMPADAS.length - 1; i >= 0; i--) { const z = LAMPADAS[i], v = luzes[i] || 0, s = cam.s(z); if (z - cam.Z < 2) continue; for (const x of [-4.6, 4.6]) { const X = cam.px(x, z), y = cam.py(10, z), l = Math.max(2, 1.5 * s); R(g, X, cam.py(ALTO, z), 1, y - cam.py(ALTO, z), '#1a1216', .8); R(g, X - l / 2, y - Math.max(1, .5 * s), l, Math.max(1, .5 * s), cor('#3f5a56', z, cam, luzes)); if (v > 0) { R(g, X - l / 2, y, l, Math.max(1, .24 * s), '#fff6d8', v); luz(g, X, y, Math.max(4, 2.5 * s), '#ffd48a', .62, v * (1 - i * .1)); poli(g, [[X - l * .5, y + 1], [X + l * .5, y + 1], [X + 3.4 * s, cam.py(0, z)], [X - 3.4 * s, cam.py(0, z)]], '#ffdf9a', .055 * v); } } } }
  function fachos(g, cam, a, vida) { g.globalCompositeOperation = 'lighter'; for (let i = 4; i >= 0; i--) { const z = 10 + i * VAO, v = a * (.7 + .3 * Math.sin(vida * .5 + i * 1.4)) * (.15 - .022 * i); if (z - cam.Z < 3) continue; poli(g, [[cam.px(-8.6, z), cam.py(ALTO, z)], [cam.px(-5, z), cam.py(ALTO, z)], [cam.px(6.6, z), cam.py(0, z)], [cam.px(1.4, z), cam.py(0, z)]], '#a86c34', v); poli(g, [[cam.px(-7.6, z), cam.py(ALTO, z)], [cam.px(-6.2, z), cam.py(ALTO, z)], [cam.px(5, z), cam.py(0, z)], [cam.px(2.9, z), cam.py(0, z)]], '#c98544', v * .7); } g.globalCompositeOperation = 'source-over'; }
  function esteira(g, cam, luzes, vida, anda) { const z = 30, y = 6.2, a = cam.px(-L, z), b = cam.px(L, z), Y = cam.py(y, z), s = cam.s(z), e = Math.max(2, Math.round(.5 * s)), c = cor('#4f565a', z, cam, luzes); for (let x = -13; x < 14; x += 5.2) { R(g, cam.px(x, z), Y, Math.max(1, .24 * s), cam.py(0, z) - Y, cor('#453730', z, cam, luzes)); linha(g, cam.px(x, z), Y + 1.6 * s, cam.px(x + 1.6, z), Y, cor('#453730', z, cam, luzes)); } for (let i = 0; i < 9; i++) { const p = ((i * 3.4 + vida * 1.5 * anda) % 30.6) - 15.3, m = (i * 3 + 1) % 4, l = 1.15 * s, X = cam.px(p, z); R(g, X, Y - l, l, l, cor(Cinema.COR[m], z, cam, luzes)); R(g, X, Y - l, l, 1, cor(mix(Cinema.COR[m], '#ffffff', .4), z, cam, luzes)); } R(g, a, Y, b - a, e, c); R(g, a, Y, b - a, 1, mix(c, '#ffe2a8', .45)); for (let x = -15; x < 15; x += 1.2) { const p = ((x + vida * 1.5 * anda + 15) % 30) - 15; R(g, cam.px(p, z), Y + e - 1, Math.max(1, .3 * s), 1, mix(c, '#000000', .5)); } }

  // ================= a cena =================
  let W = 0, H = 0, fundo, fk, chave = '', porta, ritmo = 14;
  function prepara(w, h) { if (w === W && h === H) return; W = w; H = h; [fundo, fk] = tela(w, h); chave = ''; porta = null; }
  const ABRE = [.75, 2.15], ACENDE = [2.45, 2.83, 3.21, 3.59, 3.97, 4.35], QUEIMA = 7.05, FALA1 = 4.75, FALA2 = 7.75, FIM = 10.1;
  function luzesEm(u) { return ACENDE.map((t, i) => { if (u < t) return 0; if (i === 5) { if (u > QUEIMA) return 0; if (u > QUEIMA - .9) return Math.floor(u * 23) % 3 ? 1 : .15; } return u < t + .1 ? .55 : 1; }); }

  function pinta(g, u, vida) {
    const abre = Cinema.calmo ? (u > ABRE[0] ? 1 : 0) : liso(ABRE[0], ABRE[1], u), n = Cinema.calmo ? 0 : Math.floor(u * ritmo) / ritmo, Z = entre(-7, .5, liso(ABRE[0], FIM + 1.5, n)), luzes = luzesEm(u), cam = lente(W, H, 0, entre(7.6, 8.6, liso(1, FIM, n)), Z, Math.max(W * .5, H * .47), Math.round(H * .43));
    const [tx, ty] = Cinema.calmo ? [0, 0] : tremor(Math.min(...ACENDE.map(t => u >= t ? u - t : 9)), 1.6, .16); g.save(); g.translate(tx, ty);
    if (abre > 0) { const k = n + '|' + luzes.join(); if (k !== chave) { const t0 = performance.now(); chave = k; parado(fk, cam, luzes); const d = performance.now() - t0; ritmo = d > 60 ? 5 : d > 32 ? 8 : 14; } poe(g, fundo, 0, 0); esteira(g, cam, luzes, vida, luzes[2] ? 1 : 0); lampadas(g, cam, luzes); fachos(g, cam, 1, vida); Cinema.poeira(g, vida, 0, H * .12, W, H * .62, Math.round(W / 5), '#ffe2a8', .6, 4); if (u > QUEIMA && u < QUEIMA + .7) { const z = LAMPADAS[5]; for (let i = 0; i < 10; i++) { const d = u - QUEIMA, a = acaso(i, 1) * 6.28; R(g, cam.px(4.6, z) + Math.cos(a) * d * 22, cam.py(10, z) + Math.sin(a) * d * 12 + d * d * 46, 1, 1, '#fff0b8', 1 - d / .7); } } plataforma(g, u, vida, luzes); }
    if (abre < 1) sobe(g, abre, u); g.restore(); Cinema.vinheta(g);
  }
  // a passarela de onde os dois olham: pequenos, de costas
  function plataforma(g, u, vida, luzes) {
    const y = Math.round(H * .80), a = luzes.reduce((s, v) => s + v, 0) / 6; R(g, 0, y, W, H - y, '#0e0a10'); R(g, 0, y, W, 2, mix('#3a2c2c', '#c98d50', a * .6)); for (let x = (W >> 1) % 6; x < W; x += 6) R(g, x, y + 3, 1, 5, '#2a1f24'); zebra(g, 0, y + 9, W, 5, 0, mix('#4a3a1c', '#d8a530', .3 + a * .6), '#141014', 12); R(g, 0, y + 14, W, 1, '#2a1f24');
    const gr = mix('#4b3a34', '#e0a468', .25 + a * .6); for (let x = ((W >> 1) - 7) % 34; x < W; x += 34) { R(g, x, y - 19, 2, 19, mix(gr, '#000000', .35)); R(g, x, y - 19, 1, 19, gr); } for (const h of [19, 11]) { R(g, 0, y - h, W, 2, mix(gr, '#000000', .35)); R(g, 0, y - h, W, 1, gr); }
    const ox = (W >> 1) + 9, bx = (W >> 1) - 13, ab = Math.floor(vida * 5) % 2, fala = (u > FALA1 && u < FALA1 + 1.4) || (u > FALA2 && u < FALA2 + .9); R(g, bx - 7, y - 1, 13, 2, '#060408', .7); R(g, ox - 7, y - 1, 15, 2, '#060408', .7); poe(g, Elenco.miniCostas(), bx - 6, y - 12 - (u > ACENDE[0] && u < ACENDE[0] + .12 ? 2 : 0)); poe(g, Elenco.miniOsmar(0), ox - 7, y - 23 - (fala && Math.floor(u * 7) % 2 ? 1 : 0)); R(g, bx - 1 + (ab ? 1 : -1), y - 3, 1, 1, '#ffffff'); for (const [X, h, w] of [[bx - 6, 12, 13], [ox - 7, 23, 15]]) luz(g, X + w / 2, y - h, 9, '#ffb35a', .22 * a);
  }
  // o portão de enrolar: chapa ondulada que cobre a tela e sobe
  function sobe(g, k, u) {
    if (!porta) { const [c, q] = tela(W, H + 16); tons(q, 0, 0, W, H, ['#1d2124', '#30373b', '#495358', '#677378', '#8f9c9f', '#c3cccb'], (x, y) => { const o = y % 9; return 2.5 + (o === 0 ? 1.9 : o === 1 ? 1 : o === 8 ? -1.9 : o === 7 ? -1 : 0) - Math.abs(x - W * .42) / W * 1.5 + (acaso(x >> 3, y / 9 | 0, 7) > .92 ? -.7 : 0) + (acaso(x, y / 9 | 0, 8) > .97 ? .5 : 0); }); const e = W > 220 ? 2 : 1, yt = Math.round(H * .40); zebra(q, 0, yt - 13 * e, W, 5 * e, 0, '#e0b03a', '#1d1a1c', 12); zebra(q, 0, yt + 29 * e, W, 5 * e, 0, '#e0b03a', '#1d1a1c', 12); for (const [s, y] of [['ÁREA DE', 0], ['PRODUÇÃO', 14]]) { escreve(q, s, W / 2 + e, yt + y * e + e, '#1d2124', true, e, .5); escreve(q, s, W / 2, yt + y * e, '#f1ead6', true, e, .5); } R(q, 0, H, W, 9, '#23282b'); R(q, 0, H, W, 1, '#c3cccb'); zebra(q, 0, H + 2, W, 5, 0, '#e0b03a', '#1d1a1c', 12); R(q, 0, H + 9, W, 2, '#0b0d0e'); R(q, W / 2 - 9, H - 7, 18, 5, '#1d2124'); R(q, W / 2 - 9, H - 7, 18, 1, '#8f9c9f'); porta = c; }
    const y = -Math.round(k * (H + 16)) - 4 + (k > 0 && k < 1 ? Math.floor(u * 24) % 2 : 0); poe(g, porta, 0, y); if (k > 0) { const b = y + H + 11; for (let i = 0; i < 16; i++) R(g, 0, b + i, W, 1, '#0b0810', .5 * (1 - i / 16)); }
  }
  // uma vista pronta, pra aparecer na janela da recepção e no fundo do pátio
  function vista(w, h, o = {}) { const [c, g] = tela(w, h), luzes = o.luzes || [1, 1, 1, 0, 0, 0], cam = lente(w, h, o.X || 0, o.Y || 6, o.Z || -3, o.f || w * .6, o.hy === undefined ? h * .5 : o.hy); parado(g, cam, luzes, o); if (!o.semLampada) lampadas(g, cam, luzes); fachos(g, cam, .8, 1); c.cam = cam; c.luzes = luzes; return c; }
  return { prepara, pinta, vista, esteira, ABRE, ACENDE, QUEIMA, FALA1, FALA2, FIM };
})();
