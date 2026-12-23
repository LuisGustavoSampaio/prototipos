// ---------- Ferramentas de pixel art, iguais às das telas: blocos retos, degradê pontilhado, luz em degraus ----------
const Px = (() => {
  const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { a = hx(a); b = hx(b); return '#' + a.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (b[i] - v) * t))).toString(16).padStart(2, '0')).join(''); };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  const R = (g, x, y, w, h, c, a) => { if (a !== undefined) g.globalAlpha = a; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); if (a !== undefined) g.globalAlpha = 1; };
  const sorte = s => () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const acaso = (a, b, s = 0) => { let t = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(s | 0, 1274126177); t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
  const liso = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, entre = (a, b, t) => a + (b - a) * t;
  // degradê vertical com pontilhado entre as cores
  function degrade(g, x, y, w, h, cores, passos = 6) {
    const pal = []; for (let i = 0; i < cores.length - 1; i++) for (let s = 0; s < passos; s++) pal.push(hx(mix(cores[i], cores[i + 1], s / passos))); pal.push(hx(cores[cores.length - 1]));
    const im = g.createImageData(w, h), d = im.data; for (let j = 0; j < h; j++) { const t = j / Math.max(1, h - 1) * (pal.length - 1); for (let i = 0; i < w; i++) { const c = pal[Math.min(pal.length - 1, (t | 0) + ((t % 1) > bay(x + i, y + j) ? 1 : 0))], k = (j * w + i) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; } } g.putImageData(im, x, y);
  }
  // clarão redondo em degraus, guardado como figura
  const guardados = {};
  function clarao(r, cor, forca = .6, niveis = 5) {
    const k = [r, cor, forca, niveis].join(); if (guardados[k]) return guardados[k]; const [c, g] = tela(r * 2 + 1, r * 2 + 1); g.fillStyle = cor;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y) / r; if (d >= 1) continue; const v = Math.pow(1 - d, 1.5) * niveis, q = ((v | 0) + ((v % 1) > bay(x + r, y + r) ? 1 : 0)) / niveis; if (!q) continue; g.globalAlpha = q * forca; g.fillRect(x + r, y + r, 1, 1); } return guardados[k] = c;
  }
  const luz = (g, x, y, r, cor, forca, a = 1) => { const c = clarao(r, cor, forca); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.drawImage(c, Math.round(x) - r, Math.round(y) - r); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
  const linha = (g, x0, y0, x1, y1, c, a) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) R(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 1, 1, c, a); };
  // o quadrado da empresa
  const marca = (g, x, y, s, c, dentro) => { const k = Math.max(1, Math.round(s * .22)); R(g, x, y, s, k, c); R(g, x, y + s - k, s, k, c); R(g, x, y, k, s, c); R(g, x + s - k, y, k, s, c); if (dentro) R(g, x + k, y + k, s - 2 * k, s - 2 * k, dentro); };
  // duas letrinhas: 5×7 pra títulos, 3×5 pra miudezas
  const G57 = { A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01111 10000 10000 10000 10000 10000 01111', D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', G: '01111 10000 10000 10011 10001 10001 01111', I: '111 010 010 010 010 010 111', N: '10001 11001 11001 10101 10011 10011 10001', O: '01110 10001 10001 10001 10001 10001 01110', R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', F: '11111 10000 10000 11110 10000 10000 10000', H: '10001 10001 10001 11111 10001 10001 10001', L: '10000 10000 10000 10000 10000 10000 11111', M: '10001 11011 11011 10101 10101 10001 10001', P: '11110 10001 10001 11110 10000 10000 10000', U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100', 0: '01110 10001 10011 10101 11001 10001 01110', 1: '010 110 010 010 010 010 111', 2: '01110 10001 00001 00110 01000 10000 11111', 4: '00010 00110 01010 10010 11111 00010 00010', 8: '01110 10001 10001 01110 10001 10001 01110' };
  const G35 = { A: '010 101 111 101 101', B: '110 101 110 101 110', C: '011 100 100 100 011', D: '110 101 101 101 110', E: '111 100 110 100 111', G: '011 100 101 101 011', H: '101 101 111 101 101', I: '1 1 1 1 1', L: '100 100 100 100 111', M: '10001 11011 10101 10001 10001', N: '1001 1101 1011 1001 1001', O: '111 101 101 101 111', P: '110 101 110 100 100', R: '110 101 110 101 101', S: '011 100 010 001 110', T: '111 010 010 010 010', U: '101 101 101 101 111', V: '101 101 101 101 010', 0: '111 101 101 101 111', 1: '01 11 01 01 01', 2: '111 001 111 100 111', 3: '111 001 011 001 111', 4: '101 101 111 001 001', 5: '111 100 111 001 111', 6: '111 100 111 101 111', 7: '111 001 001 010 010', 8: '111 101 111 101 111', 9: '111 101 111 001 111', F: '111 100 110 100 100', '.': '0 0 0 0 1', 'º': '11 11 00 11 00', ' ': '00 00 00 00 00' };
  // letras com acento: a letra de base e os pontinhos do acento (x, y), pra letra pequena e pra grande
  const ACENTO = { 'Á': ['A', [[1, -2], [2, -2]], [[3, -3], [2, -2]]], 'Ã': ['A', [[0, -2], [1, -2], [2, -2]], [[1, -3], [2, -3], [4, -3], [0, -2], [3, -2]]], 'Ç': ['C', [[1, 5]], [[2, 7], [3, 8], [2, 9]]] };
  const base = c => ACENTO[c] ? ACENTO[c][0] : c, larg = (s, F) => [...s].reduce((a, c) => a + (F[base(c)] || F[' '] || '00').split(' ')[0].length + 1, -1);
  function escreve(g, s, x, y, cor, grande, k = 1, alinha = 0) { const F = grande ? G57 : G35, w = larg(s, F) * k; x -= Math.round(w * alinha); for (const c of s) { if (ACENTO[c]) for (const [i, j] of ACENTO[c][grande ? 2 : 1]) R(g, x + i * k, y + j * k, k, k, cor); const l = (F[base(c)] || G35[base(c)] || G35[' ']).split(' '); l.forEach((r, j) => [...r].forEach((p, i) => p === '1' && R(g, x + i * k, y + j * k, k, k, cor))); x += (l[0].length + 1) * k; } return w; }
  // pinta ponto a ponto com uma rampa de cores: f devolve o tom (0 é a primeira cor) ou null pra deixar vazio
  function tons(g, x0, y0, w, h, rampa, f, seco) { const [t, k2] = tela(w, h), im = k2.createImageData(w, h), d = im.data, c = rampa.map(hx), n = c.length - 1; for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) { const v = f(x, y); if (v === null) continue; const q = Math.max(0, Math.min(n, v)), i = seco ? Math.round(q) : Math.min(n, (q | 0) + (q % 1 > bay(x + x0, y + y0) ? 1 : 0)); d[k] = c[i][0]; d[k + 1] = c[i][1]; d[k + 2] = c[i][2]; d[k + 3] = 255; } k2.putImageData(im, 0, 0); g.drawImage(t, x0, y0); }
  const vulto = (c, cor) => { const [s, g] = tela(c.width, c.height); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, s.width, s.height); return s; };
  const mapa = (linhas, pal) => { const [c, g] = tela(Math.max(...linhas.map(l => l.length)), linhas.length); linhas.forEach((l, y) => [...l].forEach((q, x) => pal[q] && R(g, x, y, 1, 1, pal[q]))); return c; };
  // o Bob: transforma o desenho do bob.js em figura
  const bobs = {};
  function bob(cara) { if (bobs[cara]) return bobs[cara]; const [c, g] = tela(32, 32); for (const [, x, y, w, f] of window.Bob.svg(cara).matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="1" fill="(#\w+)"/g)) { g.fillStyle = f; g.fillRect(+x, +y, +w, 1); } return bobs[cara] = c; }
  return { mix, bay, tela, R, sorte, acaso, liso, entre, degrade, clarao, luz, linha, marca, escreve, tons, vulto, mapa, bob };
})();
