// ---------- A contratação do Bob, toda em 2D: a entrevista, o contrato, a dúvida, a foto e o crachá ----------
const Contrato = (() => {
  const { mix, bay, tela, R, sorte, acaso, liso, entre, degrade, luz, marca, escreve, bob, linha } = Px;
  // a cena inteira anda na mesma batida: 8 tempos de entrevista, 6 de contrato, 4 de volta à sala, 4 de foto e crachá
  const TEMPO = .7, A = 8 * TEMPO, B = 6 * TEMPO, D = 4 * TEMPO, C = 4 * TEMPO, D0 = A + B, C0 = D0 + D, CORTE = C0 + C, ABRE = .95;
  const CO = { r: ['#b93a2c', '#f2604d', '#ff9c8a'], y: ['#bd7f12', '#fbbf38', '#ffe391'], b: ['#2470b8', '#48a9f5', '#a3dbff'] };
  let W = 0, H = 0, cx = 0, calmo = false, borda;

  // ---- ferramentas
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), seg = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  const freia = x => 1 - Math.pow(1 - x, 3), arranca = x => x * x * x, arco = x => 4 * x * (1 - x);
  // pinta ponto a ponto com uma rampa de cores: f devolve o tom (0 é a primeira cor) ou null pra deixar vazio
  function tons(g, x0, y0, w, h, rampa, f, seco) {
    const [t, k2] = tela(w, h), im = k2.createImageData(w, h), d = im.data, c = rampa.map(rgb), n = c.length - 1;
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) { const v = f(x, y); if (v === null) continue; const q = Math.max(0, Math.min(n, v)), i = seco ? Math.round(q) : Math.min(n, (q | 0) + (q % 1 > bay(x + x0, y + y0) ? 1 : 0)); d[k] = c[i][0]; d[k + 1] = c[i][1]; d[k + 2] = c[i][2]; d[k + 3] = 255; }
    k2.putImageData(im, 0, 0); g.drawImage(t, x0, y0);
  }
  const figura = (w, h, rampa, f, seco) => { const [c, g] = tela(w, h); tons(g, 0, 0, w, h, rampa, f, seco); return c; };
  const vulto = (c, cor) => { const [s, g] = tela(c.width, c.height); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, s.width, s.height); return s; };
  const poe = (g, c, x, y, a) => { if (a !== undefined) g.globalAlpha = a; g.drawImage(c, Math.round(x), Math.round(y)); g.globalAlpha = 1; };
  // desenho feito de letras: cada letra é uma cor
  const mapa = (linhas, pal) => { const [c, g] = tela(linhas[0].length, linhas.length); linhas.forEach((l, y) => [...l].forEach((q, x) => pal[q] && R(g, x, y, 1, 1, pal[q]))); return c; };
  // madeira em tábuas deitadas, com veios compridos: devolve quanto clarear ou escurecer cada ponto
  function madeira(sem, tabua) { const q = sorte(sem), l = []; return (x, y) => { const t = Math.floor(y / tabua), u = y - t * tabua; if (u === 0) return -1.5; if (u === 1) return .45; const v = l[y] || (l[y] = [q() * 90, 22 + q() * 58]), s = acaso(Math.floor((x + v[0]) / v[1]), y, sem); return (acaso(t, 3, sem) - .5) * .8 + (s > .84 ? -.8 : s > .64 ? -.32 : s < .15 ? .42 : 0); }; }
  function fazBorda(w, h) { const [c, g] = tela(w, h), im = g.createImageData(w, h), d = im.data; for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) { const r = Math.hypot((x / w - .5) * 1.72, (y / h - .5) * 1.84), a = Math.min(1, Math.max(0, (r - .62) * 1.5)); d[k] = 4; d[k + 1] = 7; d[k + 2] = 11; d[k + 3] = Math.floor(a * a * (3 - 2 * a) * 14 + bay(x, y)) * 12; } g.putImageData(im, 0, 0); return c; }
  function bloco(g, x, y, k, aperta = 0) { const [e, m, c] = CO[k], h = 8 - aperta, t = y - h; R(g, x, t, 10, h, m); R(g, x, t, 1, h, c); R(g, x + 9, t, 1, h, e); R(g, x, y - 1, 10, 1, e); R(g, x, t - 3, 10, 3, c); R(g, x + 9, t - 3, 1, 3, m); R(g, x + 3, t + 2, 4, 4 - aperta, c); R(g, x + 4, t + 3, 2, 2 - aperta, m); }

  // ================= 1. a entrevista =================
  let yb, T, cidade, janela, mesaA, poltrona, chefe, lampada;
  function preparaEntrevista() {
    yb = Math.round(H * .5 + 14); T = H - yb + 54; cidade = fazCidade(); janela = fazJanela(); mesaA = fazMesaA(); poltrona = poltrona || fazPoltrona(); chefe = fazChefe(); lampada = lampada || fazLampada();
  }
  // lá fora: a cidade amanhecendo e o prédio da empresa, alto demais pra caber na janela
  function fazCidade() {
    const sobe = Math.round(T * .78), h = H + sobe, base = yb - 14 + sobe, w = W + 8, q = sorte(12), [c, g] = tela(w, h);
    degrade(g, 0, 0, w, base, ['#071430', '#0e2751', '#1b4a82', '#4786b4', '#9fc6d0', '#efcfa8', '#f3b388'], 6);
    for (let i = 0; i < w * .5; i++) R(g, q() * w, q() * q() * base * .62, 1, 1, q() < .3 ? '#dce9f5' : '#6388b4');
    for (let i = 0; i < 5 + w / 40; i++) { const x = q() * w - 14, y = Math.round(base * (.60 + q() * .24)), l = 14 + q() * 34; R(g, x, y, l, 1, '#f8e2cb'); R(g, x + 4, y - 1, l * .5, 1, '#fdf1e2'); R(g, x + 3, y + 1, l * .7, 1, '#c99f9d'); }
    const fila = (min, max, cor, claro, jan, lmin, lmax) => { for (let x = -3; x < w;) { const l = Math.round(lmin + q() * (lmax - lmin)), a = Math.round(min + q() * q() * (max - min)), y = base - a, tipo = q(); R(g, x, y, l, a, cor); R(g, x, y, l, 1, claro); R(g, x, y, 1, a, claro); if (tipo < .3 && l > 7) { R(g, x + 2, y - 3, l - 4, 3, cor); R(g, x + 2, y - 3, l - 4, 1, claro); } else if (tipo < .5) R(g, x + (l >> 1), y - 6, 1, 6, cor); if (jan) for (let j = y + 3; j < base - 2; j += 4) for (let i = x + 2; i < x + l - 2; i += 3) if (q() < jan) R(g, i, j, 1, 2, q() < .7 ? '#ffe2a0' : '#fff4d6'); x += l + (q() < .25 ? 1 : 0); } };
    fila(20, 62, '#86a5b8', '#a3bcc8', 0, 7, 13); fila(16, 46, '#436a8c', '#6b8faa', .10, 8, 15); fila(8, 26, '#1b3753', '#36587a', .26, 9, 17);
    R(g, 0, base, w, h - base, '#12263a'); for (let n = 0; n < 4; n++) { const y0 = base + 2 + n * 11; for (let x = -4 - (n * 7) % 13; x < w;) { const l = Math.round(13 + q() * 15), a = Math.round(q() * 6), cor = mix('#1b3650', '#0c1826', n / 4); R(g, x, y0 - a, l, h, cor); R(g, x, y0 - a, l, 1, mix('#3b5f80', '#1a2f44', n / 4)); for (let j = y0 - a + 4; j < y0 + 12; j += 4) for (let i = x + 2; i < x + l - 2; i += 3) if (q() < .20) R(g, i, j, 1, 2, q() < .7 ? '#ffd98f' : '#fff4d6'); x += l + 1; } }
    const x = cx + 30 + 4, l = 27, topo = Math.round(H * .24); luz(g, x + 13, topo - 9, 26, '#bcd8ff', .5);
    R(g, x + 21, topo - 24, 1, 22, '#93a9bd'); R(g, x + 20, topo - 14, 3, 1, '#93a9bd'); R(g, x + 21, topo - 26, 1, 2, '#ff5a48'); luz(g, x + 21, topo - 25, 7, '#ff5a48', .8); R(g, x + 6, topo - 4, 1, 3, '#50677c'); R(g, x + 14, topo - 4, 1, 3, '#50677c'); marca(g, x + 4, topo - 15, 13, '#fbf6ea');
    for (let y = topo; y < base + 3; y++) { const n = Math.floor((y - topo) / 4), u = (y - topo) % 4; R(g, x, y, l, 1, u === 3 ? '#0c2558' : '#123a82'); if (u < 3) for (let i = 0; i < 6; i++) { const s = (i * 4 + n * 1.35) % 52, b = s < 6 ? .95 : s < 10 ? .55 : Math.abs(Math.sin(i * .8 + n * .13)) * .38; R(g, x + 2 + i * 4, y, 3, 1, acaso(i, n, 7) > .93 ? '#ffe9b4' : mix('#1a56b4', '#8fd0fa', b)); } R(g, x, y, 1, 1, '#9fd0fa'); R(g, x + l - 2, y, 2, 1, '#081c44'); }
    R(g, x - 1, topo - 2, l + 2, 3, '#d5dee2'); R(g, x - 1, topo, l + 2, 1, '#7f93a2'); return c;
  }
  // a janela do chão ao teto e o armário baixo embaixo dela
  function fazJanela() {
    const h = H + T, [c, g] = tela(W, h), r = y => y + T; g.globalAlpha = .07; g.fillStyle = '#ffffff'; for (let k = -3; k < W / 42 + 3; k++) for (let y = 0; y < r(yb); y++) { const x = (cx % 84) + k * 84 - Math.round(y * .55) + 60; g.fillRect(x, y, 13, 1); g.fillRect(x + 17, y, 3, 1); } g.globalAlpha = 1;
    for (let x = ((cx - 22) % 42) - 42; x < W; x += 42) { R(g, x, 0, 4, h, '#060a0d'); R(g, x + 1, 0, 1, h, '#2a3d4a'); R(g, x + 3, 0, 1, h, '#0f191f'); } for (let y = r(yb - 70); y > -3; y -= 88) { R(g, 0, y, W, 4, '#060a0d'); R(g, 0, y, W, 1, '#2a3d4a'); }
    const y = r(yb - 15); R(g, 0, y, W, 20, '#121a1f'); R(g, 0, y, W, 1, '#51697a'); R(g, 0, y + 1, W, 1, '#24333d'); for (let x = ((cx - 22) % 42) - 42; x < W; x += 42) { R(g, x + 1, y + 2, 1, 18, '#070b0e'); R(g, x + 2, y + 2, 1, 18, '#1f2c35'); R(g, x - 5, y + 7, 3, 1, '#6d8594'); }
    // planta de um lado, o quadrado da empresa do outro
    const p = cx - 88; for (const [dx, a, l] of [[-7, 13, -3], [-4, 21, -2], [-1, 27, 0], [2, 23, 1], [5, 17, 3], [8, 11, 4]]) for (let i = 0; i < a; i++) { const w = i > a - 3 ? 1 : i > a - 8 ? 2 : 3, q = p + dx + Math.round(l * i / a * 1.6); R(g, q, y - 7 - i, w, 1, '#143b36'); R(g, q, y - 7 - i, 1, 1, '#2f7564'); } R(g, p - 7, y - 8, 15, 8, '#2b3a43'); R(g, p - 7, y - 8, 15, 1, '#6f8c9c'); R(g, p - 6, y - 1, 13, 1, '#141d22'); R(g, p - 7, y - 8, 1, 7, '#4d6674');
    return c;
  }
  // poltrona de couro, grande demais pra ele
  function fazPoltrona() {
    const [c, g] = tela(74, 68), RA = ['#12080a', '#22100f', '#3b1c1c', '#582d2b', '#7b4540', '#a96d5e', '#d39c84'];
    tons(g, 6, 0, 62, 68, RA, (x, y) => { const dx = Math.abs(x - 30.5), ex = dx - 17, ey = 14 - y, canto = ex > 0 && ey > 0 ? 14 - Math.hypot(ex, ey) : 99, d = Math.min(31 - dx, y, canto); if (d < 0) return null; if (d < 1) return 0; let v = 2.5 - (x - 30) * .022 - y * .013; if (d < 2) return v + 2.3; if (d < 5) return v + (d < 3.2 ? 1 : .2); if (d < 6) return v - 1.5;
      const a = (x - 30.5) / 14 + (y - 6) / 14, b = (x - 30.5) / 14 - (y - 6) / 14, fa = Math.abs(a - Math.round(a)), fb = Math.abs(b - Math.round(b)), m = Math.min(fa, fb); if (fa < .10 && fb < .10) return 0; if (m < .06) return v - 1.15; return v + (m > .3 ? .75 : m > .18 ? .3 : -.25) + ((a - Math.floor(a)) < .5 && (b - Math.floor(b)) > .5 ? .35 : 0); });
    for (const k of [0, 60]) tons(g, k, 36, 14, 32, RA, (x, y) => { const e = Math.min(x, 13 - x, y + (x < 2 || x > 11 ? -1 : 0)); if (e < 0) return null; if (e < 1) return 0; return (y < 4 ? 4.3 - y * .5 : 2.4 - y * .02) - x * .09 + (k ? -.5 : .3); }); return c;
  }
  // o tampo da mesa, com a poça de luz da luminária e o brilho frio da janela
  function fazMesaA() {
    const h = H - yb + 4, m = madeira(4, 27), lx = cx - 52, [c, g] = tela(W, h);
    tons(g, 0, 0, W, h, ['#0d0705', '#1b0f0a', '#2f1a11', '#492b1b', '#6a4129', '#925f3a', '#c08c58', '#eec48c'], (x, y) => { const p = Math.exp(-(Math.pow((x - lx) / 40, 2) + Math.pow((y - 9) / 21, 2))) * 3.5; if (y < 2) return (y ? 3.6 : 5) + p * .5 - Math.abs(x - cx) * .010; return 1.75 + m(x, y) + p - y * .013 - Math.max(0, x - cx) * .006; });
    for (let x = ((cx - 22) % 42) - 42; x < W; x += 42) for (let y = 2; y < 24; y++) { const a = (1 - y / 24) * .20; g.globalAlpha = Math.floor(a * 40) / 40; g.fillStyle = '#8fc0dd'; g.fillRect(x + 5 + (y & 1), y, 35, 1); } g.globalAlpha = 1; return c;
  }
  function fazLampada() {
    const [c, g] = tela(32, 36); tons(g, 2, 0, 28, 11, ['#062a20', '#0d4635', '#17694f', '#2f9a75', '#7fd8b0', '#e2ffe9'], (x, y) => { const dx = Math.abs(x - 13.5), l = y < 2 ? 5 + y * 3 : 9.5 + y * .42; if (dx > l) return null; if (dx > l - 1) return .6; return y < 1 ? 2.4 : 2.9 - y * .20 - (x - 13) * .055 + (Math.abs(x - 8 - y * .1) < 1.6 && y > 1 && y < 8 ? 2 : 0); }, true);
    R(g, 3, 11, 26, 1, '#fff6cf'); R(g, 5, 12, 22, 1, '#ffdf94'); R(g, 15, 12, 2, 17, '#a8782f'); R(g, 15, 12, 1, 17, '#f0cd80'); R(g, 14, 19, 4, 1, '#d9ae5c'); R(g, 23, 12, 1, 6, '#c79a4a'); R(g, 22, 18, 3, 2, '#f0cd80'); R(g, 8, 30, 16, 3, '#8a5f22'); R(g, 7, 31, 18, 2, '#6b4717'); R(g, 9, 29, 14, 2, '#d9ae5c'); R(g, 10, 29, 7, 1, '#ffe7ab'); R(g, 7, 33, 18, 1, '#2c1b08'); return c;
  }
  // quem contrata: só as costas, quase uma silhueta. A luz pega apenas o contorno: quente da luminária, fria da janela
  function fazChefe() {
    const w = 134, h = Math.max(70, H - yb), x0 = 67, [c, g] = tela(w, h);
    const cabeca = (x, y) => y > 1 && y < 35 && Math.abs(x - x0) < (y < 14 ? 13 * Math.sqrt(1 - Math.pow((14 - y) / 12.6, 2)) : y < 22 ? 13 : 13 - Math.pow((y - 22) / 13, 1.6) * 2.4), orelha = (x, y) => Math.pow((Math.abs(x - x0) - 12.8) / 2.5, 2) + Math.pow((y - 20) / 4.4, 2) < 1, pesc = (x, y) => y > 22 && y < 46 && Math.abs(x - x0) < 11.2 + Math.max(0, y - 32) * .16, ombro = (x, y) => y >= 37 && Math.abs(x - x0) < 11.5 + 52 * (1 - Math.exp(-Math.pow((y - 37) / 12.5, 1.15))), m = (x, y) => cabeca(x, y) || orelha(x, y) || pesc(x, y) || ombro(x, y);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!m(x, y)) continue; const d = x - x0, gola = 40 + Math.abs(d) * .20; let cor;
      if (y >= gola && ombro(x, y)) { if (y < gola + 3 && Math.abs(d) < 13) cor = y < gola + 1 ? '#c9d0d0' : '#79858a'; else { cor = d < -16 ? '#0f161b' : d < 5 ? '#0b1014' : '#070b0e'; if (d === 0 && y > 50) cor = '#040709'; if (d === -1 && y > 50) cor = '#141d23'; if (Math.abs(Math.abs(d) - 38 - (y - 60) * .10) < .6 && y > 57) cor = '#040709'; } }
      else if (orelha(x, y) && !cabeca(x, y)) cor = d < 0 ? '#1d2327' : '#090d10'; else if (y > 28) cor = d < -5 ? '#141a1e' : d < 3 ? '#0f1417' : '#090c0f'; else { cor = '#0a0e11'; if (y > 4 && y < 22 && Math.sin(d * .8 + y * .16 + Math.sin(y * .3) * .6) > .84 && d < 5) cor = '#151c21'; }
      if (y === 28 && cabeca(x, y)) cor = '#050809';
      if (!m(x - 1, y) && y > 4) cor = y > 40 ? '#c98847' : '#d99b5c'; else if (!m(x - 2, y) && y > 6) cor = mix(cor, '#8a5230', .42); else if (!m(x, y - 1)) cor = d < 5 ? '#8fb8cf' : '#54758a'; else if (!m(x, y - 2) && (x + y) % 2) cor = mix(cor, '#5d8299', .38); else if (!m(x + 1, y)) cor = '#2a404e';
      R(g, x, y, 1, 1, cor); } return c;
  }
  // braço curto e peludo do Bob, do corpo até a pata
  function bracinho(g, x0, y0, x1, y1) { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2)), p = []; for (let i = 0; i <= n; i++) p.push([Math.round(entre(x0, x1, i / n)), Math.round(entre(y0, y1, i / n) - arco(i / n) * 1.5)]); for (const [x, y] of p) R(g, x - 3, y - 3, 7, 7, '#1d1a1c'); for (const [x, y] of p) { R(g, x - 2, y - 2, 5, 5, '#f4f0e6'); R(g, x - 2, y + 1, 5, 2, '#d3cbbd'); } R(g, x1 - 4, y1 - 3, 8, 7, '#1d1a1c'); R(g, x1 - 3, y1 - 4, 6, 9, '#1d1a1c'); R(g, x1 - 3, y1 - 3, 6, 7, '#f4f0e6'); R(g, x1 - 3, y1 + 2, 6, 2, '#d3cbbd'); R(g, x1 - 1, y1 + 1, 1, 3, '#1d1a1c'); R(g, x1 + 1, y1 + 1, 1, 3, '#1d1a1c'); }

  // o Bob entorta a cabeça, como cachorro que não entendeu: o corpo fica e a cabeça escorrega em degraus
  const tortos = new Map(); function torto(cara, k) { k = Math.round(k * 2) / 2; const chave = cara + k; if (tortos.has(chave)) return tortos.get(chave); const b = bob(cara), [t, h] = tela(40, 40), [c, g] = tela(40, 40); g.drawImage(b, 0, 23, 32, 9, 4, 27, 32, 9); for (let x = 0; x < 32; x++) h.drawImage(b, x, 0, 1, 24, x + 4, 4 + Math.round((x - 16) * .13 * k), 1, 24); for (let y = 0; y < 34; y++) g.drawImage(t, 0, y, 40, 1, Math.round((24 - y) * .17 * k), y, 40, 1); tortos.set(chave, c); return c; }
  // o Bob latindo: a boca abre, a cabeça dá um tranco pra cima e as orelhas chegam um tiquinho depois
  const BOCA = [[13, 16, 'k'], [14, 16, 'k'], [15, 16, 'k'], [16, 16, 'k'], [17, 16, 'k'], [18, 16, 'k'], ...[17, 18, 19].flatMap(y => [[12, y, 'k'], [19, y, 'k'], ...[13, 14, 15, 16, 17, 18].map(x => [x, y, 'v'])]), [13, 17, 'w'], [18, 17, 'w'], ...[14, 15, 16, 17].map(x => [x, 19, 'P']), [13, 20, 'k'], [18, 20, 'k'], ...[14, 15, 16, 17].flatMap(x => [[x, 20, 'p'], [x, 21, 'k']])], TINTAS = { k: '#1d1a1c', v: '#4a1418', w: '#f4f0e6', P: '#e0667f', p: '#ff8fa3' };
  const latindo = new Map(); function late(sobe, aberta) { const chave = sobe * 2 + (aberta ? 1 : 0); if (latindo.has(chave)) return latindo.get(chave); const [r, h] = tela(32, 32), [c, g] = tela(40, 40), atraso = Math.sign(sobe); h.drawImage(bob('normal'), 0, 0); if (aberta) for (const [x, y, q] of BOCA) R(h, x, y, 1, 1, TINTAS[q]); g.drawImage(r, 0, 21, 32, 11, 4, 25, 32, 11); g.drawImage(r, 8, 0, 16, 24, 12, 4 - sobe, 16, 24); for (const x of [0, 24]) g.drawImage(r, x, 0, 8, 24, x + 4, 4 - sobe + atraso, 8, 24); latindo.set(chave, c); return c; }
  // a dúvida dele, num balão
  const DUVIDA = ['..#####..', '.#######.', '###...###', '##.....##', '......###', '....####.', '...###...', '...##....', '.........', '...###...', '...###...'];
  function balao(g, x, y, k) { if (k < .34) { R(g, x + 1, y + 13, 7, 6, '#0a0d0e'); R(g, x, y + 14, 9, 4, '#0a0d0e'); R(g, x + 1, y + 14, 7, 4, '#fbf7ec'); return; } const w = DUVIDA[0].length + 12; if (k < .7) y--; R(g, x + 2, y, w - 4, 20, '#0a0d0e'); R(g, x, y + 2, w, 16, '#0a0d0e'); R(g, x + 1, y + 1, w - 2, 18, '#0a0d0e'); R(g, x + 2, y + 1, w - 4, 18, '#fbf7ec'); R(g, x + 1, y + 2, w - 2, 16, '#fbf7ec'); R(g, x + 2, y + 17, w - 4, 2, '#d8d0bc'); R(g, x + w - 2, y + 3, 1, 14, '#d8d0bc'); for (const [i, l] of [[0, 6], [1, 5], [2, 4], [3, 2]]) { R(g, x + 2 - i, y + 19 + i, l + 1, 1, '#0a0d0e'); if (l > 2) R(g, x + 3 - i, y + 19 + i, l - 2, 1, '#e9e3d2'); } DUVIDA.forEach((l, j) => [...l].forEach((q, i) => q === '#' && R(g, x + 6 + i, y + 5 + j, 1, 1, '#2f5f73'))); }
  // a mão do agente: basta, sem conversa
  const BASTA = ['...kk.kk.....', '..kllkmlkk...', '..klmkmlkmk..', '.kklmkmlkmk..', 'kmklmkmlkmk..', 'klkmmkmmkmk..', 'klkmmmmmmmkkk', 'klmmmmmmmmkmk', 'klmmmmmmmmdmk', '.kmmmmmmmddk.', '..kmmmmmddk..', '..kmmmmmdk...'], PELE = { k: '#140c09', l: '#e2a873', m: '#8a5a40', d: '#583828' }; let basta;
  // o latido, no contratempo: entre a pilha pronta e o "Serve."
  const LATE = 4.55;
  // volta: há quantos segundos a cena voltou pra sala, já com o contrato carimbado em cima da mesa
  // denovo: quem foi demitido volta pra mesma cadeira. { t: o relógio da sala, cara, fala }
  function entrevista(g, u, volta = -1, denovo) {
    const r = volta, deVolta = r >= 0; if (deVolta) u = 4.8 + r; const amb = denovo ? denovo.t : u; if (denovo) u = 2.2;
    const desce = calmo || denovo ? 1 : liso(.15, 2.05, u), oy = Math.round((1 - desce) * T), of = Math.round((1 - desce) * T * .78), anda = Math.round(entre(1.6, -1.6, u / A)), y0 = yb + oy;
    poe(g, cidade, -4 + Math.round(anda * .5), of - Math.round(T * .78)); if (Math.floor(amb * 1.7) % 2) R(g, cx + 30 + 21 + Math.round(anda * .5), Math.round(H * .24) - 26 + of - Math.round(T * .78), 1, 2, '#6b2420'); poe(g, janela, 0, oy - T); luz(g, cx + 2, y0 - 34, 60, '#a9d6ee', .24);
    // estica: a pilha pronta balança um tiquinho antes de firmar
    const bx = cx + 2, d1 = seg(3.05, 3.5, u), d2 = seg(3.72, 4.2, u), pronto = u > 4.2, olha = u > 2.7 && u < 4.3, cara = denovo ? denovo.cara : deVolta ? ((r > .92 && r < 1.04) || (r > 2.0 && r < 2.1) ? 'piscando' : 'normal') : (u > 2.35 && u < 2.5) || (u > 2.95 && u < 3.08) || (u > 5.3 && u < 5.42) ? 'piscando' : 'normal', lat = deVolta ? -9 : u - LATE, bal = pronto && u < 4.7 ? Math.round(Math.sin((u - 4.2) * 26) * (1 - (u - 4.2) / .5) * 1.4) : 0;
    const inc = olha ? -Math.round(liso(2.7, 3.0, u) * 2 * (1 - liso(4.1, 4.4, u)) + (u > 3.6 && u < 4.1 ? 2 : 0)) : 0, resp = Math.sin(u * 2.4) > .3 ? 1 : 0, duvida = deVolta ? liso(.06, .2, r) * (1 - liso(.68, .78, r)) : 0, by = y0 - 27 + (deVolta ? Math.round(liso(.70, .82, r) * 4) : 0), tranco = lat > -.08 && lat < 0 ? -1 : lat >= 0 && lat < .07 ? 3 : lat >= .07 && lat < .19 ? 2 : lat >= .19 && lat < .25 ? 1 : 0, corpo = tranco ? late(tranco, lat >= 0 && lat < .19) : duvida > 0 ? torto(cara, duvida) : bob(cara), fora = tranco || duvida > 0 ? 4 : 0;
    poe(g, poltrona, bx - 37 - anda * .4, y0 - 51); poe(g, vulto(corpo, '#0a0506'), bx - 13 + inc - fora, by + 2 - fora, .45); poe(g, corpo, bx - 16 + inc - fora, by - fora);
    // o tampo e os reflexos no verniz
    poe(g, mesaA, 0, y0); for (let j = 0; j < 26; j++) { const a = .24 * (1 - j / 26); g.globalAlpha = a; if (j < 17) g.drawImage(poltrona, 0, 50 - j, 74, 1, Math.round(bx - 37 - anda * .4), y0 + 2 + j, 74, 1); if (30 - j > 0) g.drawImage(bob(cara), 0, 30 - j, 32, 1, bx - 16 + inc, y0 + 2 + j, 32, 1); } g.globalAlpha = 1;
    for (let i = 0; i < 14; i++) { const x = (acaso(i, 1) * (W + 20) + amb * (3 + acaso(i, 2) * 5)) % (W + 20) - 10, y = y0 - 62 + ((acaso(i, 3) * 66 - amb * (2 + acaso(i, 4) * 4)) % 66 + 66) % 66; R(g, x, y, 1, 1, '#eaf6ff', .10 + .22 * Math.abs(Math.sin(amb * .9 + i))); }
    const lx = cx - 52 + anda, ly = y0 + 11; R(g, lx - 9, ly - 1, 22, 3, '#070302', .5); poe(g, lampada, lx - 16, ly - 34); const treme = Math.sin(amb * 31) > .96 ? .88 : 1; luz(g, lx, ly - 20, 38, '#ffb055', .62, treme); luz(g, lx, ly - 21, 13, '#ffe6b0', .7, treme);
    // o contrato assinado e carimbado, esquecido na frente dele
    if (deVolta) { const fx = bx + 5 + anda, fy = y0 + 9; for (let j = 0; j < 17; j++) { const l = 13 + j * .38; R(g, fx - l, fy + j, l * 2, 1, j === 0 ? '#fffaf0' : '#ebe5d6'); if (j === 5 || j === 7) R(g, fx - l + 4, fy + j, l * 2 - 8, 1, '#c3bba7'); } R(g, fx - 10, fy + 2, 3, 2, '#2f5f73'); R(g, fx - 5, fy + 2, 11, 1, '#59676b'); for (let i = -10; i < 11; i++) { const y = fy + 9 - Math.round(i * .13); R(g, fx + i, y - 1, 1, 4, '#1c7a53'); if (i > -9 && i < 10 && i % 2) R(g, fx + i, y, 1, 2, '#bfe0cf'); } R(g, fx - 10, fy + 13, 3, 2, '#1f4a78'); R(g, fx + 8, fy + 12, 4, 3, '#d6a445'); R(g, fx - 19, fy + 17, 39, 1, '#070302', .5); }
    // patas na beira da mesa
    const yk = y0 + 17, xr = cx - 32 + anda, xb = cx - 21 + anda, xy = cx - 43 + anda, voa = (d, x0, dy, alto) => { const e = liso(0, 1, d); return [entre(x0, xr, e), entre(yk, yk - dy, e) - arco(e) * alto]; };
    const [x1, y1] = voa(d1, xb, 8, 15), [x2, y2] = voa(d2, xy, 16, 15), s = k => (k > 0 && k < .09 ? 1 : 0); R(g, xr - 1, yk - 1, 13, 3, '#070302', .55); if (d1 < 1) R(g, x1 - 1, yk - 1, 12, 2, '#070302', .4 * (1 - d1 * .5)); if (d2 < 1) R(g, x2 - 1, yk - 1, 12, 2, '#070302', .4);
    const px = d1 > 0 && u < 3.62 ? [x1 + 11, y1 - 4] : u >= 3.62 && u < 4.32 ? [x2 + (d2 < .5 ? 5 : 11), y2 - (d2 < .5 ? 13 : 4)] : null;
    if (d2 <= 0) bloco(g, Math.round(x2), Math.round(y2), 'y'); bloco(g, xr, yk, 'r', s(u - 3.5) || s(u - 4.2)); if (d1 <= 0 || d1 >= 1) { if (px && d1 < 1) bracinho(g, bx - 9 + inc, y0 - 1, px[0], px[1]); bloco(g, Math.round(x1), Math.round(y1) + (s(u - 4.2)), 'b', s(u - 4.2)); } else { bracinho(g, bx - 9 + inc, y0 - 1, px[0], px[1]); bloco(g, Math.round(x1), Math.round(y1), 'b'); }
    if (d2 > 0) { if (px) bracinho(g, bx - 9 + inc, y0 - 1, px[0], px[1]); bloco(g, Math.round(x2) + bal, Math.round(y2) - (lat > .02 && lat < .12 ? 1 : 0), 'y'); }
    // o chefe, em primeiro plano, e no fim o contrato empurrado pela mesa
    const fala = denovo ? denovo.fala : deVolta ? r > .72 && r < 2.0 : (u > 1.7 && u < 2.5) || (u > 4.9 && u < 5.12), folha = deVolta ? 0 : seg(5.18, 5.62, u), hx = cx + 43 - anda * 2.2, hy = y0 + 20 + (fala && Math.floor(amb * 9) % 2 ? 1 : 0) + (lat > .03 && lat < .12 ? 1 : 0) + (u > 4.78 && u < 4.92 ? 2 : 0) - (deVolta ? Math.round(liso(.56, .72, r) * 3) : 0);
    if (folha > 0) { const e = freia(folha), fy = Math.round(entre(H - y0 + 6, 27, e)) + y0, fx = Math.round(entre(cx + 14, cx + 3, e)); for (let j = 0; j < 22; j++) { const l = 19 + j * .42; R(g, fx - l, fy + j, l * 2, 1, j === 0 ? '#fffaf0' : j % 4 === 2 && j > 4 ? '#c9c1ad' : '#ebe5d6'); if (j === 3 || j === 4) R(g, fx - 14, fy + j, 5, 1, '#2f5f73'); } R(g, fx - 28, fy + 22, 57, 2, '#070302', .5); const mx = fx + 15, my = fy + 17; for (let i = 0; i <= 26; i++) { const k = i / 26, x = Math.round(entre(mx + 9, cx + 34, k)), y = Math.round(entre(my + 5, my + 44, k)); R(g, x - 6, y - 5, 14, 12, '#0d141a'); R(g, x - 6, y - 5, 1, 6, '#d08f52'); } R(g, mx + 3, my + 1, 7, 9, '#f2eee2'); R(g, mx + 3, my + 8, 7, 2, '#aab4b8'); R(g, mx - 7, my - 1, 11, 8, '#2b1810'); R(g, mx - 6, my, 10, 6, '#c98f68'); R(g, mx - 6, my, 10, 1, '#ecbd95'); R(g, mx - 8, my + 1, 3, 2, '#c98f68'); R(g, mx - 8, my + 4, 3, 2, '#c98f68'); R(g, mx - 6, my + 3, 6, 1, '#8f5a3c'); }
    if (lat >= 0 && lat < .17) { for (const [i, j, l] of [[17, -24, 5], [18, -19, 6], [17, -14, 5]]) { const d = Math.round(lat * 22); R(g, bx + i + d, y0 + j - (j === -24 ? d >> 1 : 0) + (j === -14 ? d >> 1 : 0), l, 1, '#fbf7ec'); } }
    if (deVolta) { const k = seg(.12, .30, r), some = seg(.64, .74, r), x = bx + 14, y = y0 - 56 + (Math.sin(r * 9) > .2 ? 1 : 0); if (k > 0 && some === 0) balao(g, x, y, k); else if (some > 0 && some < 1) for (let i = 0; i < 8; i++) { const a = i * .785 + .4, d = 8 + some * 9; R(g, x + 10 + Math.cos(a) * d, y + 10 + Math.sin(a) * d, 2, 2, '#fbf7ec', 1 - some * .6); }
      // a mão sobe na hora em que ele corta o assunto
      const e = freia(seg(.56, .74, r)) * (1 - arranca(seg(2.35, 2.7, r))), mx = Math.round(hx - 38), my = Math.round(hy + 60 - e * 56 + (e > .98 && fala && Math.floor(r * 5) % 2 ? 1 : 0)); if (e > 0) { basta = basta || mapa(BASTA, PELE); for (let y = my + 15; y < H; y++) { const l = 13 + Math.min(6, (y - my - 15) * .12), x0 = mx - (l - 13) / 2 + (y - my) * .10; R(g, x0, y, l, 1, '#0b1014'); R(g, x0, y, 1, 1, '#c98847'); R(g, x0 + 1, y, 1, 1, '#3a2a1e'); R(g, x0 + l - 1, y, 1, 1, '#22333e'); } R(g, mx + 1, my + 12, 11, 3, '#dfe2da'); R(g, mx + 1, my + 14, 11, 1, '#79858a'); R(g, mx + 1, my + 12, 1, 3, '#ffe9c4'); poe(g, basta, mx, my); } }
    poe(g, chefe, hx - 67, hy); poe(g, borda, 0, 0); if (u < .55) R(g, 0, 0, W, H, '#04070a', Math.ceil((1 - u / .55) * 6) / 6);
  }

  // ================= 2. o contrato, visto pelos olhos do Bob =================
  let yc, mesaB, folha, xicara, tinteiro, caneta, pilha, caderno, mao, punho, manga, pata, marcaC, carimbo;
  const PEL = { k: '#2b1810', d: '#8f5a3c', m: '#c98f68', l: '#ecbd95', W: '#f3f1e8', w: '#aeb8ba' };
  const MAO = ['...WWWWWWWWWWWWW....', '...WWWWWWWWWWWWw....', '...wwwwwwwwwwwww....', '...kmllmmmmmmmdk....', '..kmllmmmmmmmmdk....', '..kmlmmmmmmmmmddk...', '.kmmlmmmmmmmmmmdk...', 'kmmkmmmmmmmmmmmdk...', 'klmkmmmmmmmmmmmdk...', 'klmkmmkmmmkmmkmmk...', '.kmkllkllmkllkmdk...', '.kkkllkllmkllkmdk...', '...kllkllmkllkmdk...', '...klmkllmkllkldk...', '...klmkllmklmkldk...', '...klmkllmklmkkk....', '....kkkllmkkk.......', '......kkkk..........'];
  const PUNHO = ['...WWWWWWWWWWWWWW...', '...WWWWWWWWWWWWWw...', '...wwwwwwwwwwwwww...', '..kmllmmmmmmmmmmdk..', '.kmllmmmmmmmmmmmddk.', '.kmlmmmmmmmmmmmmmdk.', 'kmmmmmmmmmmmmmmmmdk.', 'kmmmmkkmmmkkmmmkkmdk', 'klmmkllmkkllmkkllmdk', 'klmmkllmkkllmkkllmdk', 'kmmmklmmkklmmkklmmdk', '.kmmkmmdkkmmdkkmmdk.', '..kkkkkkkkkkkkkkkk..'];
  const PATA = ['.........kkkk...kkkk.........', '........kwwwwk.kwwwwk........', '....kkk.kwwwwskkwwwwsk.kkk...', '...kwwwkkwwwwskkwwwwskkwwwk..', '..kwwwwwkwwwwskkwwwwskwwwwsk.', '.kwwwwwskwwwwskkwwwwskwwwwssk', '.kwwwwwskwwwwwwwwwwwwkwwwwssk', '.kwwwwwswwwwwwwwwwwwwwwwwwssk', '.kwwwwwwwwwwwwwwwwwwwwwwwssgk', '..kwwwwwwwwwwwwwwwwwwwwwwssgk', '..kwwwwwwwwwwwwwwwwwwwwwssgk.', '...kwwwwwwwwwwwwwwwwwwwsssgk.', '...kwwwwwwwwwwwwwwwwwwwssgk..', '....kwwwwwwwwwwwwwwwwwsssgk..', '....kwwwwwwwwwwwwwwwwwssgk...'];
  const PEGADA = ['....##...##....', '...####.####...', '...####.####...', '....##...##....', '.##.........##.', '####..###..####', '####.#####.####', '.##.#######.##.', '...#########...', '..###########..', '..###########..', '...####.####...'];
  function preparaContrato() {
    yc = Math.round(H * .5 - Math.max(0, H - 225) * .1); mesaB = fazMesaB(); folha = folha || fazFolha(); xicara = xicara || fazXicara(); tinteiro = tinteiro || fazTinteiro(); caneta = caneta || fazCaneta(); pilha = pilha || fazPilha(); caderno = caderno || fazCaderno(); mao = mao || mapa(MAO, PEL); punho = punho || mapa(PUNHO, PEL); manga = manga || fazManga(); pata = pata || fazPata(); marcaC = marcaC || fazMarca(); carimbo = carimbo || fazCarimbo();
  }
  // tampo visto de cima: madeira, risque-rabisque de couro e a luz da luminária vindo da direita
  function fazMesaB() {
    const w = W + 16, h = H + 16, m = madeira(21, 41), mx = cx + 8, my = yc + 8, lx = mx + 74, ly = my - 58, [c, g] = tela(w, h), claro = (x, y) => 3.1 * Math.exp(-(Math.pow((x - lx) / 118, 2) + Math.pow((y - ly) / 104, 2)));
    tons(g, 0, 0, w, h, ['#0c0604', '#190e09', '#2a170f', '#402518', '#5d3923', '#825434', '#ad7a4c'], (x, y) => 1.05 + m(x, y) + claro(x, y));
    const bx = mx - 62, by = my - 74, bw = 124, bh = 152; for (let i = 0; i < 5; i++) R(g, bx + i, by + 4 + i, bw + 2, bh, '#050302', .22);
    tons(g, bx, by, bw, bh, ['#081317', '#0e2026', '#17333c', '#234a56', '#356573', '#4f8696'], (x, y) => { const e = Math.min(x, y, bw - 1 - x, bh - 1 - y); if (e === 0) return x === 0 || y === 0 ? 2.9 : .4; const v = .75 + claro(x + bx, y + by) * .85 + (acaso(x >> 1, y >> 1, 3) > .8 ? .22 : 0); if (e === 4 && ((x + y) >> 1) % 3) return v + 1.5; if (e === 5) return v - .5; return v; });
    for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let j = 0; j < 13; j++) { const x = sx ? bx + bw - 13 + j : bx, y = sy ? by + bh - 1 - j : by + j, l = 13 - j; R(g, sx ? bx + bw - l : x, y, l, 1, j === 0 ? '#ffe2a0' : j < 3 ? '#d6a24c' : j > 10 ? '#7a5320' : '#b17f35'); } return c;
  }
  // o contrato: agora com campos de verdade, letra miúda, selo e lugar da assinatura
  function fazFolha() {
    const w = 90, h = 126, [c, g] = tela(w, h), q = sorte(9); R(g, 0, 0, w, h, '#ece6d7'); for (let i = 0; i < 150; i++) R(g, q() * w, q() * h, 1 + q() * 2, 1, q() < .5 ? '#e3dcca' : '#f4efe2'); R(g, 0, 0, w, 1, '#fffdf6'); R(g, 0, 0, 1, h, '#f8f3e7'); R(g, w - 1, 0, 1, h, '#c0b8a4'); R(g, 0, h - 1, w, 1, '#a9a18d');
    marca(g, 8, 8, 13, '#2f5f73', '#ece6d7'); escreve(g, 'CONTRATO', 26, 8, '#1a2225', true); escreve(g, 'DE TRABALHO', 26, 17, '#4d7686'); R(g, 8, 26, 74, 1, '#2a3539'); R(g, 8, 28, 74, 1, '#b8b09c');
    [['NOME', 34], ['FUNÇÃO', 47], ['ANDAR', 60]].forEach(([s, y]) => { escreve(g, s, 8, y + 2, '#8b8470'); for (let x = 35; x < 82; x += 2) R(g, x, y + 9, 1, 1, '#aaa28d'); });
    for (let y = 74; y < 97; y += 3) { let x = y === 74 || y === 86 ? 12 : 8; const fim = y === 83 ? 58 : y === 95 ? 44 : 82; while (x < fim) { const l = Math.min(1 + Math.floor(q() * q() * 9) + 1, fim - x); R(g, x, y, l, 1, '#bdb5a1'); x += l + 1 + (q() < .2 ? 1 : 0); } } R(g, 8, 74, 2, 1, '#2a3539'); R(g, 8, 86, 2, 1, '#2a3539');
    R(g, 8, 115, 44, 1, '#1a2225'); linha(g, 9, 108, 12, 111, '#1a2225'); linha(g, 12, 108, 9, 111, '#1a2225'); escreve(g, 'ASSINATURA', 8, 118, '#a29a86');
    // selo dourado em relevo
    tons(g, 60, 98, 23, 23, ['#7d5418', '#a97829', '#d6a445', '#f3cf7c', '#fff0bd'], (x, y) => { const d = Math.hypot(x - 11, y - 11), a = Math.atan2(y - 11, x - 11), r = 10.4 + Math.sin(a * 14) * .8; if (d > r) return null; const l = (-(x - 11) - (y - 11)) * .09; if (d > r - 1.4) return 1.2 + l; if (Math.abs(d - 7.4) < .6) return .4; return 2.2 + l * (d > 7.4 ? 1.4 : -.9); }, true); marca(g, 67, 105, 9, '#8f641f'); R(g, 68, 114, 8, 1, '#f3cf7c');
    // canto dobrado
    for (let j = 0; j < 9; j++) { g.clearRect(w - 9 + j, h - 1 - j + 0, 9, 1); } for (let j = 0; j < 9; j++) { R(g, w - 9, h - 9 + j, 9 - j, 1, j === 0 ? '#fffdf6' : '#d3cab4'); R(g, w - 1 - j, h - 9 + j, 1, 1, '#a9a18d'); } return c;
  }
  function fazXicara() {
    const [c, g] = tela(40, 36); tons(g, 0, 0, 40, 36, ['#4d4a44', '#7f7a6e', '#b2ab9a', '#dbd4c2', '#f6f1e4', '#ffffff'], (x, y) => { const d = Math.hypot(x - 17, y - 17), l = ((x - 17) - (y - 17)) * .045, a = Math.hypot((x - 33) * .9, y - 17); if (d < 16.5) { if (d > 15.4) return 1.6 + l; if (d > 13) return 3.2 + l; if (d > 11.6) return 1.4; } if (d >= 10.2 && d < 11.6) return 4.4 + l; if (a < 5.6 && a > 2.6 && d > 11.4) return 3.4 + l; return d < 13 ? 2.6 : null; }, true);
    tons(g, 0, 0, 40, 36, ['#170a05', '#2a130a', '#402012', '#6b3b20', '#a8693a'], (x, y) => { const d = Math.hypot(x - 17, y - 17); if (d >= 10.2) return null; return d > 9 ? 2.6 : d > 8 ? 3.3 : Math.hypot(x - 21, y - 13) < 3 ? 2.6 : 1.2 + ((x - 17) - (y - 17)) * .05; }, true); return c;
  }
  function fazTinteiro() {
    const [c, g] = tela(42, 32); R(g, 0, 1, 42, 30, '#11171a'); R(g, 1, 0, 40, 32, '#11171a'); R(g, 1, 1, 40, 30, '#56666f'); R(g, 1, 1, 40, 1, '#b9c9d0'); R(g, 1, 1, 1, 30, '#8fa3ad'); R(g, 40, 2, 1, 29, '#2b353a'); R(g, 1, 30, 40, 1, '#2b353a'); tons(g, 4, 4, 34, 24, ['#081728', '#0f2943', '#183f64', '#25598b', '#3a78b3'], (x, y) => { const e = Math.min(x, y, 33 - x, 23 - y); return e === 0 ? .2 : 1.5 + (x - y) * .02 + (acaso(x, y, 5) > .72 ? .7 : 0) - (e < 2 ? .6 : 0); }); return c;
  }
  function fazCaneta() { const [c, g] = tela(9, 66), v = (x, w, y, h, cs) => cs.forEach((k, i) => R(g, x + i, y, 1, h, k)); v(1, 7, 6, 28, ['#07090b', '#2c353b', '#97a6ae', '#1b2226', '#11161a', '#0b0e11', '#050607']); v(1, 7, 36, 18, ['#07090b', '#262e33', '#76858d', '#171d21', '#0f1417', '#0a0d0f', '#050607']); R(g, 2, 3, 5, 3, '#0f1417'); R(g, 3, 2, 3, 1, '#2c353b'); R(g, 1, 33, 7, 3, '#a9762b'); R(g, 1, 33, 7, 1, '#ffe2a0'); R(g, 3, 33, 1, 3, '#fff0bd'); R(g, 1, 52, 7, 2, '#a9762b'); R(g, 3, 52, 1, 2, '#ffe2a0'); R(g, 5, 7, 2, 19, '#d6a24c'); R(g, 5, 7, 1, 19, '#ffe2a0'); R(g, 2, 54, 5, 3, '#c79443'); R(g, 3, 57, 3, 4, '#e2b45c'); R(g, 4, 61, 1, 3, '#f6d692'); R(g, 4, 57, 1, 4, '#5b3c10'); return c; }
  // a pilha que o Bob montou, agora vista de cima
  function fazPilha() { const [c, g] = tela(22, 28); [['r', 3, 9], ['b', 1, 5], ['y', 3, 1]].forEach(([k, x, y]) => { const [e, m, l] = CO[k]; R(g, x, y, 17, 17, e); R(g, x, y, 17, 14, m); R(g, x, y, 17, 1, l); R(g, x, y, 1, 14, l); R(g, x + 16, y, 1, 14, e); if (k === 'y') { R(g, x + 5, y + 4, 7, 7, l); R(g, x + 7, y + 6, 3, 3, m); } }); return c; }
  function fazCaderno() { const [c, g] = tela(56, 74); R(g, 2, 2, 54, 72, '#050302', .45); R(g, 0, 0, 52, 70, '#1b2b33'); R(g, 0, 0, 52, 1, '#4d6b79'); R(g, 0, 0, 1, 70, '#35505d'); R(g, 51, 1, 1, 69, '#0c1519'); R(g, 0, 69, 52, 1, '#0c1519'); R(g, 7, 0, 1, 70, '#0f1b20'); for (let y = 5; y < 68; y += 6) { R(g, 2, y, 4, 2, '#9fb0b7'); R(g, 2, y, 4, 1, '#e3edf0'); } marca(g, 22, 22, 15, '#7fa9b8', '#1b2b33'); R(g, 20, 44, 20, 1, '#5f8796'); R(g, 23, 47, 14, 1, '#44636f'); return c; }
  function fazManga() { return figura(30, 150, ['#05080b', '#0b1217', '#141f27', '#20303b', '#34495a'], (x, y) => { const e = Math.min(x, 29 - x); return e === 0 ? .1 : x < 3 ? 1 : x > 25 ? 3.4 - (28 - x) * .5 : 1.5 + Math.sin(x * .5 + y * .07) * .4 + (x > 19 ? .6 : 0); }); }
  function fazPata() {
    const P = { k: '#1d1a1c', w: '#f4f0e6', s: '#d9d1c2', g: '#b5ada0' }, h = 190, [c, g] = tela(70, h), cab = mapa(PATA, P); // o braço entra inclinado, com o pelo cinza que ele tem de verdade
    for (let y = 13; y < h; y++) { const x = 4 + Math.round((y - 13) * .16), t = y % 19 === 5 ? 1 : y % 27 === 11 ? 2 : 0; R(g, x - (t === 1 ? 1 : 0), y, 1, 1, P.k); R(g, x + 1 - (t === 1 ? 1 : 0), y, 20 + (t ? 1 : 0), 1, P.w); R(g, x + 15 + (t === 2 ? 1 : 0), y, 4, 1, P.s); R(g, x + 19 + (t === 2 ? 1 : 0), y, 2, 1, P.g); R(g, x + 21 + (t === 2 ? 1 : 0), y, 1, 1, P.k); if (y % 11 === 3) R(g, x + 5 + (y % 7), y, 1, 3, P.s); }
    [[30, 7, 7], [31, 5, 11], [32, 4, 13], [33, 3, 15], [34, 3, 16], [35, 3, 16], [36, 3, 15], [37, 4, 14], [38, 4, 12], [39, 5, 10], [40, 6, 7]].forEach(([y, i, w], n) => { const x = 4 + Math.round((y - 13) * .16); R(g, x + i, y, w, 1, '#a9adb3'); if (n > 1 && n < 9) R(g, x + i + 1, y, w - 6, 1, '#6a7079'); }); g.drawImage(cab, 0, 0); return c;
  }
  // a marca do carimbo: letras inteiras subindo em degraus, borda dupla e tinta falhada
  const SOBE = .115, degrau = x => -Math.round(x * SOBE);
  function fazMarca() {
    const w = 80, h = 34, [c, g] = tela(w, h), v = '#1c7a53', b = 12; for (let x = 0; x < w; x++) { const y = b + degrau(x); R(g, x, y, 1, 2, v); R(g, x, y + 18, 1, 2, v); if (x > 2 && x < w - 3) { R(g, x, y + 3, 1, 1, v); R(g, x, y + 16, 1, 1, v); } } R(g, 0, b, 2, 20, v); R(g, w - 2, b + degrau(w), 2, 20, v); R(g, 3, b + 3, 1, 13, v); R(g, w - 4, b + degrau(w) + 3, 1, 14, v);
    let x = 6; for (const l of 'CONTRATADO') { const y = b + 6 + degrau(x + 3); escreve(g, l, x, y, v, true); escreve(g, l, x + 1, y, v, true); x += 7; } const q = sorte(3); for (let i = 0; i < 74; i++) g.clearRect(Math.floor(q() * w), Math.floor(q() * h), 1, 1); return c;
  }
  function fazCarimbo() {
    const w = 88, h = 46, [c, g] = tela(w, h), b = 14; for (let x = 0; x < w; x++) { const y = b + degrau(x), e = Math.min(x, w - 1 - x); R(g, x, y, 1, 27, '#120a06'); if (e < 1) continue; R(g, x, y + 1, 1, 20, e < 2 ? '#6f4022' : '#96592f'); R(g, x, y + 1, 1, 1, '#e0a468'); R(g, x, y + 2, 1, 1, '#bd7a45'); R(g, x, y + 19, 1, 2, '#5f341b'); R(g, x, y + 21, 1, 5, '#22302f'); R(g, x, y + 21, 1, 1, '#4b605c'); if (acaso(x >> 2, 1, 4) > .7) R(g, x, y + 6 + (x % 9), 1, 1, '#7c4826'); if (x > 11 && x < w - 12) { R(g, x, y + 6, 1, 10, '#e9e2d0'); R(g, x, y + 6, 1, 1, '#ffffff'); } }
    let x = 25; for (const l of 'CONTRATADO') { escreve(g, l, x, b + 9 + degrau(x + 1), '#1c7a53'); x += (l === 'N' ? 5 : 4); } return c;
  }

  const CAMPOS = [['BOB', 34, .56, .14], ['EMPILHAR', 47, .84, .075], ['2', 60, 1.36, .1]], TINTA = 1.4, ASSINA = 2.1, BATE = 2.8;
  function contrato(g, u) {
    const alto = H > W * 1.25, dv = u - BATE, treme = !calmo && dv > 0 && dv < .34 ? 4 * (1 - dv / .34) : 0, pulo = (p, d = 0) => { const k = dv - d; return k > 0 && k < .26 ? -Math.round(arco(k / .26) * p) : 0; }, desl = Math.round(entre(2, -2, u / B));
    g.save(); g.translate(Math.round(Math.sin(u * 91) * treme), Math.round(Math.cos(u * 77) * treme) + desl); g.drawImage(mesaB, -8, -8);
    const objeto = (c, x, y, p, d) => { const k = pulo(p, d); poe(g, vulto2(c), x + 3 - k * .5, y + 4 - k * .4, .42); poe(g, c, x, y + k); };
    if (!alto) { objeto(caderno, cx - 128, yc - 58, 1, .02); }
    const xx = alto ? cx + 26 : cx + 76, xy = alto ? yc - 114 : yc - 62; objeto(xicara, xx, xy, 2, .01); if (dv > 0 && dv < .8) { const r = 2 + dv * 9; for (let a = 0; a < 6.28; a += .5) if (r < 9) R(g, xx + 17 + Math.cos(a) * r, xy + 17 + pulo(2, .01) + Math.sin(a) * r, 1, 1, '#a8693a'); }
    for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const f = ((u * .55 + k * .5 + i * .035) % 1), a = Math.sin(f * 3.14) * .22; R(g, xx + 14 + k * 6 + Math.sin(f * 7 + k * 2) * 3, xy + 14 - f * 26, 2, 1, '#ffffff', a); }
    objeto(pilha, alto ? cx + 40 : cx + 84, alto ? yc + 82 : yc + 16, 3, 0); const tx = alto ? cx - 60 : cx - 112, ty = alto ? yc + 82 : yc + 28; objeto(tinteiro, tx, ty, 2, .015); objeto(caneta, cx - 57, yc - 30, 2, .02);
    // a folha chega empurrada pelo chefe e freia
    const e = freia(seg(0, .34, u)), fx = cx - 45, fy = Math.round(entre(yc - 63 - H * .9, yc - 63, e)) + (dv > 0 && dv < .05 ? 1 : 0); R(g, fx + 2, fy + 3, 90, 125, '#040202', .30); R(g, fx + 3, fy + 5, 89, 124, '#040202', .28); g.drawImage(folha, fx, fy);
    for (const [s, y, t, r] of CAMPOS) { const n = Math.floor((u - t) / r) + 1; if (n > 0) escreve(g, s.slice(0, n), fx + 36, fy + y, '#14202b', true); }
    const ax = fx + 23, ay = fy + 101; if (u > ASSINA) PEGADA.forEach((l, j) => [...l].forEach((q, i) => { if (q === '#' && acaso(i, j, 2) > .07) R(g, ax + i, ay + j, 1, 1, acaso(i, j, 9) > .8 ? '#2b5a8a' : '#173a5e'); }));
    if (dv > 0) g.drawImage(marcaC, fx + 5, fy + 66);
    if (u < .8) { const s = seg(.40, .78, u), k = s * s * (H * .7); poe(g, vulto2(mao), cx - 8 + 3 + s * 5, fy - 12 + 4 + s * 9 - k, .35); g.drawImage(manga, cx - 14, fy - 12 - 148 - k); poe(g, mao, cx - 9, fy - 12 - k); }
    // a pata: molha na tinta, passa pro papel e assina
    if (u > .98 && u < 2.62) { const p1 = [tx + 21, ty + 6], p2 = [fx + 31, fy + 99], v0 = [p1[0] + 26, H + 30], a = freia(seg(1.0, 1.32, u)), b = liso(1.52, 1.92, u), s = arranca(seg(2.24, 2.6, u)); let x = entre(v0[0], p1[0], a), y = entre(v0[1], p1[1], a), alt = 7; x = entre(x, p2[0], b); y = entre(y, p2[1], b) - arco(b) * 10; if (s > 0) { x = entre(p2[0], p2[0] + 24, s); y = entre(p2[1], H + 34, s); }
      const toca = (u > 1.36 && u < 1.48) || (u > 2.06 && u < 2.2), chega = Math.min(Math.abs(u - 1.42), Math.abs(u - 2.13)); alt = toca ? 0 : Math.min(7, 2 + chega * 34); poe(g, vulto2(pata), x - 14 + 2 + alt * .8, y - 4 + 2 + alt, .40); poe(g, pata, x - 14, y - 4 - alt); if (u > 1.36 && u < 1.6) for (let i = 0; i < 5; i++) R(g, p1[0] - 12 + i * 6, p1[1] - 3 - (u - 1.36) * 26 * (1 + i % 2), 1, 1, '#3a78b3'); }
    // o carimbo: chega, levanta, e bate no tempo forte
    if (u > 2.26 && u < 3.5) { const vem = freia(seg(2.28, 2.52, u)), sobe = liso(2.52, 2.68, u), cai = seg(2.72, BATE, u), vai = arranca(seg(3.02, 3.42, u)), alt = u < BATE ? entre(entre(20, 30, sobe), 0, cai * cai) : entre(0, 26, seg(2.98, 3.1, u)), sx = fx + 1, sy = fy + 60 - (1 - vem) * H * .95 - vai * H * 1.05; poe(g, vulto2(carimbo), sx + 2 + alt * .55, sy + 3 + alt * .75, .45); g.drawImage(manga, sx + 29, Math.round(sy - alt * .8) - 143); poe(g, carimbo, sx, sy - alt * .8); poe(g, punho, sx + 34, sy - alt * .8 + 5); }
    if (dv > 0 && dv < .5) { const q = freia(dv / .5); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + acaso(i, 1) * .4, r = 6 + q * (8 + acaso(i, 2) * 17), s = q > .7 ? 1 : 2; R(g, fx + 45 + Math.cos(a) * (40 + r), fy + 82 + Math.sin(a) * (13 + r * .7), s, s, i % 3 ? '#cbb89a' : '#fff3da', .9 * (1 - q)); } }
    luz(g, cx + 74, yc - 58, 110, '#ffc37a', .16); g.restore(); poe(g, borda, 0, 0); if (dv > 0 && dv < .07) R(g, 0, 0, W, H, '#fff7e6', .22);
  }
  const guardaV = new Map(), vulto2 = c => { let s = guardaV.get(c); if (!s) guardaV.set(c, s = vulto(c, '#040202')); return s; };

  // ================= 3. a foto do crachá =================
  let estudio, yf; const FUNDO = ['#35596a', '#4f7888', '#6d98a7', '#8db5c1', '#b3d2d9', '#d9ebec'];
  function fazEstudio() {
    yf = Math.round(H * .5 + 28); const [c, g] = tela(W, H); degrade(g, 0, 0, W, H, ['#0a1014', '#131c22', '#0c1216'], 6); const l = 50, topo = yf - 108;
    tons(g, cx - l, Math.max(0, topo), l * 2, Math.min(H, yf + 22) - Math.max(0, topo), FUNDO, (x, y) => { const Y = y + Math.max(0, topo), d = Math.hypot((x - l) / 46, (Y - yf + 36) / 60), curva = Y > yf + 2 ? -.6 - (Y - yf) * .02 : 0, e = Math.min(x, l * 2 - 1 - x); return e === 0 ? 4 : e === 1 ? 1.4 : 4.1 - d * 2.5 + curva - (Math.abs(Y - yf - 2) < 1 ? .35 : 0); });
    R(g, cx - l - 6, topo - 6, l * 2 + 12, 7, '#26343c'); R(g, cx - l - 6, topo - 6, l * 2 + 12, 1, '#6f8c9c'); R(g, cx - l - 6, topo, l * 2 + 12, 1, '#0a1014'); R(g, 0, yf + 22, W, H, '#0d1418'); R(g, 0, yf + 22, W, 1, '#2b3a43');
    // duas luzes de estúdio, cada uma na sua caixa preta com difusor
    for (const k of [-1, 1]) { const x = cx + k * 62, y = yf - 78; luz(g, x, y + 14, 44, '#d8f1f7', .34); R(g, x - 1, y + 30, 2, yf + 26 - y - 30, '#05080a'); R(g, x - 1, y + 30, 1, yf + 26 - y - 30, '#3a4d58'); for (const [a, b] of [[-9, 12], [9, 12]]) linha(g, x, yf + 12, x + a, yf + 12 + b, '#1b272e'); R(g, x - 13, y - 5, 26, 38, '#05080a'); R(g, x - 13, y - 5, 26, 1, '#4b626f'); R(g, x - 13, y - 5, 1, 38, '#2b3a43'); tons(g, x - 11, y - 3, 22, 34, ['#8fb9c4', '#b9d9de', '#dcf0ef', '#f7fffb', '#ffffff'], (a, b) => 4.2 - Math.hypot((a - 10.5) / 10, (b - 16.5) / 16) * 2.6); R(g, x - 11, y + 13, 22, 1, '#a9cdd4'); R(g, x - 1, y - 3, 1, 34, '#a9cdd4'); }
    for (let y = yf + 23; y < H; y++) { const a = Math.max(0, .20 - (y - yf - 23) * .012); if (a > .01) R(g, cx - 44, y, 88, 1, '#7fa9b8', a); } return c;
  }
  function foto(g, u) {
    const flash = .7, d = u - flash; g.drawImage(estudio, 0, 0); R(g, cx - 16, yf + 9, 36, 4, '#24424f', .55); R(g, cx - 12, yf + 13, 30, 2, '#24424f', .35); R(g, cx - 11, yf + 8, 26, 1, '#24424f', .55);
    // banquinho
    R(g, cx - 12, yf - 7, 24, 4, '#8a5a38'); R(g, cx - 12, yf - 7, 24, 1, '#d29a68'); R(g, cx - 12, yf - 4, 24, 1, '#4b2d1b'); for (const [x, l] of [[-10, -2], [8, 2]]) for (let j = 0; j < 14; j++) { const a = Math.round(l * j / 14); R(g, cx + x + a, yf - 3 + j, 2, 1, '#6b4229'); R(g, cx + x + a, yf - 3 + j, 1, 1, '#a46f47'); } R(g, cx - 10, yf + 4, 21, 1, '#5a3622');
    const cara = d > -.08 ? 'lambendo' : u > .26 && u < .38 ? 'piscando' : 'normal'; g.drawImage(bob(cara), cx - 16, yf - 37 - (u > .1 && u < .2 ? 1 : 0)); poe(g, borda, 0, 0);
    // visor da câmera
    if (d < 0) { const a = Math.round(entre(34, 22, liso(.05, .42, u))), foco = u > .44, k = foco ? '#8dffb0' : '#ffffff', x = cx, y = yf - 24; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { R(g, x + i * a - (i > 0 ? 6 : 0), y + j * a, 7, 1, k); R(g, x + i * a, y + j * a - (j > 0 ? 6 : 0), 1, 7, k); const X = i < 0 ? 7 : W - 8, Y = j < 0 ? 28 : H - 10; R(g, X - (i > 0 ? 9 : 0), Y, 10, 1, '#ffffff', .8); R(g, X, Y - (j > 0 ? 9 : 0), 1, 10, '#ffffff', .8); } if (Math.floor(u * 5) % 2 === 0) R(g, 12, 33, 3, 3, '#ff5a48'); escreve(g, '4812', W - 13, H - 19, '#ffffff', false, 1, 1); }
    else R(g, 0, 0, W, H, '#ffffff', (calmo ? .5 : 1) * Math.max(0, d < .12 ? 1 : 1 - (d - .12) / .16));
  }

  // ================= 4. o crachá, no mural de quem trabalha lá =================
  const PW = 74, PH = 104, FX = 14.5, FY = 13.5;     // tamanho do crachá e o meio do furo quadrado
  let mural, plastico, bx, by; const girados = new Map();
  function preparaCracha() { bx = cx - PW / 2; by = Math.max(38, Math.round(H * .46 - PH / 2 - 4)); mural = fazMural(); estudio = fazEstudio(); plastico = plastico || fazCracha(); }
  // um crachá pra cada funcionário, todos iguais, até perder de vista
  function fazMural() {
    const w = W + 24, h = H + 24, [c, g] = tela(w, h), m = 12, q = sorte(31); degrade(g, 0, 0, w, h, ['#0b1115', '#162027', '#111a20', '#090e11'], 6); const passoX = 40, passoY = 60, x0 = cx + m - 13, y0 = by + m + 26;
    for (let j = -4; j < 6; j++) { const y = y0 + j * passoY; R(g, 0, y - 13, w, 1, '#05080a'); R(g, 0, y - 12, w, 1, '#24313a'); for (let i = -9; i < 10; i++) { const x = x0 + i * passoX + (j & 1 ? passoX / 2 : 0); if (x > w || x < -30 || y > h || y < -50) continue; const vazio = q() < .035; R(g, x + 12, y - 9, 2, 3, '#4a5c67'); if (vazio) continue; const f = q() * .12; R(g, x + 2, y + 3, 26, 38, '#04070a', .6); R(g, x + 9, y - 7, 2, 7, '#1d4150'); R(g, x + 15, y - 7, 2, 7, '#173542'); const pa = mix('#4a5a61', '#2f3b41', f * 4); R(g, x, y, 26, 38, pa); R(g, x, y, 26, 1, '#76888f'); R(g, x, y, 26, 8, '#1d3f4d'); marca(g, x + 3, y + 2, 5, '#7f9aa4', '#1d3f4d'); R(g, x + 11, y + 3, 11, 1, '#4d7482'); R(g, x + 3, y + 11, 13, 15, '#2b434d'); R(g, x + 7, y + 14, 5, 5, '#0f191e'); R(g, x + 5, y + 20, 9, 6, '#0f191e'); R(g, x + 18, y + 12, 5, 1, '#1c262b'); R(g, x + 18, y + 15, 5, 1, '#283439'); R(g, x + 3, y + 29, 16, 1, '#1c262b'); for (let k = 0; k < 9; k++) R(g, x + 3 + k * 2, y + 32, 1, 4, '#161f23'); } }
    const [t, k2] = tela(w, h), im = k2.createImageData(w, h), d = im.data; for (let y = 0, k = 3; y < h; y++) for (let x = 0; x < w; x++, k += 4) { const r = Math.hypot((x - cx - m) / 92, (y - by - m - 50) / 104), a = Math.max(.24, 1.02 - r * .62); d[k] = 255 * Math.max(0, 1 - Math.round((a + (bay(x, y) - .5) * .12) * 8) / 8); } k2.putImageData(im, 0, 0); g.drawImage(t, 0, 0); return c;
  }
  function fazCracha() {
    const [c, g] = tela(PW, PH), q = sorte(8); R(g, 1, 0, PW - 2, PH, '#c9d6d8'); R(g, 0, 1, PW, PH - 2, '#c9d6d8'); R(g, 1, 0, PW - 2, 1, '#ffffff'); R(g, 0, 1, 1, PH - 2, '#eef5f5'); R(g, PW - 1, 2, 1, PH - 3, '#7d8d92'); R(g, 2, PH - 1, PW - 3, 1, '#6b7a7f'); R(g, 2, 2, PW - 4, PH - 4, '#ebe5d6');
    R(g, 2, 2, PW - 4, 23, '#2f5f73'); R(g, 2, 2, PW - 4, 1, '#5f93a8'); R(g, 2, 24, PW - 4, 1, '#1b3d4c'); for (let i = 0; i < 26; i++) R(g, 3 + q() * (PW - 6), 4 + q() * 19, 1, 1, '#356a80'); R(g, 28, 5, 18, 3, '#101a1f'); R(g, 27, 5, 1, 3, '#1b3d4c'); R(g, 28, 8, 18, 1, '#5f93a8');
    R(g, 9, 8, 11, 11, '#f4eee0'); R(g, 9, 18, 11, 1, '#bfb8a5'); R(g, 19, 8, 1, 11, '#d3ccba'); R(g, 11, 10, 7, 7, '#0f2028'); 
    // a foto, no susto do flash
    R(g, 6, 29, 36, 40, '#a39c8a'); tons(g, 7, 30, 34, 38, FUNDO, (x, y) => 4.4 - Math.hypot((x - 17) / 17, (y - 16) / 24) * 2.5); g.drawImage(bob('lambendo'), 0, 0, 32, 32, 8, 36, 32, 32); R(g, 7, 30, 34, 1, '#ffffff', .5);
    R(g, 6, 73, PW - 12, 1, '#c9c1ad');
    for (let x = 8; x < PW - 9;) { const l = q() < .35 ? 2 : 1; R(g, x, 89, l, 9, '#1a2225'); x += l + (q() < .4 ? 2 : 1); } return c;
  }
  let cargo = ['ESTAGIÁRIO', '2']; const DIZERES = [['FUNCIONÁRIO', 25, 12, '#e6f0f1', false, 1], ['Nº 4812', 25, 19, '#86b0bf', false, 1], ['BOB', 47, 31, '#141d21', true, 1], ['ANDAR', 47, 45, '#8b8470', false, 1], ['2', 47, 53, '#2f5f73', true, 2], ['ESTAGIÁRIO', 8, 78, '#2f5f73', true, 1]];
  function dizeres(g, X, Y, ang) { const co = Math.cos(ang), se = Math.sin(ang); for (const [q, x, y, cor, grande, k] of DIZERES) { const s = q === 'ESTAGIÁRIO' ? cargo[0] : q === '2' ? cargo[1] : q; let a = x; for (const l of s) { const dx = a - PW / 2, w = escreve(fora, l, 0, 0, cor, grande, k); escreve(g, l, Math.round(X + dx * co - y * se), Math.round(Y + dx * se + y * co), cor, grande, k); a += w + k; } } }
  const fora = tela(20, 20)[1]; let pontos;
  // gira ponto a ponto, escolhendo a cor que mais aparece em cada quadradinho: a borda não serrilha
  function gira(c, ang) {
    const chave = Math.round(ang * 400); if (girados.has(chave)) return girados.get(chave); ang = chave / 400; const w = PW + 24, h = PH + 14, src = pontos || (pontos = c.getContext('2d').getImageData(0, 0, PW, PH).data), [s, g] = tela(w, h), im = g.createImageData(w, h), d = im.data, co = Math.cos(ang), se = Math.sin(ang), voto = new Map();
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) { voto.clear(); let melhor = -1, n = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const X = x + (i + .5) / 3 - w / 2, Y = y + (j + .5) / 3 - 6, a = Math.floor(X * co + Y * se + PW / 2), b = Math.floor(-X * se + Y * co), p = a < 0 || b < 0 || a >= PW || b >= PH ? -1 : (b * PW + a) * 4, cor = p < 0 || !src[p + 3] ? -1 : src[p] << 16 | src[p + 1] << 8 | src[p + 2], v = (voto.get(cor) || 0) + 1; voto.set(cor, v); if (v > n) { n = v; melhor = cor; } } if (melhor < 0) continue; d[k] = melhor >> 16; d[k + 1] = melhor >> 8 & 255; d[k + 2] = melhor & 255; d[k + 3] = 255; }
    g.putImageData(im, 0, 0); girados.set(chave, s); return s;
  }
  function cracha(g, u) {
    const para = Math.max(0, u - .32), cai = u < .32 ? -(H * .75) * (1 - Math.pow(u / .32, 2)) : Math.sin(para * 17) * -7 * Math.exp(-para * 7), ang = calmo ? 0 : Math.sin(para * 5.4 + .5) * .085 * Math.exp(-para * 2.1) * (u < .32 ? .4 : 1) * (para > 1.2 ? 0 : 1), x = Math.sin(ang) * -34, desl = entre(2, 0, liso(0, 1.6, u));
    poe(g, mural, -12 + x * .10, -12 + desl); const X = cx + x, Y = by + cai; luz(g, cx, by + 40, 84, '#bfe0ec', .26);
    // cordão trançado e presilha de metal
    const topo = -6, py = Math.round(Y); for (let y = topo; y < py - 5; y++) { const k = (y - topo) / Math.max(1, py - 5 - topo); for (const l of [-1, 1]) { const a = Math.round(entre(cx + l * 15, X + l * 2.5, k)) - 2; R(g, a, y, 5, 1, (y + (l > 0 ? 3 : 0)) % 7 < 1 ? '#e6f0f1' : l < 0 ? '#2c6076' : '#214a5c'); R(g, a, y, 1, 1, l < 0 ? '#4b8aa3' : '#2f6379'); R(g, a + 4, y, 1, 1, '#122a35'); } }
    R(g, X - 5, py - 8, 10, 5, '#5c6c73'); R(g, X - 5, py - 8, 10, 1, '#e8f1f3'); R(g, X - 5, py - 4, 10, 1, '#2a353a'); R(g, X - 2, py - 4, 4, 11, '#95a6ad'); R(g, X - 2, py - 4, 1, 11, '#e8f1f3'); R(g, X + 1, py - 4, 1, 11, '#4a585f');
    const s = Math.abs(ang) < .00125 ? null : gira(plastico, ang), vx = 5, vy = 7; if (s) { poe(g, vulto3(s), X - (PW + 24) / 2 + vx, Y - 6 + vy, .45); poe(g, s, X - (PW + 24) / 2, Y - 6); } else { poe(g, vulto2(plastico), X - PW / 2 + vx, Y + vy, .45); poe(g, plastico, X - PW / 2, Y); } dizeres(g, Math.round(X - PW / 2) + PW / 2, Math.round(Y), s ? ang : 0);
    R(g, X - 2, py + 4, 4, 3, '#95a6ad'); R(g, X - 2, py + 4, 1, 3, '#e8f1f3');
    // o reflexo da luz correndo pelo plástico
    const b = seg(1.0, 1.5, u); if (b > 0 && b < 1 && !s) { g.save(); g.beginPath(); g.rect(X - PW / 2 + 1, Y + 1, PW - 2, PH - 2); g.clip(); for (let y = 0; y < PH; y++) { const a = X - PW / 2 - 40 + b * (PW + 74) - y * .42; R(g, a, Y + y, 15, 1, '#ffffff', .26); R(g, a + 19, Y + y, 4, 1, '#ffffff', .20); } g.restore(); }
    poe(g, borda, 0, 0);
  }
  const vulto3 = s => s.v || (s.v = vulto(s, '#040708'));

  // a câmera entra pelo furo quadrado do crachá, e do outro lado já é o prédio
  const FOTO = 1.05; let quadro; function passa(g, u) {
    if (!quadro || quadro.width !== W || quadro.height !== H || u < .03) { const [c, k] = tela(W, H); quadro = c; cracha(k, C - FOTO); k.clearRect(Math.round(bx + FX - 3.5), Math.round(by + FY - 3.5), 7, 7); }
    const e = Math.pow(seg(0, ABRE, u), 1.7), k = Math.pow(Math.max(W, H) * 1.5 / 7, e), hx = Math.round(bx + FX - 3.5) + 3.5, hy = Math.round(by + FY - 3.5) + 3.5, a = liso(0, .75, u / ABRE), X = entre(hx, W / 2, a), Y = entre(hy, H * .45, a); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; g.drawImage(quadro, X - hx * k, Y - hy * k, W * k, H * k);
  }

  function prepara(w, h) { W = w; H = h; cx = W >> 1; calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; borda = fazBorda(W, H); preparaEntrevista(); preparaContrato(); preparaCracha(); quadro = null; }
  function pinta(g, t) { g.imageSmoothingEnabled = false; if (t < A) entrevista(g, t); else if (t < D0) contrato(g, t - A); else if (t < C0) entrevista(g, 0, t - D0); else { const u = t - C0; if (u < FOTO) foto(g, u); else { cracha(g, u - FOTO); if (u < FOTO + .14 && !calmo) R(g, 0, 0, W, H, '#ffffff', .8 * (1 - (u - FOTO) / .14)); } } }
  // o retrato de quem fala, pra caixa de texto: o agente, no escuro, com a mesma luz da sala
  function retrato() {
    const [c, g] = tela(21, 21); tons(g, 0, 0, 21, 21, ['#0d1f27', '#17343f', '#234d5c', '#33697c'], (x, y) => 3.1 - Math.hypot(x - 4, y - 5) * .19); const m = (x, y) => { const d = Math.abs(x - 10); return (y > 2 && y < 13 && d < (y < 5 ? y - 1.4 : y < 10 ? 4.4 : 3.6)) || (y > 5 && y < 9 && d < 5.4) || (y > 10 && y < 15 && d < 3.6) || (y > 13 && d < 4 + (y - 13) * 2.1 && d < 9.5); };
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) if (m(x, y)) R(g, x, y, 1, 1, !m(x - 1, y) ? '#d99b5c' : !m(x, y - 1) ? '#8fb8cf' : !m(x + 1, y) ? '#2a404e' : '#0a0e11'); for (const [x, y, l] of [[8, 14, 5], [9, 15, 3], [9, 16, 3], [10, 17, 1]]) R(g, x, y, l, 1, '#e6e0d0'); R(g, 10, 15, 1, 6, '#2f5f73'); return c.toDataURL();
  }
  // o que se lê, já no tempo certo, e quem fala
  const FALAS = [[1.7, 3.35, 'Você sabe empilhar?', 'Agente'], [4.9, A + .4, 'Serve.', 'Agente'], [D0 + .74, C0 + .3, 'Não pagamos você para fazer perguntas.', 'Agente']];
  return { prepara, pinta, cracha(g, u, nome, andar) { g.imageSmoothingEnabled = false; cargo = [nome, andar]; cracha(g, u); cargo = ['ESTAGIÁRIO', '2']; }, denovo(g, q) { g.imageSmoothingEnabled = false; entrevista(g, 0, -1, q); }, passa, retrato, FALAS, LATE, TEMPO, A, D0, C0, CORTE, ABRE, CAMPOS, TINTA, ASSINA, BATE };
})();
