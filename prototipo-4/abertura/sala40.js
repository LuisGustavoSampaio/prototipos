// ---------- O escritório do Analista, no andar 40: pé-direito duplo, parede de vidro com a cidade, mesa branca e o telão da firma ----------
// O contrário do segundo andar: lá é verde, baixo e sem janela. Os colegas continuam todos iguais.
// As camadas e a câmera são as mesmas da sala de baixo (fred.js): fundo a 2,4 de distância, colegas a 1,45, o Bob a 0,66 e a mesa a 0,42
const Sala40 = (() => {
  const { mix, tela, R, sorte, acaso, liso, entre, degrade, luz, marca, tons, linha } = Px;
  let W = 0, H = 0, f = 1, D0 = 1, pronto = {}; function prepara(w, h) { W = w; H = h; f = h / .82842; D0 = f / 120; delete pronto.chao; }
  const guarda = (k, q) => pronto[k] || (pronto[k] = q()), tam = (c, d, fim) => fim * (D0 + d) / (c.D + d), px = (c, d) => f / (c.D + d);

  // ================= a vista: 252 pontos de largura, a linha dos olhos em OLHO =================
  const VW = 252, OLHO = 300, VH = 338;
  function fazVista() {
    const [c, g] = tela(VW, VH), q = sorte(40); degrade(g, 0, 0, VW, OLHO + 12, ['#2f78c4', '#4b93d6', '#74b2e4', '#a3cfee', '#cfe6f1', '#f6ead0', '#ffdcae'], 9); luz(g, 178, 178, 80, '#ffe9b0', .20); luz(g, 178, 178, 26, '#fff4d8', .30); tons(g, 169, 169, 19, 19, ['#fff0bf', '#fffbe6', '#ffffff'], (x, y) => Math.hypot(x - 9, y - 9) > 9 ? null : 2.6 - Math.hypot(x - 7, y - 7) * .2);
    // três distâncias de cidade, cada uma mais nítida; daqui se olha por cima dos telhados
    const fila = (sem, larg, alt, cor, claro, sombra, jan, acesa, passo) => { const s = sorte(sem); for (let x = -6; x < VW;) { const w = Math.round(entre(larg[0], larg[1], s())), a = Math.round(entre(alt[0], alt[1], Math.pow(s(), 1.7))), y = OLHO + 8 - a, som = Math.round(w * .28); R(g, x, y, w, a + 40, cor); R(g, x, y, 1, a + 40, claro); R(g, x, y, w, 1, claro); R(g, x + w - som, y, som, a + 40, sombra);
      const t = s(); if (t < .25) { R(g, x + Math.round(w * .3), y - 4, Math.round(w * .4), 4, cor); R(g, x + Math.round(w * .3), y - 4, Math.round(w * .4), 1, claro); } else if (t < .45) { R(g, x + (w >> 1), y - 12, 1, 12, sombra); R(g, x + (w >> 1), y - 12, 1, 1, '#ff7a66'); } else if (t < .6) for (let i = 0; i < 5; i++) R(g, x + i, y - 5 + i, w - i * 2, 1, i ? cor : claro);
      for (let j = y + 3; j < OLHO + 36; j += passo) for (let i = x + 2; i < x + w - 1; i += passo) { const r = acaso(i, j, sem); R(g, i, j, passo - 1, passo - 2, r < .06 ? acesa : r < .34 ? claro : i > x + w - som ? mix(jan, sombra, .5) : jan); } x += w + Math.round(s() * 4); } };
    fila(3, [9, 17], [26, 96], '#a9cde6', '#c9e2f1', '#99bfdc', '#b9d8ea', '#fff3d6', 4); for (let y = OLHO - 70; y < OLHO + 38; y++) R(g, 0, y, VW, 1, '#e4f1f7', .30 * liso(OLHO - 70, OLHO, y));
    fila(8, [14, 26], [22, 128], '#76a8d0', '#a8d0ec', '#5f90ba', '#8fbfe2', '#ffe9b8', 4); for (let y = OLHO - 60; y < OLHO + 38; y++) R(g, 0, y, VW, 1, '#dcecf5', .28 * liso(OLHO - 60, OLHO, y));
    fila(21, [18, 32], [8, 92], '#4479a8', '#86b9e0', '#315f8a', '#6ba3cf', '#ffe0a0', 5); return c;
  }
  function nuvem(w, sem) { const q = sorte(sem), h = Math.round(w * .42), b = []; for (let i = 0; i < 6; i++) { const k = i / 5; b.push([w * (.14 + .72 * k), h * .74 - Math.sin(k * Math.PI) * h * .22 * (.6 + q() * .6), w * (.09 + .10 * Math.sin(Math.PI * (.12 + k * .76)))]); } const [c, g] = tela(w, h); tons(g, 0, 0, w, h, ['#c3ddf0', '#e2f0f8', '#ffffff'], (x, y) => { if (y > h * .80) return null; let v = -1; for (const [a, e, r] of b) { const d = Math.hypot(x - a, (y - e) * 1.25) / r; if (d < 1) v = Math.max(v, 2.7 - (y - e + r) / r * 1.05); } return v < 0 ? null : v; }); return c; }
  // caixilhos de aço, o reflexo no vidro e a mureta
  function fazCaixilho() {
    const [c, g] = tela(VW, VH); g.globalAlpha = .13; for (const [x0, l] of [[16, 9], [30, 3], [112, 13], [131, 3], [206, 8]]) for (let y = 0; y < VH; y++) R(g, x0 + (VH - y) * .34 - 34, y, l, 1, '#ffffff'); g.globalAlpha = 1;
    for (const y of [2, 72, 142, 212, 272]) { R(g, 0, y, VW, 3, '#31485a'); R(g, 0, y, VW, 1, '#9dbacb'); R(g, 0, y + 3, VW, 1, '#1c2c38', .35); } for (let x = 13; x < VW; x += 42) { R(g, x, 0, 4, VH, '#31485a'); R(g, x, 0, 1, VH, '#b7cfdc'); R(g, x + 3, 0, 1, VH, '#1f303d'); } R(g, 0, OLHO + 16, VW, 24, '#e6edf0'); R(g, 0, OLHO + 16, VW, 1, '#ffffff'); R(g, 0, OLHO + 18, VW, 1, '#b4c3cc'); for (let x = 4; x < VW; x += 5) R(g, x, OLHO + 21, 3, 1, '#c3cfd6'); return c;
  }

  // ---- o telão: a pilha de blocos da firma, sempre subindo
  const CO = [['#e0523f', '#ff8a78'], ['#e6a82c', '#ffd87a'], ['#27a87a', '#6fe0b2'], ['#3b93dc', '#8ecbff']], TW = 108, TH = 62;
  const CHEIO = 25, passoDe = (vida, q) => q.relogio === undefined ? vida * 2.6 % 34 : q.relogio < 13 ? Math.max(0, Math.min(CHEIO, (q.relogio - .35) * 7.6)) : (q.relogio - 13) * 2.6 % 34;
  function telao(g, t, passo) {
    R(g, 0, 0, TW, TH, '#0c1418'); R(g, 0, 0, TW, 1, '#7f97a4'); R(g, 0, 0, 1, TH, '#566d7a'); R(g, 2, 2, TW - 4, TH - 4, '#0f2730'); for (let y = 14; y < TH - 8; y += 8) R(g, 6, y, TW - 12, 1, '#1d4350'); marca(g, 6, 5, 6, '#8fd8c4'); for (let i = 0; i < 3; i++) R(g, 16, 5 + i * 3, 22 - i * 6, 1, '#3f7f86');
    const n = 9, alt = i => Math.min(9, 1.6 + i * .72 + ((i * 5) % 3) * .7); let ant = null; for (let i = 0; i < n; i++) { const x = 8 + i * 10.6, cheia = Math.round(alt(i)), k = Math.max(0, Math.min(cheia, passo - i * 1.9)); for (let j = 0; j < Math.ceil(k); j++) { const y = TH - 8 - (j + 1) * 4.4 - (j + 1 > k ? (1 - (k - j)) * 7 : 0), [a, b] = CO[(i * 3 + j) % 4]; R(g, x, y, 7, 4, a); R(g, x, y, 7, 1, b); } const py = TH - 8 - Math.min(k, cheia) * 4.4 - 4; if (ant && k > .5) linha(g, ant[0], ant[1], x + 3, py, '#f4f0e6'); if (k > .5) { ant = [x + 3, py]; R(g, x + 2, py - 1, 3, 3, '#ffc53d'); } }
    R(g, 6, TH - 7, TW - 12, 1, '#5fa3a8'); const pisca = Math.floor(t * 2) % 2; R(g, TW - 13, 6, 5, 1, pisca ? '#34d399' : '#1f8f63'); R(g, TW - 12, 5, 3, 1, pisca ? '#34d399' : '#1f8f63'); R(g, TW - 11, 4, 1, 1, pisca ? '#34d399' : '#1f8f63'); R(g, TW - 11, 7, 1, 3, pisca ? '#34d399' : '#1f8f63');
  }

  // ================= as folhas de 252×60: colegas, Bob e mesa =================
  const redondo = (g, x, y, w, h, r, cor, pe = r) => { for (let i = 0; i < h; i++) { const q = i < r ? r : pe, k = i < r ? i : h - 1 - i < pe ? h - 1 - i : -1, d = k < 0 ? 0 : q - Math.floor(Math.sqrt(q * q - (q - k - .5) ** 2) + .5); R(g, x + d, y + i, w - d * 2, 1, cor); } };
  const BL = { r: ['#ff6b57', '#ffa294'], y: ['#ffc53d', '#ffe08f'], g: ['#34d399', '#8ff0cb'], b: ['#4fb3ff', '#a5d9ff'] };
  // os colegas: a mesa do Bob repetida até o fim, com o mesmo tabuleiro na tela e no mesmo ritmo dele
  function colegas(g, j) {
    const [mc, mg] = guarda('mini', () => tela(10, 15)), bate = j.bate < .17 ? 1 : 0; R(mg, 0, 0, 10, 15, '#0d1519'); R(mg, 0, 0, 10, 1, '#6d8494'); R(mg, 9, 1, 1, 14, '#40525f'); R(mg, 1, 2, 8, 12, '#0c2027'); R(mg, 1, 3, 5, 1, '#34d399'); j.m.forEach((l, r) => l.forEach((q, x) => { if (q) R(mg, 1 + x, 5 + r, 1, 1, r === j.pisca ? '#ffffff' : BL[q][0]); }));
    for (const x of [24, 60, 96, 132, 168, 240]) {
      const y = 14 + bate, T = '#3b5165', S = '#2a3c4c', L = '#a9cde2', C = '#1b2832';
      // paletó, camisa branca e a gravata azul da firma
      for (const [a, l, h] of [[10, 9, 1], [11, 13, 1], [12, 15, 1], [13, 17, 16]]) { R(g, x - (l >> 1), y + a, l, h, T); R(g, x - (l >> 1), y + a, 2, h, S); R(g, x + (l >> 1), y + a, 1, h, L); } R(g, x - 5, y + 18, 1, 11, S); R(g, x + 5, y + 18, 1, 11, S); R(g, x - 2, y + 10, 5, 2, '#eef4f7'); R(g, x - 1, y + 12, 3, 3, '#eef4f7'); R(g, x, y + 15, 1, 1, '#eef4f7'); R(g, x, y + 11, 1, 7, '#2b6cc4'); R(g, x, y + 11, 1, 1, '#86c0ff');
      // cabeça sem rosto, cabelo e o fone com a luzinha da empresa
      R(g, x - 1, y + 7, 3, 3, '#4d667a'); redondo(g, x - 3, y, 7, 9, 2, '#5b768b'); redondo(g, x - 3, y, 7, 4, 2, C, 0); R(g, x + 3, y + 3, 1, 4, L); R(g, x - 4, y + 3, 1, 3, C); R(g, x + 4, y + 3, 1, 3, C); R(g, x - 4, y + 4, 1, 1, '#8fd8c4'); R(g, x - 3, y + 7, 2, 1, C);
      // o monitor em pé, igual ao dele
      R(g, x + 14, 36, 2, 3, '#8d9fab'); R(g, x + 12, 38, 6, 1, '#7f929e'); g.drawImage(mc, x + 10, 22);
    }
    R(g, 0, 39, VW, 21, '#cddae1'); R(g, 0, 39, VW, 1, '#ffffff'); R(g, 0, 40, VW, 1, '#ecd3b0'); R(g, 0, 41, VW, 1, '#a98a66'); R(g, 0, 42, VW, 2, '#b4c5cf'); for (let x = 11; x < VW; x += 36) { R(g, x, 42, 1, 18, '#a9bbc6'); R(g, x + 1, 42, 1, 18, '#e3ebef'); }
    // divisórias de vidro entre uma mesa e outra
    for (let x = 11; x < VW; x += 36) { R(g, x, 17, 2, 22, '#e6f4fa', .42); R(g, x, 17, 1, 22, '#ffffff', .8); R(g, x, 16, 2, 1, '#ffffff'); }
  }
  // cadeira nova: encosto arredondado, apoio de cabeça solto em duas hastes e braços
  function cadeira(g) {
    const E = '#18232a', M = '#344653', K = '#435967', L = '#a9cde2'; for (const x of [109, 121]) { R(g, x, 9, 2, 5, '#7d919e'); R(g, x, 9, 1, 5, '#dfeaf0'); } redondo(g, 106, 4, 20, 6, 2, E); redondo(g, 107, 5, 18, 4, 1, K); R(g, 109, 5, 14, 1, '#89a7b9'); R(g, 124, 5, 1, 3, L);
    redondo(g, 100, 12, 32, 21, 6, E, 4); R(g, 102, 30, 27, 18, E); redondo(g, 101, 13, 30, 19, 5, M, 3); R(g, 103, 30, 25, 18, M); redondo(g, 104, 15, 24, 33, 4, K, 0); R(g, 106, 13, 20, 1, '#89a7b9'); R(g, 130, 18, 1, 11, L); R(g, 101, 18, 1, 11, '#5b7484'); for (const x of [104, 127]) R(g, x, 19, 1, 28, '#263540');
    R(g, 97, 36, 3, 10, '#1c262d'); R(g, 97, 36, 1, 10, '#53697a'); redondo(g, 95, 33, 8, 3, 1, E); R(g, 96, 33, 6, 1, '#7d9aab');
  }
  function eleMesmo(g, t, q) {
    cadeira(g); const cara = q.cara || (t % 3.4 > 3.22 ? 'piscando' : 'normal'), y = 14 + (q.bate || 0); g.drawImage(Sala.virado(cara, q.olha || 0), 100, y); g.drawImage(guarda('gravata', () => { const [c, k] = tela(32, 32); k.drawImage(Sala.deGravata('normal'), 0, 0); k.clearRect(0, 0, 32, 22); return c; }), 100, y);
    // o crachá novo, pendurado no cordão da firma
    for (const [x, a] of [[121, 22], [122, 23], [122, 24]]) R(g, x, y + a, 1, 1, '#2c6076'); R(g, 120, y + 23, 1, 1, '#2c6076'); R(g, 121, y + 24, 1, 1, '#95a6ad'); R(g, 119, y + 25, 6, 6, '#1b2a33'); R(g, 120, y + 25, 4, 5, '#fbf8ee'); R(g, 120, y + 25, 4, 1, '#2f8a9c'); R(g, 120, y + 27, 2, 2, '#c99767'); R(g, 123, y + 27, 1, 1, '#8fa3ae');
  }
  // a plantinha que ia embora na caixa de papelão, agora num vaso
  function planta(g, x, y, v) {
    const E = '#1f6b45', M = '#3f9a5a', C = '#86d08c'; for (const [a, b, d] of [[-6, -6, 0], [6, -5, 1], [-4, -11, 0], [4, -12, 1], [0, -14, 1]]) { const X = x + a + (b < -9 ? v : 0), Y = y + b, mx = x + a * .35, my = y + b * .5; linha(g, x, y, mx, my, E); linha(g, mx, my, X, Y, E); linha(g, mx + 1, my, X + 1, Y, M); linha(g, mx + (d ? 1 : 0), my - 1, X + (d ? 1 : 0), Y - 1, C); R(g, X, Y, 2, 2, d ? C : M); }
    R(g, x - 4, y, 9, 8, '#f4eee0'); R(g, x - 4, y, 9, 1, '#ffffff'); R(g, x + 3, y + 1, 2, 7, '#cfc4a9'); R(g, x - 4, y + 3, 9, 2, '#e0523f'); R(g, x + 3, y + 3, 2, 2, '#b23a2b'); R(g, x - 4, y + 7, 9, 1, '#b5a98d');
  }
  function mesa(g, t, q) {
    // tampo branco com borda de madeira clara, painel canelado com o quadrado da firma e o gaveteiro
    R(g, 74, 49, 102, 11, '#b4c6d1'); for (let x = 77; x < 144; x += 3) { R(g, x, 51, 1, 7, '#9db2bf'); R(g, x + 1, 51, 1, 7, '#c6d5de'); } R(g, 104, 50, 11, 9, '#b4c6d1'); marca(g, 106, 51, 7, '#f1f6f9'); R(g, 146, 49, 26, 11, '#eaf0f3'); R(g, 146, 49, 1, 11, '#ffffff'); R(g, 171, 49, 1, 11, '#a2b5c0'); R(g, 146, 54, 26, 1, '#aebfc9'); R(g, 155, 51, 8, 1, '#6f8896'); R(g, 155, 56, 8, 1, '#6f8896');
    R(g, 72, 45, 106, 1, '#ffffff'); R(g, 72, 46, 106, 2, '#e6c89f'); for (let x = 74; x < 178; x += 11) R(g, x, 46 + (x & 1), 6, 1, '#d6b285'); R(g, 72, 48, 106, 1, '#94744f'); R(g, 72, 49, 106, 1, '#7f97a5'); Sala.caneca(g, 0, t);
    // o monitor fino, em pé, com o brilho da janela no vidro
    R(g, 147, 37, 4, 7, '#8496a2'); R(g, 147, 37, 1, 7, '#d5e1e8'); R(g, 141, 44, 16, 1, '#8496a2'); R(g, 141, 43, 16, 1, '#e9f0f3'); redondo(g, 137, 5, 23, 33, 1, '#0f161a'); R(g, 138, 5, 21, 1, '#7690a1'); R(g, 137, 6, 1, 31, '#3f5361'); R(g, 159, 6, 1, 31, '#5f7a8b'); R(g, 138, 6, 21, 30, '#071014'); R(g, 147, 36, 3, 1, '#34d399');
    if (q.tela === 'jogo') { const j = Sala.tabuleiro(t); R(g, 140, 8, 17, 3, '#14323a'); R(g, 140, 8, 11, 3, '#34d399'); j.m.forEach((l, r) => l.forEach((x, i) => { R(g, 140 + i * 2, 14 + r * 2, 2, 2, r === j.pisca && x ? '#ffffff' : x ? BL[x][0] : (r + i) & 1 ? '#10262b' : '#0e2125'); if (x && r !== j.pisca) R(g, 140 + i * 2, 14 + r * 2, 1, 1, BL[x][1]); })); } else marca(g, 144, 16, 9, '#8fd8c4');
    for (let y = 6; y < 36; y++) { const a = 158 - Math.round((y - 6) * .62); for (const [d, l] of [[0, 5], [7, 2]]) { const x0 = Math.max(138, a - d - l), x1 = Math.min(159, a - d); if (x1 > x0) R(g, x0, y, x1 - x0, 1, '#bfe4f5', .09); } }
    planta(g, 165, 37, Math.sin(t * 1.3) > .4 ? 1 : 0);
  }

  // ================= a cena =================
  let folhas, fg, grande, gg, chave = '';
  function camadas(t, q) {
    if (!folhas) { [folhas, fg] = tela(VW, 180);[grande, gg] = tela(1008, 480); gg.imageSmoothingEnabled = false; } const n = Math.floor(t * 12), k = [n, q.cara, q.olha, q.tela, q.bate].join(); if (k === chave) return; chave = k; t = n / 12; fg.clearRect(0, 0, VW, 180);
    const em = (y, faz) => { fg.save(); fg.beginPath(); fg.rect(0, y, VW, 60); fg.clip(); fg.translate(0, y); faz(); fg.restore(); }; em(0, () => colegas(fg, Sala.tabuleiro(t))); em(60, () => { fg.translate(-8, 0); eleMesmo(fg, t, q); }); em(120, () => mesa(fg, t, q)); gg.clearRect(0, 0, 1008, 480); gg.drawImage(folhas, 0, 60, VW, 120, 0, 0, 1008, 480);
  }
  // o piso polido: a parede de vidro refletida de cabeça pra baixo, mais forte no fundo e sumindo perto da gente
  const RY = 116, RH = 218; function fazReflexo() { const [c, g] = tela(VW, RH); g.save(); g.translate(0, RH); g.scale(1, -1); g.drawImage(guarda('vista', fazVista), 0, -RY); g.drawImage(guarda('caixilho', fazCaixilho), 0, -RY); g.restore(); g.globalCompositeOperation = 'destination-out'; for (let y = 0; y < RH; y++) R(g, 0, y, VW, 1, '#000000', Math.min(1, .56 + .36 * liso(30, RH - 20, y) + (y % 4 === 3 ? .10 : 0))); const [o, k] = tela(VW, RH); k.globalCompositeOperation = 'lighter'; k.globalAlpha = .2; for (const d of [-2, -1, 0, 1, 2]) for (const v of d ? [d, d - Math.sign(d) * VW] : [0]) k.drawImage(c, v, 0); return o; }
  const fazChao = () => { const [c, g] = tela(W, H); degrade(g, 0, 0, W, H, ['#e3edf2', '#cddce5', '#b6c9d5', '#9fb5c4', '#8ea6b6'], 9); return c; };
  function piso(g, c, h, x0, y0) {
    const base = Math.round(H / 2 + (c.Y - 1.03) * h); if (base > H) return; g.save(); g.beginPath(); g.rect(0, base, W, H - base); g.clip(); g.drawImage(guarda('chao', fazChao), 0, base); const y = 2 * base - Math.round(y0) - RY - RH, img = guarda('reflexo', fazReflexo); for (let i = Math.floor(-x0 / VW); i * VW + x0 < W; i++) g.drawImage(img, Math.round(x0 + i * VW), y); g.restore();
  }
  // o telão também aparece no chão, e a mesa faz sombra
  function brilhos(g, c, img, tx, ty, ht) { const base = Math.round(H / 2 + (c.Y - 1.03) * ht), y = 2 * base - ty; if (y - TH >= H || base > H) return; g.save(); g.globalAlpha = .06; g.translate(0, y); g.scale(1, -1); for (const [a, b] of [[-3, 0], [-1, -1], [1, 1], [3, 0]]) g.drawImage(img, tx + a, b); g.restore(); }
  // deixa a vista pronta antes de a porta abrir, um pedaço por quadro, enquanto a tela está parada em outra cena
  const NUVENS = [[0, 58, 90, 2.1], [1, 40, 134, 3.2], [2, 74, 168, 1.5], [3, 34, 200, 2.6]], PRONTAS = [['vista', fazVista], ['caixilho', fazCaixilho], ['reflexo', fazReflexo], ['chao', fazChao], ...NUVENS.map(([i, w]) => ['nuvem' + i, () => nuvem(w, 5 + i * 7)])];
  function aquece() { const p = PRONTAS.find(([k]) => !pronto[k]); if (p) guarda(...p); }
  // q: olhar (quanto a câmera está acima da mesa, em pontos de tela), sobe (o quadro inteiro subindo pra dar lugar ao cartão), cara, olha, tela
  function visita(g, vida, q) {
    const sobe = Math.round(q.sobe || 0); g.save(); if (sobe) { g.beginPath(); g.rect(0, 0, W, H - sobe); g.clip(); g.translate(0, -sobe); } pinta(g, vida, q); g.restore(); if (sobe) g.drawImage(g.canvas, 0, H - sobe - 1, W, 1, 0, H - sobe, W, sobe); g.globalAlpha = .55; Predio2D.vinheta(g); g.globalAlpha = 1;
  }
  function pinta(g, vida, q) {
    const centro = 130, K = f / (D0 + .42), c = { D: D0, X: (centro - 126) * 2 / K, Y: 1.5 + (q.olhar || 0) / K }; g.imageSmoothingEnabled = false; R(g, 0, 0, W, H, '#2f78c4');
    // a vista, com as nuvens passando e os passarinhos; tudo atrás do vidro
    const h = px(c, 2.4), x0 = W / 2 - c.X * h - VW / 2, y0 = H / 2 + (c.Y - 1.5) * h - OLHO, ladrilha = (img, dx = 0) => { for (let i = Math.floor(-(x0 + dx) / VW); i * VW + x0 + dx < W; i++) g.drawImage(img, Math.round(x0 + dx + i * VW), Math.round(y0)); }; ladrilha(guarda('vista', fazVista));
    for (const [i, w, y, v] of NUVENS) { const n = guarda('nuvem' + i, () => nuvem(w, 5 + i * 7)), X = (i * 71 + vida * v) % (W + w + 20) - w; g.drawImage(n, Math.round(X), Math.round(y0 + y)); }
    for (let i = 0; i < 4; i++) { const X = (vida * 9 + i * 7) % (W + 90) - 40, Y = y0 + 182 + i * 4 + Math.sin(vida * 1.7 + i) * 4, a = Math.floor(vida * 7 + i) % 2; R(g, X, Y, 1, 1, '#2f4a60'); R(g, X - 2, Y - (a ? 1 : -1), 2, 1, '#2f4a60'); R(g, X + 1, Y - (a ? 1 : -1), 2, 1, '#2f4a60'); } ladrilha(guarda('caixilho', fazCaixilho));
    // o telão, pendurado por dois cabos
    const tt = guarda('telao', () => tela(TW, TH)), n = Math.floor(vida * 20); if (pronto.telaoN !== n) { pronto.telaoN = n; telao(tt[1], vida, passoDe(vida, q)); } const ht = px(c, 1.95), tx = Math.round(W / 2 - c.X * ht - 62), ty = Math.round(H / 2 + (c.Y - 1.5) * ht - 120); for (const x of [16, TW - 18]) { R(g, tx + x, -2, 2, ty + 2, '#24333e'); R(g, tx + x, -2, 1, ty + 2, '#6f8795'); } R(g, tx + 3, ty + 4, TW, TH, '#1c3446', .28); g.drawImage(tt[0], tx, ty); luz(g, tx + TW / 2, ty + TH / 2, 60, '#8fe6ff', .10);
    piso(g, c, h, x0, y0); brilhos(g, c, tt[0], tx, ty, ht); camadas(vida, q); const fila = (d, r) => { const e = px(c, d), w = VW, X = W / 2 - c.X * e, y = Math.round(H / 2 + (c.Y - 1.5) * e - r); for (let i = Math.floor(-X / w - .5); i * w - w / 2 + X < W; i++) { const a = Math.round(X + i * w - w / 2); g.save(); if (i & 1) { g.translate(a * 2 + w, 0); g.scale(-1, 1); } g.drawImage(folhas, 0, 0, w, 60, a, y, w, 60); g.restore(); } return y + 60; }; const pe = fila(1.45, 37); R(g, 0, pe, W, 2, '#4e6675', .5);
    // raios de sol entrando pela direita
    g.save(); g.globalCompositeOperation = 'lighter'; for (const [a, l, o] of [[.92, 34, .07], [.62, 20, .05], [1.18, 26, .06]]) for (let y = 0; y < H; y += 2) R(g, W * a - y * .42 + (c.Y - 1.5) * 20, y, l, 2, '#fff1cc', o * (1 - y / H * .7)); g.restore();
    const folha = (l, d) => { const e = tam(c, d, 2), v = px(c, d); g.drawImage(grande, 0, l * 240, 1008, 240, Math.round(W / 2 - 126 * e - c.X * v), Math.round(H / 2 + (c.Y - 1.5) * v - 30 * e), Math.round(252 * e), Math.round(60 * e)); }; folha(0, .66); folha(1, .42); const sola = Math.round(H / 2 + (c.Y - 1.5) * px(c, .42)) + 60; for (const [a, l, o] of [[0, 2, .50], [2, 3, .30], [5, 4, .17], [9, 5, .08]]) R(g, 0, sola + a, W, l, '#2f4657', o);
  }
  return { prepara, visita, aquece };
})();
