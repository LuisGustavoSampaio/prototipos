// ---------- A casa do Bob: uma casinha antiga espremida entre os arranha-céus. Por fora, a sala e o quarto ----------
// Luz quente e madeira, o contrário do escritório. Tudo na metade do tamanho, ampliado 2×, como as outras salas
const Casa = (() => {
  const { mix, bay, tela, R, sorte, acaso, liso, entre, luz, linha, tons, mapa, marca, escreve, bob } = Px;
  let W = 0, H = 0, w = 0, h = 0, m = 0, tl, g, pronto = {};
  function prepara(a, b) { W = a; H = b; w = Math.ceil(a / 2); h = Math.ceil(b / 2); m = w >> 1; [tl, g] = tela(w, h); pronto = {}; }
  const guarda = (k, f) => pronto[k] || (pronto[k] = f());
  // sombra pontilhada: f devolve quanto escurece cada ponto, de 0 a 1
  function sombra(a, b, cor, f, passos = 12) { const [c, k] = tela(a, b), im = k.createImageData(a, b), d = im.data, q = [1, 3, 5].map(i => parseInt(cor.slice(i, i + 2), 16)); for (let y = 0, i = 0; y < b; y++) for (let x = 0; x < a; x++, i += 4) { const v = Math.max(0, Math.min(1, f(x, y))); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = Math.floor(v * passos + bay(x, y)) / passos * 255; } k.putImageData(im, 0, 0); return c; }

  // ================= a rua =================
  const LADO = [
    ['.............kkkk...', '............kwwwwk..', '...........kwttwwwk.', '...........kGGwewwkk', '...........kGDGwwwnn', '.kk........kGDGwwwwk', 'kwwk......kkGDGkkkk.', 'kgwk..kkkkwwkGGkb...', '.kwwkkwwwwwwwkkbb...', '..kwwwwwwwwwwwwkb...', '...kwwwwwwwwwwwk....', '...kswwwwwwwwwwk....', '...kwwkkkkkkwwwk....', '...kwk......kwwk....', '...kkk......kkkk....'],
    ['.............kkkk...', '............kwwwwk..', '...........kwttwwwk.', '...........kGGwewwkk', '...........kGDGwwwnn', '.kk........kGDGwwwwk', 'kwwk......kkGDGkkkk.', 'kgwk..kkkkwwkGGkb...', '.kwwkkwwwwwwwkkbb...', '..kwwwwwwwwwwwwkb...', '...kwwwwwwwwwwwk....', '...kswwwwwwwwwwk....', '..kwwkkkkkkkkwwwk...', '..kwk.........kwk...', '..kk...........kk...']];
  const PELO = { k: '#1d1a1c', w: '#f4f0e6', s: '#d3cbbd', g: '#a9adb3', G: '#5d626b', D: '#3c4048', t: '#d6a77c', e: '#121016', n: '#24202a', b: '#2b6cc4' };
  const FUNDO = 60;   // a pintura da rua é mais alta que a tela: a câmera começa olhando pras torres e desce até a casa
  function fazRua(dia) {
    const T = dia ? { ceu: ['#6fa5db', '#9cc5e6', '#cfe0e4', '#ffe0b8', '#ffc08e'], torre: ['#8fbbe6', '#6f9fd2', '#5b88bd', '#4d76a8'], junta: '#3a5f8e', acesa: ['#fff6df', '#ffe3b0', '#ffffff'], vidro: ['#e4f3ff', '#b4d6f4', '#86b2de', '#6a98ca'], quina: ['#ffffff', '#a9cdec'], base: '#46658c', calcada: ['#a9a8a6', '#d9d5cb', '#8d8c8c'], meio: '#77777a', rua: '#565c68', risco: ['#6d7480', '#7b828d'] } : { ceu: ['#070d24', '#0d1a42', '#1b3269', '#35508f', '#6a6da0'], torre: ['#1a3f86', '#16346f', '#122a5c', '#0e2149'], junta: '#08132c', acesa: ['#ffe7ae', '#f0b95c', '#fff3cf'], vidro: ['#7fb6ee', '#3f79c4', '#2352a0', '#1a3f80'], quina: ['#9cc7f5', '#3b6bb0'], base: '#0a1530', calcada: ['#454b5e', '#7d86a0', '#353a4b'], meio: '#262b3a', rua: '#151a28', risco: ['#c9954e', '#26345a'] };
    const A = h + FUNDO, [c, k] = tela(w, A), q = sorte(12), yg = A - 24; Px.degrade(k, 0, 0, w, A, T.ceu, 6); if (!dia) for (let i = 0; i < 26; i++) R(k, q() * w, q() * A * .6, 1, 1, q() < .3 ? '#ffffff' : '#8fa6d8');
if (dia) { luz(k, m - 4, A - 66, 30, '#ffc46b', .42); tons(k, m - 12, A - 75, 17, 17, ['#ffd98a', '#ffe9b0', '#fff6d8'], (x, y) => Math.hypot(x - 8, y - 8) > 8 ? null : 2.5 - Math.hypot(x - 5, y - 5) * .22); } else { luz(k, m + 3, A - 104, 26, '#9fc0ff', .4); tons(k, m - 4, A - 111, 14, 14, ['#a9b9d2', '#cfd9e4', '#f3f1e4', '#fffdf2'], (x, y) => { const d = Math.hypot(x - 6.5, y - 6.5); return d > 6.4 ? null : 3.4 - Math.hypot(x - 4.5, y - 4.5) * .34; }); }
    // duas torres espelhadas, grandes demais pra caber na tela
    const torre = (x0, x1, lado) => { const l = x1 - x0; k.save(); k.beginPath(); k.rect(x0, 0, l, yg); k.clip(); Px.degrade(k, x0, 0, l, yg, T.torre, 6); for (let y = 0; y < yg; y += 7) { for (let x = 0; x < l; x += 6) { const X = lado > 0 ? x0 + l - 6 - x : x0 + x, r = acaso(x, y, lado + 5), refl = ((x + y * .55 + lado * 9) % 46) / 46; if (r < .09) { R(k, X + 1, y + 1, 5, 5, r < .03 ? T.acesa[0] : T.acesa[1]); R(k, X + 1, y + 1, 5, 1, T.acesa[2]); } else { R(k, X + 1, y + 1, 5, 5, T.vidro[refl < .12 ? 0 : refl < .24 ? 1 : refl < .5 ? 2 : 3]); if (refl < .24) R(k, X + 1, y + 1, 1, 5, '#a9d3ff', .5); } } R(k, x0, y, l, 1, T.junta); } R(k, lado > 0 ? x0 : x1 - 1, 0, 1, yg, T.quina[0]); R(k, lado > 0 ? x0 + 1 : x1 - 2, 0, 1, yg, T.quina[1]); k.restore(); };
    torre(0, m - 18, -1); torre(m + 19, w, 1); R(k, 0, yg - 6, m - 18, 6, T.base); R(k, m + 19, yg - 6, w - m - 19, 6, T.base);
    // a calçada, o meio-fio e a rua molhada
    R(k, 0, yg, w, 9, T.calcada[0]); R(k, 0, yg, w, 1, T.calcada[1]); for (let x = 3; x < w; x += 11) R(k, x, yg + 1, 1, 7, T.calcada[2]); R(k, 0, yg + 8, w, 2, T.meio); R(k, 0, yg + 10, w, A - yg - 10, T.rua); for (let i = 0; i < 22; i++) { const x = q() * w; R(k, x, yg + 11 + q() * 12, 3 + q() * 8, 1, q() < .3 ? T.risco[0] : T.risco[1], .55); }
    // a casinha
    const x0 = m - 15, x1 = m + 16, y0 = yg - 25; R(k, x0, y0, 31, 25, '#c9ae88'); R(k, x0, y0, 31, 2, '#8f7558'); R(k, x0, y0, 1, 25, '#e6d1aa'); R(k, x1 - 6, y0, 6, 25, '#a88d6b'); for (let y = y0 + 6; y < yg; y += 5) for (let x = x0 + (y % 2 ? 2 : 6); x < x1 - 2; x += 9) R(k, x, y, 4, 1, '#b79c77'); R(k, x0, yg - 3, 31, 3, '#7d6650');
    R(k, m + 6, y0 - 21, 6, 14, '#8c4a3c'); R(k, m + 6, y0 - 21, 1, 14, '#b3685a'); for (let y = y0 - 18; y < y0 - 8; y += 3) R(k, m + 6, y, 6, 1, '#6c3429'); R(k, m + 5, y0 - 22, 8, 2, '#5b2d25');
    for (let i = 0; i < 17; i++) { const l = 1 + i, y = y0 - 16 + i; R(k, m + .5 - l * 1.12, y, l * 2.24, 1, i % 4 === 3 ? '#7a332b' : i % 4 === 0 ? '#c06a55' : '#a14b3e'); R(k, m + .5 + l * .55, y, l * .57, 1, '#7a332b', .55); } R(k, x0 - 4, y0, 39, 2, '#5b2620'); R(k, x0 - 4, y0, 39, 1, '#d2836c');
    // porta, capacho, janela apagada, caixa de correio e um arbusto
    R(k, m + 3, yg - 17, 10, 17, '#4a2a20'); R(k, m + 4, yg - 16, 8, 16, '#8a4a34'); R(k, m + 4, yg - 16, 8, 1, '#b3684c'); R(k, m + 6, yg - 13, 4, 4, '#5f3022'); R(k, m + 10, yg - 7, 1, 2, '#ffd35c'); R(k, m + 2, yg - 1, 12, 1, '#5a4a3a'); R(k, m - 12, yg - 18, 11, 10, '#6d5238'); R(k, m - 11, yg - 17, 9, 8, dia ? '#7fb2d0' : '#1b2744'); if (dia) for (let i = 0; i < 4; i++) R(k, m - 10 + i, yg - 11 - i, 2, 1, '#d9eef8'); R(k, m - 7, yg - 17, 1, 8, '#6d5238'); R(k, m - 11, yg - 13, 9, 1, '#6d5238'); R(k, m - 13, yg - 8, 13, 1, '#e6d1aa');
    for (const [a, b, r] of [[-13, -2, 3], [-9, -3, 4], [-5, -2, 3]]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) R(k, m + a + i, yg + b + j, 1, 1, i + j < -2 ? '#4f8a4c' : '#2c5a3c');
    // o poste
    R(k, m - 24, yg - 42, 2, 42, '#1b2233'); R(k, m - 24, yg - 42, 1, 42, '#56617d'); R(k, m - 24, yg - 43, 9, 2, '#1b2233'); R(k, m - 18, yg - 42, 5, 3, dia ? '#c9cdd2' : '#fff0c0'); R(k, m - 25, yg - 2, 4, 2, '#1b2233');
    // o ponto do fretado, com o quadrado da empresa
    R(k, m + 27, yg - 30, 2, 30, '#39434c'); R(k, m + 27, yg - 30, 1, 30, '#8d9aa5'); R(k, m + 22, yg - 41, 12, 12, '#1d1a1c'); R(k, m + 23, yg - 40, 10, 10, '#2f5f73'); marca(k, m + 25, yg - 38, 6, '#f4eee0'); return c;
  }
  // k: segundos. Ele chega andando, entra, e a janela acende
  function rua(G, k, vida) {
    const c = guarda('rua', () => fazRua(false)), A = c.height, yg = A - 24, d = Math.round((1 - liso(0, 1.0, k)) * (FUNDO - 8)), oy = h - A + d, X = Math.min(m + 1, entre(-22, m + 1, k / 1.12)), dentro = k > 1.12, acesa = k > 1.42; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, oy); g.setTransform(1, 0, 0, 1, 0, oy);
    luz(g, m - 16, yg - 36, 12, '#ffdf9a', .6); for (let y = yg - 38; y < yg + 5; y++) { const l = 2 + (y - yg + 38) * .42; R(g, m - 16 - l, y, l * 2, 1, '#ffd68a', .10 * (1 - (y - yg + 38) / 70)); }
    if (k > .98 && k < 1.36) { R(g, m + 4, yg - 16, 8, 16, '#2a1712'); R(g, m + 4, yg - 16, 3, 16, '#6f3a29'); }
    if (acesa) { R(g, m - 11, yg - 17, 9, 8, '#ffd98a'); R(g, m - 11, yg - 17, 9, 2, '#fff1bf'); R(g, m - 7, yg - 17, 1, 8, '#a9743c'); R(g, m - 11, yg - 13, 9, 1, '#a9743c'); luz(g, m - 7, yg - 13, 17, '#ffb552', .7); for (let i = 0; i < 4; i++) { const t = (vida * .5 + i * .25) % 1; R(g, m + 8 + Math.sin(t * 5 + i) * 2, yg - 48 - t * 17, 2 + t * 3, 2 + t * 2, '#c3cbe0', .5 * (1 - t)); } }
    if (!dentro) { const s = guarda('lado', () => LADO.map(l => mapa(l, PELO))), f = Math.floor(k * 9) % 2; g.save(); g.beginPath(); g.rect(0, 0, m + 12, A); g.clip(); R(g, X + 2, yg - 1 + 5, 15, 1, '#10131d', .5); g.drawImage(s[f], Math.round(X), yg - 14 + 4 - f); g.restore(); }
    g.setTransform(1, 0, 0, 1, 0, 0); G.imageSmoothingEnabled = false; G.drawImage(tl, 0, 0, w * 2, h * 2); Predio2D.vinheta(G);
  }

  // ================= a manhã: o fretado da firma =================
  const MINI = { k: '#1d1a1c', w: '#f4f0e6', G: '#5d626b', D: '#3c4048', t: '#d6a77c', e: '#121016', n: '#24202a', b: '#2b6cc4', P: '#e3a880', H: '#5a4a43', o: '#cf7c62', M: '#5a4a43', W: '#eef2f6', r: '#b4494a', z: '#ffffff' };
  const ROSTO = { acordado: ['..kkkkkkk..', '.kwwtttwwk.', 'kGwtttttwGk', 'kDtetttetDk', 'kDtetttetDk', 'kGwwnnnwwGk', 'kGwwwkwwwGk', '.kwwwwwwwk.', '..kkbbbkk..'], dormindo: ['..kkkkkkk..', '.kwwtttwwk.', 'kGwtttttwGk', 'kDtttttttDk', 'kDeettteeDk', 'kGwwnnnwwGk', 'kGwwwkwwwGk', '.kwwwwwwwk.', '..kkbbbkk..'], susto: ['..kkkkkkk..', '.kwwtttwwk.', 'kGzzztzzzGk', 'kDzeztzezDk', 'kDzzztzzzDk', 'kGwwnnnwwGk', 'kGwwwkwwwGk', '.kwwwwwwwk.', '..kkbbbkk..'], fred: ['...kkkkk...', '..kPPPPPk..', '.kPPPPPPPk.', 'kHPkkPkkPHk', 'kHPzePzePHk', 'kPPPPoPPPPk', 'kPMMMMMMMPk', '.kPPPPPPPk.', '..kWWrWWk..'] };
  const rosto = q => guarda('rosto' + q, () => mapa(ROSTO[q], MINI)), COMP = 94, LUGARES = [0, 1, 2, 3, 4, 5].map(i => 24 + i * 11);
  function fazOnibus() {
    const [c, k] = tela(COMP + 4, 44), L = COMP, F = ['#1b2630', '#27363f', '#384b56', '#516873']; R(k, 34, 1, 24, 3, F[1]); R(k, 34, 1, 24, 1, F[3]);
    R(k, 4, 4, L - 5, 32, '#12181d'); R(k, 3, 6, L - 2, 28, '#12181d'); R(k, 5, 5, L - 7, 30, F[2]); R(k, 4, 7, L - 4, 26, F[2]); R(k, 5, 5, L - 7, 1, '#8ba2ad'); R(k, 4, 20, L - 4, 13, F[1]); R(k, 4, 20, L - 4, 1, '#0f151a'); R(k, 4, 21, L - 4, 2, '#e6e0d0'); R(k, 4, 23, L - 4, 1, '#a59f8f'); R(k, 5, 33, L - 7, 2, F[0]);
    // para-brisa, janela do motorista e as seis janelas dos passageiros
    R(k, 4, 8, 6, 12, '#12181d'); R(k, 4, 9, 5, 10, '#a9d3e8'); R(k, 4, 9, 2, 10, '#dff3fb'); R(k, 11, 8, 12, 12, '#12181d'); R(k, 12, 9, 10, 10, '#7fb0c8'); for (const x of LUGARES) { R(k, x - .5, 8, 11, 12, '#12181d'); R(k, x + .5, 9, 9, 10, '#6d9db6'); R(k, x + .5, 9, 9, 2, '#a4cbdd'); }
    R(k, 6, 6, 14, 2, '#120d07'); marca(k, 11, 5, 3, '#ffb02e'); marca(k, 42, 25, 8, '#f4eee0'); R(k, 3, 25, 2, 4, '#fff1bf'); R(k, L, 24, 1, 5, '#e0473a'); R(k, 1, 10, 2, 5, '#12181d'); R(k, 60, 27, 20, 1, F[0]); R(k, 60, 29, 20, 1, F[0]);
    for (const x of [17, 73]) for (let j = -7; j <= 0; j++) { const e = Math.sqrt(49 - j * j); R(k, x - e, 35 + j, e * 2, 1, '#0c1115'); } return c;
  }
  // x: a frente dele (à esquerda). chao: onde ficam as rodas. q: { quem vai no lugar do Bob, motorista, roda, dy }
  function fretado(x, chao, q) {
    const y = chao - 41 + (q.dy || 0), X = Math.round(x); R(g, X + 4, chao - 1, COMP - 6, 2, '#1a1e28', .55); g.drawImage(guarda('onibus', fazOnibus), X, y);
    // todos iguais, balançando juntos
    const b = q.andando ? Math.floor(q.vida * 6) % 2 : 0; LUGARES.forEach((l, i) => { if (i === 4) return; R(g, X + l + 3, y + 11 + b, 5, 5, '#26323a'); R(g, X + l + 2, y + 16 + b, 7, 3 - b, '#26323a'); R(g, X + l + 5, y + 16 + b, 1, 3 - b, '#5f7a88'); R(g, X + l + 3, y + 11 + b, 1, 4, '#3a4a55'); });
    if (q.motorista) { g.save(); g.beginPath(); g.rect(X + 12, y + 9, 10, 10); g.clip(); g.drawImage(rosto('fred'), X + 11, y + 10 + b); g.restore(); } else { R(g, X + 15, y + 11 + b, 5, 5, '#26323a'); R(g, X + 14, y + 16 + b, 7, 3 - b, '#26323a'); }
    if (q.quem) { g.save(); g.beginPath(); g.rect(X + LUGARES[4], y + 9, 10, 10); g.clip(); g.drawImage(rosto(q.quem), X + LUGARES[4] - 1, Math.round(y + 10 + (q.sobe || 0) + b)); g.restore(); }
    for (const l of [17, 73]) { for (let j = -5; j <= 5; j++) { const e = Math.sqrt(30 - j * j); R(g, X + l - e, y + 36 + j - (q.dy || 0), e * 2, 1, '#14181c'); } for (let j = -2; j <= 2; j++) { const e = Math.sqrt(6 - j * j); R(g, X + l - e, y + 36 + j - (q.dy || 0), e * 2, 1, '#8d9aa5'); } const a = (q.roda || 0); for (let i = 0; i < 4; i++) R(g, X + l - .5 + Math.cos(a + i * 1.57) * 3.6, y + 35.5 - (q.dy || 0) + Math.sin(a + i * 1.57) * 3.6, 1, 1, '#5f6b73'); }
  }

  // ================= por dentro =================
  // a pintura tem 236 de altura e o rodapé fica sempre em Y0: subir a câmera é só mudar onde ela é colada
  const ALTO = 236, Y0 = 132;
  // o que se vê pela janela, em camadas guardadas. hora: 0 (dez da noite) a 1 (cinco da manhã); manha: 0 a 1, o sol nascendo
  function vista(x, y, l, a, hora, manha, vida) {
    const ceu = dia => guarda('ceu' + dia + l + a, () => { const [c, k] = tela(l, a); Px.degrade(k, 0, 0, l, a, dia ? ['#5a86c4', '#93b5d8', '#f0cfae', '#ffb27a'] : ['#081233', '#11245a', '#27468a', '#5b6ba6'], 5); return c; });
    // a cidade lá longe e a torre da empresa, que aparece de qualquer janela
    const cidade = dia => guarda('cidade' + dia + l + a, () => { const [c, k] = tela(l, a), corpo = dia ? '#5f7fae' : '#12275a', luzes = dia ? '#a9c6e6' : '#ffd68a', e = 8, t = Math.round(l * .66); for (let i = 0, X = 0; X < l; i++) { const b = 5 + Math.floor(acaso(i, 7) * 5), h = 5 + Math.floor(acaso(i, 8) * 8); R(k, X, a - h, b, h, i % 2 ? corpo : mix(corpo, '#000000', .18)); for (let j = 0; j < 4; j++) if (acaso(i, j, 3) < .5) R(k, X + 1 + Math.floor(acaso(i, j, 4) * (b - 2)), a - h + 2 + j * 2, 1, 1, luzes); X += b; }
      R(k, t, 0, e, a, dia ? '#6f9ad0' : '#1d3f86'); R(k, t, 0, 1, a, dia ? '#d3e8ff' : '#7fb0ea'); R(k, t + e - 2, 0, 2, a, dia ? '#4e76ab' : '#122a5c'); for (let j = 1; j < a; j += 3) { R(k, t + 1, j, e - 2, 1, dia ? '#5583bd' : '#0f2450'); for (let i = 0; i < 3; i++) if (acaso(i, j, 9) < .22) R(k, t + 2 + i * 2, j + 1, 1, 1, luzes); } return c; });
    const lua = guarda('lua', () => { const [c, k] = tela(8, 8); tons(k, 0, 0, 8, 8, ['#cfd9e4', '#f3f1e4', '#fffdf2'], (i, j) => Math.hypot(i - 3.5, j - 3.5) > 3.9 ? null : 2.4 - Math.hypot(i - 2.5, j - 2.5) * .3); return c; }), mx = x + entre(-4, l + 4, hora), my = y + a * .55 - Math.sin(hora * Math.PI) * a * .40, d = manha > 0 ? Math.round(manha * 6) / 6 : 0;
    g.save(); g.beginPath(); g.rect(x, y, l, a); g.clip(); g.drawImage(ceu(0), x, y); for (let i = 0; i < 12; i++) if (Math.sin(vida * 2 + i * 1.7) > -.5) R(g, x + acaso(i, 1) * l, y + acaso(i, 2) * a * .6, 1, 1, i % 3 ? '#9fb6e6' : '#ffffff'); luz(g, mx, my, 9, '#b9d0ff', .5); g.drawImage(lua, Math.round(mx - 4), Math.round(my - 4)); if (d) { g.globalAlpha = d; g.drawImage(ceu(1), x, y); g.globalAlpha = 1; } g.drawImage(cidade(d > .5 ? 1 : 0), x, y); g.restore();
  }
  const PAREDE = ['#6b4a50', '#7d5856', '#8d675d', '#9c7564'];
  function parede(k) {
    tons(k, 0, 0, w, Y0, PAREDE, (x, y) => 2.7 - Math.abs(x - m) / m * 1.1 - (1 - y / Y0) * .9 + (x % 8 < 1 ? -.55 : 0)); R(k, 0, Y0 - 27, w, 27, '#6a4740'); for (let x = (m % 13) - 13; x < w; x += 13) { R(k, x, Y0 - 25, 1, 21, '#523530'); R(k, x + 1, Y0 - 25, 1, 21, '#7e584d'); } R(k, 0, Y0 - 29, w, 2, '#a87d66'); R(k, 0, Y0 - 27, w, 1, '#4b302b'); R(k, 0, Y0 - 4, w, 4, '#4e322c'); R(k, 0, Y0 - 4, w, 1, '#8a6253');
    R(k, 0, Y0, w, ALTO - Y0, '#7c4f36'); for (let y = Y0, i = 0; y < ALTO; y += 5 + i, i++) { R(k, 0, y, w, 1, '#5a3626'); R(k, 0, y + 1, w, 1, '#94644a'); for (let x = (i * 17) % 23; x < w; x += 23 + i * 3) R(k, x, y, 1, 5 + i, '#5a3626'); } R(k, 0, Y0, w, 2, '#4a2c20', .5);
  }
  // moldura, travessas e cortina; o vidro fica transparente
  function moldura(k, x, y, l, a, cor) {
    k.clearRect(x, y, l, a); R(k, x - 3, y - 3, l + 6, 3, '#e6cfa6'); R(k, x - 3, y + a, l + 6, 3, '#c9a877'); R(k, x - 3, y, 3, a, '#d9bd8f'); R(k, x + l, y, 3, a, '#b4915f'); R(k, x + (l >> 1) - 1, y, 2, a, '#d9bd8f'); R(k, x, y + Math.round(a * .46), l, 2, '#d9bd8f'); R(k, x, y, l, 1, '#5a3d33', .7); R(k, x - 6, y + a + 3, l + 12, 3, '#e6cfa6'); R(k, x - 6, y + a + 6, l + 12, 1, '#6a4740');
    R(k, x - 11, y - 8, l + 22, 2, '#5b3a2a'); R(k, x - 11, y - 8, l + 22, 1, '#a9754f'); for (const s of [-1, 1]) { const X = s < 0 ? x - 9 : x + l - 1; for (let i = 0; i < 10; i++) { const o = s < 0 ? i : 9 - i, alt = a + 9 - (o > 7 ? 2 : 0); R(k, X + i, y - 6, 1, alt, i % 4 === 0 ? mix(cor, '#ffffff', .22) : i % 4 === 3 ? mix(cor, '#000000', .35) : cor); } }
  }
  const quadrinho = (k, x, y, l, a, f) => { R(k, x + 1, y + 2, l, a, '#4b302b', .5); R(k, x, y, l, a, '#c99a52'); R(k, x, y, l, 1, '#f0d08e'); R(k, x + 1, y + 1, l - 2, a - 2, '#efe6d2'); f(x + 2, y + 2, l - 4, a - 4); };

  // ---- a sala: sofá, tapete, abajur de pé e o osso emoldurado
  const JS = () => [m - 27, Y0 - 82, 34, 34];
  function fazSala() {
    const [c, k] = tela(w, ALTO); parede(k); moldura(k, ...JS(), '#8f3a44'); quadrinho(k, m + 17, Y0 - 80, 17, 15, (x, y, l, a) => { R(k, x, y, l, a, '#86b7c9'); R(k, x, y + a - 4, l, 4, '#5f9a5c'); k.drawImage(bob('feliz'), 8, 6, 16, 14, x + 1, y + 1, 11, 10); }); quadrinho(k, m + 20, Y0 - 59, 13, 10, (x, y, l, a) => { R(k, x, y, l, a, '#4a6a78'); R(k, x + 2, y + 2, 5, 2, '#fbf3df'); for (const [i, j] of [[1, 1], [1, 3], [7, 1], [7, 3]]) R(k, x + i, y + j, 1, 1, '#fbf3df'); });
    // o sofá
    const S = ['#1f414a', '#2d5b66', '#3f7884', '#5b99a3'], x = m - 29, y = Y0 - 31; R(k, x - 1, y + 4, 60, 30, '#241a20', .45); R(k, x + 3, y, 52, 24, S[1]); R(k, x + 5, y - 1, 48, 1, S[2]); R(k, x + 3, y, 52, 2, S[3]); R(k, x + 3, y + 2, 52, 3, S[2]); R(k, m - 1, y + 3, 1, 14, S[0]); R(k, x + 6, y + 16, 46, 9, S[2]); R(k, x + 6, y + 16, 46, 1, S[3]); R(k, m - 1, y + 16, 1, 9, S[0]); R(k, x + 6, y + 25, 46, 5, S[0]); for (const X of [x, x + 49]) { R(k, X, y + 9, 9, 21, S[1]); R(k, X, y + 9, 9, 3, S[3]); R(k, X + 1, y + 8, 7, 1, S[3]); R(k, X + 8, y + 12, 1, 18, S[0]); R(k, X, y + 12, 1, 18, S[2]); } for (const X of [x + 2, x + 52]) R(k, X, y + 30, 4, 3, '#3a241c');
    R(k, x + 10, y + 7, 11, 10, '#c9573f'); R(k, x + 10, y + 7, 11, 1, '#f08a68'); R(k, x + 20, y + 8, 1, 9, '#8c3628');
    // o tapete
    for (let j = -10; j <= 10; j++) { const e = Math.sqrt(1 - j * j / 110); for (const [q, cor] of [[36, '#5e2a2a'], [34, '#b0493f'], [27, '#e0b36a'], [25, '#8c3530'], [14, '#c96a50']]) { const f = q === 36 || q === 34 ? e : Math.sqrt(Math.max(0, 1 - Math.pow(j / (10.5 * q / 36), 2))); if (Math.abs(j) <= 10.5 * q / 36) R(k, m - q * f, Y0 + 18 + j, q * f * 2, 1, cor); } }
    return c;
  }
  // o abajur de pé: torta depois da bolada, sem cúpula quando a cúpula foi parar na pilha
  function abajur(modo) {
    const x = m + 31, y = Y0 + 2; R(g, x - 5, y, 11, 2, '#2a1c1a'); R(g, x - 4, y - 1, 9, 1, '#6b4a3a'); R(g, x, y - 46, 1, 46, '#c08a4a'); R(g, x + 1, y - 46, 1, 46, '#6b4326'); if (modo === 'nu') { R(g, x - 1, y - 51, 4, 5, '#fff6d2'); R(g, x, y - 52, 2, 1, '#fff6d2'); return [x + 1, y - 49]; }
    const t = modo === 'torto' ? 1 : 0; for (let j = 0; j < 11; j++) { const l = 9 + Math.round(j * .8), d = t ? Math.round((5 - j) * .55) + 2 : 0; R(g, x + 1 - (l >> 1) + d, y - 56 + j + (t ? 1 : 0), l, 1, j === 0 ? '#fff6d2' : j > 8 ? '#e8a94a' : '#ffdf93'); R(g, x + 1 - (l >> 1) + d + l - 2, y - 56 + j + (t ? 1 : 0), 2, 1, '#e0a44c'); } return [x + 1 + t * 2, y - 49];
  }

  function almofada() { const x = m + 9, y = Y0 - 24; R(g, x, y, 11, 10, '#d9a23c'); R(g, x, y, 11, 1, '#ffd98a'); R(g, x + 10, y + 1, 1, 9, '#97691d'); }
  function pote() { R(g, m - 35, Y0 + 9, 13, 6, '#1d1a1c', .4); R(g, m - 36, Y0 + 7, 13, 6, '#c33f36'); R(g, m - 36, Y0 + 7, 13, 1, '#ff8a78'); R(g, m - 35, Y0 + 6, 11, 2, '#7a4b2c'); for (let i = 0; i < 5; i++) R(g, m - 34 + i * 2, Y0 + 5 + (i % 2), 1, 1, '#b57a48'); R(g, m - 32, Y0 + 9, 5, 1, '#ffe6dc'); }
  // a gravata largada no braço do sofá, até a hora de se vestir
  function gravata() { const x = m - 29, y = Y0 - 31; R(g, x + 2, y + 9, 4, 2, '#5b93e0'); R(g, x + 2, y + 11, 4, 9, '#2b6cc4'); R(g, x + 5, y + 11, 1, 9, '#173f7a'); R(g, x + 3, y + 20, 2, 2, '#2b6cc4'); R(g, x + 2, y + 13, 1, 2, '#86c0ff'); }

  // ---- o quarto: a cama de frente, a colcha de retalhos nas cores dos blocos e o despertador na cabeceira
  const JQ = () => [m - 19, Y0 - 88, 38, 32];
  function fazQuarto() {
    const [c, k] = tela(w, ALTO); parede(k); moldura(k, ...JQ(), '#3f5f8c');
    // arandela do lado esquerdo
    R(k, m - 33, Y0 - 62, 5, 7, '#8a5a34'); R(k, m - 32, Y0 - 65, 3, 3, '#c9a24a'); 
    // cabeceira
    const M = ['#4a2b1e', '#6f4229', '#93603d', '#bb8556']; R(k, m - 30, Y0 - 36, 60, 40, M[1]); for (let i = 0; i < 5; i++) R(k, m - 28 + i, Y0 - 38 + (i < 2 ? 1 : 0), 56 - i * 2, 1, M[2]); R(k, m - 30, Y0 - 37, 60, 2, M[3]); R(k, m - 30, Y0 - 35, 60, 1, M[0]); for (const X of [m - 30, m + 27]) { R(k, X, Y0 - 40, 3, 44, M[2]); R(k, X, Y0 - 40, 1, 44, M[3]); R(k, X, Y0 - 42, 3, 2, M[3]); } for (let x = m - 20; x < m + 24; x += 10) R(k, x, Y0 - 33, 1, 22, M[0]);
    // travesseiro e colchão
    R(k, m - 26, Y0 - 12, 52, 12, '#d9dcea'); R(k, m - 21, Y0 - 25, 42, 15, '#8f97b8'); R(k, m - 20, Y0 - 26, 40, 14, '#eef0f7'); R(k, m - 18, Y0 - 27, 36, 1, '#ffffff'); R(k, m - 20, Y0 - 14, 40, 2, '#c3c8dd'); R(k, m + 16, Y0 - 24, 3, 9, '#c3c8dd'); return c;
  }
  // a colcha sobe até onde pedirem; respira e treme com ele
  function colcha(topo, sopro) { const q = Math.round(sopro * 2) / 2; g.drawImage(guarda('colcha' + topo + '|' + q, () => { const [c, k] = tela(w, ALTO); costura(k, topo, q); return c; }), 0, 0); }
  function costura(g, topo, sopro) {
    const Q = [['#c65a4c', '#9c4038', '#e58a78'], ['#d9a63f', '#ac7d28', '#f5cf7a'], ['#4a9e78', '#33765a', '#7cc7a1'], ['#4a86bd', '#33618e', '#82b4e0']], y0 = Y0 + topo, y1 = Y0 + 44; for (let y = y0; y < y1; y++) { const f = (y - (Y0 - 15)) / 59, meia = 27 + f * 7 + (y < Y0 + 12 ? sopro * Math.sin(Math.max(0, y - y0) / 26 * Math.PI) : 0), r = Math.floor((y - (Y0 - 40)) / 9); for (let i = -4; i < 4; i++) { const a = m + meia * i / 4, b = m + meia * (i + 1) / 4, q = Q[(i + 8 + r * 3) % 4], j = (y - (Y0 - 40)) % 9; R(g, Math.round(a), y, Math.round(b) - Math.round(a), 1, j === 0 ? q[2] : j === 8 ? q[1] : q[0]); R(g, Math.round(b) - 1, y, 1, 1, q[1]); if (j % 3 === 1) R(g, Math.round(a), y, 1, 1, '#fff4dc', .55); } }
    R(g, m - 27, y0 - 1, 54, 5, '#f7f8fd'); R(g, m - 27, y0 + 3, 54, 1, '#b9bfd6'); R(g, m - 27, y0 - 1, 54, 1, '#ffffff');
    const M = ['#4a2b1e', '#6f4229', '#93603d', '#bb8556']; R(g, m - 36, y1 - 2, 72, 13, M[1]); R(g, m - 36, y1 - 2, 72, 2, M[3]); R(g, m - 36, y1 + 10, 72, 1, M[0]); for (const x of [m - 37, m + 34]) { R(g, x, y1 - 5, 4, 20, M[2]); R(g, x, y1 - 5, 1, 20, M[3]); R(g, x, y1 - 7, 4, 2, M[3]); }
  }
  function despertador(texto, toca, vida, so) { const d = toca ? (Math.floor(vida * 24) % 2 ? 1 : -1) : 0, x = m + 7 + d, y = Y0 - 47 - (toca ? 1 : 0); if (!so) { R(g, x, y, 21, 9, '#1d1a1c'); R(g, x + 1, y + 1, 19, 7, '#2b1512'); R(g, x + 1, y, 19, 1, '#6a5a58'); R(g, x + 2, y + 9, 2, 1, '#1d1a1c'); R(g, x + 17, y + 9, 2, 1, '#1d1a1c'); } if (toca && vida % .34 > .24) return; const [a, b] = texto.split(':'), cor = toca ? '#ffd0c4' : '#ff6a52'; luz(g, x + 10, y + 4, 13, '#ff3b28', toca ? .6 : .34); escreve(g, a, x + 2, y + 2, cor, false); escreve(g, b, x + 12, y + 2, cor, false); if (vida % 1 < .6) { R(g, x + 10, y + 3, 1, 1, cor); R(g, x + 10, y + 5, 1, 1, cor); } }
  // só a cabeça dele no travesseiro
  function cabeca(cara, dy, olha = 0) { const b = Sala.virado(cara, olha); g.drawImage(b, 0, 2, 32, 21, m - 16, Y0 - 36 + dy, 32, 21); }

  // luz: acesa (o abajur ou a arandela) ou apagada (só a lua, que entra pela janela)
  const penumbra = (sala, acesa) => guarda('p' + sala + acesa, () => { const [jx, jy, jl, ja] = sala ? JS() : JQ(), lx = sala ? m + 32 : m - 30, ly = sala ? Y0 - 47 : Y0 - 60; return sombra(w, ALTO, acesa ? '#160f26' : '#0a1440', (x, y) => { if (x >= jx && x < jx + jl && y >= jy && y < jy + ja) return 0; if (acesa) return Math.min(.80, Math.pow(Math.hypot(x - lx, (y - ly) * .85) / 92, 1.5) * .72); const f = (y - jy - ja) / 70, c0 = jx + jl / 2 - f * 6, meia = jl / 2 + f * 9, feixe = y > jy + ja && Math.abs(x - c0) < meia ? .34 * (1 - f * .45) : 0; return Math.max(.20, .62 - feixe); }); });
  function comeca(cartao, cama) { const livre = (h * 2 - cartao.px) / 2, yb = Math.round(entre(h * .66, Math.min(h * .66, cama ? livre * .64 + 28 : livre - 26), cartao.q)); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; R(g, 0, 0, w, h, '#2a1b26'); g.setTransform(1, 0, 0, 1, 0, yb - Y0); }
  function acaba(G) { g.setTransform(1, 0, 0, 1, 0, 0); G.imageSmoothingEnabled = false; G.drawImage(tl, 0, 0, w * 2, h * 2); Predio2D.vinheta(G); }

  // ================= as quatro noites =================
  // k: segundos desde que a cena entrou. manha: segundos desde que amanheceu, ou -1
  const BOLA = () => guarda('bola', () => mapa(['...kkk...', '.kkrrrkk.', '.krllrrk.', 'krllrrrrk', 'krlrrrrRk', 'krrrrrRRk', '.krrrRRk.', '.kkRRRkk.', '...kkk...'], { k: '#1d1a1c', r: '#f2604d', R: '#b93a2c', l: '#ffd0c4' }));
  const relogio = min => { const t = Math.floor(min) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  function zes(x, y, k, vai) { for (let i = 0; i < 4; i++) { const t = ((k - i * .62) % 2.48) / 1.7; if (k < i * .62 || t >= 1) continue; const n = t < .3 ? 3 : t < .65 ? 4 : 5, X = Math.round(x + t * 13 + Math.sin(t * 7 + i) * 1.6), Y = Math.round(y - t * 30), a = t > .75 ? .45 : .95; R(g, X, Y, n, 1, '#dff4ff', a); R(g, X, Y + n - 1, n, 1, '#dff4ff', a); for (let j = 1; j < n - 1; j++) R(g, X + n - 1 - j, Y + j, 1, 1, '#dff4ff', a); } }
  function bolha(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d <= r + .2) R(g, x + i, y + j, 1, 1, d > r - .8 ? '#e4f8ff' : '#8fd0ea', d > r - .8 ? 1 : .5); } if (r > 1) R(g, x - 1, y - 1, 1, 1, '#ffffff'); }
  const olho = (x, y, l, a, px, py) => { if (a < 2) return R(g, x, y + 1, l, 1, '#e9f6f2'); R(g, x + 1, y, l - 2, a, '#f4fbf8'); R(g, x, y + 1, l, a - 2, '#f4fbf8'); R(g, x + px, y + py, 2, 2, '#0b1014'); };

  // 1. segunda: boceja, apaga a luz e dorme. A lua atravessa a janela e o relógio corre até a hora do despertador
  function dorme(k, vida, manha) {
    const acorda = manha >= 0, acesa = k < .8, dormindo = !acorda && k > .95, hora = Math.min(1, Math.max(0, (k - .9) / 3.4)), sopro = dormindo ? Math.sin((k - 1) * 3.4) : 0; vista(...JQ(), hora, acorda ? liso(0, .4, manha) : 0, vida); g.drawImage(guarda('quarto', fazQuarto), 0, 0); despertador(acorda ? '06:00' : relogio(entre(22 * 60 + 47, 29 * 60 + 59, hora)), acorda, vida);
    cabeca(acorda ? 'normal' : k < .3 ? 'normal' : k < .72 ? 'lambendo' : 'piscando', acorda ? (manha < .12 ? -5 : -3) : dormindo ? Math.round(.5 + sopro * .5) : 0); colcha(acorda ? -14 : -15, sopro);
    if (acorda) return despertador('06:00', true, vida, true); if (dormindo && k > 1.2) bolha(m + 4, Y0 - 17, Math.round(2.3 + sopro * 1.5)); g.drawImage(penumbra(0, acesa ? 1 : 0), 0, 0); if (acesa) { luz(g, m - 30, Y0 - 60, 22, '#ffb552', .55); R(g, m - 33, Y0 - 62, 5, 5, '#fff1c4'); } despertador(relogio(entre(22 * 60 + 47, 29 * 60 + 59, hora)), false, vida, true); if (dormindo) zes(m + 14, Y0 - 34, k - 1.25);
  }

  // 2. terça: joga bola no focinho até acertar o abajur. Olha pros lados e continua
  function bola(k, vida, manha) {
    const acorda = manha >= 0, V = .58, C = [.25, .25 + V, .25 + V * 2], bate = C[2] + .34, volta = bate + .42, torto = k >= bate || acorda, nx = m - 4.5, ny = Y0 - 20, ax = m + 27, ay = Y0 - 56; let x = nx, y = ny, toca = 9;
    if (!acorda) { if (k < C[0]) { y = ny - (1 - k / C[0]) * 30; } else if (k < C[2]) { const f = ((k - C[0]) % V) / V; y = ny - 4 * 27 * f * (1 - f); toca = f * V; } else if (k < bate) { const f = (k - C[2]) / (bate - C[2]); x = entre(nx, ax, f); y = entre(ny, ay, f) - 14 * f * (1 - f); toca = k - C[2]; } else if (k < volta) { const f = (k - bate) / (volta - bate); x = entre(ax, nx, f); y = entre(ay, ny, f) - 40 * f * (1 - f); } else { const f = ((k - volta) % V) / V; y = ny - 4 * 23 * f * (1 - f); toca = f * V; } }
    const susto = !acorda && k > bate - .02 && k < volta + .1, dip = !acorda && toca < .07 ? 1 : 0; vista(...JS(), .35, acorda ? liso(0, .4, manha) : 0, vida); g.drawImage(guarda('sala', fazSala), 0, 0); if (!acorda) gravata(); almofada(); pote(); const [lx, ly] = abajur(torto ? 'torto' : ''); R(g, m - 14, Y0 + 17, 28, 2, '#241318', .5);
    g.drawImage(acorda ? Sala.deGravata('normal') : Sala.virado(susto ? 'normal' : 'feliz', susto ? 1 : 0), m - 16, Y0 - 12 + dip); if (acorda) return void g.drawImage(BOLA(), Math.round(nx), ny);
    const pisca = k >= bate && k < bate + .05 || k > bate + .11 && k < bate + .15; g.drawImage(penumbra(1, pisca ? 0 : 1), 0, 0); if (!pisca) luz(g, lx, ly, 30, '#ffb552', .55); g.drawImage(BOLA(), Math.round(x), Math.round(y)); if (k >= bate && k < bate + .18) for (let i = 0; i < 5; i++) { const a = 2.2 + i * .5, d = 5 + (k - bate) * 40; R(g, ax + 4 + Math.cos(a) * d, ay + 5 + Math.sin(a) * d, 2, 2, '#fff1c4'); }
  }

  // 3. quarta: hora extra em casa. O computador da firma no colo e, do lado, tudo o que ele acha pela frente, empilhado
  const PILHA = [.45, .85, 1.22, 1.56, 1.88, 2.18];
  function coisa(i, x, y) {   // desenha com a base em y e devolve a altura
    if (i === 0) { R(g, x - 11, y - 4, 22, 4, '#a5392c'); R(g, x - 11, y - 4, 22, 1, '#e07a66'); R(g, x + 8, y - 3, 3, 2, '#f4ead2'); return 4; } if (i === 1) { R(g, x - 10, y - 4, 19, 4, '#2f5f8c'); R(g, x - 10, y - 4, 19, 1, '#7fb0dc'); R(g, x - 10, y - 3, 3, 2, '#f4ead2'); return 4; }
    if (i === 2) { R(g, x - 7, y - 6, 13, 6, '#c33f36'); R(g, x - 7, y - 6, 13, 1, '#ff8a78'); R(g, x - 3, y - 4, 5, 1, '#ffe6dc'); return 6; } if (i === 3) { R(g, x - 8, y - 8, 15, 8, '#d9a23c'); R(g, x - 7, y - 9, 13, 1, '#ffd98a'); R(g, x - 8, y - 8, 1, 7, '#ffd98a'); R(g, x + 6, y - 7, 1, 7, '#97691d'); return 9; }
    if (i === 4) { g.drawImage(BOLA(), x - 5, y - 9); return 8; } for (let j = 0; j < 11; j++) { const l = 9 + Math.round(j * .8); R(g, x - 1 - (l >> 1), y - 11 + j, l, 1, j === 0 ? '#fff6d2' : j > 8 ? '#c98f3e' : '#f2cd84'); } return 11;
  }
  function extra(k, vida, manha) {
    const acorda = manha >= 0, digita = !acorda && Math.floor(k * 13) % 2, novo = PILHA.findIndex(t => k >= t - .16 && k < t + .10), cochila = !acorda && k > 6 && k % 5 < 1.6; vista(...JS(), .7, acorda ? liso(0, .4, manha) : 0, vida); g.drawImage(guarda('sala', fazSala), 0, 0); if (!acorda) gravata(); if (!acorda && k < PILHA[3] - .1) almofada(); const [lx, ly] = abajur('nu');
    g.drawImage(acorda ? Sala.deGravata('normal') : Sala.virado(cochila || (k % 1.7 > 1.6) ? 'piscando' : 'normal', novo >= 0 ? 1 : 0), m - 25, Y0 - 25 + (novo < 0 && !cochila ? digita : cochila ? 3 : 0));
    // a mesinha, o computador visto por trás e a pilha
    const T = Y0 + 7; R(g, m - 32, T + 5, 5, 17, '#4a2b1e'); R(g, m + 28, T + 5, 5, 17, '#4a2b1e'); R(g, m - 36, T, 73, 5, '#8a5a3a'); R(g, m - 36, T, 73, 1, '#c98f62'); R(g, m - 36, T + 4, 73, 1, '#4a2b1e'); R(g, m - 24, T - 2, 30, 2, '#7d878c'); R(g, m - 22, T - 16, 26, 14, '#1d1a1c'); R(g, m - 21, T - 15, 24, 13, '#aab4b8'); R(g, m - 21, T - 15, 24, 1, '#e3eaec'); R(g, m + 2, T - 14, 1, 12, '#7d878c'); marca(g, m - 13, T - 13, 8, acorda ? '#5b676c' : '#7ff0dc');
    let y = T; PILHA.forEach((t, i) => { const c = acorda ? 9 : k - t; if (c < 0) return; const cai = c < .08 ? Math.round((1 - c / .08) * 8) : 0, b = i > 1 ? Math.round(Math.sin(k * 3.2 + i * .4) * i * .16) : 0; y -= coisa(i, m + 20 + b + [0, 1, 0, 1, 0, 1][i], y - cai); });
    if (acorda) return; g.drawImage(penumbra(1, 1), 0, 0); luz(g, lx, ly, 26, '#ffc877', .6); luz(g, m - 9, Y0 - 9, 20, '#6fe6d2', .38 + (Math.floor(k * 7) % 3 === 0 ? .06 : 0));
  }

  // 4. quinta: véspera da avaliação. Não prega o olho, e quem aparece na janela?
  function insonia(k, vida, manha) {
    const acorda = manha >= 0, sobe = acorda ? 0 : liso(1.35, 1.85, k), viu = k > 1.95, volta = viu ? (k - 2.2) % 3.4 : 0, espia = viu && k > 4 && volta > 2.3 && volta < 3.1, esconde = acorda ? 0 : espia ? .35 : liso(2.15, 2.38, k), treme = viu && !espia && !acorda ? (Math.floor(k * 22) % 2 ? 1 : 0) : 0, [jx, jy, jl, ja] = JQ(); vista(jx, jy, jl, ja, .6, acorda ? liso(0, .4, manha) : 0, vida);
    if (sobe > 0) { const f = guarda('fred', () => Fred.figura({ olha: 0, testa: 1 })), [hx, hy] = f.cabeca, X = Math.round(m + 1 - hx), Y = Math.round(entre(jy + ja + 12, jy + ja - 12, sobe) - hy); g.save(); g.beginPath(); g.rect(jx, jy, jl, ja); g.clip(); g.drawImage(f, X, Y); R(g, jx, jy, jl, ja, '#0a1436', .50); if (vida % 2.6 > .12) for (const q of [-4, 3]) { R(g, X + hx + q, Y + hy - 1, 3, 2, '#ffffff'); R(g, X + hx + q + 1, Y + hy, 1, 1, '#0b1014'); } g.restore(); }
    g.drawImage(guarda('quarto', fazQuarto), 0, 0); despertador(acorda ? '06:00' : relogio(2 * 60 + 57 + k * .7), acorda, vida); cabeca('normal', Math.round(esconde * 3) + (acorda ? -3 : 0)); const topo = acorda ? -14 : Math.round(entre(-15, -26, esconde)); if (!acorda) { g.save(); }
    if (acorda) { colcha(topo, 0); return despertador('06:00', true, vida, true); } g.restore(); g.save(); g.translate(treme, 0); colcha(topo, 0); g.restore(); g.drawImage(penumbra(0, 0), 0, 0);
    despertador(relogio(2 * 60 + 57 + k * .7), false, vida, true);
    // os olhos dele, arregalados no escuro
    const fecha = (k > .95 && k < 1.05) || k < .12, p = viu ? 1.5 : k < .45 ? 0 : k < .75 ? 3 : k < 1.2 ? 1 : 2, py = viu ? 0 : 2, y = Y0 - 29 + Math.round(esconde * 3); for (const x of [m - 7, m + 2]) if (y + 5 < Y0 + topo) olho(x, y, 5, fecha ? 1 : 5, Math.round(p), py);
  }

  const NOITES = [dorme, bola, extra, insonia];
  function noite(G, n, k, vida, o = {}) { comeca(o.cartao || { q: 0, px: 0 }, n % 3 === 0); NOITES[n](k, vida, o.manha === undefined ? -1 : o.manha); acaba(G); }
  // o que toca em cada noite, contado a partir da entrada em casa; e na rua, a partir do primeiro passo
  const SONS = [S => [[.80, S.clique], [1.3, () => S.ronco(0)], [2.2, () => S.ronco(1)], [3.1, () => S.ronco(0)]], S => [[.25, () => S.quica(.8)], [.83, () => S.quica(.8)], [1.41, () => S.quica(1)], [1.75, S.lampada], [2.17, () => S.quica(.7)], [2.75, () => S.quica(.6)]], S => [...Array.from({ length: 21 }, (_, i) => [.06 + i * .11, () => S.tecla(i)]), ...PILHA.map((t, i) => [t + .07, () => S.empilha(.9 + i * .12)])], S => [[.16, () => S.tique(0)], [.56, () => S.tique(1)], [.96, () => S.tique(0)], [1.38, S.olhos], [2.18, S.pano]]];
  const RUA = S => [...Array.from({ length: 9 }, (_, i) => [.08 + i * .115, S.patinha]), [1.02, S.portinha], [1.34, S.portinha], [1.42, S.clique], [.35, S.grilo], [1.5, S.grilo]];
  // ================= as quatro manhãs =================
  // Cada uma nasce da noite anterior. O fretado vem da direita: é o sentido contrário ao da volta pra casa
  const PARADO = () => m - 52, CHEIRA = [[.45, 1.25, 1.72], null, [.60, 1.40, 1.92], [.50, 1.30, 1.86]], MANHA = [2.65, 2.5, 2.85, 2.8], ATALHO = [1.30, 1.0, 1.50, 1.40];
  function manha(G, n, k, vida) {
    const c = guarda('dia', () => fazRua(true)), A = c.height, yg = A - 24, oy = h - A, chao = yg + 19, s = guarda('lado', () => LADO.map(l => mapa(l, PELO))); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, oy); g.setTransform(1, 0, 0, 1, 0, oy);
    const cao = (x, y, f, volta) => { x = Math.round(x); y = Math.round(y); if (volta) { g.save(); g.translate(x + 20, y); g.scale(-1, 1); g.drawImage(s[f], 0, 0); g.restore(); } else g.drawImage(s[f], x, y); }, porta = () => { R(g, m + 4, yg - 16, 8, 16, '#2a1712'); R(g, m + 4, yg - 16, 3, 16, '#6f3a29'); };
    const fumaca = (x, k0) => { for (let i = 0; i < 5; i++) { const t = (k - k0 - i * .09) / .5; if (t > 0 && t < 1) R(g, x + t * 13 + i, chao - 7 - t * 7 - i, 3 + t * 4, 3 + t * 3, '#d9dbe0', .6 * (1 - t)); } };
    if (n === 1) {   // quarta: perdeu a hora jogando bola. O fretado já vai saindo, e ele pula na traseira
      const t = Math.max(0, k - .40), tras = m - 1 - 5 * t - 10.5 * t * t, x = tras - COMP, corre = k - .92, salto = k - 1.52, X0 = m - 3 - 58 * Math.max(0, Math.min(corre, .60)), agarrado = salto >= .26, bx = m + 6 + 26 * Math.max(0, k - .42), q = Math.abs(Math.sin(Math.max(0, k - .42) * 7)) * 11 * Math.exp(-(k - .42) * 1.3); if (k > .30 && k < 1.05) porta();
      const bicho = () => { if (k < .40) return; if (salto < 0) { const f = corre > 0 ? Math.floor(k * 16) % 2 : 0; cao(corre > 0 ? X0 : m - 3, yg - 10 - (corre > 0 ? f : k < .55 ? Math.sin((k - .40) / .15 * Math.PI) * 5 : 0), f, corre > 0 || k > .60); } else if (!agarrado) { const f = salto / .26; cao(entre(X0, tras - 7, f), yg - 10 - 13 * f - 15 * f * (1 - f), 1, true); } else cao(tras - 7, yg - 23 + Math.sin(k * 30) * .7, 1, true); };
      if (salto < 0) bicho(); fretado(x, chao, { vida, andando: t > 0, roda: -(tras) / 5 }); if (salto >= 0) bicho(); fumaca(tras, .36); if (k > .58 && k < .94) { R(g, m, yg - 24, 4, 10, '#fff8e6'); R(g, m + 1, yg - 23, 2, 5, '#d8392c'); R(g, m + 1, yg - 17, 2, 2, '#d8392c'); } if (k > .42) { R(g, bx + 1, yg + 4, 7, 1, '#6d7480', .6); g.drawImage(BOLA(), Math.round(bx), Math.round(yg - 5 - q)); }
    } else {
      const [entra, para, sai] = CHEIRA[n], P = PARADO(), t = Math.max(0, k - sai), x = k < para ? P + (w + 8 - P) * Math.pow(1 - liso(entra - .35, para, k), 1.25) : P - 26 * t - 92 * t * t, anda = Math.min(1, Math.max(0, (k - .14) / .42)), X = entre(m - 4, m + 5, anda), embarca = k > para + .18, visivel = k > entra - .2, f = anda > 0 && anda < 1 ? Math.floor(k * 10) % 2 : 0, pulo = n === 3 && k > entra + .22 && k < entra + .42 ? Math.sin((k - entra - .22) / .20 * Math.PI) * 5 : 0;
      if (k > .02 && k < .46) porta(); if (!embarca && k > .12) cao(X, yg - 10 - f - pulo, f, false);
      // quinta: a pilha da hora extra vai junto, equilibrada na cabeça, e sobra pra fora do teto
      const pilha = (cx, base, k0) => { let y = base; for (let i = 0; i < 6; i++) { const b = Math.round(Math.sin(k * 5.2 + i * .5) * i * .22); y -= coisa(i, Math.round(cx) + b, Math.round(y)); } };
      if (n === 2 && !embarca && k > .12) pilha(X + 15, yg - 9 - f, 0); const dy = embarca && k < para + .32 ? 1 : k > para && k < para + .1 ? -1 : 0;
      if (n === 2 && embarca) { g.save(); g.beginPath(); g.rect(0, 0, w, chao - 37); g.clip(); pilha(x + LUGARES[4] + 5, chao - 22 - 4 * liso(para + .18, para + .34, k), 1); g.restore(); }
      if (visivel) fretado(x, chao, { vida, andando: k < para || t > 0, roda: -x / 5, dy, motorista: n === 3, quem: embarca ? (n === 2 ? 'dormindo' : n === 3 ? 'susto' : 'acordado') : null, sobe: embarca ? Math.round(9 * (1 - liso(para + .18, para + .34, k))) : 0 }); fumaca(x + COMP, sai);
      if (n === 2 && k > para + .55) for (let i = 0; i < 2; i++) { const z = ((k - para - .55 + i * .45) % .9) / .9, a = 3 + i, X1 = Math.round(x + LUGARES[4] + 12 + z * 5), Y1 = Math.round(chao - 34 - z * 14); R(g, X1, Y1, a, 1, '#ffffff', 1 - z); R(g, X1, Y1 + a - 1, a, 1, '#ffffff', 1 - z); for (let j = 1; j < a - 1; j++) R(g, X1 + a - 1 - j, Y1 + j, 1, 1, '#ffffff', 1 - z); }
    }
    g.setTransform(1, 0, 0, 1, 0, 0); G.imageSmoothingEnabled = false; G.drawImage(tl, 0, 0, w * 2, h * 2); Predio2D.vinheta(G);
  }
  const SONS_MANHA = [S => [[.06, S.portinha], [.16, S.patinha], [.27, S.patinha], [.38, S.patinha], [.30, () => S.motorzao(.95, 0)], [1.18, S.freio], [1.72, () => S.motorzao(1, 1)]], S => [[.05, () => S.motorzao(.4, 2)], [.32, S.portinha], [.40, () => S.motorzao(1.9, 1)], [.44, () => S.quica(.5)], [.58, S.susto], ...[.94, 1.03, 1.12, 1.21, 1.30, 1.39, 1.48].map(t => [t, S.patinha]), [1.78, S.agarra]], S => [[.06, S.portinha], [.18, S.patinha], [.32, S.patinha], [.46, S.patinha], [.45, () => S.motorzao(.95, 0)], [1.33, S.freio], [1.92, () => S.motorzao(1, 1)]], S => [[.06, S.portinha], [.16, S.patinha], [.28, S.patinha], [.40, S.patinha], [.32, () => S.motorzao(.98, 0)], [.66, S.buzina], [1.23, S.freio], [1.86, () => S.motorzao(1, 1)]]];
  return { prepara, rua, manha, noite, sons: (n, S) => SONS[n](S), sonsDaRua: RUA, MANHA, ATALHO, sonsDaManha: (n, S) => SONS_MANHA[n](S) };
})();
