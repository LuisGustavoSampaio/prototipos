// ---------- Cena 4: a recepção. O Seu Osmar se esconde atrás do jornal e o Bob não alcança o balcão ----------
const Recepcao = (() => {
  const { tela, R, sorte, acaso, seg, liso, entre, freia, arco, degrade, tons, veu, luz, linha, disco, escreve, poe, zebra } = Px;
  const BLOCO = 14;                                           // o tamanho dos blocos que viram escada
  // em: tela em pé, o formato principal. BX, OX e BC: o lugar do Bob, do Seu Osmar e onde começa o balcão
  let W = 0, H = 0, cx = 0, yf = 0, teto = 0, em = true, BX = -23, OX = 19, BC = -3, jan, fundo, balcao, sombra, vista;

  function prepara(w, h) {
    if (w === W && h === H) return; W = w; H = h; cx = W >> 1; yf = Math.round(H * .765); teto = Math.max(6, yf - 236); em = W < 284; BX = em ? -23 : -33; OX = em ? 19 : 40; BC = em ? -3 : 5; const alta = H > 300;
    jan = [cx + (em ? 10 : -6), yf - (alta ? 186 : 134), W - cx + 6, alta ? 120 : 68]; vista = Galpao.vista(jan[2], jan[3], { X: -1.5, Y: 7, Z: -4, f: jan[3] * 1.35, hy: jan[3] * .5, luzes: [1, 1, .8, 0, 0, 0] }); fundo = fazFundo(alta); balcao = fazBalcao(); sombra = fazSombra();
  }

  // ---- a sala: parede de repartição, meia parede verde, e a janela que dá pro galpão
  function fazFundo(alta) {
    const [c, g] = tela(W, H), q = sorte(3), rod = yf - 12, meia = yf - 60, X = x => cx + x;
    tons(g, 0, 0, W, meia, ['#4d5348', '#727661', '#989878', '#b9b58d', '#d6cfa4', '#ebe5bd'], (x, y) => { let v = 3.3 - Math.abs(x - cx - 10) / W * 1.8 - Math.max(0, teto + 40 - y) * .02; v += (acaso(x >> 2, y >> 2, 2) - .5) * .35; const m = Math.sin(x * .07 + 2) * 9 + 14; if (y < teto + m) v -= .7; if (Math.abs(y - teto - m) < 1) v -= .5; return v; });
    tons(g, 0, meia, W, rod - meia, ['#17342f', '#234a42', '#326459', '#457f70', '#629b88'], (x, y) => 2.7 - Math.abs(x - cx) / W * 1.4 - y * .018 + (acaso(x >> 1, (y + 3) >> 1, 5) - .5) * .35 + (acaso(x >> 3, y >> 3, 7) > .9 ? -.6 : 0)); R(g, 0, meia - 1, W, 2, '#23423b'); R(g, 0, meia - 2, W, 1, '#f1ebc6');
    // descascados e rodapé
    for (const [x, y, l, a] of [[-58, -36, 11, 6], [-92, -46, 8, 4], [-130, -28, 13, 6], [-10, -24, 7, 4]]) for (let j = 0; j < a; j++) { const e = Math.abs(j - a / 2) * 1.1, i = Math.round(e + acaso(j, x, 2) * 2), k = Math.round(l - e - acaso(j, x, 3) * 2); if (k > i) { R(g, X(x + i), yf + y + j, k - i, 1, acaso(j, x, 4) > .4 ? '#a8a786' : '#bdb996'); R(g, X(x + i) - 1, yf + y + j, 1, 1, '#173029'); if (j === a - 1) R(g, X(x + i), yf + y + j + 1, k - i, 1, '#5f9a87'); } } R(g, 0, rod - 4, W, 4, '#1b2c2a'); R(g, 0, rod - 4, W, 1, '#6a8d80');
    // piso de caquinho vermelho encerado
    tons(g, 0, rod, W, H - rod, ['#2a1213', '#471d1b', '#6b2d25', '#8d4030', '#ae5a3f', '#cc7c55'], (x, y) => { const e = 1 + y * .045, px = Math.floor((x - cx) / (9 * e) + 100), py = Math.floor(Math.sqrt(y) * 1.5), bx = ((x - cx) / (9 * e) + 100) % 1, by = (Math.sqrt(y) * 1.5) % 1; if (y === 0) return .3; if (bx < .11 / e + .03 || by < .12) return 1.1; return 3 - Math.abs(x - cx) / W * 1.5 - y * .012 + (acaso(px, py, 4) - .5) * 1.1; });
    // teto: eletroduto, luminária e, em tela alta, a tubulação
    R(g, 0, 0, W, teto, '#1b2022'); R(g, 0, teto - 1, W, 1, '#0d1012'); if (teto > 20) { for (let x = 0; x < W; x += 26) { R(g, x, 0, 5, teto, '#262d30'); R(g, x, 0, 1, teto, '#3c4649'); } R(g, 0, teto - 20, W, 9, '#4a5558'); R(g, 0, teto - 20, W, 1, '#8b999b'); R(g, 0, teto - 13, W, 2, '#2c3436'); for (let x = 12; x < W; x += 44) { R(g, x, teto - 22, 4, 13, '#5f6c6f'); R(g, x, teto - 22, 1, 13, '#93a2a4'); } }
    if (alta) { escreve(g, 'RECIBLOCO', X(3), teto + 11, '#8d8b6b', true, 2, .5); escreve(g, 'DESDE 1962', X(3), teto + 30, '#8d8b6b', true, 1, .5); for (let i = 0; i < 260; i++) R(g, X(-52) + q() * 112, teto + 9 + q() * 29, 1 + q() * 2, 1, '#b9b58d'); }
    // placa de segurança do trabalho, na versão da casa. Em pé ela é mais estreita, pra caber em cima do Bob
    { const l = em ? 43 : 58, a = em ? 52 : 45, x = X(em ? -39 : -73), y = yf - (em ? 149 : 134), m = x + (l >> 1); R(g, x + 2, y + 2, l, a, '#5d5a42', .5); R(g, x, y, l, a, '#1d1a1c'); R(g, x + 1, y + 1, l - 2, a - 2, '#ffcb3d'); R(g, x + 1, y + 1, l - 2, 1, '#ffe896'); R(g, x + (em ? 1 : 3), y + 3, l - (em ? 2 : 6), 9, '#1d1a1c'); escreve(g, 'ESTAMOS HÁ', m, y + 5, '#ffcb3d', false, 1, .5);
      const n = x + (em ? 1 : 6); R(g, n, y + 14, 17, 17, '#1d1a1c'); R(g, n + 1, y + 15, 15, 15, '#f6f1e4'); escreve(g, '0', n + 4, y + 16, '#c8412b', true, 2); R(g, n + 1, y + 22, 15, 1, '#1d1a1c', .25); escreve(g, 'DIAS', n + (em ? 18 : 21), y + 19, '#1d1a1c', true, 1); if (em) { escreve(g, 'SEM', m, y + 34, '#1d1a1c', false, 1, .5); escreve(g, 'COBRANÇA', m, y + 42, '#1d1a1c', false, 1, .5); } else escreve(g, 'SEM COBRANÇA', m, y + 36, '#1d1a1c', false, 1, .5); }
    // quadro de chaves sem chave nenhuma
    { const l = em ? 41 : 50, x = X(em ? -38 : -69), y = yf - (em ? 94 : 83); R(g, x + 1, y + 1, l, 19, '#3d3a2c', .4); R(g, x, y, l, 18, '#5a3b28'); R(g, x + 1, y + 1, l - 2, 16, '#7a5338'); R(g, x + 1, y + 1, l - 2, 1, '#a87a54'); escreve(g, 'CHAVES', x + (l >> 1), y + 3, '#f1ead6', false, 1, .5); for (let i = 0; i < (em ? 7 : 9); i++) { R(g, x + 4 + i * 5, y + 11, 1, 2, '#e8e2c8'); R(g, x + 4 + i * 5, y + 13, 2, 1, '#e8e2c8'); } }
    // em tela larga: cadeiras vazias, bebedouro e a porta da rua
    if (W > 200) { for (const x of [-100, -121]) { R(g, X(x) - 9, yf - 45, 18, 15, '#c4582f'); R(g, X(x) - 9, yf - 45, 18, 1, '#f08a55'); R(g, X(x) - 9, yf - 45, 1, 15, '#e0713f'); R(g, X(x) - 10, yf - 28, 20, 4, '#a5451f'); R(g, X(x) - 10, yf - 28, 20, 1, '#e8814c'); for (const p of [-9, 7]) { R(g, X(x) + p, yf - 24, 2, 17, '#2c3436'); R(g, X(x) + p, yf - 24, 1, 17, '#7d8c8e'); } linha(g, X(x) - 9, yf - 45, X(x) - 3, yf - 52, '#d8d8c0', .5); linha(g, X(x) - 9, yf - 41, X(x) - 1, yf - 45, '#d8d8c0', .4); }
      const p = X(-162); R(g, p - 29, rod - 118, 58, 118, '#22302d'); R(g, p - 29, rod - 118, 58, 1, '#6a8d80'); R(g, p - 24, rod - 113, 48, 113, '#3f6a63'); R(g, p - 24, rod - 113, 48, 1, '#7fb0a4'); R(g, p + 23, rod - 113, 1, 113, '#294842'); degrade(g, p - 17, rod - 104, 34, 40, ['#f4c98a', '#e0a468', '#c98a5e'], 4); R(g, p - 1, rod - 104, 2, 40, '#3f6a63'); R(g, p - 17, rod - 85, 34, 2, '#3f6a63'); R(g, p + 15, rod - 54, 4, 8, '#e8c66a'); R(g, p - 16, rod - 40, 32, 28, '#355a54');
      const b = X(-80); R(g, b - 6, yf - 34, 12, 24, '#cdd6d4'); R(g, b - 6, yf - 34, 1, 24, '#f4faf8'); R(g, b + 5, yf - 34, 1, 24, '#8d9a98'); R(g, b - 3, yf - 27, 2, 3, '#3f8bd8'); R(g, b + 1, yf - 27, 2, 3, '#c8412b'); R(g, b - 5, yf - 52, 10, 18, '#7fb9d8'); R(g, b - 5, yf - 52, 2, 18, '#c4e6f4'); R(g, b - 5, yf - 53, 10, 1, '#d8f2fb'); R(g, b - 3, yf - 36, 6, 2, '#5f9ab8'); }
    // a janela do galpão
    const [jx, jy, jl, ja] = jan; R(g, jx - 5, jy - 5, jl + 10, ja + 10, '#23292b'); R(g, jx - 5, jy - 5, jl + 10, 1, '#8b999b'); R(g, jx - 5, jy - 5, 1, ja + 10, '#5f6c6f'); R(g, jx - 5, jy + ja + 5, jl + 10, 3, '#8d9a98'); R(g, jx - 5, jy + ja + 5, jl + 10, 1, '#d3dcd8'); poe(g, vista, jx, jy); return c;
  }
  // caixilho e reflexo, por cima do que se mexe lá dentro
  function caixilho(g) { const [jx, jy, jl, ja] = jan; for (let i = -2; i < jl / 40 + 1; i++) for (let y = 0; y < ja; y++) { const x = jx + i * 84 + 50 - Math.round(y * .6); if (x > jx - 14 && x < W) { R(g, Math.max(jx, x), jy + y, Math.max(0, 12 - Math.max(0, jx - x)), 1, '#dff0e8', .07); R(g, Math.max(jx, x + 16), jy + y, 3, 1, '#dff0e8', .07); } } for (let x = jx + 46; x < W; x += 50) { R(g, x, jy, 3, ja, '#2c3436'); R(g, x, jy, 1, ja, '#7d8c8e'); } if (ja > 90) { R(g, jx, jy + 42, jl, 3, '#2c3436'); R(g, jx, jy + 42, jl, 1, '#7d8c8e'); } }

  // ---- o balcão, com tudo que fica em cima dele
  function fazBalcao() {
    const x0 = cx + BC, [c, g] = tela(W, H), l = W - x0; R(g, x0 - 3, yf + 1, l + 3, 3, '#1a0c0d', .5); tons(g, x0, yf - 32, l, 34, ['#2c1a14', '#46291d', '#653c28', '#865436', '#a87049'], (x, y) => 2.6 - x / 150 - y * .022 + Math.sin(y * .7 + Math.sin(x * .05) * 3) * .3 + (acaso(x >> 4, y, 6) > .85 ? -.5 : 0)); for (let x = x0 + 34; x < W; x += 38) { R(g, x, yf - 32, 1, 34, '#22130f'); R(g, x + 1, yf - 32, 1, 34, '#a87049'); } R(g, x0, yf - 32, 1, 34, '#c48d5e'); zebra(g, x0, yf - 4, l, 6, 0, '#d8a530', '#1d1a1c', 10);
    R(g, x0 - 3, yf - 38, l + 3, 6, '#b98d5e'); R(g, x0 - 3, yf - 38, l + 3, 1, '#f0cf98'); R(g, x0 - 3, yf - 33, l + 3, 1, '#5a3824'); R(g, x0 - 3, yf - 32, l + 3, 1, '#1d100c'); R(g, x0 - 3, yf - 38, 1, 5, '#f0cf98');
    // fiado só amanhã
    { const lp = em ? 36 : 65, a = em ? 20 : 13, x = x0 + (em ? 4 : 9), y = yf - (em ? 28 : 25), m = x + (lp >> 1); R(g, x + 1, y + 1, lp, a + 1, '#1d100c', .6); R(g, x, y, lp, a, '#f3ecd4'); R(g, x, y, lp, 1, '#ffffff'); R(g, x, y + a - 1, lp, 1, '#b8ad8c'); if (em) { escreve(g, 'FIADO SÓ', m, y + 5, '#c8412b', false, 1, .5); escreve(g, 'AMANHÃ', m, y + 13, '#c8412b', false, 1, .5); } else escreve(g, 'FIADO SÓ AMANHÃ', m, y + 4, '#c8412b', false, 1, .5); }
    // campainha, papelada, telefone e garrafa térmica
    const b = x0 + 5; disco(g, b + 4, yf - 38, 4.5, 4, '#d9b04a'); R(g, b, yf - 38, 10, 2, '#4a3222'); R(g, b + 2, yf - 41, 2, 2, '#fff0b8'); R(g, b + 4, yf - 43, 1, 2, '#8a6a1c'); for (let i = 0; i < 5; i++) { R(g, x0 + 74 - (i % 2), yf - 40 - i * 2, 16, 2, i % 2 ? '#e4dcc4' : '#f6f1e0'); R(g, x0 + 74 - (i % 2), yf - 39 - i * 2, 16, 1, '#a99f84'); } R(g, x0 + 79, yf - 50, 5, 1, '#c8412b');
    { const x = x0 + 58; R(g, x, yf - 47, 13, 9, '#a5342a'); R(g, x, yf - 47, 13, 1, '#d85c48'); R(g, x + 3, yf - 45, 7, 5, '#f1e6cc'); R(g, x + 5, yf - 44, 3, 3, '#a5342a'); R(g, x - 2, yf - 51, 17, 4, '#8a281f'); R(g, x - 2, yf - 51, 17, 1, '#e0705a'); R(g, x - 2, yf - 48, 4, 2, '#8a281f'); R(g, x + 11, yf - 48, 4, 2, '#8a281f'); } return c;
  }
  function fazSombra() { return veu(W, H, '#0a1214', (x, y) => { const d = Math.hypot((x - cx - 4) / Math.max(90, W * .44), (y - yf + 74) / Math.max(96, H * .52)); return Math.max(0, d - .62) * .85; }, 10); }

  // ---- o jornal: por fora, a manchete que ele não quer ler
  let jornal; function fazJornal(l) {
    const [c, g] = tela(l, 40), m = l >> 1, P = '#e6e0cc', fino = l < 50; R(g, 0, 0, l, 40, '#1d1a1c'); R(g, 1, 1, l - 2, 38, P); R(g, 1, 1, l - 2, 1, '#ffffff'); R(g, m - 1, 1, 1, 38, '#cbc4ae'); R(g, m, 1, 1, 38, '#f6f1e0'); escreve(g, 'O DIÁRIO', m, 5, '#2b2726', false, 1, .5); R(g, 4, 12, l - 8, 1, '#2b2726');
    if (fino) { ['BANCO', 'FECHA', 'MAIS UMA'].forEach((s, i) => escreve(g, s, m, 15 + i * 7, '#1d1a1c', false, 1, .5)); return c; }
    escreve(g, 'BANCO FECHA', m, 15, '#1d1a1c', false, 1, .5); escreve(g, 'MAIS UMA', m, 22, '#1d1a1c', false, 1, .5); R(g, 4, 29, m - 7, 8, '#8d8872'); R(g, 7, 31, 8, 6, '#5a5648'); R(g, 15, 33, m - 21, 4, '#5a5648'); for (let y = 29; y < 38; y += 2) R(g, m + 3, y, m - 12 + (y * 7) % 6, 1, '#8d8872'); return c;
  }

  // ---- os tempos
  const ENTRA = 1.5, F1 = 1.75, F2 = 4.15, ESPIA = 5.7, F3 = 6.05, SOBE = 7.7, BATIDA = .44, F4 = 9.35, F5 = 11.15, F6 = 13.35, F7 = 16.0, FIM = 17.9;
  const falando = (u, a, n) => u >= a && u < a + n / 30;

  function osmarEm(u) {
    const desce = u < ESPIA ? 0 : u < SOBE + BATIDA * 2 ? .43 * freia(seg(ESPIA, ESPIA + .28, u)) : entre(.43, 1, liso(SOBE + BATIDA * 2, SOBE + BATIDA * 3 + .2, u)), p = { semChave: 1 }, q = Math.round(desce * 34); p.boca = falando(u, F1, 26) || falando(u, F3, 11) || falando(u, F4, 16) || falando(u, F6, 25) || falando(u, F7, 18) ? 1 + Math.floor(u * 9) % 2 - (Math.floor(u * 9) % 3 === 0 ? 1 : 0) : 0;
    p.pisca = (u > 6.9 && u < 7.02) || (u > 10.7 && u < 10.82) || (u > F6 - .5 && u < F6 - .38) || (u > F6 - .24 && u < F6 - .12) || (u > 15.2 && u < 15.32) ? 1 : 0;
    if (u >= ESPIA && u < SOBE) p.olha = u < ESPIA + .55 ? -1 : u < ESPIA + 1.0 ? 1 : -1; else if (u >= SOBE) p.olha = -1; if (u > ESPIA && u < SOBE + BATIDA) p.testa = 1; if (u > F5 && u < F6) p.testa = 1;
    // o olhar acompanha o Bob subindo; depois ele apoia as mãos e aponta com o polegar
    if (desce < 1) { const m = em ? 22 : 27; p.mE = [48 - m, 45 + q]; p.mD = [48 + m, 45 + q]; } else { const t = seg(F7 - .1, F7 + .16, u); p.mE = [32, 76]; p.mD = t > 0 ? [Math.round(entre(66, 78, freia(t))), Math.round(entre(76, 52, freia(t)))] : [66, 76]; if (t > .7) { p.dD = 'polegar'; p.testa = 1; } }
    if (u > F6 && u < F6 + .9) p.cab = [0, Math.floor((u - F6) * 7) % 2]; return { p, q, desce };
  }

  // onde o Bob está: entra pulando, espera, e sobe um bloco por batida
  function bobEm(u) {
    const o = {}; let x = BX, y = 0; if (u < ENTRA) { const a = seg(0, ENTRA - .15, u), n = 5, f = (a * n) % 1; x = entre(-W / 2 - 24, BX, a); y = a < 1 ? arco(f) * 9 : 0; o.vx = 1; if (a < 1) o.estica = f < .14 || f > .9 ? [1.08, .92] : [.97, 1.04]; }
    else if (u < SOBE) { o.vx = 1; o.vy = u > ESPIA - .3 ? -1 : 0; if (u > 2.6 && u < 2.72) o.olho = 'fecha'; if (falando(u, F2, 12)) o.boca = 1 + Math.floor(u * 10) % 2; if (u > SOBE - .75) { o.vx = u < SOBE - .35 ? -1 : 1; } }
    else { const d = u - SOBE, i = Math.min(3, Math.floor(d / BATIDA)), f = i < 3 ? (d - i * BATIDA) / BATIDA : 1; const base = i * BLOCO; if (i < 3) { if (f < .12) { o.estica = [1.12, .84]; y = base; } else if (f < .72) { const v = (f - .12) / .6; y = base + entre(0, BLOCO, v) + arco(v) * 15; o.estica = [.94, 1.08]; } else { y = base + BLOCO; o.estica = f < .88 ? [1.14, .82] : [1, 1]; } } else y = 3 * BLOCO; o.vx = 1; if (falando(u, F5, 13)) o.boca = 1 + Math.floor(u * 10) % 2; if (u > F5 + .72 && u < F6) o.olho = 'desconfia'; if ((u > 10.2 && u < 10.32) || (u > 14.4 && u < 14.5)) o.olho = 'fecha'; if (u > F6 + 1.3) { o.cara = 'feliz'; o.dy = Math.floor(u * 6) % 2; } }
    return { x, y, o };
  }
  // os blocos: um montinho encostado na parede, que vira escada
  const COR3 = [0, 2, 3], NINHO = [[-35, 0], [-20, 0], [-28, 1]];   // o ninho conta a partir do lugar do Bob
  function blocos(g, u) { for (let i = 0; i < 3; i++) { const k = [2, 1, 0][i], [nn, ny] = NINHO[k], nx = BX + nn, t = SOBE + i * BATIDA + BATIDA * .1, f = freia(seg(t, t + BATIDA * .5, u)), c = Cinema.cubo(COR3[k], BLOCO), x = entre(nx, BX, f), y = entre(ny * BLOCO, i * BLOCO, f) + (f > 0 && f < 1 ? arco(f) * (ny ? 4 : 2) : 0); R(g, cx + x - 8, yf - 1 - (f >= 1 ? 0 : 0), 17, 2, '#1a0c0d', .4); poe(g, c, cx + x - 7, yf - y - BLOCO - 3); } }
  function poeiras(g, u) { for (let i = 0; i < 3; i++) { const d = u - SOBE - i * BATIDA - BATIDA * .72; if (d < 0 || d > .3) continue; for (const l of [-1, 1]) for (let k = 0; k < 3; k++) R(g, cx + BX + l * (9 + d * 40 + k * 3), yf - (i + 1) * BLOCO - k * 2 - d * 8, 2, 2, '#f1e6cc', .7 * (1 - d / .3)); } }

  // ================= a cena =================
  function mundo(g, u, vida) {
    poe(g, fundo, 0, 0); const [jx, jy, jl, ja] = jan; g.save(); g.beginPath(); g.rect(jx, jy, jl, ja); g.clip(); g.translate(jx, jy); Galpao.esteira(g, vista.cam, vista.luzes, vida, 1); Cinema.poeira(g, vida, 0, 0, jl, ja, 16, '#ffe2a8', .6, 2); g.restore(); caixilho(g);
    // lâmpada fluorescente que falha
    const lx = cx - (em ? 20 : 40), ly = Math.max(teto + 4, yf - (em ? 172 : 158)), on = (vida * .9) % 4.2 > .16 && !((vida * .9) % 4.2 > .3 && (vida * .9) % 4.2 < .38); R(g, lx - 14, ly - 3, 1, 3, '#2c3436'); R(g, lx + 14, ly - 3, 1, 3, '#2c3436'); R(g, lx - 20, ly, 41, 3, '#5f6c6f'); R(g, lx - 18, ly + 3, 37, 2, on ? '#f6ffe6' : '#7d8a78'); if (on) luz(g, lx, ly + 6, 48, '#cfe8b8', .26);
    const { p, q, desce } = osmarEm(u), O = cx + OX, yo = yf - 6; Elenco.poeOsmar(g, O, yo, p); if (desce < 1 || u < F4) { const l = em ? 44 : 54, m = l / 2; if (!jornal || jornal.width !== l) jornal = fazJornal(l); const y = yo - 90 + q + (falando(u, F1, 26) && Math.floor(u * 9) % 2 ? 1 : 0); poe(g, jornal, O - m, y); for (const k of [-1, 1]) { const x = O + (k < 0 ? -m - 3 : m - 2); for (let i = 0; i < 3; i++) { R(g, x, y + 20 + i * 4, 6, 4, '#1d1a1c'); R(g, x + (k < 0 ? 1 : 0), y + 20 + i * 4, 5, 3, i ? '#ba7f57' : '#dba67c'); } } }
    poe(g, balcao, 0, 0); // ventilador e café, com vida própria
    { const x = cx + BC + 97, y = yf - 52; if (x < W + 10) { R(g, x - 1, y + 6, 3, 8, '#5f6c6f'); R(g, x - 5, yf - 40, 11, 2, '#3f4a4d'); disco(g, x, y, 8, 8, '#33404a'); disco(g, x, y, 7, 7, '#a9bcc0', .35); for (let i = 0; i < 3; i++) { const a = vida * 21 + i * 2.09; for (let r = 1; r < 6; r++) R(g, x + Math.cos(a) * r - .5, y + Math.sin(a) * r - .5, 2, 2, '#d3e0e2'); } R(g, x - 1, y - 1, 2, 2, '#c8412b'); } }
    const b = bobEm(u); blocos(g, u); if (b.y < 1 || u < SOBE) R(g, cx + b.x - 13, yf - 1, 27, 2, '#1a0c0d', .5); Elenco.poeBob(g, cx + b.x, yf - b.y - (b.o.dy || 0), (() => { const { dy, ...r } = b.o; return r; })()); poeiras(g, u); poe(g, sombra, 0, 0);
  }
  // os planos: o geral, depois os dois de perto, e um close pra cada um na hora da piada
  function pinta(g, u, vida) {
    const cena = () => mundo(g, u, vida); if (u < (em ? F1 - .06 : ESPIA)) cena(); else if (u >= F5 && u < F6 - .7) Cinema.perto(g, 3, cx + BX, yf - 3 * BLOCO - 17, .47, W, H, cena); else if (u >= F6 - .7 && u < F7 - .35) Cinema.perto(g, 3, cx + OX, yf - 82, .44, W, H, cena); else Cinema.perto(g, 2, cx + (em ? 1 : 6), yf - (em ? Math.round(H * .41) : 112), 0, W, H, cena);
    Cinema.vinheta(g);
  }
  return { prepara, pinta, F1, F2, ESPIA, F3, SOBE, BATIDA, F4, F5, F6, F7, FIM };
})();
