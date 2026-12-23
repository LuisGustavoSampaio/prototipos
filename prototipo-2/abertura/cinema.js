// ---------- O que todas as cenas da abertura usam: blocos do jogo, chuva, poeira, vinheta e a prensa que fecha a tela ----------
const Cinema = (() => {
  const { mix, tela, R, acaso, veu, zebra, memo } = Px;
  const calmo = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // as mesmas cores do jogo: plástico, metal, vidro e papel
  const COR = (typeof Regras !== 'undefined' ? Regras.MAT.map(m => m.cor) : ['#e5513f', '#f0b52c', '#2fae78', '#3f8bd8', '#8b5fd3']);

  // ---- os blocos de 12×12, com a mesma textura das peças do jogo
  const bloco = memo(i => {
    const [c, g] = tela(12, 12), r = (x, y, w, h, k) => R(g, x, y, w, h, k), cor = COR[i], cl = mix(cor, '#ffffff', .42), md = mix(cor, '#ffffff', .2), es = mix(cor, '#000000', .36);
    r(0, 0, 12, 12, cor); r(0, 0, 12, 1, cl); r(0, 0, 1, 12, cl); r(0, 11, 12, 1, es); r(11, 0, 1, 12, es);
    if (i === 0) { r(5, 2, 2, 1, '#ffffff'); r(5, 3, 2, 1, cl); r(4, 4, 4, 6, cl); r(4, 6, 4, 2, es); r(7, 4, 1, 6, md); r(4, 4, 1, 2, '#ffffff'); }
    if (i === 1) { for (let y = 3; y < 10; y += 2) r(2, y, 8, 1, es); for (let y = 2; y < 10; y += 2) r(2, y, 8, 1, cl); for (const [x, y] of [[1, 1], [10, 1], [1, 10], [10, 10]]) r(x, y, 1, 1, '#7a5410'); }
    if (i === 2) { r(2, 2, 8, 8, md); for (let k = 0; k < 5; k++) { r(3 + k, 7 - k, 1, 1, '#ffffff'); r(5 + k, 9 - k, 1, 1, cl); } r(2, 9, 2, 1, es); r(8, 2, 2, 1, '#ffffff'); }
    if (i === 3) { for (let y = 2; y < 11; y += 3) { r(1, y, 10, 2, md); r(1, y, 10, 1, cl); r(1, y + 2, 10, 1, es); } r(5, 0, 2, 12, '#f1ead6'); r(6, 0, 1, 12, '#c9bd9e'); }
    return c;
  });
  // um bloco do mundo, com tampo por cima, pra parecer pesado: ocupa w×w e mais 3 de tampo
  const cubo = memo((i, w = 14) => { const [c, g] = tela(w, w + 3), cor = COR[i]; g.drawImage(bloco(i), 0, 0, 12, 12, 1, 4, w - 2, w - 2); R(g, 0, 3, w, 1, mix(cor, '#ffffff', .45)); R(g, 0, 0, w, 3, mix(cor, '#ffffff', .28)); R(g, 1, 0, w - 2, 1, mix(cor, '#ffffff', .55)); R(g, 0, 3, 1, w, mix(cor, '#ffffff', .3)); R(g, w - 1, 3, 1, w, mix(cor, '#000000', .42)); R(g, 0, w + 2, w, 1, mix(cor, '#000000', .5)); return c; });

  // ---- clima
  // chuva: riscos inclinados. A mesma gota cai sempre na mesma coluna, então não pisca
  function chuva(g, t, w, h, n, cor, a, vel = 260, incl = .16, tam = 5, semente = 0) { g.fillStyle = cor; for (let i = 0; i < n; i++) { const v = vel * (.8 + acaso(i, 2, semente) * .4), c = h + 40, y = (acaso(i, 1, semente) * c + t * v) % c - 20, x = ((acaso(i, 3, semente) * (w + 60) - y * incl) % (w + 60) + w + 60) % (w + 60) - 30, l = tam + acaso(i, 4, semente) * 3; g.globalAlpha = a * (.5 + acaso(i, 5, semente) * .5); for (let j = 0; j < l; j += 2) g.fillRect(Math.round(x - j * incl), Math.round(y + j), 1, 2); } g.globalAlpha = 1; }
  // respingos em cima de uma superfície
  function respingos(g, t, x, y, w, n, cor, semente = 0) { for (let i = 0; i < n; i++) { const c = .5 + acaso(i, 1, semente) * .5, k = Math.floor(t / c + acaso(i, 2, semente)), f = (t / c + acaso(i, 2, semente)) % 1; if (f > .42) continue; const p = x + acaso(i, k, semente + 3) * w, a = f / .42; R(g, p - 1 - a * 2, y - Math.sin(a * 3.14) * 3, 1, 1, cor, .8 * (1 - a)); R(g, p + 1 + a * 2, y - Math.sin(a * 3.14) * 3, 1, 1, cor, .8 * (1 - a)); if (a < .3) R(g, p, y - 1, 1, 1, cor, .9); } }
  // poeira parada no ar, brilhando na luz
  function poeira(g, t, x, y, w, h, n, cor, a = .5, semente = 0) { for (let i = 0; i < n; i++) { const px = x + ((acaso(i, 1, semente) * w + t * (2 + acaso(i, 2, semente) * 5)) % w), py = y + (((acaso(i, 3, semente) * h - t * (1 + acaso(i, 4, semente) * 3)) % h) + h) % h; R(g, px, py, 1, 1, cor, a * (.25 + .75 * Math.abs(Math.sin(t * .8 + i * 1.7)))); } }

  // ---- moldura e passagens
  const guarda = memo((w, h) => veu(w, h, '#05070b', (x, y) => { const r = Math.hypot((x / w - .5) * 1.6, (y / h - .5) * 1.7); return Math.max(0, r - .62) * .95; }, 10));
  const vinheta = (g, a = 1) => { g.globalAlpha = a; g.drawImage(guarda(g.canvas.width, g.canvas.height), 0, 0); g.globalAlpha = 1; };
  // escurece em degraus, como tela antiga
  const cobre = (g, a, cor = '#05070b') => { if (a > 0) R(g, 0, 0, g.canvas.width, g.canvas.height, cor, Math.ceil(Math.min(1, a) * 8) / 8); };
  // a prensa: duas placas zebradas. k = 0 aberta, k = 1 fechada no meio da tela
  function prensa(g, k) { if (k <= 0) return; const w = g.canvas.width, h = g.canvas.height, m = Math.ceil(h / 2), y = Math.round(m * k), b = 14;
    for (const lado of [-1, 1]) { const y0 = lado < 0 ? y - m : h - y; R(g, 0, y0, w, m, '#4c5a5e'); for (let j = 0; j < m; j += 1) if (j % 22 === 0) { R(g, 0, y0 + j, w, 1, '#5f7075'); R(g, 0, y0 + j + 1, w, 1, '#39454a'); } for (let x = 10; x < w; x += 34) for (let j = 11; j < m; j += 22) { R(g, x, y0 + j, 3, 3, '#2c363a'); R(g, x, y0 + j, 2, 1, '#8fa3a8'); } const f = lado < 0 ? y0 + m - b : y0; zebra(g, 0, f, w, b, 0, '#ffcb3d', '#1d1a1c', 16); R(g, 0, lado < 0 ? f - 1 : f + b, w, 1, '#1d1a1c'); R(g, 0, lado < 0 ? f - 2 : f + b + 1, w, 1, '#8fa3a8'); R(g, 0, lado < 0 ? y0 + m - 1 : y0, w, 1, '#0b0f11'); } }
  // a câmera chega perto: (x, y) é o centro do close e cai na altura ay da tela. lx e ly: o tamanho do desenho, pra não mostrar fora dele
  function perto(g, e, x, y, ay, lx, ly, f) { const w = g.canvas.width / e, h = g.canvas.height / e, tx = Math.max(0, Math.min(lx - w, x - w / 2)), ty = Math.max(0, Math.min(ly - h, y - h * ay)); g.save(); g.scale(e, e); g.translate(-Math.round(tx), -Math.round(ty)); f(); g.restore(); }
  return { calmo, COR, bloco, cubo, chuva, respingos, poeira, vinheta, cobre, prensa, perto };
})();
