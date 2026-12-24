// ---------- O elenco da abertura: o Bob em todas as poses e o Seu Osmar, dono da Recibloco ----------
const Elenco = (() => {
  const { mix, tela, R, mapa, memo } = Px;
  const TRACO = '#1d1a1c', AMARELO = ['#7a4f0d', '#b57d17', '#e6aa28', '#ffcb3d', '#ffe896'];

  // ================= massa de modelar =================
  // cada parte do corpo é uma bola ou um tubo, com luz de cima e da esquerda, em tons chapados.
  // cada forma sabe até onde vai (lim), pra pintar só o pedaço dela
  const com = (f, ...lim) => { f.lim = lim; return f; };
  const bola = (cx, cy, rx, ry) => com((x, y) => { const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b; return d > 1 ? null : [a, b, Math.sqrt(1 - d) * Math.min(rx, ry)]; }, cx - rx, cy - ry, cx + rx, cy + ry);
  const tubo = (x0, y0, x1, y1, r0, r1) => { const m = Math.max(r0, r1); return com((x, y) => { const vx = x1 - x0, vy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / (vx * vx + vy * vy || 1))), r = r0 + (r1 - r0) * t, a = (x - x0 - vx * t) / r, b = (y - y0 - vy * t) / r, d = a * a + b * b; return d > 1 ? null : [a, b, Math.sqrt(1 - d) * r]; }, Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m); };
  const junta = (...f) => com((x, y) => { let m = null; for (const q of f) { const v = q(x, y); if (v && (!m || v[2] > m[2])) m = v; } return m; }, ...[0, 1, 2, 3].map(i => Math[i < 2 ? 'min' : 'max'](...f.map(q => q.lim[i]))));
  // corta uma forma: só vale onde a regra deixa
  const so = (f, regra) => com((x, y) => regra(x, y) ? f(x, y) : null, ...f.lim);
  const VIZ = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  function massa(LW, LH) {
    const d = new Array(LW * LH).fill(null);
    function parte(forma, rampa, claro = 0, sem) {
      const X0 = Math.max(0, Math.floor(forma.lim[0]) - 1), Y0 = Math.max(0, Math.floor(forma.lim[1]) - 1), X1 = Math.min(LW - 1, Math.ceil(forma.lim[2]) + 1), Y1 = Math.min(LH - 1, Math.ceil(forma.lim[3]) + 1), w = X1 - X0 + 1, m = [], novo = [];
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) m.push(forma(x + .5, y + .5));
      for (let y = Y0, q = 0; y <= Y1; y++) for (let x = X0; x <= X1; x++, q++) { const n = m[q]; if (!n) continue; let borda = false; if (!sem) for (const [i, j] of VIZ) { const a = x + i, b = y + j; if (a >= X0 && b >= Y0 && a <= X1 && b <= Y1 && !m[q + i + j * w] && d[b * LW + a]) borda = true; } const l = n[0] * -.46 + n[1] * -.66 + Math.sqrt(Math.max(0, 1 - n[0] * n[0] - n[1] * n[1])) * .50; novo.push(y * LW + x, rampa[borda ? 0 : Math.max(1, Math.min(rampa.length - 1, Math.round(1.75 + claro + l * 2.1)))]); }
      for (let k = 0; k < novo.length; k += 2) d[novo[k]] = novo[k + 1];
    }
    const P = (x, y, w, h, c) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (x + i >= 0 && x + i < LW && y + j >= 0 && y + j < LH) d[(y + j) * LW + x + i] = c; };
    // só pinta por cima do que já existe (faixa refletiva, sombra, xadrez)
    const em = (x, y, w, h, c, regra) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (y + j) * LW + x + i, v = d[k]; if (x + i >= 0 && x + i < LW && y + j >= 0 && y + j < LH && v && (!regra || regra(v, x + i, y + j))) d[k] = typeof c === 'function' ? c(v, x + i, y + j) : c; } };
    // contorno escuro por fora, como o do Bob
    const pronto = () => { const [c, g] = tela(LW, LH); for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) { const v = d[j * LW + i]; if (v) R(g, i, j, 1, 1, v); else if ((i && d[j * LW + i - 1]) || (i < LW - 1 && d[j * LW + i + 1]) || (j && d[(j - 1) * LW + i]) || (j < LH - 1 && d[(j + 1) * LW + i])) R(g, i, j, 1, 1, TRACO); } return c; };
    return { parte, P, em, pronto };
  }
  // ombro e mão mandam: o cotovelo se ajeita sozinho, caindo pra baixo e pra fora do corpo. fora: -1 esquerda, 1 direita
  const cotovelo = (sx, sy, hx, hy, l, fora) => { const dx = hx - sx, dy = hy - sy, q = Math.hypot(dx, dy) || 1, L = Math.min(l, Math.max(l * .62, q * .78)), h = Math.sqrt(Math.max(0, L * L - q * q / 4)), op = [1, -1].map(k => [(sx + hx) / 2 - dy / q * h * k, (sy + hy) / 2 + dx / q * h * k]), nota = c => c[1] + c[0] * fora * .8; return nota(op[0]) > nota(op[1]) ? op[0] : op[1]; };

  // ================= Seu Osmar =================
  // uns 70 anos, alto, magro, bigode branco, colete de obra. O capacete é dele há trinta anos.
  // a folha tem 104×116, com os pés em (48, 110)
  const LW = 104, LH = 116, MEIO = 48, PE = 110;
  const PELE = ['#5a3322', '#8f5a3c', '#ba7f57', '#dba67c', '#f2cba3'], CAMISA = ['#1b2c3a', '#2f4a60', '#456a86', '#6490ac', '#8fb8cc'], COLETE = ['#7a2c10', '#b4481a', '#e36c28', '#f8924a', '#ffbd85'], CALCA = ['#1d1b18', '#33302a', '#4a463c', '#635d4f', '#7d7665'], BOTA = ['#100c0a', '#241a14', '#3b2b20', '#5a4431', '#84684a'], BIGODE = ['#6b7276', '#a9b0b0', '#d9dcd6', '#f3f3ec', '#ffffff'];

  // p: olha (-1, 0, 1), desce (olhar pra baixo), pisca, testa (1 sobe, -1 franze), susto, boca (0, 1, 2),
  // mD e mE (x, y das mãos), dD e dE (jeito da mão), cab (dx, dy da cabeça), careca, passo, anda, respira, sem (o que não desenhar)
  function osmar(p = {}) {
    const m = massa(LW, LH), { parte, P, em } = m, f = p.passo || 0, a = p.anda || 0, x = MEIO, y = -Math.round(Math.abs(Math.sin(f)) * 1.4 * a) - (p.respira || 0), pe = [Math.sin(f) * 6 * a, -Math.sin(f) * 6 * a], alto = [Math.max(0, Math.cos(f)) * 3 * a, Math.max(0, -Math.cos(f)) * 3 * a];
    // pernas compridas, calça larga e bota
    [[-6.5, 0], [6.5, 1]].forEach(([q, i]) => { const px = x + q * 1.08 + pe[i], py = -alto[i]; parte(tubo(x + q * .8, 79, px, 103 + py, 6.2, 4.9), CALCA); P(px - 4, 99 + py, 9, 1, CALCA[1]); parte(bola(px + .9, 107.2 + py, 6.6, 3.3), BOTA); P(px - 4, 109 + py, 11, 1, BOTA[0]); P(px + 3, 105 + py, 3, 1, BOTA[4]); });
    parte(junta(bola(x, 78, 12, 6), bola(x, 74, 11.4, 5)), CALCA);
    // braço de trás primeiro, se a mão estiver atrás do corpo
    const sE = [x - 13, 52 + y], sD = [x + 13, 52 + y], mE = p.mE || [x - 17 + Math.sin(f) * 5 * a, 76 + y], mD = p.mD || [x + 17 - Math.sin(f) * 5 * a, 76 + y];
    // tronco: camisa por baixo, colete aberto por cima
    const tronco = junta(bola(x, 55 + y, 14.6, 11), bola(x + .4, 67 + y, 12.4, 11)); parte(tronco, CAMISA);
    em(x - 3, 43 + y, 8, 33, (v, i, j) => (i + j) % 6 === 0 || (i - j + 60) % 6 === 0 ? mix(v, '#e8f0ec', .28) : v);
    parte(so(tronco, (i, j) => Math.abs(i - x - .5) > 2.2 + Math.max(0, 57 + y - j) * .34), COLETE, .12);
    // faixas que brilham: duas nos ombros, uma na cintura
    const REF = v => COLETE.includes(v) ? ['#8f8c55', '#c9c98a', '#eef0b8', '#fbffd6', '#ffffff'][COLETE.indexOf(v)] : v; em(x - 11, 44 + y, 3, 20, REF); em(x + 9, 44 + y, 3, 20, REF); em(x - 16, 65 + y, 33, 3, REF);
    P(x - 1, 60 + y, 1, 1, '#d9e3e4'); P(x - 1, 70 + y, 1, 1, '#d9e3e4');
    // cinto com a argola: um mundo de argola pra uma chave só
    em(x - 13, 76 + y, 27, 3, '#2b1c12'); P(x - 2, 76 + y, 5, 3, '#cfa23e'); P(x - 1, 77 + y, 3, 1, '#6d4b14');
    if (!p.semChave) { const kx = x + 9, ky = 78 + y + (a ? Math.round(Math.sin(f * 2)) : 0); for (const [i, j] of [[1, 0], [2, 0], [0, 1], [3, 1], [0, 2], [3, 2], [1, 3], [2, 3]]) P(kx + i, ky + j, 1, 1, '#c3ccd0'); P(kx + 1, ky + 4, 3, 3, '#f6c437'); P(kx + 2, ky + 5, 1, 1, '#7a4f0d'); P(kx + 2, ky + 7, 1, 5, '#f6c437'); P(kx + 3, ky + 9, 1, 1, '#f6c437'); P(kx + 3, ky + 11, 1, 1, '#f6c437'); P(kx + 1, ky + 4, 1, 1, '#ffeaa0'); }
    // braços: manga dobrada no cotovelo
    const braco = (s, h, lado, jeito) => { const c = cotovelo(...s, ...h, 13.4, lado); parte(tubo(...s, ...c, 4.8, 4), CAMISA); parte(tubo(c[0], c[1], ...h, 3.2, 2.6), PELE); parte(bola(c[0], c[1], 4.2, 3.9), CAMISA, .1); parte(bola(...h, 3.4, 3.2), PELE, .15); dedos(h, jeito); };
    const dedos = (h, j) => { const [i, k] = h; if (j === 'aponta') { P(i + 2, k - 2, 6, 2, PELE[3]); P(i + 2, k, 6, 1, PELE[1]); P(i - 1, k - 3, 2, 1, PELE[3]); } else if (j === 'apontaE') { P(i - 8, k - 2, 6, 2, PELE[3]); P(i - 8, k, 6, 1, PELE[1]); } else if (j === 'cima') { P(i - 1, k - 8, 2, 6, PELE[3]); P(i + 1, k - 8, 1, 6, PELE[1]); } else if (j === 'baixo') { P(i - 1, k + 2, 2, 6, PELE[3]); P(i + 1, k + 2, 1, 6, PELE[1]); P(i - 1, k + 7, 2, 1, PELE[4]); } else if (j === 'aberta') for (const [q, t, l] of [[-3, -6, 4], [-1, -7, 5], [1, -7, 5], [3, -5, 4]]) { P(i + q, k + t, 1, l, PELE[3]); P(i + q + 1, k + t, 1, l, PELE[1]); } else if (j === 'polegar') { P(i - 1, k - 6, 3, 4, PELE[3]); P(i + 2, k - 6, 1, 4, PELE[1]); } else if (j === 'chave') { P(i + 3, k - 4, 3, 3, '#f6c437'); P(i + 4, k - 3, 1, 1, '#7a4f0d'); P(i + 4, k - 1, 1, 6, '#f6c437'); P(i + 5, k + 2, 1, 1, '#f6c437'); P(i + 5, k + 4, 1, 1, '#f6c437'); P(i + 3, k - 4, 1, 1, '#ffeaa0'); } };
    if (!p.semBracos) { braco(sE, mE, -1, p.dE); braco(sD, mD, 1, p.dD); }
    // pescoço e gola
    const [cdx, cdy] = p.cab || [0, 0], hx = x + .5 + cdx, hy = 29 + y + cdy, ix = Math.round(hx - .5), iy = Math.round(hy); parte(tubo(x + cdx * .4, 46 + y, hx, hy + 10, 4.6, 4.4), PELE, -.8); P(x - 6, 45 + y, 5, 3, CAMISA[3]); P(x + 2, 45 + y, 5, 3, CAMISA[2]); P(x - 6, 45 + y, 5, 1, CAMISA[4]); P(x - 2, 47 + y, 1, 1, CAMISA[1]); P(x + 2, 47 + y, 1, 1, CAMISA[1]);
    // cabeça comprida, orelhas de abano, cabelo branco só dos lados
    for (const l of [-1, 1]) { parte(bola(hx + l * 11, hy + 3, 3, 4.3), PELE, l < 0 ? .1 : -.4); P(hx + l * 11 - .5, hy + 2, 1, 3, PELE[1]); }
    parte(junta(bola(hx, hy - 1, 10.4, 11), bola(hx, hy + 6.4, 9.2, 7.6)), PELE, .1);
    for (const l of [-1, 1]) parte(bola(hx + l * 10, hy - 2.4, 2, 4.2), BIGODE, l < 0 ? 0 : -.6);
    if (p.careca) { P(ix - 5, iy - 10, 4, 1, PELE[4]); P(ix - 6, iy - 9, 2, 1, PELE[4]); P(ix - 3, iy - 14, 1, 3, BIGODE[2]); P(ix + 1, iy - 15, 1, 4, BIGODE[3]); P(ix + 2, iy - 15, 1, 1, BIGODE[3]); P(ix + 4, iy - 13, 1, 2, BIGODE[2]); P(ix - 4, iy - 7, 9, 1, PELE[2]); }
    // olhos: caídos de cansaço. No susto, arregalam
    const ol = p.olha || 0, sb = p.testa || 0;
    for (const l of [-1, 1]) {
      const ex = l < 0 ? ix - 6 : ix + 3, ey = iy, fora = l < 0 ? ex : ex + 3, dentro = l < 0 ? ex + 3 : ex;
      if (p.susto) { P(ex - (l < 0 ? 1 : 0), ey - 2, 5, 5, '#ffffff'); P(ex + 1, ey - 3, 2, 1, PELE[1]); P(ex + 1, ey, 2, 2, '#15100f'); P(ex, ey + 3, 4, 1, PELE[1]); }
      else if (p.pisca) { P(ex, ey, 4, 1, PELE[2]); P(ex, ey + 1, 4, 1, PELE[0]); P(fora, ey + 2, 1, 1, PELE[0]); }
      else { P(ex, ey, 4, 2, '#fbf7ee'); P(ex + (ol > 0 ? 2 : ol < 0 ? 0 : 1), ey, 2, 2, '#1b1718'); P(ex, ey - 1, 4, 1, PELE[0]); if (p.desce) { P(ex, ey, 4, 1, PELE[2]); P(ex, ey - 1, 4, 1, PELE[2]); P(ex, ey + 1, 4, 1, '#1b1718'); } P(fora, ey, 1, 1, PELE[1]); }
      if (!p.susto) { P(ex, ey + 2, 4, 1, PELE[1]); P(ex + 1, ey + 3, 2, 1, PELE[2]); }
      // sobrancelha grossa: sobe, franze ou pula fora do rosto
      const by = ey - 4 - (sb > 0 ? 1 : 0) - (p.susto ? 2 : 0) + (sb < 0 ? 1 : 0); P(l < 0 ? ex - 1 : ex, by, 5, 2, BIGODE[3]); P(l < 0 ? ex - 1 : ex, by + 1, 5, 1, BIGODE[2]); P(l < 0 ? ex - 1 : ex + 4, by + 2, 1, 1, BIGODE[1]); if (sb < 0) { P(dentro, by + 2, 1, 1, BIGODE[2]); P(l < 0 ? ex - 1 : ex + 4, by + 2, 1, 1, PELE[2]); } if (sb > 0) P(fora, by - 1, 1, 1, BIGODE[3]);
    }
    // boca embaixo do bigode; o bigode sobe quando ele fala
    const bc = p.boca || 0; if (bc) { P(ix - 3, iy + 12, 7, bc === 2 ? 3 : 2, '#3a1412'); P(ix - 2, iy + 12 + (bc === 2 ? 2 : 1), 5, 1, '#a8483f'); } else P(ix - 2, iy + 12, 5, 1, PELE[1]);
    const by = hy + 9 - (bc ? 1 : 0); parte(junta(bola(hx - 4.4, by, 6.6, 3.4), bola(hx + 4.4, by, 6.6, 3.4)), BIGODE, .2); P(ix - 11, by, 2, 2, BIGODE[2]); P(ix + 10, by, 2, 2, BIGODE[1]); P(ix, by - 1, 1, 4, BIGODE[1]); for (const i of [-8, -5, 4, 7]) P(ix + i, by + 1, 1, 1, BIGODE[1]);
    // narigão
    parte(bola(hx, hy + 4.6, 3.8, 3.5), ['#8f5238', '#c07a58', '#dc9a74', '#f0b996', '#ffd9bd'], .1); P(ix - 8, iy + 6, 2, 1, '#d98f73'); P(ix + 7, iy + 6, 2, 1, '#cf8468');
    if (!p.careca) capacete(m, hx, hy - 8 - (p.capSobe || 0), 12.6);
    const c = m.pronto(); c.cabeca = [ix, iy]; c.maoD = mD; c.maoE = mE; return c;
  }
  // o capacete, visto de frente: casco, nervura no meio e aba
  function capacete(m, x, y, r) {
    m.parte(so(bola(x, y, r, r * .98), (i, j) => j < y + 1), AMARELO, .05); m.P(x - 2, y - r + 1, 5, Math.round(r) - 1, AMARELO[3]); m.P(x - 2, y - r + 1, 1, Math.round(r) - 1, AMARELO[4]); m.P(x + 2, y - r + 1, 1, Math.round(r) - 1, AMARELO[1]);
    m.parte(tubo(x - r - .6, y + 1.4, x + r + .6, y + 1.4, 1.7, 1.7), AMARELO, .5, true); m.P(x - r - 1, y + 3, r * 2 + 3, 1, AMARELO[0]); m.P(x - 8, y - 5, 2, 1, AMARELO[1]); m.P(x - 7, y - 4, 2, 1, AMARELO[1]);
  }

  // ================= o Bob =================
  // a mesma figura do mascote, com rosto que vira, boca que fala, capacete e sustos
  const grade = memo(cara => { const g = Array.from({ length: 32 }, () => Array(32).fill(null)); for (const [, x, y, w, f] of window.Bob.svg(cara).matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="1" fill="(#\w+)"/g)) for (let i = 0; i < +w; i++) g[+y][+x + i] = f; return g; });
  const CB = { k: TRACO, w: '#f4f0e6', s: '#d3cbbd', c: '#ecd9bf', t: '#d6a77c', T: '#a8764f', e: '#121016', h: '#ffffff', n: '#24202a', N: '#6a6070', p: '#ff8fa3', P: '#e0667f', g: '#a9adb3', G: '#5d626b', D: '#3c4048', v: '#4a1418' };
  // rosto sem nada: onde estavam os olhos, o focinho e a boca fica só o pelo
  const liso = memo(() => { const g = grade('normal').map(l => l.slice()); for (let y = 10; y < 14; y++) for (const x of [10, 11, 12, 13]) { g[y][x] = CB.t; g[y][31 - x] = CB.t; } g[13][14] = g[13][17] = CB.c; for (const y of [14, 15]) for (let x = 13; x < 19; x++) g[y][x] = y === 14 ? CB.c : CB.w; for (const y of [16, 17]) for (let x = 12; x < 20; x++) g[y][x] = CB.w; return g; });
  // op: cara, vx e vy (pra onde o rosto aponta), boca (0, 1, 2), olho ('normal', 'fecha', 'susto', 'cima', 'desconfia'), papel (cartaz na boca), cap (null, 'alto', 'baixo' ou número)
  const bobVivo = memo(chave => {
    const op = JSON.parse(chave), [c, g] = tela(44, 52), OX = 6, OY = 18; let m;
    if (op.cara && op.cara !== 'normal') { m = grade(op.cara).map(l => l.slice()); if (op.vx) { const b = m.map(l => l.slice()), v = op.vx; for (let y = 9; y < 20; y++) for (let x = 9; x < 23; x++) { const o = x - v; m[y][x] = o >= 9 && o < 23 ? b[y][o] : b[y][x]; } } }
    else {
      m = liso().map(l => l.slice()); const vx = op.vx || 0, vy = op.vy || 0, set = (x, y, q) => { x += vx; y += vy; if (y >= 0 && y < 32 && x > 7 && x < 24) m[y][x] = CB[q]; }, olho = op.olho || 'normal';
      for (const l of [0, 1]) {
        const X = i => l ? 31 - i : i;
        if (olho === 'fecha') for (const x of [10, 11, 12, 13]) set(X(x), 12, 'e');
        else if (olho === 'susto') { for (const [y, de, ate] of [[8, 10, 12], [9, 9, 13], [10, 9, 13], [11, 9, 13], [12, 9, 13], [13, 10, 12]]) for (let x = de; x <= ate; x++) set(X(x), y, 'e'); for (const [x, y] of [[10, 9], [11, 9], [10, 10], [11, 10], [12, 12]]) set(l ? x + 9 : x, y, 'h'); }
        else if (olho === 'desconfia') { for (const x of [10, 11, 12, 13]) { set(X(x), 11, 'T'); set(X(x), 12, 'e'); } set(X(11), 13, 'e'); set(X(12), 13, 'e'); }
        else { for (const [x, y] of [[11, 10], [12, 10], [10, 11], [11, 11], [12, 11], [13, 11], [10, 12], [11, 12], [12, 12], [13, 12], [11, 13], [12, 13]]) set(X(x), y, 'e'); set(l ? 20 : 11, 11, 'h'); if (olho === 'brilha') { set(l ? 19 : 10, 11, 'h'); set(l ? 20 : 11, 12, 'h'); set(l ? 18 : 13, 12, 'h'); } }
      }
      for (const [x, y, q] of [[14, 14, 'n'], [15, 14, 'N'], [16, 14, 'N'], [17, 14, 'n'], [14, 15, 'n'], [15, 15, 'n'], [16, 15, 'n'], [17, 15, 'n']]) set(x, y, q);
      if (!op.boca) for (const [x, y] of [[13, 16], [15, 16], [16, 16], [18, 16], [14, 17], [17, 17]]) set(x, y, 'k');
      else { const ab = op.boca === 2 ? 3 : 2; for (let x = 13; x < 19; x++) set(x, 16, 'k'); for (let j = 1; j <= ab; j++) { set(13, 16 + j, 'k'); set(18, 16 + j, 'k'); for (let x = 14; x < 18; x++) set(x, 16 + j, j === ab ? 'p' : 'v'); } for (let x = 14; x < 18; x++) set(x, 17 + ab, 'k'); }
      if (op.bochecha) for (const [x, y, q] of [[8, 15, 'w'], [8, 16, 'w'], [8, 17, 'w'], [23, 15, 'w'], [23, 16, 'w'], [23, 17, 'w'], [9, 15, 'c'], [22, 15, 'c']]) m[y][x] = CB[q];
    }
    m.forEach((l, y) => l.forEach((q, x) => q && R(g, x + OX, y + OY, 1, 1, q)));
    if (op.papel) { const y = 17 + OY, x = 10 + OX; R(g, x - 1, y - 1, 14, 12, TRACO); R(g, x, y, 12, 10, '#f3e7bd'); R(g, x, y, 12, 3, '#e36c28'); R(g, x + 2, y + 1, 8, 1, '#fff3cf'); R(g, x + 2, y + 4, 8, 3, '#7fb6c9'); R(g, x + 4, y + 5, 4, 2, '#b4481a'); R(g, x + 2, y + 8, 7, 1, '#8d8466'); }
    if (op.cap !== undefined && op.cap !== null) { const dy = op.cap === 'alto' ? 0 : op.cap === 'baixo' ? 8 : op.cap; g.drawImage(capaceteBob(), OX - 1, OY - 9 + dy); }
    return c;
  });
  // o capacete do Seu Osmar na cabeça do Bob: grande demais
  const capaceteBob = memo(() => { const m = massa(34, 18); capacete(m, 16.5, 13, 12.4); return m.pronto(); });

  // de costas: a mesma silhueta, sem rosto, com o rabo enrolado no meio
  const COSTAS = ['................', '................', '...........kkkkk', '.........kkwwwww', '.......kkwwwwgww', '......kwwwwwwggw', '.....kwwwwwwwggg', '....kGGwwwwwwwgg', '...kGGGGwwwwwwwg', '...kGDGGswwwwwww', '..kGGDGGswwwwwww', '..kGDGgGswwwwwww', '..kGDGgGswwwwwww', '..kGDGgGsswwwwww', '..kGDGGGwsswwwww', '..kGDGgGwwsswwww', '..kGDGgswwwsssss', '..kGDGgswwwwwwww', '..kGDGGGwwwwwwww', '..kGDGgGswwwwwww', '..kGDGgGwswwwwww', '..kGDGgGwwswwwww', '...kGDGkwwwwwwww', '....kkkkwwwwwwww', '.......kwwwwwwww', '......kkwwwwwwww', '.....kwwwwwwwwww', '....kwwwwwwswwww', '....kwwwwwwskwww', '....kwwwwwwkkkkk', '.....kkkkkkk....', '................'];
  // o rabo é um penacho em pé: a base fica, a ponta balança
  function rabo(g, x, y, vai) { const L = [1, 1.6, 2.2, 2.9, 3.5, 4, 4.2, 4.2, 4, 3.4, 2.5, 1.4], n = L.length; for (const camada of [0, 1]) L.forEach((l, i) => { const k = i / (n - 1), cx = x + vai * k * k * 1.15 + Math.sin(k * 3.1) * .8, X = Math.round(cx - l), w = Math.round(l * 2) + 1; if (!camada) { R(g, X - 1, y - i, w + 2, 1, CB.g); if (i === n - 1) R(g, X, y - i - 1, w, 1, CB.g); return; } R(g, X, y - i, w, 1, CB.w); R(g, X + w - 1, y - i, 1, 1, CB.s); if (i > 5) R(g, X + 1, y - i, Math.max(1, w - 3), 1, i > 8 ? CB.G : CB.g); if (i % 3 === 1 && w > 4) R(g, X + 2, y - i, 1, 1, CB.s); }); }
  const bobCostas = memo((abana, sobe) => { const [c, g] = tela(40, 40); COSTAS.forEach((l, y) => { const t = [...(l + [...l].reverse().join(''))]; t.forEach((q, x) => CB[q] && R(g, x + 4, y + 4, 1, 1, CB[q])); }); rabo(g, 19.5, 31 - (sobe || 0), abana || 0); return c; });

  // pequenininhos, pros planos em que a fábrica é que manda
  const miniCostas = memo(() => mapa(['....kkkkk....', '..kkwwgwwkk..', '.kGwwgggwwGk.', 'kGGwwwgwwwGGk', 'kGDwwwwwwwDGk', 'kGDwwwwwwwDGk', 'kGDwwwwwwwDGk', 'kGDwwwgwwwDGk', '.kDwwgGgwwDk.', '..kwwgwgwwk..', '.kwwwsgswwwk.', '.kwwwwswwwwk.', '..kkkkkkkkk..'], CB));
  const OSM = { k: TRACO, y: '#ffcb3d', Y: '#b57d17', l: '#ffe896', b: '#d9dcd6', p: '#ba7f57', P: '#8f5a3c', o: '#e36c28', O: '#b4481a', r: '#f2f5c0', c: '#456a86', C: '#2f4a60', a: '#2b1c12', t: '#4a463c', T: '#33302a', q: '#241a14' };
  const miniOsmar = memo(passo => mapa(['.....kkkkk.....', '....klyyyYk....', '...klyyyyyYk...', '...kyyyyyyYk...', '..kyyyyyyyyYk..', '...kbppppPbk...', '...kbppppPbk...', '....kpppPPk....', '...kkkccckkk...', '..kcorooorOCk..', '.kccoroooroOCk.', '.kccoroooroOCk.', '.kccoroooroOCk.', '.kcCoroooroOCk.', '.kcCrrrrrrrrCk.', '.kpCoooooooOCk.', '.kpkaaaaaaakPk.', '..kkttttttTkk..', '...kttttttTk...', ...(passo ? ['...kttTkttTk...', '..kttTk.kttTk..', '..kttTk.kttTk..', '..kqqk...kqqk..', '..kkkk...kkkk..'] : ['...kttTkttTk...', '...kttTkttTk...', '...kttTkttTk...', '...kqqqkqqqk...', '...kkkkkkkkk...'])], OSM));

  // a pata vista de quem segura alguma coisa: a mão em (17, 0) e o braço descendo por a pontos
  const PATINHA = ['.....kkkkkkk......', '...kkwwwwwwwkk....', '..kwwwwwwwwwwwk...', '.kwwwwwwwwwwwwwk..', '.kwwwwwwwwwwwwwsk.', 'kwwwwwwwwwwwwwwsk.', 'kwwkwwwwkwwwwkwssk', 'kwwkwwwwkwwwwkwssk', 'kwwkwwwwkwwwwkwssk', '.kkwwwwwkwwwwwsssk', '..kkkkkkwwwwwwsssk', '......kwwwwwwwsssk'];
  const pata = memo(a => { const [c, g] = tela(44, a); for (let j = 10; j < a; j++) { const x = 23 - Math.round((j - 10) * .13) - (j % 13 === 6 ? 1 : 0), w = 13 + Math.round((j - 10) * .05); R(g, x - 1, j, w + 2, 1, CB.k); R(g, x, j, w, 1, CB.w); R(g, x + w - 4, j, 4, 1, CB.s); if (j % 13 === 9) R(g, x + 2, j, 1, 3, CB.s); if (j > 26 && j < 42) R(g, x + 1 + (j % 3), j, w - 5, 1, CB.g); if (j > 29 && j < 39) R(g, x + 3, j, w - 8, 1, '#7d828b'); } g.drawImage(mapa(PATINHA, CB), 17, 0); return c; });

  // desenha o Bob com os pés em (x, y). estica: [largura, altura] pra amassar e esticar nos pulos
  function poeBob(g, x, y, op = {}) { const { estica, costas, abana, a, ...resto } = op; if (a !== undefined) g.globalAlpha = a; if (costas) { g.drawImage(bobCostas(abana || 0, op.sobe || 0), Math.round(x) - 20, Math.round(y) - 35); g.globalAlpha = 1; return; } const c = bobVivo(JSON.stringify(resto)); if (estica) { const [ex, ey] = estica, w = Math.round(44 * ex), h = Math.round(52 * ey); g.drawImage(c, Math.round(x - 22 * ex), Math.round(y - 49 * ey), w, h); } else g.drawImage(c, Math.round(x) - 22, Math.round(y) - 49); g.globalAlpha = 1; }
  // poses do Seu Osmar que se repetem ficam guardadas
  const osmarPronto = memo(chave => osmar(JSON.parse(chave)));
  function poeOsmar(g, x, y, p = {}) { const c = osmarPronto(JSON.stringify(p)); g.drawImage(c, Math.round(x) - MEIO, Math.round(y) - PE); return c; }

  // ---- os retratos da caixa de fala: dois quadros de 32×32, boca fechada e boca aberta
  // p: a mesma pose que o personagem usa em cena (capacete, susto, careca)
  function retrato(quem, p = {}) {
    const [c, g] = tela(64, 32); for (const b of [0, 1]) {
      const x = b * 32; g.save(); g.beginPath(); g.rect(x, 0, 32, 32); g.clip();
      if (quem === 'Bob') { Px.degrade(g, x, 0, 32, 32, ['#a5856a', '#7c5f52', '#54403d'], 5); g.drawImage(bobVivo(JSON.stringify(Object.assign({ boca: b }, p))), x - 6, p.cap ? -10 : -15); }
      else if (quem === 'Seu Osmar') { Px.degrade(g, x, 0, 32, 32, ['#6c8d86', '#4a686a', '#30474c'], 5); const v = osmarPronto(JSON.stringify(Object.assign({ boca: b }, p))), [i, j] = v.cabeca; g.drawImage(v, x + 16 - i, (p.careca ? 16 : 19) - j); }
      else { // do outro lado da porta: só a sombra de quem veio cobrar
        Px.degrade(g, x, 0, 32, 32, ['#e8c98a', '#c08a4e', '#7d4a30'], 5); const S = '#1a1014'; R(g, x + 9, 6, 14, 6, S); R(g, x + 6, 11, 20, 2, S); R(g, x + 10, 13, 12, 9, S); R(g, x + 13, 21, 6, 3, S); R(g, x + 6, 24, 20, 8, S); R(g, x + 4, 26, 24, 6, S); R(g, x + 11, 4, 10, 2, S); R(g, x + 9, 9, 14, 1, '#4a2a2c'); if (b) { R(g, x + 13, 18, 6, 2, '#c08a4e'); } for (const i of [0, 31]) R(g, x + i, 0, 1, 32, '#5a3524'); R(g, x + 15, 0, 1, 32, '#5a3524', .35); }
      g.restore();
    } return c.toDataURL();
  }
  return { poeOsmar, poeBob, pata, miniCostas, miniOsmar, capaceteBob, retrato, massa, bola, tubo, so };
})();
