// ---------- O saguão da firma no fim da tarde: a porta do elevador abre, todo mundo passa na catraca e pega o fretado parado na calçada ----------
// A câmera olha de dentro pra fora, então a porta do fretado fica virada pra gente. A rua, o fretado e o Bob pequeno são os de rua.js, com a rua mais pra cima
const Saguao = (() => {
  const { mix, tela, R, sorte, acaso, liso, entre, luz, tons, marca, degrade, escreve } = Px;
  let W = 0, H = 0, w = 0, h = 0, m = 0, F = 0, yt = 0, dy = 0, yc = 0, yg = 0, bx = 0, P = 0, teto = 0, pronto = {};
  // yt: a soleira da porta de vidro. F: quanto de piso aparece. dy: quanto a rua subiu. yc: meio-fio. yg: a calçada do outro lado
  function prepara(a, b) { W = a; H = b; w = Math.ceil(a / 2); h = Math.ceil(b / 2); m = w >> 1; F = Math.max(38, Math.min(56, Math.round(h * .31))); yt = h - F; teto = h < 135 ? 9 : 14; const r = Rua.usa(null, 0, 0); P = r.P; bx = Math.floor(r.bx); dy = r.yc + 13 - yt; yc = yt - 13; yg = yc - 36; pronto = {}; }
  const guarda = (k, f) => pronto[k] || (pronto[k] = f());

  // ================= lá fora: a rua da firma e os prédios do outro lado =================
  const TOM = {
    tarde: { ceu: ['#27295f', '#4d3b80', '#93507f', '#dd7763', '#ffb56e', '#ffd58f'], longe: ['#8d5482', '#b56f86', '#6f4374'], perto: [['#53406a', '#8a6687', '#3a2d52', '#2b2347'], ['#3f4272', '#6e72a4', '#2c2e57', '#212347'], ['#6b4660', '#a56f77', '#4d3350', '#352645']], acesa: '#ffd58a', calcada: ['#6d5f74', '#a78f95', '#51475f'], meio: ['#a8939a', '#443b52'], rua: ['#3c384c', '#332f43'], risco: ['#49435a', '#2b2839'], divisa: '#c89145', cal: ['#786a7e', '#b9a2a4', '#5b5068'], tatil: ['#c18b3c', '#f0c474'], loja: '#ffe2a2' },
    noite: { ceu: ['#070d24', '#0d1a42', '#1b3269', '#35508f', '#5a609a'], longe: ['#24376c', '#2f4680', '#1a2a57'], perto: [['#1f2c52', '#3c5285', '#16203f', '#0e1731'], ['#223a68', '#446597', '#182a4e', '#101c3a'], ['#2f2f55', '#55568a', '#212141', '#151733']], acesa: '#ffcf7c', calcada: ['#454b5e', '#7d86a0', '#353a4b'], meio: ['#6a728c', '#262b3a'], rua: ['#1a2030', '#141927'], risco: ['#26304a', '#10141f'], divisa: '#8a6f35', cal: ['#464d62', '#7d86a0', '#343a4c'], tatil: ['#7c6231', '#a4854a'], loja: '#ffd890' } };
  // um prédio de frente, com janelas em fileira, algumas acesas, e a loja embaixo
  function predio(k, x, l, a, pal, T, sem, loja) {
    const [co, cl, so, ja] = pal, y = yg - a, q = sorte(sem), v = 9, som = Math.max(2, Math.round(l * .16)); R(k, x, y, l, a, co); R(k, x, y, 1, a, cl); R(k, x + l - som, y, som, a, so); R(k, x - 1, y, l + 2, 2, cl); R(k, x - 1, y + 2, l + 2, 1, so); if (q() < .6) { const t = x + 3 + Math.floor(q() * (l - 10)); R(k, t, y - 6, 6, 6, so); R(k, t, y - 6, 6, 1, cl); } else { R(k, x + l - 5, y - 11, 1, 11, so); R(k, x + l - 6, y - 8, 3, 1, so); }
    for (let j = y + 6; j < yg - 17; j += v) { R(k, x + 1, j + 6, l - 2, 1, mix(co, so, .6)); for (let i = x + 3; i + 4 < x + l - 1; i += 7) { const c = q(), ac = c < .42; R(k, i, j, 4, 5, ac ? T.acesa : ja); R(k, i, j, 4, 1, ac ? '#fff3cf' : mix(ja, cl, .4)); if (ac && c < .1) R(k, i + 1, j + 2, 2, 3, mix(T.acesa, '#5a3a3a', .7)); else if (ac && c < .2) R(k, i, j, 4, 2, mix(T.acesa, '#a5603f', .5)); R(k, i, j + 5, 4, 1, mix(co, cl, .5)); } }
    const s = yg - 13; R(k, x, s - 3, l, 16, so); if (loja === 'fechada') { R(k, x + 3, s, l - 6, 13, '#5d5a6d'); for (let j = s + 1; j < yg; j += 2) R(k, x + 3, j, l - 6, 1, '#48465a'); R(k, x + 3, s, l - 6, 1, '#7d7a90'); return; }
    R(k, x + 2, s, l - 4, 13, T.loja); R(k, x + 2, s, l - 4, 2, '#fff6d8'); for (let i = x + 5; i < x + l - 5; i += 6) { R(k, i, s + 6, 3, 7, mix(T.loja, '#7a4a30', .55)); R(k, i, s + 6, 3, 1, mix(T.loja, '#7a4a30', .25)); } R(k, x + 2, s + 9, l - 4, 1, mix(T.loja, '#7a4a30', .7)); const e = l - 9; R(k, x + e, s + 3, 5, 10, mix(T.loja, '#5a3626', .75)); R(k, x + e + 1, s + 4, 3, 4, T.loja);
    for (let i = 0; i < l; i += 4) { R(k, x + i, s - 3, 2, 4, loja); R(k, x + i + 2, s - 3, Math.min(2, l - i - 2), 4, '#efe4d2'); R(k, x + i, s + 1, 2, 1, mix(loja, '#000000', .35)); } R(k, x, s - 4, l, 1, mix(loja, '#ffffff', .3));
  }
  function fazFora(noite) {
    const T = TOM[noite ? 'noite' : 'tarde'], [c, k] = tela(w, yt + 2), q = sorte(noite ? 5 : 19); degrade(k, 0, 0, w, yg + 2, T.ceu, 7);
    if (noite) for (let i = 0; i < 16; i++) R(k, q() * w, q() * yg * .5, 1, 1, i % 3 ? '#8fa6d8' : '#ffffff'); else { luz(k, m - 13, yg - 26, 34, '#ffce86', .55); for (const [x, y, l] of [[.10, .30, 24], [.52, .20, 30], [.30, .44, 20], [.78, .38, 18]]) { const X = x * w, Y = y * yg; R(k, X, Y, l, 1, '#f09a80', .75); R(k, X + 4, Y - 1, l * .55, 1, '#ffbf98', .8); R(k, X + 3, Y + 1, l * .8, 1, '#a65a80', .6); } }
    // a cidade ao longe, na fresta entre os prédios da frente
    for (let x = -2; x < w;) { const l = 4 + Math.floor(q() * 5), a = 26 + Math.floor(q() * 20); R(k, x, yg - a, l, a, T.longe[0]); R(k, x, yg - a, 1, a, T.longe[1]); R(k, x + l - 1, yg - a, 1, a, T.longe[2]); for (let y = yg - a + 3; y < yg; y += 3) for (let i = x + 1; i < x + l - 1; i += 2) if (q() < .3) R(k, i, y, 1, 1, T.acesa, .7); x += l; }
    const A = yg - teto; predio(k, -7, 31, Math.min(A - 3, 57), T.perto[0], T, 11, '#c9573f'); predio(k, m - 5, 26, Math.min(A - 13, 38), T.perto[2], T, 23, 'fechada'); predio(k, m + 22, 30, Math.min(A - 5, 52), T.perto[1], T, 37, '#2f8f6c'); if (w > 88) predio(k, m + 53, 26, Math.min(A - 9, 44), T.perto[0], T, 51, '#c99a3a');
    // calçada de lá, a rua e a calçada da firma
    R(k, 0, yg, w, 8, T.calcada[0]); R(k, 0, yg, w, 1, T.calcada[1]); for (let x = 4; x < w; x += 11) R(k, x, yg + 1, 1, 7, T.calcada[2]); R(k, 0, yg + 8, w, 1, T.meio[0]); R(k, 0, yg + 9, w, 1, T.meio[1]); R(k, 0, yg + 10, w, 26, T.rua[0]); R(k, 0, yg + 10, w, 2, T.rua[1]); R(k, 0, yc - 2, w, 2, T.rua[1]); for (let i = 0; i < 30; i++) R(k, q() * w, yg + 12 + Math.floor(q() * 21), 2 + q() * 5, 1, q() < .5 ? T.risco[0] : T.risco[1], .6); for (let x = -4; x < w; x += 13) { R(k, x, yg + 22, 7, 1, T.divisa); R(k, x, yg + 23, 7, 1, mix(T.divisa, T.rua[1], .45)); }
    R(k, 0, yc, w, 1, T.meio[0]); R(k, 0, yc + 1, w, 1, T.meio[1]); R(k, 0, yc + 2, w, 14, T.cal[0]); R(k, 0, yc + 2, w, 1, T.cal[1]); for (let x = bx % 17; x < w; x += 17) R(k, x, yc + 3, 1, 12, T.cal[2]); R(k, 0, yc + 9, w, 1, T.cal[2]); for (let x = bx - 9; x < bx + 9; x += 2) { R(k, x, yc + 3, 2, 2, T.tatil[0]); R(k, x, yc + 3, 1, 1, T.tatil[1]); }
    // os postes do outro lado, já acesos, e a luz do saguão que vaza pra calçada
    for (const x of [m - 11, m + 20]) { R(k, x, yg - 33, 2, 35, '#17152a'); R(k, x, yg - 33, 1, 35, noite ? '#3a4566' : '#5d4a68'); R(k, x - 4, yg - 35, 10, 2, '#17152a'); R(k, x - 4, yg - 33, 3, 1, '#fff3cc'); R(k, x + 3, yg - 33, 3, 1, '#fff3cc'); luz(k, x, yg - 32, noite ? 13 : 10, '#ffcf8a', noite ? .5 : .28); }
    for (let j = 0; j < 11; j++) R(k, bx - 14 - j * .5, yt - j, 29 + j, 1, '#ffd9a0', .20 * (1 - j / 11)); return c;
  }

  // ================= por dentro: vidro, piso polido, recepção, catracas e o relógio =================
  const VAO = 47;   // altura da porta de vidro: cabe a porta do fretado inteira
  // o que fica na frente da rua: caixilhos, reflexo no vidro, teto e a placa de saída
  function fazVidro() {
    const [c, k] = tela(w, yt + 3), E = '#151325', L = '#6d6484', Q = '#a87a5a';
    for (let y = teto; y < yt; y++) { const a = (yt - y) * .5; for (const [x, l, o] of [[-34, 8, .07], [-20, 3, .07], [22, 12, .05], [40, 3, .06]]) R(k, x + a, y, l, 1, '#ffffff', o); } k.clearRect(bx - 12, yt - VAO, 25, VAO);
    const poste = (x, y0) => { R(k, x, y0, 3, yt - y0, E); R(k, x, y0, 1, yt - y0, L); R(k, x + 2, y0, 1, yt - y0, Q, .7); }, viga = (y, x0, x1) => { R(k, x0, y, x1 - x0, 3, E); R(k, x0, y, x1 - x0, 1, L); R(k, x0, y + 2, x1 - x0, 1, Q, .6); };
    for (let y = yt - VAO - 3; y > teto + 6; y -= 31) viga(y, 0, w); viga(yt - 3, 0, bx - 13); viga(yt - 3, bx + 14, w); for (let x = bx - 34; x > -3; x -= 21) poste(x, teto); for (let x = bx + 34; x < w; x += 21) poste(x, teto); poste(bx - 15, teto); poste(bx + 13, teto);
    // a placa de saída, em cima da porta
    const ys = yt - VAO - 14; if (ys > teto + 1) { R(k, bx - 12, ys, 25, 10, '#0c1512'); R(k, bx - 11, ys + 1, 23, 8, '#12734c'); R(k, bx - 11, ys + 1, 23, 1, '#1f9a68'); escreve(k, 'SAÍDA', bx - 8, ys + 3, '#d9ffe9'); luz(k, bx, ys + 5, 17, '#37d692', .22); }
    // o teto de madeira, com duas fileiras de luz
    tons(k, 0, 0, w, teto, ['#1d1420', '#34222a', '#573a30', '#7f573f', '#ad7c55'], (x, y) => 1.2 + y / teto * 1.9 - Math.abs(x - m) / m * .8 - ((x + 400 + Math.round((x - m) * (teto - y) * .02)) % 7 === 0 ? .9 : 0)); for (const [y, l, v] of [[2, 11, 22], [teto - 5, 8, 16]]) for (let i = -4; i < 5; i++) { const x = m + i * v - (l >> 1); R(k, x, y, l, 2, '#fff6d8'); R(k, x, y + 2, l, 1, '#e8bb7a'); } viga(teto, 0, w); return c;
  }
  // o piso guarda o reflexo do céu perto da porta e escurece perto da gente
  function fazPiso(noite) {
    const [c, k] = tela(w, F), RA = noite ? ['#15161f', '#20222f', '#343645', '#50505c', '#77706f', '#a59383', '#e2c39a'] : ['#1b1724', '#2b2431', '#473843', '#6c5157', '#9a7163', '#cf9b74', '#ffcf98']; tons(k, 0, 0, w, F, RA, (x, y) => 3.5 - y / F * 2.5 - Math.abs(x - bx) / w * 1.3 + 1.7 * Math.exp(-Math.pow((x - bx) / 13, 2)) * (1 - y / F * .8) + (acaso(Math.floor((x - m) / (12 + y * .16)), Math.floor(Math.sqrt(y) * 1.1), 4) - .5) * .5);
    // juntas do piso, abrindo pra perto da gente
    for (let i = -6; i <= 6; i++) for (let y = 0; y < F; y++) R(k, m + 6 + i * (12 + y * .16), y, 1, 1, '#120f1a', .32); for (let j = 1, y = 5; y < F; j++, y += 5 + j * 2.4) { R(k, 0, y, w, 1, '#120f1a', .34); R(k, 0, y + 1, w, 1, '#ffe2bd', .07); } R(k, 0, 0, w, 1, '#0f0d17'); R(k, 0, 1, w, 1, '#ffe2bd', .35);
    // o capacho com o quadrado da firma
    for (let y = 0; y < 11; y++) { const a = 13 + y * .22; R(k, bx - a, y + 3, a * 2 + 1, 1, y === 0 || y === 10 ? '#1d4152' : '#2f6478'); R(k, bx - a, y + 3, 2, 1, '#1d4152'); R(k, bx + a - 1, y + 3, 2, 1, '#1d4152'); } R(k, bx - 13, 4, 27, 1, '#5f9ab0', .6); marca(k, bx - 3, 5, 7, '#a9d3d8'); return c;
  }
  // o balcão da recepção, com a recepcionista sem rosto, e o vaso do outro lado
  function fazBalcao() {
    const [c, k] = tela(34, 34); R(k, 9, 4, 8, 9, '#0d131a'); R(k, 6, 13, 14, 6, '#0d131a'); R(k, 10, 5, 6, 7, '#5b768b'); R(k, 10, 8, 3, 2, '#7391a6'); R(k, 10, 5, 6, 3, '#1b2832'); R(k, 11, 5, 3, 1, '#46617a'); R(k, 9, 7, 1, 3, '#1b2832'); R(k, 16, 7, 1, 3, '#1b2832'); R(k, 9, 9, 1, 1, '#8fd8c4'); R(k, 11, 12, 4, 1, '#4d667a'); R(k, 8, 13, 10, 6, '#28394c'); R(k, 7, 14, 12, 5, '#28394c'); R(k, 8, 13, 10, 1, '#41586f'); R(k, 7, 14, 1, 5, '#41586f'); R(k, 11, 13, 4, 1, '#e9eef1'); R(k, 12, 14, 2, 1, '#e9eef1'); R(k, 12, 14, 1, 5, '#2b6cc4');
    R(k, 21, 9, 9, 8, '#0d1519'); R(k, 21, 9, 9, 1, '#6d8494'); R(k, 22, 10, 7, 6, '#0f2730'); marca(k, 24, 11, 4, '#8fd8c4'); R(k, 24, 17, 3, 2, '#40525f'); R(k, 0, 18, 33, 16, '#1b120f'); R(k, 0, 19, 32, 14, '#6d4530'); R(k, 0, 18, 33, 2, '#e7b981'); R(k, 0, 20, 33, 1, '#8f6040'); for (let x = 2; x < 32; x += 4) R(k, x, 21, 1, 12, '#54331f'); R(k, 29, 21, 3, 12, '#4a2d1c'); R(k, 9, 22, 11, 9, '#6d4530'); marca(k, 11, 23, 7, '#f1d6a8'); R(k, 0, 32, 32, 2, '#2f1d14'); return c;
  }
  function fazVaso() {
    const [c, k] = tela(24, 40); k.translate(0, 6); for (const [a, b, cor, claro] of [[-10, -8, '#1d5138', '#3f8a55'], [10, -9, '#1d5138', '#3f8a55'], [-8, -15, '#25663f', '#57a566'], [9, -16, '#25663f', '#57a566'], [-4, -21, '#2f7a4c', '#7cc78a'], [5, -22, '#2f7a4c', '#7cc78a'], [0, -25, '#3a8f56', '#9ad99c']]) for (let i = 0; i <= 14; i++) { const t = i / 14, X = 12 + a * t * (1.5 - t * .5), Y = 24 + b * t * (1.35 - t * .35) + t * t * Math.abs(a) * .5, l = t < .2 ? 1 : t < .75 ? 3 : 2; R(k, X - 1, Y, l, 2, cor); R(k, X - 1, Y, l > 2 ? 2 : 1, 1, claro); }
    R(k, 6, 22, 13, 11, '#1b2028'); R(k, 7, 23, 11, 9, '#d9d2c4'); R(k, 7, 23, 11, 1, '#ffffff'); R(k, 15, 24, 3, 8, '#a59d8e'); R(k, 7, 28, 11, 2, '#2f6478'); return c;
  }
  // a catraca: um pedestal de cada lado; a luz fica verde quando passa alguém
  function catraca(g, x, base, passa) { R(g, x - 1, base - 1, 7, 2, '#0d0b14', .45); R(g, x, base - 13, 5, 13, '#14171d'); R(g, x + 1, base - 12, 3, 12, '#66747f'); R(g, x + 1, base - 12, 1, 12, '#9fb0ba'); R(g, x, base - 14, 5, 2, '#c5d2d9'); R(g, x, base - 14, 5, 1, '#eef4f7'); R(g, x + 1, base - 10, 3, 2, passa ? '#3df09a' : '#e0503f'); if (passa) luz(g, x + 2, base - 9, 7, '#3df09a', .6); }
  const HORA = ['18:03', '18:01', '19:12', '18:04'];
  function fazRelogio(texto) { const [c, k] = tela(33, 24); R(k, 5, 0, 1, 10, '#14121f'); R(k, 27, 0, 1, 10, '#14121f'); R(k, 0, 9, 33, 14, '#0b0a12'); R(k, 1, 10, 31, 12, '#241a22'); R(k, 1, 10, 31, 1, '#5b4a58'); R(k, 2, 11, 29, 10, '#140c0a'); let x = 5; for (const d of texto) if (d === ':') { R(k, x, 14, 1, 1, '#ffb02e'); R(k, x, 17, 1, 1, '#ffb02e'); x += 2; } else { escreve(k, d, d === '1' ? x + 1 : x, 13, '#ffb02e', true); x += 6; } return c; }

  // a folha de vidro da porta: abre pros lados
  function folhas(g, abre) { const d = Math.round(11 * abre); for (const s of [-1, 1]) { const x = s < 0 ? bx - 12 - d : bx + 1 + d, x0 = Math.max(s < 0 ? bx - 12 : bx + 1, x), x1 = Math.min(s < 0 ? bx : bx + 13, x + 12), l = x1 - x0; if (l < 1) continue; R(g, x0, yt - VAO, l, VAO, '#cfe6ff', .09); if (s < 0) R(g, x1 - 1, yt - VAO, 1, VAO, '#c9d4dc', .9); else R(g, x0, yt - VAO, 1, VAO, '#c9d4dc', .9); R(g, x0, yt - VAO, l, 1, '#c9d4dc', .7); R(g, x0, yt - 2, l, 2, '#c9d4dc', .8); if (l > 9) marca(g, x0 + (s < 0 ? 3 : 2), yt - 28, 6, '#eef4f7'); } }

  // ================= quem passa =================
  // cada um: { quem: 'colega' | 'bob' | 'fred', sai: quando aparece embaixo, vel: pontos por segundo, lado: por qual catraca, banco: em qual janela senta }
  const FILA = [
    [{ quem: 'colega', sai: -1.32, banco: 3 }, { quem: 'colega', sai: -.88, banco: 2 }, { quem: 'colega', sai: -.44, banco: 1 }, { quem: 'bob', sai: 0 }],
    [{ quem: 'colega', sai: -.52, banco: 3 }, { quem: 'colega', sai: -.08, banco: 2 }, { quem: 'bob', sai: -.05, vel: 112, lado: -1 }],
    [{ quem: 'bob', sai: -.10, nota: 1 }],
    [{ quem: 'bob', sai: -.20, olha: .42 }, { quem: 'fred', sai: .28 }]];
  const VEL = 50, y0 = () => h + 16, chega = p => p.sai + (y0() - (yc + 7)) / (p.vel || VEL) + (p.olha || 0), SOBE = .44;
  // sobe os dois degraus e some no corredor: a mesma subida da manhã, com qualquer figura
  function embarca(T, k, t, x, img, larg = 0) {
    const a = Rua.seg(t, t + .15, k), b = Rua.seg(t + .17, t + .30, k), c = Rua.seg(t + .31, t + SOBE, k), y = entre(entre(T.yc + 7, T.yc - 7, a), T.yc - 11, b) - Math.sin(a * Math.PI) * 4 - Math.sin(b * Math.PI) * 2, faz = () => Rua.bicho(img(a > 0 && a < 1 || b > 0 && b < 1 ? 1 + Math.floor(k * 14) % 2 : 0), T.bx + x + larg - 11 * c, y);
    if (a < .55) { Rua.sombra(T.bx, T.yc + 7); faz(); } else if (c < 1) Rua.recorta(P + x + T.PORTA, T.yc - 31, 9, 25, faz);
  }
  const plano = n => { const f = FILA[n], ultimo = Math.max(...f.map(chega)), fecha = ultimo + SOBE + .10, sai = fecha + .26; return { f, fecha, sai, dura: [sai + .82, sai + .50, sai + .72, sai + .76][n] }; };
  const DURA = n => plano(n).dura;

  function pinta(G, n, k, vida) {
    const { f, fecha, sai } = plano(n), noite = n === 2, T = Rua.usa(G, 0, -dy * 2), g = guarda('folha', () => tela(w, h)), k2 = g[1]; G.imageSmoothingEnabled = false; G.drawImage(guarda('fora' + noite, () => fazFora(noite)), 0, 0, w * 2, (yt + 2) * 2);
    // o fretado, parado de porta aberta; os bancos vão enchendo
    const u = k - sai, corre = u > 0, d = corre ? 165 * u * u : 0, abre = 1 - liso(fecha, fecha + .16, k), sentados = [n === 2 || n === 3 ? 1 : 0, 0, 0, 0], corredor = []; let bobDentro = null, rosto = null, quica = 0;
    for (const p of f) { const t = chega(p), dentro = k - t - SOBE; quica += Rua.mola(k - t - .15, 2) + Rua.mola(k - t - .30, 1.5); if (dentro < 0) continue; if (p.quem === 'bob') { const alvo = 22, x = Math.max(alvo, 47 - dentro * 62); bobDentro = { cara: x > alvo ? 'acordado' : n === 3 ? 'susto' : Rua.pisca(vida) ? 'dormindo' : 'acordado', corredor: x }; } else if (p.quem === 'fred') rosto = { i: 3, x: 11 * (1 - liso(0, .18, dentro)) }; else { const x = T.JAN[p.banco] + 4, X = 50 - dentro * 70; if (X > x) corredor.push(X); else sentados[p.banco] = 1; } }
    if (n === 3) { sentados[1] = 0; sentados[2] = 1; } if (n === 2) sentados[2] = sentados[3] = 1;
    Rua.fretado(P + d, T.yc - 1, { dia: false, lado: true, abre, giro: d / 5, corre: d * 2, inc: corre ? -2.6 * liso(0, .14, u) * (1 - .6 * liso(.35, .9, u)) : 0, sobe: Math.round(quica) + (corre ? 0 : Rua.treme(k)), bal: corre ? Math.floor(vida * 6) % 2 : 0, passo: k, sentados, corredor, bob: bobDentro, rosto, vago: true, freia: !corre, seta: k > fecha && Math.floor(k * 6) % 2 === 0 }); Rua.fumaca(t => P + 3 + 165 * t * t, T.yc - 1, u, false);
    // quem ainda não embarcou, do mais longe pro mais perto. Passou da soleira, está lá fora, atrás do vidro
    const andando = f.map(p => { const v = p.vel || VEL, t = chega(p), fim = t - (p.olha || 0), y = Math.max(yc + 7, y0() - Math.max(0, k - p.sai) * v), l = p.lado || 0, x = bx + l * 15 * liso(yt + 6, yt + 17, y) + (m - bx) * liso(yt + 30, h + 6, y), passo = k < fim && y > yc + 7, ph = Math.floor(k * (v > 80 ? 15 : 8.5) + (p.quem === 'colega' ? 0 : .5)) % 4, q = passo ? [0, 1, 0, 2][ph] : 0; return { p, t, fim, x, y, q, sobe: passo ? (q ? 1 : 0) : 0 }; }), figura = (p, q, virado) => p.quem === 'colega' ? Colegas.costas(q) : p.quem === 'fred' ? Colegas.fred(q) : virado ? Rua.frente('susto', 0) : p.nota ? Colegas.comNota(Rua.costas(q)) : Rua.costas(q), larg = p => p.nota ? 2 : 0;
    const desenha = a => { const espia = a.p.olha && k >= a.fim + .06 && k < a.t - .06; Rua.sombra(a.x, a.y + dy, a.p.quem === 'fred' ? 11 : 9); Rua.bicho(figura(a.p, a.q, espia), a.x + larg(a.p), a.y + dy - a.sobe); }, fila = andando.filter(a => k < a.t).sort((a, b) => a.y - b.y);
    for (const a of andando) if (k >= a.t) embarca(T, k, a.t, d, q => figura(a.p, q), larg(a.p)); for (const a of fila) if (a.y <= yt) desenha(a);
    // o saguão
    G.drawImage(guarda('vidro', fazVidro), 0, 0, w * 2, (yt + 3) * 2); G.drawImage(guarda('piso' + noite, () => fazPiso(noite)), 0, yt * 2, w * 2, F * 2);
    const perto = Math.min(...andando.map(a => k < a.t + .5 ? Math.abs(a.y - yt + 2) : 99)); k2.clearRect(0, 0, w, h); folhas(k2, 1 - liso(16, 30, perto)); G.drawImage(g[0], 0, 0, w * 2, h * 2);
    // o piso polido devolve a rua de cabeça pra baixo, mais fraca quanto mais perto da gente
    for (let i = 0; i < 5; i++) { G.save(); G.globalAlpha = [.30, .22, .15, .09, .05][i]; G.beginPath(); G.rect(0, (yt + 2 + i * 9) * 2, W, 18); G.clip(); G.translate(0, yt * 4 + 2); G.scale(1, -1); G.drawImage(G.canvas, 0, Math.max(0, yt * 2 - 100), W, 100, 0, yt * 2 - 100, W, 100); G.restore(); }
    // o relógio, a recepção, o vaso e as catracas, na ordem de quem está na frente
    const rel = guarda('relogio' + n, () => fazRelogio(HORA[n])), xr = Math.max(3, Math.min(bx - 48, m - 32)); G.drawImage(rel, xr * 2, teto * 2, rel.width * 2, rel.height * 2); luz(G, (xr + 16) * 2, (teto + 16) * 2, 34, '#ff9a3c', .22);
    const bal = guarda('balcao', fazBalcao), vaso = guarda('vaso', fazVaso), yb = yt + 17; G.drawImage(bal, Math.min(0, bx - 58) * 2, (yb - 34) * 2, 68, 68); G.drawImage(vaso, (Math.max(bx + 16, w - 19)) * 2, (yt + 11 - 40) * 2, 48, 80);
    const base = yt + Math.round(F * .5), passa = x => fila.some(a => Math.abs(a.x - x) < 7 && a.y > base - 13 && a.y < base + 5), roletas = () => { k2.clearRect(0, 0, w, h); for (let i = -3; i <= 1; i++) { const x = bx + 6 + i * 15; if (x > w) continue; catraca(k2, x, base, i < 1 && passa(x + 9)); } G.drawImage(g[0], 0, 0, w * 2, h * 2); };
    for (const a of fila) if (a.y > yt && a.y <= base) desenha(a); roletas(); for (const a of fila) if (a.y > base) desenha(a); Predio2D.vinheta(G);
  }

  // o que toca, contado da abertura da porta do elevador
  function sons(n, S) {
    const { f, fecha, sai } = plano(n), l = [[.01, S.porta], [fecha, S.ar2], [sai, () => S.motorzao(1, 1)]]; for (const p of f) { const v = p.vel || VEL, t = chega(p), cat = p.sai + (y0() - yt - F * .5) / v; if (cat > .05) l.push([cat, S.catraca]); l.push([t + .13, S.patinha], [t + .28, S.patinha]); if (p.quem === 'bob') for (let i = 0; i < 9; i++) { const q = p.sai + .15 + i * (v > 80 ? .09 : .17); if (q < t) l.push([q, S.patinha]); } if (p.quem === 'fred') for (let i = 0; i < 7; i++) { const q = p.sai + .2 + i * .24; if (q > .05 && q < t) l.push([q, () => S.passo(.35)]); } if (p.olha) l.push([t - .36, S.susto]); } if (n < 2) for (let t = .10, fim = Math.max(...f.filter(p => p.quem === 'colega').map(chega)); t < fim; t += .235) l.push([t, S.marcha]); return l;
  }
  // adianta a pintura, uma peça por quadro
  function aquece(n) { const noite = n === 2, q = [['fora' + noite, () => fazFora(noite)], ['vidro', fazVidro], ['piso' + noite, () => fazPiso(noite)], ['balcao', fazBalcao], ['vaso', fazVaso]].find(([k]) => !pronto[k]); if (q) { guarda(...q); return true; } return false; }
  return { prepara, pinta, sons, aquece, DURA };
})();
