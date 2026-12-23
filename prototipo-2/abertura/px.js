// ---------- Ferramentas de pixel art da abertura ----------
// A base é a mesma do protótipo 4 (blocos retos, degradê pontilhado, luz em degraus).
// Aqui entram também polígonos sem serrilha borrada, véus de sombra e o chão em perspectiva.
const Px = (() => {
  const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { a = hx(a); b = hx(b); return '#' + a.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (b[i] - v) * t))).toString(16).padStart(2, '0')).join(''); };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  const R = (g, x, y, w, h, c, a) => { if (a !== undefined) g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); if (a !== undefined) g.globalAlpha = 1; };

  // ---- acaso com semente: o cenário sai sempre igual
  const sorte = s => () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const acaso = (a, b, s = 0) => { let t = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(s | 0, 1274126177); t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };

  // ---- tempo e movimento
  const seg = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  const liso = (a, b, x) => { x = seg(a, b, x); return x * x * (3 - 2 * x); };
  const entre = (a, b, t) => a + (b - a) * t;
  const freia = x => 1 - Math.pow(1 - x, 3), arranca = x => x * x * x, arco = x => 4 * x * (1 - x);
  // passa do ponto e volta, como mola
  const mola = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.cos(x * 11);
  // treme e vai parando: d é há quanto tempo bateu
  const tremor = (d, forca, dura = .35) => d < 0 || d > dura ? [0, 0] : [Math.round(Math.sin(d * 91) * forca * (1 - d / dura)), Math.round(Math.cos(d * 77) * forca * (1 - d / dura))];

  // ---- cor e luz
  function degrade(g, x, y, w, h, cores, passos = 6) {
    x = Math.round(x); y = Math.round(y); w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    const pal = []; for (let i = 0; i < cores.length - 1; i++) for (let s = 0; s < passos; s++) pal.push(hx(mix(cores[i], cores[i + 1], s / passos))); pal.push(hx(cores[cores.length - 1]));
    const [t, k2] = tela(w, h), im = k2.createImageData(w, h), d = im.data;
    for (let j = 0; j < h; j++) { const v = j / Math.max(1, h - 1) * (pal.length - 1); for (let i = 0; i < w; i++) { const c = pal[Math.min(pal.length - 1, (v | 0) + ((v % 1) > bay(x + i, y + j) ? 1 : 0))], k = (j * w + i) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; } }
    k2.putImageData(im, 0, 0); g.drawImage(t, x, y);
  }
  // pinta ponto a ponto com uma rampa de cores: f devolve o tom (0 é a primeira cor) ou null pra deixar vazio
  function tons(g, x0, y0, w, h, rampa, f, seco) {
    const [t, k2] = tela(w, h), im = k2.createImageData(t.width, t.height), d = im.data, c = rampa.map(hx), n = c.length - 1; w = t.width; h = t.height;
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) { const v = f(x, y); if (v === null || v === undefined) continue; const q = Math.max(0, Math.min(n, v)), i = seco ? Math.round(q) : Math.min(n, (q | 0) + (q % 1 > bay(x + x0, y + y0) ? 1 : 0)); d[k] = c[i][0]; d[k + 1] = c[i][1]; d[k + 2] = c[i][2]; d[k + 3] = 255; }
    k2.putImageData(im, 0, 0); g.drawImage(t, Math.round(x0), Math.round(y0));
  }
  const figura = (w, h, rampa, f, seco) => { const [c, g] = tela(w, h); tons(g, 0, 0, w, h, rampa, f, seco); return c; };
  // véu: uma cor só, com transparência em degraus pontilhados. Serve pra sombra, neblina e vinheta
  function veu(w, h, cor, f, niveis = 8) {
    const [c, g] = tela(w, h), im = g.createImageData(c.width, c.height), d = im.data, [r, v, b] = hx(cor);
    for (let y = 0, k = 0; y < c.height; y++) for (let x = 0; x < c.width; x++, k += 4) { const a = Math.max(0, Math.min(1, f(x, y))) * niveis, q = Math.min(1, ((a | 0) + (a % 1 > bay(x, y) ? 1 : 0)) / niveis); d[k] = r; d[k + 1] = v; d[k + 2] = b; d[k + 3] = Math.round(q * 255); }
    g.putImageData(im, 0, 0); return c;
  }
  const guardados = {};
  function clarao(r, cor, forca = .6, niveis = 5) {
    const k = [r, cor, forca, niveis].join(); if (guardados[k]) return guardados[k]; const [c, g] = tela(r * 2 + 1, r * 2 + 1); g.fillStyle = cor;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y) / r; if (d >= 1) continue; const v = Math.pow(1 - d, 1.5) * niveis, q = ((v | 0) + ((v % 1) > bay(x + r, y + r) ? 1 : 0)) / niveis; if (!q) continue; g.globalAlpha = q * forca; g.fillRect(x + r, y + r, 1, 1); } return guardados[k] = c;
  }
  const luz = (g, x, y, r, cor, forca, a = 1) => { if (a <= 0) return; const c = clarao(Math.round(r), cor, forca); g.globalAlpha = Math.min(1, a); g.globalCompositeOperation = 'lighter'; g.drawImage(c, Math.round(x) - Math.round(r), Math.round(y) - Math.round(r)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };

  // ---- formas
  const linha = (g, x0, y0, x1, y1, c, a, l = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) R(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, l, l, c, a); };
  // polígono cheio, sem borda borrada: varre linha por linha
  function poli(g, pts, cor, a) {
    if (a !== undefined) g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = cor; let y0 = 1e9, y1 = -1e9; for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } y0 = Math.max(-900, Math.floor(y0)); y1 = Math.min(1800, Math.ceil(y1));
    for (let y = y0; y < y1; y++) { const c = y + .5, xs = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; if ((p[1] <= c) !== (q[1] <= c)) xs.push(p[0] + (c - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); } xs.sort((m, n) => m - n); for (let k = 0; k + 1 < xs.length; k += 2) { const l = Math.round(xs[k]), r = Math.round(xs[k + 1]); if (r > l) g.fillRect(l, y, r - l, 1); } }
    if (a !== undefined) g.globalAlpha = 1;
  }
  // disco e elipse em degraus
  const disco = (g, x, y, rx, ry, c, a) => { for (let j = -Math.ceil(ry); j <= ry; j++) { const w = Math.sqrt(Math.max(0, 1 - (j / ry) * (j / ry))) * rx; if (w > .3) R(g, x - w, y + j, w * 2 + 1, 1, c, a); } };
  // faixa zebrada de segurança
  function zebra(g, x, y, w, h, anda = 0, claro = '#ffcb3d', escuro = '#1d1a1c', passo = 12) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); R(g, x, y, w, h, escuro); g.fillStyle = claro; for (let j = 0; j < h; j++) { let i = ((((anda | 0) + j) % passo) + passo) % passo - passo; for (; i < w; i += passo) { const a = Math.max(0, i), b = Math.min(w, i + passo / 2); if (b > a) g.fillRect(x + a, y + j, b - a, 1); } } }

  // ---- letras: 5×7 pra títulos, 3×5 pra miudezas
  const G57 = { A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01111 10000 10000 10000 10000 10000 01111', D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000', G: '01111 10000 10000 10011 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001', I: '111 010 010 010 010 010 111', J: '00111 00010 00010 00010 00010 10010 01100', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111', M: '10001 11011 11011 10101 10101 10001 10001', N: '10001 11001 11001 10101 10011 10011 10001', O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001', Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111', 0: '01110 10001 10011 10101 11001 10001 01110', 1: '010 110 010 010 010 010 111', 2: '01110 10001 00001 00110 01000 10000 11111', 3: '11110 00001 00001 01110 00001 00001 11110', 4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110', 6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000', 8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100', '!': '1 1 1 1 1 0 1', '?': '01110 10001 00001 00110 00100 00000 00100', '+': '00000 00100 00100 11111 00100 00100 00000', '-': '000 000 000 111 000 000 000', '$': '00100 01111 10100 01110 00101 11110 00100', '.': '0 0 0 0 0 0 1', ',': '00 00 00 00 00 01 10', ':': '0 0 1 0 0 1 0', ' ': '000 000 000 000 000 000 000' };
  const G35 = { A: '010 101 111 101 101', B: '110 101 110 101 110', C: '011 100 100 100 011', D: '110 101 101 101 110', E: '111 100 110 100 111', F: '111 100 110 100 100', G: '011 100 101 101 011', H: '101 101 111 101 101', I: '1 1 1 1 1', J: '001 001 001 101 010', K: '101 101 110 101 101', L: '100 100 100 100 111', M: '10001 11011 10101 10001 10001', N: '1001 1101 1011 1001 1001', O: '111 101 101 101 111', P: '110 101 110 100 100', Q: '111 101 101 111 001', R: '110 101 110 101 101', S: '011 100 010 001 110', T: '111 010 010 010 010', U: '101 101 101 101 111', V: '101 101 101 101 010', W: '10001 10001 10101 11011 10001', X: '101 101 010 101 101', Y: '101 101 010 010 010', Z: '111 001 010 100 111', 0: '111 101 101 101 111', 1: '01 11 01 01 01', 2: '111 001 111 100 111', 3: '111 001 011 001 111', 4: '101 101 111 001 001', 5: '111 100 111 001 111', 6: '111 100 111 101 111', 7: '111 001 001 010 010', 8: '111 101 111 101 111', 9: '111 101 111 001 111', '.': '0 0 0 0 1', ',': '00 00 00 01 10', ':': '0 1 0 1 0', '!': '1 1 1 0 1', '?': '111 001 011 000 010', '$': '111 110 111 011 111', '-': '000 000 111 000 000', '+': '000 010 111 010 000', '/': '001 001 010 100 100', 'º': '11 11 00 11 00', ' ': '00 00 00 00 00' };
  // letras com acento: a letra de base e os pontinhos do acento, pra letra pequena e pra grande
  const AG = [[1, -2], [2, -2]], AGG = [[3, -3], [2, -2]], TI = [[0, -2], [1, -2], [2, -2]], TIG = [[1, -3], [2, -3], [4, -3], [0, -2], [3, -2]], CI = [[1, -3], [0, -2], [2, -2]], CIG = [[2, -3], [1, -2], [3, -2]];
  const ACENTO = { 'Á': ['A', AG, AGG], 'É': ['E', AG, AGG], 'Í': ['I', [[0, -2]], [[2, -3], [1, -2]]], 'Ó': ['O', AG, AGG], 'Ú': ['U', AG, AGG], 'Ã': ['A', TI, TIG], 'Õ': ['O', TI, TIG], 'Â': ['A', CI, CIG], 'Ê': ['E', CI, CIG], 'Ô': ['O', CI, CIG], 'Ç': ['C', [[1, 5]], [[2, 7], [3, 8], [2, 9]]] };
  const base = c => ACENTO[c] ? ACENTO[c][0] : c, glifo = (c, F) => (F[base(c)] || G35[base(c)] || F[' ']).split(' '), larg = (s, F) => [...s].reduce((a, c) => a + glifo(c, F)[0].length + 1, -1);
  function escreve(g, s, x, y, cor, grande, k = 1, alinha = 0) {
    const F = grande ? G57 : G35, w = larg(s, F) * k; x = Math.round(x - w * alinha); y = Math.round(y);
    for (const c of s) { if (ACENTO[c]) for (const [i, j] of ACENTO[c][grande ? 2 : 1]) R(g, x + i * k, y + j * k, k, k, cor); const l = glifo(c, F); l.forEach((r, j) => [...r].forEach((p, i) => p === '1' && R(g, x + i * k, y + j * k, k, k, cor))); x += (l[0].length + 1) * k; } return w;
  }

  // ---- figuras prontas
  const vulto = (c, cor) => { const [s, g] = tela(c.width, c.height); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, s.width, s.height); return s; };
  const mapa = (linhas, pal) => { const [c, g] = tela(Math.max(...linhas.map(l => l.length)), linhas.length); linhas.forEach((l, y) => [...l].forEach((q, x) => pal[q] && R(g, x, y, 1, 1, pal[q]))); return c; };
  const poe = (g, c, x, y, a) => { if (a !== undefined) g.globalAlpha = Math.max(0, Math.min(1, a)); g.drawImage(c, Math.round(x), Math.round(y)); g.globalAlpha = 1; };
  // guarda o que já foi desenhado, pra não refazer a cada quadro
  const memo = f => { const m = new Map(); return (...a) => { const k = a.join('|'); let v = m.get(k); if (!v) { if (m.size > 160) m.clear(); m.set(k, v = f(...a)); } return v; }; };

  // ---- chão em perspectiva: põe uma figura deitada no chão, vista de quem está parado em pé (ou deitado) na frente dela.
  // cam: { f, alto, hy, cx }. A figura fica com o centro em (X, Z), girada em ang, e k é o tamanho de cada ponto dela no mundo
  const dados = new WeakMap(), pontos = c => { let d = dados.get(c); if (!d) dados.set(c, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data); return d; };
  function deita(g, fig, cam, X, Z, ang, k, claro) {
    const w = fig.width * k / 2, h = fig.height * k / 2, co = Math.cos(ang), se = Math.sin(ang), cantos = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([a, b]) => { const x = X + a * co - b * se, z = Math.max(.12, Z + a * se + b * co); return [cam.cx + x * cam.f / z, cam.hy + cam.alto * cam.f / z]; });
    const x0 = Math.max(0, Math.floor(Math.min(...cantos.map(p => p[0])))), x1 = Math.min(g.canvas.width, Math.ceil(Math.max(...cantos.map(p => p[0])))), y0 = Math.max(0, Math.floor(Math.min(...cantos.map(p => p[1])))), y1 = Math.min(g.canvas.height, Math.ceil(Math.max(...cantos.map(p => p[1])))); if (x1 <= x0 || y1 <= y0) return;
    const src = pontos(fig), [t, k2] = tela(x1 - x0, y1 - y0), im = k2.createImageData(t.width, t.height), d = im.data;
    for (let y = y0, q = 0; y < y1; y++) { const z = cam.alto * cam.f / (y + .5 - cam.hy), l = claro === undefined ? 1 : typeof claro === 'function' ? claro(z) : claro; for (let x = x0; x < x1; x++, q += 4) { const dx = (x + .5 - cam.cx) * z / cam.f - X, dz = z - Z, a = Math.floor((dx * co + dz * se) / k + fig.width / 2), b = Math.floor(fig.height / 2 - (-dx * se + dz * co) / k); if (a < 0 || b < 0 || a >= fig.width || b >= fig.height) continue; const p = (b * fig.width + a) * 4; if (!src[p + 3]) continue; d[q] = src[p] * l; d[q + 1] = src[p + 1] * l; d[q + 2] = src[p + 2] * l; d[q + 3] = src[p + 3]; } }
    k2.putImageData(im, 0, 0); g.drawImage(t, x0, y0);
  }

  // ---- o Bob: transforma o desenho do mascote (window.Bob) em figura
  const bobs = {};
  function bob(cara) { if (bobs[cara]) return bobs[cara]; const [c, g] = tela(32, 32); for (const [, x, y, w, f] of window.Bob.svg(cara).matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="1" fill="(#\w+)"/g)) { g.fillStyle = f; g.fillRect(+x, +y, +w, 1); } return bobs[cara] = c; }

  return { hx, mix, bay, tela, R, sorte, acaso, seg, liso, entre, freia, arranca, arco, mola, tremor, degrade, tons, figura, veu, clarao, luz, linha, poli, disco, zebra, escreve, larg: (s, grande, k = 1) => larg(s, grande ? G57 : G35) * k, vulto, mapa, poe, memo, deita, bob };
})();
