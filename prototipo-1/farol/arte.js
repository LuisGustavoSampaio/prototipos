// Os desenhos do Farol, em pixels da arte: a torre em qualquer etapa, a ponte velha, o baú do outro lado e a névoa que não sai do lugar.
// Cada desenho recebe a caneta (xy: pinta um retângulo), então roda no mapa e também nos testes, sem navegador.
(function (root) {
  'use strict';
  // ==================== Cores ====================
  // Pedra pintada: as cinco cores do jogo com a mesma claridade e a mesma força, mudando só o tom. É por isso que qualquer mistura combina,
  // e que a torre não se confunde com os marcadores vivos do mapa
  const JOGO = ['#ff6b57', '#ffc53d', '#34d399', '#4fb3ff', '#b48cff'], TOM = [32, 82, 163, 243, 300], LUZ = [.05, .035, .015, 0, -.015, -.04, -.075, -.115];   // a luz vem da esquerda
  const dois = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  function cor(L, C, tom) {   // OKLCH: claridade, força e tom
    const a = C * Math.cos(tom * Math.PI / 180), b = C * Math.sin(tom * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
    return '#' + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => dois(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055))).join('');
  }
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => dois(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)).join('');
  // [meio, luz, sombra] de um bloco, pela cor e pela coluna em que ele está
  const PEDRA = TOM.map(h => LUZ.map(d => [0, .075, -.095].map(p => cor(.735 + d + p, .088, h)))), VIDRO = JOGO.map(c => [mix(c, '#ffffff', .12), mix(c, '#ffffff', .62), mix(c, '#0b1c22', .3)]), TELHA = TOM.map((h, i) => [0, .1, -.13].map(p => cor((i === 1 ? .76 : .6) + p, i === 1 ? .13 : .105, h)));   // o amarelo escuro vira marrom: ele fica mais claro
  const K = '#10222a', P = { l: '#cfd8cf', b: '#a3b4ae', d: '#6f8886', D: '#4b6568', c: '#efe6cf', C: '#cbbf9f', e: '#98896b', w: '#8a5a33', W: '#5d3a20', o: '#b98247', O: '#7d5229', g: '#4f9a4c', G: '#2f6f3f', m: '#7bbf5a', y: '#ffc53d', a: '#fff8dc' };
  const LETRAS = '01234abcde', OURO = '#ffd45c';   // OURO: a luz do Farol quando vira tábua

  // ==================== A marca antiga ====================
  // Sete casas em volta de uma luz, e a oitava fora do lugar. Está na fundação da torre e nas duas tábuas que a correnteza não leva.
  // O jogo nunca explica, de propósito. s: quantos pixels tem cada casa   funda: a cor do sulco   acesa: o miolo tem luz (só depois do Farol)
  const MARCA = ['##..#', '#o#..', '###..'];
  function marca(xy, x, y, s, funda, acesa) { MARCA.forEach((l, j) => [...l].forEach((c, i) => { if (c === '#' || (c === 'o' && acesa)) xy(x + i * s, y + j * s, s, s, c === 'o' ? '#ffe39a' : funda); })); }

  // ==================== A torre ====================
  // A folha dela: o meio da base fica em (MEIO, CHAO). Oito blocos de 4 pixels por andar, os das pontas mais largos embaixo: a torre afina pra cima
  const LARGO = 54, ALTO = 106, MEIO = 27, CHAO = 98, larguraDe = (k, A) => 32 - 2 * Math.floor(k * 3 / A), topoDe = k => CHAO - 13 - 4 * k - 2 * (k >> 1), temFriso = (k, A) => k % 2 === 1 && k < A - 1;
  // onde fica o bloco i (na ordem em que ele chegou): é pra lá que ele voa
  function lugar(i, A = 8) { const k = Math.floor(i / 8), j = i % 8, w = larguraDe(k, A), b = (w - 24) / 2; return { x: MEIO - w / 2 + (j ? b + (j - 1) * 4 : 0), y: topoDe(k), w: j === 0 || j === 7 ? b : 4, h: 4, andar: k }; }
  // Quando um andar fecha, o jogo arruma: a cor mais comum vai pro meio e as outras abrem pros lados, em espelho
  function arruma(l) { const n = {}, c = ch => LETRAS.indexOf(ch) % 5; for (const ch of l) n[c(ch)] = (n[c(ch)] || 0) + 1; const o = [...l].sort((a, b) => n[c(b)] - n[c(a)] || c(a) - c(b) || LETRAS.indexOf(b) - LETRAS.indexOf(a)), r = []; o.forEach((ch, i) => { r[i % 2 ? 4 + (i - 1) / 2 : 3 - i / 2] = ch; }); return r; }
  const FORMAS = { '': [22, 20, 16, 12, 8, 4], poupador: [22, 20, 20, 18, 16, 12, 6], dobradinha: [24, 20, 14, 18, 14, 10, 6], cascata: [22, 22, 16, 16, 10, 10, 6, 6] };   // o contorno do telhado, de baixo pra cima, por broche

  // D: { blocos, andares, ouro, pronta, broche, cor } (Farol.desenho). luz: 0 = lanterna apagada, 1 = acesa. telhado: 0 = ainda no alto, 1 = no lugar
  // arruma: { andar: quantos blocos dele já foram arrumados }, enquanto o brilho corre. O friso só pousa com os oito no lugar
  function torre(xy, D, { luz = 0, telhado = 1, arrumando = {} } = {}) {
    const A = D.andares, n = D.blocos.length, cheios = Math.min(A, Math.floor(n / 8)), px = (x, y, c) => xy(x, y, 1, 1, c), X = MEIO;
    // a base é a mesma ruína do começo ao fim
    for (const [d, y] of [[21, 1], [23, 2], [21, 3]]) xy(X - d, CHAO + y, d * 2, 1, '#1b483a');
    xy(X - 20, CHAO - 9, 40, 10, K); xy(X - 19, CHAO - 8, 38, 8, P.b); xy(X - 19, CHAO - 8, 38, 1, P.l); xy(X + 12, CHAO - 7, 7, 6, P.d); xy(X - 19, CHAO - 1, 38, 1, P.D);
    marca(xy, X - 16, CHAO - 7, 2, P.d, luz > .5);   // entre o andaime e a porta: nem a obra tapa
    for (const [a, b] of [[7, -5], [13, -3], [10, -7], [15, -6]]) { xy(X + a, CHAO + b, 4, 1, P.d); px(X + a + 4, CHAO + b + 1, P.d); }
    xy(X - 5, CHAO - 9, 10, 10, K); xy(X - 4, CHAO - 8, 8, 9, P.C); xy(X - 3, CHAO - 7, 6, 8, K); xy(X - 2, CHAO - 6, 4, 7, P.w); xy(X, CHAO - 6, 1, 7, P.W); px(X + 1, CHAO - 3, P.y);
    for (const [a, c] of [[-20, P.G], [-19, P.g], [-18, P.m], [-17, P.g], [16, P.g], [17, P.m], [18, P.G], [19, P.g]]) { px(X + a, CHAO, c); if (a & 1) px(X + a, CHAO - 1, c); }
    if (!n) {   // ninguém mexe aqui há muito tempo: o toco da torre antiga, com musgo
      const q = [5, 7, 4, 3, 5, 3, 2, 3, 6, 8, 6, 4], y = CHAO - 9, em = i => X - 15 + Math.floor(i * 2.5); q.forEach((h, i) => xy(em(i) - 1, y - h - 1, 5, h + 1, K));
      q.forEach((h, i) => { xy(em(i), y - h, 3, h, i > 8 ? P.d : P.b); xy(em(i), y - h, 3, 1, i % 3 ? P.l : P.m); if (i % 2) px(em(i) + 1, y - 2, P.D); }); for (const a of [-14, -13, -6, 2, 3, 11]) px(X + a, y - 1, P.g); for (const [a, c] of [[-18, P.g], [-17, P.m], [-11, P.G], [9, P.g], [12, P.m]]) { px(X + a, CHAO - 8, c); px(X + a, CHAO - 7, P.G); } return;
    }
    const tijolo = (q, ch, j, solto) => { const i = LETRAS.indexOf(ch), [m, l, s] = i > 4 ? VIDRO[i - 5] : PEDRA[i][j]; if (solto) xy(q.x - 1, q.y - 1, q.w + 2, 5, K); xy(q.x, q.y, q.w, 4, m); xy(q.x, q.y, q.w, 1, l); xy(q.x, q.y + 3, q.w, 1, s); if (q.w > 2) xy(q.x + q.w - 1, q.y + 1, 1, 2, s); if (i > 4) px(q.x + 1, q.y + 1, '#ffffff'); };
    for (let k = 0; k < cheios; k++) {
      const w = larguraDe(k, A), y = topoDe(k), veio = [...D.blocos.slice(k * 8, k * 8 + 8)], ja = k in arrumando ? arrumando[k] : 8; xy(X - w / 2 - 1, y, w + 2, 4, K); arruma(veio).forEach((ch, j) => tijolo(lugar(k * 8 + j, A), j < ja ? ch : veio[j], j));
      if (temFriso(k, A) && ja === 8) { const f = w + 4, u = D.ouro.includes(k) ? ['#ffe08a', '#e2a32f', '#a86f1b'] : [P.c, P.C, P.e], b = y - 2; xy(X - f / 2 - 1, b, f + 2, 2, K); xy(X - f / 2, b, f, 1, u[0]); xy(X - f / 2, b + 1, f, 1, u[1]); xy(X + f / 2 - 6, b, 6, 1, u[1]); xy(X + f / 2 - 6, b + 1, 6, 1, u[2]); enfeite(xy, k, X, b, f / 2); }
    }
    if (!D.pronta) {   // o andar em obra, na ordem em que os blocos vieram, e o andaime esperando os próximos
      const l = [...D.blocos.slice(cheios * 8)]; l.forEach((ch, j) => tijolo(lugar(cheios * 8 + j, A), ch, j, true)); l.forEach((ch, j) => tijolo(lugar(cheios * 8 + j, A), ch, j));
      const y = cheios ? topoDe(cheios - 1) - (temFriso(cheios - 1, A) ? 2 : 0) : CHAO - 9, a = y - 15; for (const x of [X - 19, X + 18]) { xy(x - 1, a, 3, CHAO - a, K); xy(x, a, 1, CHAO - a - 1, P.o); } for (const b of [a + 2, y - 5]) { xy(X - 21, b - 1, 42, 3, K); xy(X - 20, b, 40, 1, P.o); xy(X + 8, b, 12, 1, P.O); }
      xy(X + 18, a - 8, 1, 8, K); xy(X + 11, a - 8, 7, 5, K); xy(X + 12, a - 7, 6, 3, '#ff6b57'); px(X + 12, a - 6, K); return;
    }
    // a varanda, a lanterna e o telhado. O formato conta com que broche a obra acabou, e a cor é a que a pessoa mais limpou
    let y = topoDe(A - 1) - 3; xy(X - 18, y, 36, 3, K); xy(X - 17, y, 34, 1, P.c); xy(X - 17, y + 1, 34, 1, P.C); xy(X + 9, y, 8, 1, P.C); xy(X + 9, y + 1, 8, 1, P.e); y -= 4; const grade = () => { for (let i = -16; i <= 15; i += 3) xy(X + i, y, 1, 4, K); xy(X - 17, y, 34, 1, K); xy(X - 16, y, 32, 1, P.d); }; grade();
    const L = y - 5, v = luz; xy(X - 9, L - 1, 18, 11, K); xy(X - 8, L, 16, 9, mix('#2a4650', '#ffe9a6', v)); if (v > .5) { xy(X - 5, L + 1, 10, 7, P.a); xy(X - 3, L + 2, 6, 5, '#ffffff'); } else { xy(X - 8, L, 16, 1, '#3a5a64'); xy(X - 6, L + 2, 2, 5, '#46707b'); xy(X + 3, L + 2, 1, 5, '#355863'); } for (const a of [-4, 3]) xy(X + a, L, 1, 9, v > .5 ? P.y : K); grade();
    const forma = FORMAS[D.broche] || FORMAS[''], c = TELHA[D.cor], t = L - 2 - Math.round((1 - telhado) * 26); if (telhado <= 0) return;
    forma.forEach((w, j) => { xy(X - w / 2 - 1, t - j, w + 2, 1, K); xy(X - w / 2, t - j, w, 1, c[0]); xy(X - w / 2, t - j, Math.ceil(w * .3), 1, c[1]); xy(X + w / 2 - Math.ceil(w * .28), t - j, Math.ceil(w * .28), 1, c[2]); });
    const u = forma[forma.length - 1], b = t - forma.length; xy(X - u / 2, b, u, 1, K);
    if (D.broche === 'poupador') { xy(X - 2, b - 4, 4, 4, K); xy(X - 1, b - 3, 2, 2, P.y); px(X - 1, b - 3, '#fff1b8'); }                                                          // uma moeda
    else if (D.broche === 'cascata') { xy(X - 1, b - 5, 2, 5, K); xy(X - 1, b - 4, 1, 3, '#8fe3ff'); xy(X, b - 4, 1, 3, '#4fb3ff'); }                                              // um pingo
    else { xy(X - 1, b - 3, 2, 4, K); px(X - 1, b - 2, P.y); px(X, b - 2, '#c98a1c'); if (D.broche === 'dobradinha') { xy(X, b - 7, 1, 5, K); xy(X + 1, b - 7, 5, 3, K); xy(X + 1, b - 6, 4, 1, '#ff6b57'); } }   // uma bandeirinha
  }
  // A cada dois andares, uma coisinha nova pra descobrir: uma lamparina, um ninho e um sino. m: meia largura do friso
  function enfeite(xy, k, X, y, m) {
    if (k === 1) { xy(X - m - 4, y, 4, 2, K); xy(X - m - 5, y + 2, 5, 5, K); xy(X - m - 4, y + 3, 3, 3, '#ffb347'); xy(X - m - 3, y + 3, 1, 3, '#fff0a8'); }
    else if (k === 3) { xy(X + m - 1, y - 3, 7, 3, K); xy(X + m, y - 3, 5, 2, '#a8743c'); xy(X + m, y - 2, 5, 1, '#6f4a26'); xy(X + m, y - 6, 4, 3, K); xy(X + m + 1, y - 5, 2, 2, '#f4f0e6'); xy(X + m + 4, y - 5, 1, 1, '#ff9a3d'); }
    else if (k === 5) { xy(X - m - 4, y, 4, 1, K); xy(X - m - 5, y + 1, 5, 2, K); xy(X - m - 6, y + 3, 7, 4, K); xy(X - m - 4, y + 1, 3, 2, '#ffd873'); xy(X - m - 5, y + 3, 5, 2, '#e2a32f'); xy(X - m - 5, y + 5, 5, 1, '#a86f1b'); xy(X - m - 4, y + 3, 1, 2, '#fff1b8'); xy(X - m - 3, y + 7, 1, 1, K); }
  }
  // onde fica o enfeite de um andar, contado da folha: um lampejo mostra que tem coisa nova. null = esse andar não tem
  const lugarDoEnfeite = (k, A) => { const f = larguraDe(k, A) / 2 + 2; return temFriso(k, A) && k < 6 ? k === 3 ? [MEIO + f + 3, topoDe(k) - 7] : [MEIO - f - 3, topoDe(k) + 3] : null; };
  // onde estão os blocos de vidro, pra brilharem à noite
  function vidros(D) { const l = []; for (let k = 0; k * 8 + 8 <= D.blocos.length; k++) arruma(D.blocos.slice(k * 8, k * 8 + 8)).forEach((ch, j) => { const i = LETRAS.indexOf(ch); if (i > 4) { const q = lugar(k * 8 + j, D.andares); l.push([q.x + q.w / 2, q.y + 2, JOGO[i - 5]]); } }); return l; }
  // a altura da lanterna, contada do chão da torre
  const lanterna = A => CHAO - (topoDe(A - 1) - 8);

  // ==================== A ponte abandonada ====================
  // Oito vãos, como as oito casas de uma linha. Dois ainda têm a tábua antiga, de pedra, que a correnteza não leva; os outros seis esperam peças.
  // (x, y): o meio da margem de cima. tabuas: a cor de cada vão que a pessoa completou, ou nada. cede: quanto cada uma afunda. some: o resto da
  // ponte também some (0 a 1). acesa: as duas lanternas da margem, só enquanto a travessia grátis espera
  const VAOS = 8, ANTIGAS = [2, 5], VAO = 4, FALTAM = [0, 1, 3, 4, 6, 7], vao = (x, y, i) => ({ x: x - 10, y: y + 2 + i * VAO, w: 20, h: 3 });
  const PEDRAS = [['#8d7f8b', '#b5a9ae', '#6f6270', '#54495a'], ['#73898f', '#a3b6b5', '#587077', '#3f585f']];   // meio, luz, sombra e sulco
  function ponte(xy, x, y, { tabuas = [], cede = [], luz = 0, presente = false } = {}) {
    for (const s of [-13, 11]) { xy(x + s, y, 2, 36, '#2c2230'); for (let i = 2; i < 36; i += 5) xy(x + s, y + i, 1, 2, '#6b5a50'); }   // as cordas, puídas
    for (let i = 0; i < VAOS; i++) {
      const q = vao(x, y, i), a = Math.round(cede[i] || 0), c = tabuas[i];
      if (ANTIGAS.includes(i)) { const [m, l, s, f] = PEDRAS[ANTIGAS.indexOf(i)]; xy(q.x - 1, q.y, 22, 4, K); xy(q.x, q.y, 20, 3, m); xy(q.x, q.y, 20, 1, l); xy(q.x, q.y + 2, 20, 1, s); xy(q.x + 7, q.y, 7, 3, m); marca(xy, q.x + 8, q.y, 1, f, luz > .5); xy(q.x + 17, q.y, 3, 1, P.g); }
      else if (c) { xy(q.x - 1, q.y + a, 22, 4, K); xy(q.x, q.y + a, 20, 3, c); xy(q.x, q.y + a, 20, 1, mix(c, '#ffffff', .5)); xy(q.x + 16, q.y + a + 1, 4, 2, mix(c, '#000000', .22)); }
      else if (i % 3 !== 1) { xy(q.x - 1, q.y, 3 + i % 2, 3, '#4a3b3d'); xy(q.x + 18 - i % 2, q.y + 1, 3, 2, '#4a3b3d'); }   // as lascas que sobraram
    }
    for (const [a, b] of [[-15, -4], [10, -4], [-15, 31], [10, 31]]) { xy(x + a, y + b, 5, 11, '#38222e'); xy(x + a + 1, y + b + 1, 3, 9, '#6b5a50'); xy(x + a + 1, y + b + 1, 1, 9, '#8d7c6d'); xy(x + a, y + b, 5, 2, '#6fa253'); if (presente && b > 0) { xy(x + a - 1, y + b - 7, 7, 7, K); xy(x + a, y + b - 6, 5, 5, OURO); xy(x + a + 1, y + b - 5, 3, 3, '#fff6cf'); xy(x + a, y + b - 8, 5, 1, K); } }
  }
  // O baú pequeno do outro lado. aberto: a tampa subiu   apagado: o caminho dele ficou pra trás
  function bau(xy, x, y, { aberto, apagado, gema = '#3fe0d0' } = {}) {
    const m = apagado ? ['#4a4a55', '#66666f', '#3a3a44', '#55555e'] : ['#80502c', '#b57c46', '#5d3a20', '#9a6236'], f = apagado ? ['#6a6a70', '#85858a'] : ['#c98a1c', '#ffd873']; xy(x - 15, y - 1, 30, 3, '#1d4a3a');
    xy(x - 14, y - 9, 28, 10, K); xy(x - 13, y - 8, 26, 8, m[0]); xy(x - 13, y - 2, 26, 2, m[2]);
    if (aberto) { xy(x - 14, y - 22, 28, 9, K); xy(x - 13, y - 21, 26, 7, m[3]); xy(x - 13, y - 21, 26, 2, m[1]); xy(x - 11, y - 18, 22, 4, m[2]); xy(x - 14, y - 14, 28, 6, '#120c20'); xy(x - 12, y - 11, 24, 2, '#2b1d33'); }
    else { xy(x - 14, y - 17, 28, 9, K); xy(x - 13, y - 16, 26, 7, m[3]); xy(x - 13, y - 16, 26, 2, m[1]); xy(x - 13, y - 10, 26, 1, m[2]); xy(x - 13, y - 8, 26, 1, m[1]); }
    for (const a of [-10, 7]) { const t = aberto ? -21 : -16; xy(x + a, y + t, 3, aberto ? 7 : 16, f[0]); xy(x + a, y + t, 1, aberto ? 7 : 16, f[1]); if (aberto) { xy(x + a, y - 8, 3, 8, f[0]); xy(x + a, y - 8, 1, 8, f[1]); } }
    if (!aberto) { xy(x - 3, y - 11, 6, 7, K); xy(x - 2, y - 10, 4, 5, apagado ? '#59606a' : gema); if (!apagado) xy(x - 2, y - 10, 2, 2, '#ffffff'); } for (const [a, b] of [[-15, 0], [-13, 1], [11, 1], [13, 0]]) xy(x + a, y + b, 2, 1, P.g);
  }

  // ==================== A vista da ponte ====================
  // O alto da tela das três relíquias: a mesma ponte, vista da margem, com o rio embaixo e a luz do Farol chegando pela esquerda.
  // L, H: o tamanho em pixels da arte   x0: onde acaba a margem de cá (o Bob fica nela)   tabuas: as seis cores que a pessoa poria, ou nada
  function vista(xy, L, H, { x0 = 38, tabuas = null } = {}) {
    const N = H - (H > 70 ? 19 : 12), fim = L - 13, vaoL = (fim - x0) / 8, cai = f => Math.sin(Math.PI * f), px = (x, y, c) => xy(x, y, 1, 1, c), sorte = (a, b) => ((a * 7919 + b * 104729) % 997) / 997;
    ['#0b222c', '#0d2934', '#10323e', '#143d49'].forEach((c, i) => xy(0, Math.round(N * i / 4), L, Math.ceil(N / 4) + 1, c));                                                          // o vale ao anoitecer
    for (let i = 0, x = -4; x < L; i++) { const h = 7 + Math.floor(sorte(i, 3) * 11), w = 7 + Math.floor(sorte(i, 5) * 5); xy(x, N - h, w, h, '#0c2a31'); xy(x + 1, N - h - 1, w - 3, 1, '#0c2a31'); xy(x + 1, N - h, 2, h - 2, '#13393c'); x += w - 1; }
    for (let y = N; y < H; y++) xy(0, y, L, 1, y === N ? '#2c8395' : (y - N) % 4 < 2 ? '#14566a' : '#11495b');                                                                        // o rio
    for (let i = 0; i < L / 5; i++) { const x = Math.floor(sorte(i, 11) * L), y = N + 2 + Math.floor(sorte(i, 13) * (H - N - 3)); xy(x, y, 3 + i % 4, 1, i % 3 ? '#1f7387' : '#3f9fae'); }
    const meio = x0 + (fim - x0) * .42; for (let y = 0; y < H; y++) { const f = (y + 16) / (N + 16), c = -12 + (meio + 12) * f, w = 5 + 24 * f; for (const [k, a] of [[1, '1c'], [.55, '24']]) { const e = Math.max(0, Math.round(c - w * k)), d = Math.min(L, Math.round(c + w * k)); if (d > e) xy(e, y, d - e, 1, '#ffe39a' + a); } }   // o feixe, em dois degraus
    for (let i = 0; i < 14; i++) { const x = Math.round(meio - 34 + sorte(i, 17) * 68), y = N + 1 + i % (H - N - 1); xy(x, y, 2 + i % 3, 1, i % 2 ? '#ffe39a' : '#e9c46a'); }                       // o reflexo dela na água
    const margem = (x, w, vira) => { xy(x, N - 4, w, H - N + 4, '#3a2f33'); xy(x, N - 4, w, 5, '#6a5140'); xy(x, N - 6, w, 3, '#2f6f3f'); xy(x, N - 6, w, 1, '#6fa253'); for (let i = 0; i < w; i += 5) xy(x + i, N - 3 + i % 3, 2, 1, '#8a6a4c'); xy(vira ? x : x + w - 3, N + 1, 3, H - N - 1, '#4b3d40'); }; margem(0, x0, false); margem(fim, L - fim, true);
    const corda = f => N - 20 + Math.round(5 * cai(f)), piso = f => N - 6 + Math.round(2 * cai(f));
    for (let x = x0; x <= fim; x++) { const f = (x - x0) / (fim - x0); px(x, piso(f) + 3, '#6d5230'); }                                                                                      // a corda de baixo, por trás das tábuas
    for (let i = 0; i < 8; i++) {
      const f = (i + .5) / 8, x = Math.round(x0 + i * vaoL) + 1, w = Math.round(x0 + (i + 1) * vaoL) - x - 1, y = piso(f), antiga = ANTIGAS.indexOf(i), c = tabuas && antiga < 0 ? tabuas[FALTAM.indexOf(i) % tabuas.length] : null;
      if (antiga >= 0) { const [m, l, s, fundo] = PEDRAS[antiga]; xy(x - 1, y - 1, w + 2, 8, K); xy(x, y, w, 6, m); xy(x, y, w, 1, l); xy(x, y + 5, w, 1, s); xy(x + w - 3, y, 3, 1, P.g); if (w > 7) marca(xy, x + Math.floor((w - 5) / 2), y + 2, 1, fundo, true); }
      else if (c) { xy(x - 1, y - 1, w + 2, 8, K); xy(x, y, w, 6, c); xy(x, y, w, 1, mix(c, '#ffffff', .5)); xy(x, y + 5, w, 1, mix(c, '#000000', .3)); }
      else { xy(x - 1, y + 1, 3, 4, '#33272c'); xy(x - 1, y + 1, 2, 2, '#6a5344'); xy(x + w - 1, y + 2, 2, 3, '#33272c'); px(x + w - 1, y + 2, '#6a5344'); }   // a lasca que sobrou
    }
    for (let i = 1; i < 8; i++) { const f = i / 8, x = Math.round(x0 + i * vaoL), a = corda(f), b = piso(f); for (let y = a; y < b; y += 1) px(x, y, (y & 1) ? '#7a5c34' : '#a98a55'); }   // os cordões
    for (let x = x0; x <= fim; x++) { const f = (x - x0) / (fim - x0), y = corda(f); px(x, y, (x >> 1) & 1 ? '#d8b678' : '#b8935a'); px(x, y + 1, '#6d5230'); }                          // a corda de cima, torcida
    for (const x of [x0 - 3, fim - 2]) { xy(x - 1, N - 25, 7, 23, '#2a1c22'); xy(x, N - 24, 5, 21, '#6b5a50'); xy(x, N - 24, 2, 21, '#8d7c6d'); xy(x + 3, N - 18, 1, 9, '#53443e'); xy(x, N - 24, 5, 2, '#6fa253'); for (const y of [N - 21, N - 19]) { xy(x - 1, y, 7, 1, '#d8b678'); xy(x - 1, y + 1, 7, 1, '#8a6a3a'); } }   // os postes, com a corda enrolada
  }

  // ==================== A névoa teimosa ====================
  // Um punhado de montinhos parados no meio do segundo rio. Ela abre no vale inteiro, menos ali. fica: de 1 (fechada) a 0 (foi embora), espalhando pros lados
  const MONTES = [[0, 6, 30, 13], [-24, 2, 17, 9], [25, 4, 18, 10], [-13, -12, 19, 10], [15, -14, 20, 11], [0, -24, 17, 9], [-19, 17, 16, 8], [20, 20, 15, 8], [1, 24, 19, 9], [2, -4, 24, 12]];
  function nevoeiro(xy, x, y, t, fica = 1) {
    if (fica <= 0) return; const TONS = ['#33506f', '#4b6d8a', '#6f90a6', '#a3bfca'];
    const monte = ([a, b, r, h], i, camada) => { const vai = (1 - fica) * (a < 0 ? -1 : 1) * (26 + i * 5), X = x + a + vai + Math.sin(t / 1900 + i * 1.7) * 2.2, Y = y + b + Math.sin(t / 2600 + i) * 1.2, q = fica * (1 - i % 3 * .04), R = r * q, H = h * q; if (H < 1.5) return;
      const de = [0, 0, -H * .16, -H * .3][camada], m = [1.06, 1, .8, .46][camada]; for (let j = -Math.ceil(H * m); j <= H * m; j++) { const u = Math.round(R * m * Math.sqrt(Math.max(0, 1 - (j / (H * m + .5)) ** 2))); xy(Math.round(X - u - (camada > 1 ? R * .1 : 0)), Math.round(Y + de + j + (camada ? 0 : 2)), 2 * u + 1, 1, TONS[camada]); } };
    for (let c = 0; c < 4; c++) MONTES.forEach((m, i) => { if (c < 3 || i % 2 === 0) monte(m, i, c); });
  }

  // ==================== Números ====================
  // O "+14" que sobe do lado da torre: 3 × 5, em dobro, com contorno
  const DIGITOS = { '/': '001001010100100', '+': '000010111010000', 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' };
  function numero(xy, x, y, texto, c = '#ffe9a6') { for (const [dx, dy, q] of [[-1, 0, K], [1, 0, K], [0, -1, K], [0, 1, K], [-1, -1, K], [1, 1, K], [1, -1, K], [-1, 1, K], [0, 0, c]]) [...String(texto)].forEach((ch, i) => [...DIGITOS[ch]].forEach((b, j) => { if (b === '1') xy(x + i * 8 + (j % 3) * 2 + dx, y + Math.floor(j / 3) * 2 + dy, 2, 2, q); })); }

  root.FarolArte = { OURO, JOGO, LARGO, ALTO, MEIO, CHAO, FORMAS, FALTAM, ANTIGAS, MARCA, marca, torre, lugar, arruma, vidros, lugarDoEnfeite, lanterna, ponte, vao, bau, vista, nevoeiro, numero, mix };
})(typeof globalThis !== 'undefined' ? globalThis : this);
