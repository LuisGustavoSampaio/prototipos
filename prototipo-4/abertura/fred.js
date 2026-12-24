// ---------- O Fred, supervisor: uns 45 anos, gordo, calvo e baixo. Chega na mesa do Bob, se apresenta e a câmera entra no monitor ----------
const Fred = (() => {
  const { mix, tela, R, liso, entre, luz, marca, linha } = Px;
  // a folha do Fred: 84×80, com os pés em (36, 64). Sentado, as pernas descem mais um pouco
  const LW = 84, LH = 80, PE = 64, MEIO = 36;
  const PELE = ['#8d553c', '#c68763', '#e3a880', '#f6c6a2', '#ffe3ca'], CAMISA = ['#76849a', '#aebac9', '#d2dae3', '#eef2f6', '#ffffff'], CALCA = ['#211a1b', '#372c2c', '#4b3d3b', '#5f4e49', '#74605a'], SAPATO = ['#0f0b0b', '#1d1514', '#33241f', '#57402f', '#8a6a4c'], CABELO = ['#3b2f2b', '#5a4a43', '#7a675d', '#9a877b', '#b9a89c'], CONTORNO = '#1d1a1c';

  // ---- massa de modelar: cada parte é uma bola ou um tubo, com luz de cima e da esquerda, em tons chapados
  // cada forma sabe até onde vai (lim), pra pintar só o pedaço dela
  const com = (f, ...lim) => { f.lim = lim; return f; };
  const bola = (cx, cy, rx, ry) => com((x, y) => { const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b; return d > 1 ? null : [a, b, Math.sqrt(1 - d) * Math.min(rx, ry)]; }, cx - rx, cy - ry, cx + rx, cy + ry);
  const tubo = (x0, y0, x1, y1, r0, r1) => { const r = Math.max(r0, r1); return com((x, y) => { const vx = x1 - x0, vy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / (vx * vx + vy * vy || 1))), r = r0 + (r1 - r0) * t, a = (x - x0 - vx * t) / r, b = (y - y0 - vy * t) / r, d = a * a + b * b; return d > 1 ? null : [a, b, Math.sqrt(1 - d) * r]; }, Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r); };
  const junta = (...f) => com((x, y) => { let m = null; for (const q of f) { const v = q(x, y); if (v && (!m || v[2] > m[2])) m = v; } return m; }, ...[0, 1, 2, 3].map(i => Math[i < 2 ? 'min' : 'max'](...f.map(q => q.lim[i]))));
  const VIZ = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  function parte(d, forma, rampa, claro = 0) {
    const X0 = Math.max(0, Math.floor(forma.lim[0]) - 1), Y0 = Math.max(0, Math.floor(forma.lim[1]) - 1), X1 = Math.min(LW - 1, Math.ceil(forma.lim[2]) + 1), Y1 = Math.min(LH - 1, Math.ceil(forma.lim[3]) + 1), w = X1 - X0 + 1, m = [], novo = []; for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) m.push(forma(x + .5, y + .5));
    for (let y = Y0, q = 0; y <= Y1; y++) for (let x = X0; x <= X1; x++, q++) { const n = m[q]; if (!n) continue; let borda = false; for (const [i, j] of VIZ) { const a = x + i, b = y + j; if (a >= X0 && b >= Y0 && a <= X1 && b <= Y1 && !m[q + i + j * w] && d[b * LW + a]) borda = true; } const l = n[0] * -.46 + n[1] * -.66 + Math.sqrt(Math.max(0, 1 - n[0] * n[0] - n[1] * n[1])) * .50; novo.push(y * LW + x, rampa[borda ? 0 : Math.max(1, Math.min(rampa.length - 1, Math.round(1.75 + claro + l * 2.1)))]); }
    for (let k = 0; k < novo.length; k += 2) d[novo[k]] = novo[k + 1];
  }
  const P = (d, x, y, w, h, c) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (x + i >= 0 && x + i < LW && y + j >= 0 && y + j < LH) d[(y + j) * LW + x + i] = c; };
  // ombro e mão mandam: o cotovelo se ajeita sozinho
  const cotovelo = (sx, sy, hx, hy, l, lado) => { const dx = hx - sx, dy = hy - sy, q = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, l * l - q * q / 4)); return [(sx + hx) / 2 - dy / q * h * lado, (sy + hy) / 2 + dx / q * h * lado]; };

  // contorno escuro por fora, como o do Bob
  function contorna(d) { const [c, g] = tela(LW, LH); for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) { const v = d[j * LW + i]; if (v) R(g, i, j, 1, 1, v); else if ((i && d[j * LW + i - 1]) || (i < LW - 1 && d[j * LW + i + 1]) || (j && d[(j - 1) * LW + i]) || (j < LH - 1 && d[(j + 1) * LW + i])) R(g, i, j, 1, 1, CONTORNO); } return c; }

  // p: passo (fase do andar), anda (0 a 1), mao (x, y da mão livre), dedo ('aponta', 'cima', 'polegar', 'joinha' ou nada), olha (-1, 0, 1), boca (0 ou 1), pisca, testa (sobrancelha),
  // senta (de joelhos dobrados, no banco do fretado) e nota (o notebook da firma na mão livre)
  function figura(p) {
    const d = new Array(LW * LH).fill(null), f = p.passo || 0, a = p.anda || 0, sobe = Math.round(Math.abs(Math.sin(f)) * 1.4 * a), gira = Math.sin(f) * 1.2 * a, x = MEIO + gira, y = -sobe - (p.respira || 0), pe = [Math.sin(f) * 5 * a, -Math.sin(f) * 5 * a], alto = [Math.max(0, Math.cos(f)) * 3 * a, Math.max(0, -Math.cos(f)) * 3 * a];
    // pernas curtas e sapatos
    if (p.senta) for (const q of [28, 46]) { parte(d, tubo(q, 60, q, 69, 4.8, 4), CALCA); parte(d, bola(q + (q < 36 ? -.6 : .6), 72, 5.6, 2.6), SAPATO); }
    else [[29, 0], [44, 1]].forEach(([q, i]) => { const px = q + pe[i], py = -alto[i]; parte(d, tubo(q + gira, 56, px, 60 + py, 5.6, 4.8), CALCA); parte(d, bola(px + 1.4, 62.4 + py, 6.2, 2.6), SAPATO); });
    parte(d, bola(x + .5, 55.5 + y, 16, 6.8), CALCA); P(d, x - 14, 52 + y, 30, 2, '#2a1a12'); P(d, x + 2, 52 + y, 5, 3, '#d9a93f'); P(d, x + 3, 53 + y, 3, 1, '#7a5518');
    if (p.senta) for (const q of [27, 47]) parte(d, bola(q, 57.6 + y, 7.8, 6.2), CALCA, .5);
    // tronco: peito e barriga numa peça só, camisa esticada
    const tronco = junta(bola(x, 41 + y, 14.4, 9), bola(x + 1.6, 46.4 + y, 17.6, 10.6)); parte(d, tronco, CAMISA, .25);
    for (const [i, j, n] of [[-12, 44, 3], [-14, 47, 3], [11, 52, 4], [-9, 53, 4]]) P(d, x + i, j + y, n, 1, CAMISA[1]); for (let j = 0; j < 4; j++) P(d, x + 4, 50 + j * 2 + y - 1, 1, 1, '#93a1b3'); P(d, x + 2, 52 + y, 2, 1, CAMISA[1]); P(d, x + 6, 50 + y, 2, 1, CAMISA[1]);
    // gravata curta demais pra barriga
    const G = ['#5c1f22', '#8e3233', '#b4494a', '#d8716c']; P(d, x + 1, 37 + y, 5, 3, G[1]); P(d, x + 1, 37 + y, 2, 1, G[3]); for (let j = 0; j < 9; j++) { const w = j < 2 ? 3 : j < 5 ? 4 : j < 7 ? 5 : j < 8 ? 3 : 1, q = x + 3.5 - w / 2 + j * .12; P(d, q, 40 + j + y, w, 1, G[1]); P(d, q, 40 + j + y, 1, 1, G[2]); if (w > 2) P(d, q + w - 1, 40 + j + y, 1, 1, G[0]); if (j % 3 === 1) P(d, q + 1, 40 + j + y, Math.max(1, w - 2), 1, G[3]); }
    // crachá com o quadrado da empresa e canetas no bolso
    P(d, x + 9, 41 + y, 6, 7, '#5f7187'); P(d, x + 10, 42 + y, 4, 5, '#f7f3e6'); P(d, x + 10, 42 + y, 4, 1, '#2f5f73'); P(d, x + 11, 44 + y, 2, 2, '#2f5f73'); P(d, x + 11, 40 + y, 2, 1, '#2f5f73'); P(d, x - 8, 42 + y, 5, 1, CAMISA[1]); P(d, x - 8, 43 + y, 1, 4, CAMISA[1]); P(d, x - 7, 39 + y, 1, 3, '#2b6cc4'); P(d, x - 5, 40 + y, 1, 2, '#c9473d');
    // braço da prancheta, encostado na barriga
    const se = [x - 12.5, 39.5 + y], me = [x - 13 + Math.sin(f) * a, 51 + y], ce = cotovelo(...se, ...me, 6.9, 1); parte(d, tubo(...se, ...ce, 5, 4.6), CAMISA); parte(d, tubo(...ce, ...me, 3.6, 2.8), PELE);
    const bx = Math.round(me[0] + 1), by = Math.round(me[1] - 9); P(d, bx - 1, by - 1, 12, 15, '#2b1a12'); P(d, bx, by, 10, 13, '#8a5a34'); P(d, bx + 1, by + 1, 8, 11, '#f4efe0'); P(d, bx + 3, by - 2, 4, 3, '#8d9aa5'); P(d, bx + 4, by - 2, 2, 1, '#dfe7ec'); for (let j = 0; j < 4; j++) P(d, bx + 2, by + 3 + j * 2, j === 3 ? 3 : 6, 1, '#9aa3a0'); P(d, bx + 7, by + 9, 2, 2, '#d8574a'); parte(d, bola(me[0], me[1] + 1, 3, 2.6), PELE); P(d, me[0], me[1], 3, 1, PELE[3]);
    // cabeça: careca, bochechas e papada
    const hx = x + 2.5, hy = 25 + y + (a ? Math.round(Math.abs(Math.sin(f + .5)) * a) : 0); parte(d, bola(hx - 9.6, hy + 1.5, 2.6, 3.4), PELE); P(d, hx - 10, hy + 1, 1, 2, PELE[1]);
    parte(d, junta(bola(hx, hy - .6, 9.2, 9.8), bola(hx + .6, hy + 5.4, 10.4, 6.4)), PELE, .1);
    // cabelo só dos lados, e três fios que ele ainda penteia
    for (const [i, j, w, h, c] of [[-10, -5, 3, 7, 1], [-9, -7, 3, 3, 1], [-10, -3, 1, 4, 2], [-9, -6, 1, 3, 3], [-8, -4, 1, 5, 2], [-7, -7, 1, 2, 2], [-9, 2, 2, 2, 0], [8, -5, 2, 6, 1], [9, -4, 1, 3, 2], [8, 1, 1, 2, 0]]) P(d, hx + i, hy + j, w, h, CABELO[c]); for (const [i, j, w] of [[-6, -9, 5], [-1, -10, 5], [4, -9, 2], [-5, -7, 4], [-1, -8, 5]]) P(d, hx + i, hy + j, w, 1, '#a47a5f'); P(d, hx - 4, hy - 8, 3, 1, PELE[4]); P(d, hx - 5, hy - 6, 2, 1, PELE[4]);
    // rosto virado pro Bob
    const sb = -(p.testa || 0), ol = p.olha || 0; for (const q of [-3, 4]) { P(d, hx + q - 1, hy - 4 + sb + (q < 0 ? 0 : 0), 4, 1, CABELO[0]); P(d, hx + q - 1 + (q < 0 ? 3 : 0), hy - 3 + sb, 1, 1, CABELO[0]); if (p.pisca) P(d, hx + q - 1, hy, 3, 1, PELE[0]); else { P(d, hx + q - 1, hy - 1, 3, 2, '#fbf7ee'); P(d, hx + q + ol, hy - 1, 1, 2, '#1b1718'); P(d, hx + q - 1, hy - 2, 3, 1, PELE[0]); } P(d, hx + q - 1, hy + 1, 3, 1, PELE[1]); }
    P(d, hx - 6, hy + 4, 3, 2, '#e79077'); P(d, hx + 8, hy + 4, 2, 2, '#e79077'); parte(d, bola(hx + 2.4, hy + 2.4, 2.7, 2.5), ['#a55a44', '#cf7c62', '#e6957a', '#f7b79b', '#ffdcc6']);
    // bigode grisalho; a boca abre embaixo dele
    if (p.boca) { P(d, hx, hy + 8, 5, 2, '#3d1517'); P(d, hx + 1, hy + 9, 3, 1, '#b5524d'); } else P(d, hx, hy + 8, 5, 1, PELE[1]); for (const [i, j, w, c] of [[-3, 5, 11, 1], [-4, 6, 13, 1], [-4, 7, 5, 0], [4, 7, 5, 0], [-2, 5, 4, 2], [4, 5, 3, 2], [-3, 6, 2, 3], [5, 6, 2, 3], [1, 6, 2, 0]]) P(d, hx + i, hy + j, w, 1, CABELO[c]);
    P(d, hx - 5, hy + 10, 12, 1, PELE[1]); P(d, hx - 3, hy + 11, 8, 1, PELE[1]);
    // colarinho
    P(d, x - 3, 36 + y, 4, 2, '#ffffff'); P(d, x + 6, 36 + y, 4, 2, '#ffffff'); P(d, x - 2, 38 + y, 3, 1, CAMISA[1]); P(d, x + 6, 38 + y, 3, 1, CAMISA[1]);
    // braço livre: o que acena, mostra e aponta
    const sd = [x + 14, 39.5 + y], mao = p.mao || [x + 18, 52 + y], md = [mao[0] + (p.mao ? gira : -Math.sin(f) * 4 * a), mao[1] + (p.mao ? y : 0)], cd = cotovelo(...sd, ...md, 7.8, -1); parte(d, tubo(...sd, ...cd, 5, 4.5), CAMISA); parte(d, tubo(...cd, ...md, 3.6, 2.8), PELE); parte(d, bola(...md, 3.1, 2.9), PELE, .2);
    if (p.dedo === 'aponta') { P(d, md[0] + 2, md[1] - 2, 5, 2, PELE[3]); P(d, md[0] + 2, md[1], 5, 1, PELE[1]); P(d, md[0] - 1, md[1] - 3, 2, 1, PELE[3]); } else if (p.dedo === 'cima') { P(d, md[0] - 1, md[1] - 7, 2, 5, PELE[3]); P(d, md[0] + 1, md[1] - 7, 1, 5, PELE[1]); } else if (p.dedo === 'aberta') { for (const [i, j, h] of [[-3, -5, 3], [-1, -6, 4], [1, -6, 4], [3, -4, 3]]) { P(d, md[0] + i, md[1] + j, 1, h, PELE[3]); P(d, md[0] + i + 1, md[1] + j, 1, h, PELE[1]); } } else if (p.dedo === 'polegar') { P(d, md[0] - 5, md[1] - 1, 4, 2, PELE[3]); P(d, md[0] - 5, md[1] + 1, 4, 1, PELE[1]); } else if (p.dedo === 'joinha') { P(d, md[0] - 3, md[1] - 7, 3, 6, PELE[3]); P(d, md[0] - 3, md[1] - 7, 1, 4, PELE[4]); P(d, md[0], md[1] - 6, 1, 4, PELE[1]); for (const j of [-2, 0, 2]) { P(d, md[0], md[1] + j, 4, 1, PELE[2]); P(d, md[0] + 1, md[1] + j + 1, 3, 1, PELE[1]); } }
    // o notebook da firma, fechado, com o quadrado na tampa
    if (p.nota) { const nx = Math.round(md[0]) - 3, ny = Math.round(md[1]) - 9; P(d, nx, ny, 24, 15, '#7d878c'); P(d, nx, ny, 23, 14, '#aab4b8'); P(d, nx, ny, 23, 1, '#e3eaec'); P(d, nx + 9, ny + 4, 6, 6, '#5b676c'); P(d, nx + 11, ny + 6, 2, 2, '#aab4b8'); parte(d, bola(md[0], md[1] + 1, 3, 2.7), PELE, .2); }
    const c = contorna(d); c.cabeca = [Math.round(hx), Math.round(hy)]; return c;
  }

  // ================= a cena =================
  // tempo em segundos desde que a câmera começa a atravessar a janela
  const CHEGA = 3, PASSO = .4, ZOOM = 10.8, DUR = 12.2, FALAS = [[3.2, 6.35, 'Olá, meu nome é Fred, eu sou o seu supervisor.', 'Fred'], [6.45, ZOOM, 'Vou te mostrar como é que vai ser seu trabalho, tente prestar atenção.', 'Fred']];
  const PISADAS = [6, 5, 4, 3, 2, 1, 0].map(k => CHEGA - k * PASSO), SOLTA = [54, 52];
  // onde está a mão livre em cada momento: acena, mostra o crachá, aponta o monitor, levanta o dedo
  const MAOS = [[-1, ...SOLTA], [3.3, 58, 25, 'aberta'], [4.4, ...SOLTA], [4.9, 47, 43, 'polegar'], [6.2, ...SOLTA], [6.7, 60, 32, 'aponta'], [9.05, 60, 27, 'cima'], [10.55, ...SOLTA]];
  let W = 0, H = 0, f = 1, D0 = 1, fc, fk, chave = '', fora = null, foraT = 0, grande, gk, gUlt = '', fig = null, figK = '', monitor = null, sombra = null, ultimo = '';
  function prepara(w, h) { W = w; H = h; f = h / .82842; D0 = f / 120; [fc, fk] = tela(w, h); chave = ultimo = ''; fora = null; }

  // ---- a câmera: olha pro ponto (tx, ty) da mesa, com S pontos de tela pra cada ponto do desenho. No começo é o último quadro do prédio
  const lente = (tx, ty, S) => { const k = f / (D0 + .42); return { S, D: 2 * (D0 + .42) / S - .42, X: (tx - 126) * 2 / k, Y: 1.5 - (ty - 30) * 2 / k }; };
  const tam = (c, d, final) => final * (D0 + d) / (c.D + d), px = (c, d) => f / (c.D + d);
  // centro do quadro, lugar do Fred e até onde o dedo dele chega, em pontos da sala: na tela em pé cabem ele e o Bob
  const alvo = () => { const m = W / 4; return [m >= 39 ? Math.min(100, 47 + m) : 86, 64, 59]; };
  function camera(u, meio) {
    const centro = meio || alvo()[0], q = liso(.1, 1.9, u), z = Math.max(0, Math.min(1, (u - ZOOM) / (DUR - ZOOM))), fim = Math.max(W / 19, H / 20) * 1.06, S = 2 * Math.pow(fim / 2, liso(.1, 1, z)), falta = 1 - liso(0, .6, z), tx = 148.5 - (148.5 - entre(126, centro, q)) * 2 * falta / S, ty = 20 + 20 * falta / S, c = lente(tx, ty, S); c.z = z; return c;
  }

  // ---- a sala por dentro: teto com placas de luz e piso encerado, que reflete as placas
  function salao(g, c, t, e) {
    const L = e.acesas === undefined ? 9 : e.acesas, k = [c.D.toFixed(4), c.X.toFixed(4), c.Y.toFixed(4), L].join(); if (k !== chave) {
      chave = k; const im = fk.createImageData(W, H), d = im.data; for (let y = 0; y < H; y++) { const s = (H / 2 - y - .5) / f, alto = s > 0, dist = ((alto ? 1.97 : 1.03) - c.Y) / (s || 1e-6), p = dist - c.D; if (!(dist > 0) || p > (alto ? 4 : 2.5)) continue; const m = p / .95 + .15, perto = Math.abs(m - Math.round(m)) < .17, breu = m > L - .35, claro = Math.max(.45, Math.min(1.1, 1 - p * .16)) * (breu ? .36 : 1); for (let x = 0; x < W; x++) { const q = c.X + (x + .5 - W / 2) / f * dist, a = q / 1.05, placa = perto && Math.abs(a - Math.round(a)) < .32, i = (y * W + x) * 4; let r, v, b; if (alto) { if (placa) { if (breu) { r = 48; v = 58; b = 54; } else { r = 250; v = 255; b = 232; } } else { const forro = p < .1 && (Math.abs(Math.abs(a - Math.round(a)) - .5) < .012 || Math.abs(m - Math.round(m)) > .49) ? .9 : 1; r = 104 * claro * forro; v = 119 * claro * forro; b = 92 * claro * forro; } } else { const o = (Math.floor(q / .7) + Math.floor(p / .7)) & 1; r = (o ? 84 : 72) * claro; v = (o ? 97 : 84) * claro; b = (o ? 80 : 70) * claro; if (placa && !breu) { r += 24; v += 27; b += 21; } } if (breu) { r *= .82; b *= 1.22; } d[i] = r; d[i + 1] = v; d[i + 2] = b; d[i + 3] = 255; } } fk.putImageData(im, 0, 0);
    }
    g.drawImage(fc, 0, 0); const art = Sala.camadas(t, e), camada = (l, d, r) => { const q = tam(c, d, 1), h = px(c, d), x0 = W / 2 - c.X * h, w = 252 * q, y = Math.round(H / 2 + (c.Y - 1.5) * h - r * q), a = Math.round(60 * q); for (let i = Math.floor(-x0 / w - .5); i * w - w / 2 + x0 < W; i++) { const k0 = Math.round(x0 + i * w - w / 2), k1 = Math.round(x0 + (i + 1) * w - w / 2); g.save(); if (i & 1) { g.translate(k0 + k1, 0); g.scale(-1, 1); } g.drawImage(art, 0, l * 60, 252, 60, k0, y, k1 - k0, a); g.restore(); } return y + a; };
    g.imageSmoothingEnabled = c.S !== 2; camada(0, 2.4, 30); const pe = camada(1, 1.45, 21.4); R(g, 0, pe, W, Math.max(1, Math.round(c.S)), '#1a241c', .55); R(g, 0, 0, W, H, '#10231c', e.luz); g.imageSmoothingEnabled = false; return art;
  }
  // desenho em 4×, pra continuar nítido quando a câmera chega perto
  function ampliada(art, k) { if (!grande) { [grande, gk] = tela(1008, 480); gk.imageSmoothingEnabled = false; } if (k !== gUlt) { gUlt = k; gk.clearRect(0, 0, 1008, 480); gk.drawImage(art, 0, 120, 252, 120, 0, 0, 1008, 480); } return grande; }
  function folha(g, c, img, l, d) { const e = tam(c, d, 2), h = px(c, d); g.imageSmoothingEnabled = c.S !== 2; g.drawImage(img, 0, l * 240, 1008, 240, Math.round(W / 2 - 126 * e - c.X * h), Math.round(H / 2 + (c.Y - 1.5) * h - 30 * e), Math.round(252 * e), Math.round(60 * e)); g.imageSmoothingEnabled = false; }

  // ---- o Fred em cena
  function pose(u) {
    let i = 0; while (i < MAOS.length - 1 && u >= MAOS[i + 1][0]) i++; const ate = alvo()[2], onde = j => [Math.min(MAOS[j][1], ate + (MAOS[j][3] === 'aponta' ? 0 : 4)), MAOS[j][2]], [t0, , , dedo] = MAOS[i], [x1, y1] = onde(i), [x0, y0] = onde(Math.max(0, i - 1)), k = liso(0, .26, u - t0), p = { anda: liso(CHEGA + .12, CHEGA - .25, u), passo: Math.round((u - CHEGA) / PASSO * 4) * Math.PI / 4, olha: u > 6.7 && u < 9 ? 1 : u > 3 ? 1 : 0 };
    const fala = FALAS.find(([a, b, s]) => u >= a && u < a + s.length / 30); p.boca = fala && Math.floor(u * 9) % 2 ? 1 : 0; p.pisca = (u + 1.1) % 2.9 < .13; p.testa = (u > 3.3 && u < 4.4) || (u > 9.05 && u < 10.5) ? 1 : 0; p.respira = u > CHEGA && Math.floor(u * 1.4) % 2 ? 1 : 0; if (u > CHEGA && u < CHEGA + .16) p.respira = -1;
    const m = [entre(x0, x1, k), entre(y0, y1, k)]; if (dedo === 'aberta' && k === 1) m[0] += Math.round(Math.sin(u * 13) * 2); if (i > 0 || u > 3.2) p.mao = m; if (k > .6) p.dedo = dedo; return p;
  }
  // poses que se repetem (o passo, a boca, a piscada) ficam guardadas
  const album = new Map(); function retratada(p) { const k = JSON.stringify(p); let v = album.get(k); if (!v) { if (album.size > 90) album.clear(); album.set(k, v = figura(p)); } return v; }
  // enquanto a câmera está parada na janela, deixa pronto o que a cena vai usar, um pedaço por quadro
  let aq = 0; function aquece(vida) { if (!fora) { fora = Predio2D.porFora(vida); return; } if (!monitor) { monitor = fazMonitor(); return; } if (aq < 16) { const u = CHEGA - 2 + aq++ / 12; retratada(pose(Math.floor(u * 12) / 12)); } }
  function entraFred(g, c, u) {
    const [, fx] = alvo(), n = Math.floor(u * 12) / 12, k = n.toFixed(3); if (k !== figK) { figK = k; fig = retratada(pose(n)); } poeFred(g, c, fx - Math.max(0, CHEGA - u) * 10 / PASSO);
  }
  function poeFred(g, c, x) {
    const e = tam(c, .5, 2), h = px(c, .5), X = W / 2 + (x - 126) * e - c.X * h, Y = H / 2 + 32 * e + (c.Y - 1.5) * h;
    if (!sombra) { let q;[sombra, q] = tela(84, 7); for (let j = -3; j <= 3; j++) { const l = Math.sqrt(1 - j * j / 12) * 40; for (let i = -l; i < l; i++) if (((Math.round(42 + i) + j) & 1) || Math.abs(j) < 2) R(q, 42 + i, j + 3, 1, 1, '#0c1410'); } }
    g.globalAlpha = .34; g.drawImage(sombra, Math.round(X - 21 * e), Math.round(Y - 1.5 * e), Math.round(42 * e), Math.round(3.5 * e)); g.globalAlpha = 1;
    g.imageSmoothingEnabled = c.S !== 2; g.drawImage(fig, Math.round(X - MEIO * e), Math.round(Y - PE * e), Math.round(LW * e), Math.round(LH * e)); g.imageSmoothingEnabled = false;
  }

  // ---- o monitor de perto: 8 pontos pra cada ponto do pequeno
  function fazMonitor() {
    const [c, g] = tela(184, 200), C = ['#6f6959', '#9c9580', '#bcb49c', '#d3ccb6', '#eae4d0', '#f8f4e6']; Px.tons(g, 0, 0, 184, 200, C, (x, y) => { const m = Math.min(x, y, 183 - x, 199 - y); if (m < 1) return .2; if (x < 5 || y < 5) return 4.4 - Math.min(x, y) * .1; if (x > 177 || y > 193) return 1; return 3.1 - y * .004; });
    R(g, 11, 11, 162, 170, '#8d8671'); R(g, 13, 13, 158, 166, '#5b5647'); R(g, 11, 180, 162, 2, '#f1ebd8'); R(g, 172, 12, 2, 169, '#e6dfca'); Px.tons(g, 16, 16, 152, 160, ['#02060a', '#050c10', '#071014', '#0a161b', '#0d1c22'], (x, y) => { const a = (x - 76) / 76, b = (y - 80) / 80, r = Math.pow(Math.abs(a), 5) + Math.pow(Math.abs(b), 5); return r > 1 ? 0 : 3.1 - r * 2.2 - (y % 3 === 0 ? .7 : 0); });
    for (let i = 0; i < 34; i++) R(g, 26 + i, 60 - i, 5, 1, '#cfeee6', .05); marca(g, 14, 186, 8, '#6f6959'); R(g, 160, 188, 8, 3, '#34d399'); R(g, 160, 188, 8, 1, '#a7f3d0'); return c;
  }
  let relogio = null; function deperto(g, c, t, hora) {
    const v = liso(4, 6.4, c.S); if (v <= 0) return; monitor = monitor || fazMonitor(); const e = tam(c, .42, 2) / 8, h = px(c, .42), x = W / 2 + (137 - 126) * e * 8 - c.X * h, y = H / 2 + (8 - 30) * e * 8 + (c.Y - 1.5) * h; g.globalAlpha = v; g.imageSmoothingEnabled = true; g.drawImage(monitor, Math.round(x), Math.round(y), Math.round(184 * e), Math.round(200 * e)); g.imageSmoothingEnabled = false; const l = 72 * e, o = v * (1 - liso(.8, 1, c.z)); if (o > 0 && hora) { if (!relogio) { let q;[relogio, q] = tela(17, 5); Px.escreve(q, '18:00', 0, 0, '#8fd8c4'); } g.globalAlpha = o; g.drawImage(relogio, Math.round(x + 24 * e), Math.round(y + 80 * e), Math.round(136 * e), Math.round(40 * e)); } else if (o > 0) { g.globalAlpha = o; marca(g, Math.round(x + 92 * e - l / 2), Math.round(y + 96 * e - l / 2), Math.round(l), '#8fd8c4'); } g.globalAlpha = 1;
  }

  function pinta(g, u, vida) {
    const c = camera(u), pisa = PISADAS.findIndex(p => u >= p && u < p + .09), forte = pisa >= 1; if (forte && u >= PISADAS[pisa] && u < PISADAS[pisa] + .055 && pisa > 2) c.Y += .009;
    const e = { luz: entre(.20, .09, liso(0, 1.4, u)), olha: u < .9 ? 0 : u < 7 ? -1 : u < 9.1 ? 1 : u < 10.3 ? -1 : 1, treme: forte ? 1 : 0, parado: u > .9, tela: u < 7.1 ? undefined : u < 7.25 ? 'escuro' : Math.floor(u * 2.4) % 4 === 3 && u < ZOOM ? 'escuro' : 'marca' };
    const quadro = [c.D, c.X, c.Y, c.z, e.luz, e.olha, e.treme, e.tela, Math.floor(vida * 12), Math.floor(u * 12), u < .9 ? u : 0].join(); if (quadro === ultimo) return; ultimo = quadro;
    const art = salao(g, c, vida, e), img = ampliada(art, [Math.floor(vida * 12), e.olha, e.treme, e.parado, e.tela].join()); folha(g, c, img, 0, .66); folha(g, c, img, 1, .42); if (u > CHEGA - 4) entraFred(g, c, u); deperto(g, c, vida);
    // a janela passa pela câmera e fica pra trás
    if (u < .9) { if (!fora) fora = Predio2D.porFora(vida); const k = 1 + 1.9 * Math.pow(Math.max(0, u) / .9, 2.1); g.globalAlpha = 1 - liso(.42, .88, u); g.drawImage(fora, Math.round(W / 2 - W / 2 * k), Math.round(H / 2 - H / 2 * k), Math.round(W * k), Math.round(H * k)); g.globalAlpha = 1; }
    if (c.z > .92) R(g, 0, 0, W, H, '#071014', liso(.92, 1, c.z)); Predio2D.vinheta(g);
  }
  // luz apagada no fim do expediente: só a tela ilumina a mesa
  let manto = null, mantoK = ''; function noite(g, lugar) {
    const [x0, y0, e] = lugar(.42, 139, 10), [mx, my] = lugar(.42, 124, 30), x1 = x0 + 19 * e, y1 = y0 + 20 * e, k = [W, H, x0, y0, e].join();
    if (k !== mantoK) { mantoK = k; let m;[manto, m] = tela(W, H); const im = m.createImageData(W, H), d = im.data; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { if (x >= x0 && x < x1 && y >= y0 && y < y1) continue; const r = Math.hypot((x - mx) / (40 * e), (y - my) / (34 * e)), a = Math.min(.93, .34 + Math.pow(r, 1.7) * .55); d[i] = 5; d[i + 1] = 12; d[i + 2] = 21; d[i + 3] = Math.floor(a * 12 + Px.bay(x >> 1, y >> 1)) / 12 * 255; } m.putImageData(im, 0, 0); }
    g.drawImage(manto, 0, 0); luz(g, Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2), Math.round(38 * e), '#4fd0b8', .30);
  }
  // ---- a mesma sala nos dias de trabalho. q: zoom (0 de longe, 1 dentro do monitor), aberta (enquadra o corredor, mesmo sem o Fred), fred (a pose dele, ou nada),
  // cara, olha, tela, escuro (todo mundo já foi embora) e, na hora de ir embora, hora, saem, foge e acesas (ver sala.js)
  function visita(g, vida, q) {
    const c = camera(q.zoom > 0 ? ZOOM + Math.min(1, q.zoom) * (DUR - ZOOM) : 5, q.fred || q.aberta ? 0 : 130), e = { luz: .09, olha: q.olha || 0, treme: 0, parado: true, tela: q.tela, cara: q.cara, vazio: !!q.escuro, hora: q.hora ? 1 : 0, saem: q.saem, foge: q.foge, acesas: q.acesas, nota: q.nota ? 1 : 0 }, lugar = (d, ax, ay) => { const z = tam(c, d, 2), h = px(c, d); return [Math.round(W / 2 + (ax - 126) * z - c.X * h), Math.round(H / 2 + (ay - 30) * z + (c.Y - 1.5) * h), z]; }; ultimo = ''; const art = salao(g, c, vida, e), img = ampliada(art, ['v', Math.floor(vida * 12), e.olha, e.tela, e.cara, e.vazio, e.hora, e.saem, e.foge, e.acesas, e.nota].join()); folha(g, c, img, 0, .66); folha(g, c, img, 1, .42);
    if (q.fred) { fig = retratada(q.fred); figK = ''; poeFred(g, c, alvo()[1]); } g.imageSmoothingEnabled = false; if (q.escuro) noite(g, lugar); deperto(g, c, vida, q.tela === 'hora'); if (c.z > .92) R(g, 0, 0, W, H, '#071014', liso(.92, 1, c.z)); Predio2D.vinheta(g);
  }
  // o retrato da caixa de fala: dois quadros, boca fechada e boca aberta
  function retrato() {
    const [c, g] = tela(42, 21); for (const b of [0, 1]) { g.save(); g.beginPath(); g.rect(b * 21, 0, 21, 21); g.clip(); Px.degrade(g, b * 21, 0, 21, 21, ['#cdd7a8', '#a3b085', '#6f7d5f'], 5); R(g, b * 21, 0, 21, 2, '#5c6753'); R(g, b * 21 + 3, 0, 9, 1, '#fdffe9'); const v = figura({ boca: b, olha: 0 }), [x, y] = v.cabeca; g.drawImage(v, b * 21 + 10 - x, 11 - y); g.restore(); } return c.toDataURL();
  }
  return { prepara, pinta, visita, aquece, figura, retrato, massa: { LW, LH, PE, MEIO, bola, tubo, junta, parte, ponto: P, contorna }, FALAS, PISADAS, DUR, ZOOM };
})();
