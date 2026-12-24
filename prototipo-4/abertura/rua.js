// ---------- A rua do Bob: a casinha entre os arranha-céus, a faixa, o ponto e o fretado da firma ----------
// De manhã o fretado para do lado de cá, com a porta virada pra gente. À noite ele volta do lado de lá e, quando sai, o Bob está na calçada de casa.
// As pinturas têm metade do tamanho e são ampliadas 2×; o que se mexe anda de um em um ponto da tela, pra deslizar liso
const Rua = (() => {
  const { mix, tela, R, sorte, acaso, liso, entre, luz, tons, mapa, marca, degrade } = Px;
  const SOBRA = 14, CEU = 56, LC = 72, AC = 42, SOLA = 39, JAN = [5, 16, 27, 38], RODAS = [14, 42], PORTA = 50, PLACA = 68;
  let W = 0, H = 0, w = 0, h = 0, m = 0, yg = 0, yc = 0, P = 0, bx = 0, sx = 0, G, cx = 0, cy = 0, bc, b, pronto = {};
  // yg: pé da casa. yc: meio-fio do lado de cá. P: onde o fretado para. bx: o meio da porta dele. sx: a placa do ponto
  function prepara(a, c) { W = a; H = c; w = Math.ceil(a / 2); h = Math.ceil(c / 2); m = w >> 1; yg = h - (h < 120 ? 46 : h < 150 ? 53 : 58); yc = yg + 36; P = Math.max(m - 38, -1); bx = P + PORTA + 4.5; sx = Math.min(m + 32, w - 5); [bc, b] = tela(LC, AC); pronto = {}; }
  const guarda = (k, f) => pronto[k] || (pronto[k] = f());

  // ================= a pintura, em três distâncias =================
  const TOM = {
    dia: { ceu: ['#6fa5db', '#9cc5e6', '#cfe0e4', '#ffe0b8', '#ffc08e'], longe: ['#c9cfd6', '#dcd6cf', '#b7c3d0'], torre: ['#8fbbe6', '#6f9fd2', '#5b88bd', '#4d76a8'], junta: '#3a5f8e', acesa: ['#fff6df', '#ffe3b0', '#ffffff'], vidro: ['#e4f3ff', '#b4d6f4', '#86b2de', '#6a98ca'], quina: ['#ffffff', '#a9cdec'], base: '#46658c', calcada: ['#b3b0aa', '#e2ddd1', '#918f8d'], meio: ['#cfcac0', '#77777a'], rua: ['#5d636f', '#50565f'], risco: ['#6d7480', '#484d57'], faixa: '#e8e5da', divisa: '#e3b443', perto: ['#bdb9b1', '#eae5d9', '#98958f'], tatil: ['#e0ab34', '#f7d272'] },
    noite: { ceu: ['#070d24', '#0d1a42', '#1b3269', '#35508f', '#6a6da0'], longe: ['#24376c', '#2f4680', '#1a2a57'], torre: ['#1a3f86', '#16346f', '#122a5c', '#0e2149'], junta: '#08132c', acesa: ['#ffe7ae', '#f0b95c', '#fff3cf'], vidro: ['#7fb6ee', '#3f79c4', '#2352a0', '#1a3f80'], quina: ['#9cc7f5', '#3b6bb0'], base: '#0a1530', calcada: ['#454b5e', '#7d86a0', '#353a4b'], meio: ['#6a728c', '#262b3a'], rua: ['#1a2030', '#141927'], risco: ['#26304a', '#10141f'], faixa: '#7f879e', divisa: '#8a6f35', perto: ['#3d4356', '#6d7690', '#2c3142'], tatil: ['#7c6231', '#a4854a'] } };
  function fazCeu(dia) {
    const T = TOM[dia ? 'dia' : 'noite'], a = w + SOBRA, A = h + CEU, Y = yg + CEU, [c, k] = tela(a, A), q = sorte(12); degrade(k, 0, 0, a, Y + 2, T.ceu, 6);
    if (dia) { luz(k, m - 4, Y - 42, 32, '#ffc46b', .42); tons(k, m - 12, Y - 51, 17, 17, ['#ffd98a', '#ffe9b0', '#fff6d8'], (x, y) => Math.hypot(x - 8, y - 8) > 8 ? null : 2.5 - Math.hypot(x - 5, y - 5) * .22); }
    else { for (let i = 0; i < 30; i++) R(k, q() * a, q() * Y * .7, 1, 1, q() < .3 ? '#ffffff' : '#8fa6d8'); luz(k, m - 3, Y - 82, 26, '#9fc0ff', .4); tons(k, m - 10, Y - 89, 14, 14, ['#a9b9d2', '#cfd9e4', '#f3f1e4', '#fffdf2'], (x, y) => { const d = Math.hypot(x - 6.5, y - 6.5); return d > 6.4 ? null : 3.4 - Math.hypot(x - 4.5, y - 4.5) * .34; }); }
    // a cidade lá longe e, mais alta que tudo, a torre da firma
    for (let x = m - 22; x < m + 30;) { const l = 3 + Math.floor(q() * 5), alt = 12 + Math.floor(q() * 17); R(k, x, Y - alt, l, alt, T.longe[0]); R(k, x, Y - alt, 1, alt, T.longe[1]); R(k, x + l - 1, Y - alt, 1, alt, T.longe[2]); for (let y = Y - alt + 2; y < Y; y += 3) for (let i = x + 1; i < x + l - 1; i += 2) if (q() < .35) R(k, i, y, 1, 1, dia ? T.longe[1] : '#d9b46a', dia ? .8 : .55); x += l; }
    const tx = m + 12; R(k, tx, Y - 64, 8, 64, dia ? '#a9bccd' : '#1d2f60'); R(k, tx, Y - 64, 1, 64, dia ? '#e6edf2' : '#4a69a8'); R(k, tx + 7, Y - 64, 1, 64, dia ? '#8fa5ba' : '#121f45'); for (let y = Y - 52; y < Y; y += 3) R(k, tx + 1, y, 6, 1, dia ? '#bccbd8' : '#2b4279'); marca(k, tx + 2, Y - 61, 5, dia ? '#ffffff' : '#b9f0e0'); if (!dia) luz(k, tx + 4, Y - 58, 9, '#8fe6d0', .5); return c;
  }
  // duas torres espelhadas, grandes demais pra caber na tela
  function fazTorres(dia) {
    const T = TOM[dia ? 'dia' : 'noite'], a = w + SOBRA, Y = yg + CEU, [c, k] = tela(a, h + CEU);
    const torre = (x0, x1, lado) => { const l = x1 - x0; k.save(); k.beginPath(); k.rect(x0, 0, l, Y); k.clip(); degrade(k, x0, 0, l, Y, T.torre, 6); for (let y = Y % 7 - 7; y < Y; y += 7) { for (let x = 0; x < l; x += 6) { const X = lado > 0 ? x0 + l - 6 - x : x0 + x, r = acaso(x, y, lado + 5), refl = ((x + y * .55 + lado * 9 + 92) % 46) / 46; if (r < .09) { R(k, X + 1, y + 1, 5, 5, r < .03 ? T.acesa[0] : T.acesa[1]); R(k, X + 1, y + 1, 5, 1, T.acesa[2]); } else { R(k, X + 1, y + 1, 5, 5, T.vidro[refl < .12 ? 0 : refl < .24 ? 1 : refl < .5 ? 2 : 3]); if (refl < .24) R(k, X + 1, y + 1, 1, 5, '#a9d3ff', .5); } } R(k, x0, y, l, 1, T.junta); } R(k, lado > 0 ? x0 : x1 - 1, 0, 1, Y, T.quina[0]); R(k, lado > 0 ? x0 + 1 : x1 - 2, 0, 1, Y, T.quina[1]); k.restore(); };
    torre(0, m - 19, -1); torre(m + 21, a, 1); R(k, 0, Y - 6, m - 19, 6, T.base); R(k, m + 21, Y - 6, a, 6, T.base); return c;
  }
  function fazChao(dia) {
    const T = TOM[dia ? 'dia' : 'noite'], a = w + SOBRA, A = h + CEU, Y = yg + CEU, C = yc + CEU, [c, k] = tela(a, A), q = sorte(31);
    // calçada de lá, a rua com as duas mãos e a calçada de cá
    R(k, 0, Y, a, 8, T.calcada[0]); R(k, 0, Y, a, 1, T.calcada[1]); for (let x = 3; x < a; x += 11) R(k, x, Y + 1, 1, 7, T.calcada[2]); R(k, 0, Y + 8, a, 1, T.meio[0]); R(k, 0, Y + 9, a, 1, T.meio[1]); R(k, 0, Y + 10, a, 26, T.rua[0]); R(k, 0, Y + 10, a, 2, T.rua[1]); R(k, 0, C - 2, a, 2, T.rua[1]);
    for (let i = 0; i < 34; i++) { const x = q() * a, y = Y + 12 + Math.floor(q() * 21); R(k, x, y, 2 + q() * 5, 1, q() < .5 ? T.risco[0] : T.risco[1], .6); } for (let x = -4; x < a; x += 13) if (x > m + 22 || x + 7 < m + 3) { R(k, x, Y + 22, 7, 1, T.divisa); R(k, x, Y + 23, 7, 1, mix(T.divisa, T.rua[1], .45)); }
    for (let j = 0; j < 6; j++) { const y = Y + 11 + j * 4; R(k, m + 5, y, 16, 2, T.faixa); R(k, m + 5, y + 1, 16, 1, mix(T.faixa, T.rua[0], .22)); for (let i = 0; i < 4; i++) R(k, m + 5 + Math.floor(q() * 16), y + Math.floor(q() * 2), 1, 1, T.rua[0], .8); }
    R(k, 0, C, a, 1, T.meio[0]); R(k, 0, C + 1, a, 1, T.meio[1]); R(k, 0, C + 2, a, A - C, T.perto[0]); R(k, 0, C + 2, a, 1, T.perto[1]); for (let x = 7; x < a; x += 17) R(k, x, C + 3, 1, A - C, T.perto[2]); for (let y = C + 11; y < A; y += 9) R(k, 0, y, a, 1, T.perto[2]);
    for (let x = Math.round(bx) - 9; x < bx + 9; x += 2) { R(k, x, C + 3, 2, 2, T.tatil[0]); R(k, x, C + 3, 1, 1, T.tatil[1]); }
    // a casinha
    const x0 = m - 16, x1 = m + 18, y0 = Y - 25; R(k, x0, y0, x1 - x0, 25, '#c9ae88'); R(k, x0, y0, x1 - x0, 2, '#8f7558'); R(k, x0, y0, 1, 25, '#e6d1aa'); R(k, x1 - 3, y0, 3, 25, '#a88d6b'); for (let y = y0 + 6; y < Y; y += 5) for (let x = x0 + (y % 2 ? 2 : 6); x < x1 - 4; x += 9) R(k, x, y, 4, 1, '#b79c77'); R(k, x0, Y - 3, x1 - x0, 3, '#7d6650');
    R(k, m + 7, y0 - 21, 6, 14, '#8c4a3c'); R(k, m + 7, y0 - 21, 1, 14, '#b3685a'); for (let y = y0 - 18; y < y0 - 8; y += 3) R(k, m + 7, y, 6, 1, '#6c3429'); R(k, m + 6, y0 - 22, 8, 2, '#5b2d25');
    for (let i = 0; i < 17; i++) { const l = 1 + i, y = y0 - 16 + i, M = m + 1; R(k, M - l * 1.18, y, l * 2.36, 1, i % 4 === 3 ? '#7a332b' : i % 4 === 0 ? '#c06a55' : '#a14b3e'); R(k, M + l * .55, y, l * .63, 1, '#7a332b', .55); } R(k, x0 - 4, y0, x1 - x0 + 8, 2, '#5b2620'); R(k, x0 - 4, y0, x1 - x0 + 8, 1, '#d2836c');
    // porta larga o bastante pra ele, capacho, janela, e um arbusto
    R(k, m + 2, Y - 19, 13, 19, '#4a2a20'); R(k, m + 3, Y - 18, 11, 18, '#8a4a34'); R(k, m + 3, Y - 18, 11, 1, '#b3684c'); R(k, m + 5, Y - 15, 7, 5, '#5f3022'); R(k, m + 6, Y - 14, 5, 3, dia ? '#7fb2d0' : '#1b2744'); R(k, m + 11, Y - 8, 1, 2, '#ffd35c'); R(k, m + 2, Y, 13, 1, '#5a4a3a'); R(k, m - 13, Y - 18, 11, 10, '#6d5238'); R(k, m - 12, Y - 17, 9, 8, dia ? '#7fb2d0' : '#1b2744'); if (dia) for (let i = 0; i < 4; i++) R(k, m - 11 + i, Y - 11 - i, 2, 1, '#d9eef8'); R(k, m - 8, Y - 17, 1, 8, '#6d5238'); R(k, m - 12, Y - 13, 9, 1, '#6d5238'); R(k, m - 14, Y - 8, 13, 1, '#e6d1aa');
    for (const [i0, j0, r] of [[-14, -2, 3], [-10, -3, 4], [-6, -2, 3]]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) R(k, m + i0 + i, Y + j0 + j, 1, 1, i + j < -2 ? '#4f8a4c' : '#2c5a3c');
    // o poste
    R(k, m - 26, Y - 42, 2, 42, '#1b2233'); R(k, m - 26, Y - 42, 1, 42, '#56617d'); R(k, m - 26, Y - 43, 9, 2, '#1b2233'); R(k, m - 20, Y - 42, 5, 3, dia ? '#c9cdd2' : '#fff0c0'); R(k, m - 27, Y - 2, 4, 2, '#1b2233'); return c;
  }
  // o ponto: a marca da firma e, embaixo, a plaquinha do fretado
  function fazPlaca() {
const [c, k] = tela(13, PLACA); R(k, 5, 12, 3, PLACA - 14, '#1d242a'); R(k, 6, 12, 1, PLACA - 14, '#8d9aa5'); R(k, 3, PLACA - 2, 7, 2, '#1d242a'); R(k, 3, PLACA - 2, 7, 1, '#5d6a73'); R(k, 0, 0, 13, 13, '#14181b'); R(k, 1, 1, 11, 11, '#2f6478'); R(k, 1, 1, 11, 1, '#5f9ab0'); marca(k, 3, 3, 7, '#f4eee0');
    R(k, 0, 14, 13, 9, '#14181b'); R(k, 1, 15, 11, 7, '#efe9dc'); R(k, 3, 16, 7, 4, '#2f6478'); R(k, 4, 17, 2, 1, '#efe9dc'); R(k, 7, 17, 2, 1, '#efe9dc'); R(k, 4, 20, 1, 1, '#14181b'); R(k, 8, 20, 1, 1, '#14181b'); return c;
  }

  // ================= o Bob pequeno: de lado, de frente e de costas =================
  const COR = { k: '#1d1a1c', w: '#f4f0e6', s: '#d3cbbd', g: '#a9adb3', G: '#5d626b', D: '#3c4048', t: '#d6a77c', e: '#121016', n: '#24202a', b: '#2b6cc4', P: '#e3a880', H: '#5a4a43', o: '#cf7c62', M: '#5a4a43', W: '#eef2f6', r: '#b4494a', z: '#ffffff', l: '#f08a92' };
  const LADO = [
    ['.............kkkk...', '............kwwwwk..', '...........kwttwwwk.', '...........kGGwewwkk', '...........kGDGwwwnn', '.kk........kGDGwwwwk', 'kwwk......kkGDGkkkk.', 'kgwk..kkkkwwkGGkb...', '.kwwkkwwwwwwwkkbb...', '..kwwwwwwwwwwwwkb...', '...kwwwwwwwwwwwk....', '...kswwwwwwwwwwk....', '...kwwkkkkkkwwwk....', '...kwk......kwwk....', '...kkk......kkkk....'],
    ['.............kkkk...', '............kwwwwk..', '...........kwttwwwk.', '...........kGGwewwkk', '...........kGDGwwwnn', '.kk........kGDGwwwwk', 'kwwk......kkGDGkkkk.', 'kgwk..kkkkwwkGGkb...', '.kwwkkwwwwwwwkkbb...', '..kwwwwwwwwwwwwkb...', '...kwwwwwwwwwwwk....', '...kswwwwwwwwwwk....', '..kwwkkkkkkkkwwwk...', '..kwk.........kwk...', '..kk...........kk...']];
  const ROSTO = { acordado: ['..kkkkkkk..', '.kwwtttwwk.', 'kGwtttttwGk', 'kDtetttetDk', 'kDtetttetDk', 'kGwwnnnwwGk', 'kGwwwkwwwGk', '.kwwwwwwwk.', '..kkbbbkk..'], dormindo: ['..kkkkkkk..', '.kwwtttwwk.', 'kGwtttttwGk', 'kDtttttttDk', 'kDeettteeDk', 'kGwwnnnwwGk', 'kGwwwkwwwGk', '.kwwwwwwwk.', '..kkbbbkk..'], susto: ['..kkkkkkk..', '.kwwtttwwk.', 'kGzzztzzzGk', 'kDzeztzezDk', 'kDzzztzzzDk', 'kGwwnnnwwGk', 'kGwwwkwwwGk', '.kwwwwwwwk.', '..kkbbbkk..'], ofegante: ['..kkkkkkk..', '.kwwtttwwk.', 'kGwtttttwGk', 'kDtetttetDk', 'kDtetttetDk', 'kGwwnnnwwGk', 'kGwkklkkwGk', '.kwwkllkwk.', '..kkbllkk..'], fred: ['...kkkkk...', '..kPPPPPk..', '.kPPPPPPPk.', 'kHPkkPkkPHk', 'kHPzePzePHk', 'kPPPPoPPPPk', 'kPMMMMMMMPk', '.kPPPPPPPk.', '..kWWrWWk..'] };
  const PERNAS = [['..kwwkwwk..', '..kwk.kwk..', '..kkk.kkk..'], ['..kwwkwwk..', '..kwk.kkk..', '..kkk......'], ['..kwwkwwk..', '..kkk.kwk..', '......kkk..']], PEITO = ['..kkbbbkk..', '..kwwbwwk..', '..kwwbwwk..', '..kwwwwwk..'];
  const NUCA = ['..kkkkkkk..', '.kwwwwwwwk.', 'kGwwwwwwwGk', 'kDGwwwwwGDk', 'kDGwwwwwGDk', 'kDGwwwwwGDk', 'kDDkwwwkDDk', '.kkkbbbkkk.', '..kwwwwwk..', '..kwsswwk..', '..kswwsgk..', '..kwssgwk..'];
  const rosto = q => guarda('rosto' + q, () => mapa(ROSTO[q], COR)), lado = f => guarda('lado' + f, () => mapa(LADO[f], COR)), ladoNota = f => guarda('ladonota' + f, () => { const [c, k] = tela(24, 15); k.drawImage(lado(f), 2, 0); R(k, 16, 6, 8, 6, '#1d1a1c'); R(k, 17, 7, 6, 4, '#aab4b8'); R(k, 17, 7, 6, 1, '#e3eaec'); R(k, 19, 9, 2, 1, '#5b676c'); return c; }), frente = (q, p) => guarda('frente' + q + p, () => mapa([...ROSTO[q].slice(0, 8), ...PEITO, ...PERNAS[p]], COR)), costas = p => guarda('costas' + p, () => mapa([...NUCA, ...PERNAS[p]], COR));

  // ================= o fretado =================
  const proa = y => y < 8 ? [60, 62, 63][y - 5] : y < 21 ? 64 + Math.round((y - 8) * .2) : 67, popa = y => y < 8 ? [5, 3, 2][y - 5] : 2;
  // a lataria, com os vidros e a porta vazados. Do lado de cá tem porta; do outro, a janela do motorista
  function lataria(dia, comPorta) {
    const [c, k] = tela(LC, AC), C = dia ? { x: '#10171c', teto: '#54707f', band: '#17232b', chapa: '#38586a', saia: '#243743', luz: '#b4cdd9', faixa: '#f2ebda', som: '#b3ab98', marca: '#f7f2e6' } : { x: '#070b11', teto: '#2c4058', band: '#0d1520', chapa: '#24405a', saia: '#15222f', luz: '#6f92bd', faixa: '#b8bbc6', som: '#6f7690', marca: '#e8ecf0' };
    R(k, 9, 2, 19, 4, C.x); R(k, 10, 2, 17, 1, C.luz); R(k, 10, 3, 17, 2, C.teto); R(k, 31, 2, 15, 1, '#93a8b4'); for (const x of [31, 38, 45]) R(k, x, 3, 1, 2, '#5d717d');
    for (let y = 5; y <= 35; y++) { const a = popa(y), z = proa(y); R(k, a, y, z - a + 1, 1, C.x); if (y > 5 && y < 35) R(k, a + 1, y, z - a - 1, 1, y < 9 ? C.teto : y < 21 ? C.band : y < 30 ? C.chapa : C.saia); } R(k, 5, 6, 56, 1, C.luz); R(k, 3, 21, 63, 1, C.luz, .55); R(k, 3, 23, 63, 2, C.faixa); R(k, 3, 25, 63, 1, C.som); for (const y of [27, 29]) R(k, 4, y, 6, 1, C.x, .7);
    marca(k, 24, 27, 7, C.marca); R(k, 47, 28, 1, 1, C.luz); for (const x of RODAS) for (let j = -7; j <= 0; j++) { const e = Math.sqrt(48 - j * j); R(k, x - e, 35 + j, e * 2, 1, C.x); }
    for (const x of JAN) { k.clearRect(x, 10, 10, 10); for (const [i, j] of [[0, 0], [9, 0], [0, 9], [9, 9]]) R(k, x + i, 10 + j, 1, 1, C.band); } for (let y = 10; y < 20; y++) k.clearRect(61, y, proa(y) - 61, 1);
    if (comPorta) { R(k, 49, 8, 11, 28, C.x); k.clearRect(PORTA, 9, 9, 25); } else { k.clearRect(PORTA, 10, 9, 10); R(k, 48, 21, 1, 14, C.x, .6); R(k, 60, 21, 1, 14, C.x, .6); R(k, 57, 27, 2, 1, C.luz); }
    R(k, 2, 27, 2, 5, '#a83229'); R(k, 65, 27, 3, 3, dia ? '#fff6d8' : '#fffdf0'); R(k, 66, 9, 3, 1, C.x); R(k, 68, 9, 2, 7, C.x); R(k, 68, 10, 1, 5, C.luz, .5); R(k, 60, 34, 8, 2, C.x); return c;
  }
  const pneu = f => guarda('pneu' + f, () => { const [c, k] = tela(12, 12); for (let j = -5; j <= 5; j++) { const e = Math.sqrt(31 - j * j); R(k, 6 - e, 6 + j, e * 2, 1, '#12161a'); } for (let j = -3; j <= 3; j++) { const e = Math.sqrt(11 - j * j); R(k, 6 - e, 6 + j, e * 2, 1, '#8596a0'); } R(k, 4, 3, 3, 1, '#c5d2d9'); R(k, 5, 5, 2, 2, '#d9e3e8'); for (let i = 0; i < 5; i++) { const a = f / 6 * 1.2566 + i * 1.2566; R(k, 5.5 + Math.cos(a) * 2.6, 5.5 + Math.sin(a) * 2.6, 1, 1, '#36434b'); } return c; });
  // q: { dia, lado (true: com porta), abre 0–1, bal, bob: {cara, x, y} ou null, vago, fred, freia, seta, corre,
  //      sentados: quem já está em cada janela (de trás pra frente), corredor: onde tem gente andando lá dentro, rosto: o Fred numa das janelas }
  function monta(q) {
    const I = q.dia ? ['#bfe0ee', '#93c0d6', '#6f9fb8'] : ['#fff0c4', '#ffd98a', '#e0a552'], S = q.dia ? ['#263641', '#40586a', '#7f9bab'] : ['#2b2d40', '#4a4c66', '#8a7a78'], n = q.bal || 0; b.clearRect(0, 0, LC, AC); R(b, 3, 9, 63, 3, I[0]); R(b, 3, 12, 63, 5, I[1]); R(b, 3, 17, 63, 4, I[2]);
    // todos iguais, de gravata, balançando juntos
    const gente = (x, bone) => { R(b, x - 2, 11 + n, 5, 5, S[0]); R(b, x + 2, 12 + n, 1, 3, S[1]); R(b, x - 4, 17 + n, 9, 4, S[0]); R(b, x - 3, 16 + n, 7, 1, S[0]); R(b, x + 4, 17 + n, 1, 3, S[1]); R(b, x, 17 + n, 1, 3, S[2]); if (bone) { R(b, x - 2, 10 + n, 5, 1, S[1]); R(b, x - 2, 11 + n, 7, 1, S[1]); } };
    const anda = q.bob && q.bob.corredor; for (const x of q.corredor || []) gente(x); if (anda) b.drawImage(rosto(q.bob.cara), Math.round(q.bob.corredor) - 5, 10 + n - (Math.floor((q.passo || 0) * 9) % 2));
    JAN.forEach((x, i) => { if (q.rosto && q.rosto.i === i) return; if (q.sentados ? q.sentados[i] : i < 3 || !q.vago) gente(x + 4); }); if (q.rosto) { R(b, JAN[q.rosto.i], 18 + n, 10, 3, '#eef2f6'); b.drawImage(rosto('fred'), JAN[q.rosto.i] - 1 + Math.round(q.rosto.x || 0), 10 + n); }
    if (q.lado) { R(b, PORTA, 20, 9, 14, q.dia ? '#1a2730' : '#4a3524'); R(b, PORTA, 28, 9, 6, q.dia ? '#31434e' : '#6b4d32'); R(b, PORTA, 28, 9, 1, '#ffc53d'); R(b, PORTA, 31, 9, 3, q.dia ? '#4a606d' : '#8a6440'); R(b, PORTA, 31, 9, 1, '#ffc53d'); }
    if (q.fred) { R(b, 50, 18, 9, 3, '#eef2f6'); b.drawImage(rosto('fred'), 49, 10 + n); } else gente(54, true); R(b, 62, 15, 1, 5, S[0]); R(b, 61, 15, 3, 1, S[0]);
    for (let y = 9; y < 21; y++) for (let i = -1; i < 4; i++) { const x = ((q.corre || 0) * .5 % 24 + 24) % 24 + i * 24 - (y - 9) * .7; R(b, x, y, 4, 1, '#ffffff', q.dia ? .26 : .13); R(b, x + 6, y, 1, 1, '#ffffff', q.dia ? .22 : .10); }
    if (q.bob && !anda) { b.save(); b.beginPath(); b.rect(JAN[3], 9, 10, 12); b.clip(); b.drawImage(rosto(q.bob.cara), JAN[3] - 1 + Math.round(q.bob.x || 0), 11 + Math.round(q.bob.y || 0) + n); b.restore(); }
    b.drawImage(guarda('lata' + !!q.dia + !!q.lado, () => lataria(q.dia, q.lado)), 0, 0);
    if (q.lado) { const l = Math.max(1, Math.round(4 * (1 - (q.abre || 0)))), F = q.dia ? '#2a3f4c' : '#15202c'; for (const e of [0, 1]) { const x = e ? 59 - l : PORTA; R(b, x, 9, l, 25, F); if (l > 1) { b.clearRect(x + (e ? 0 : 1), 11, l - 1, 19); R(b, x + (e ? 0 : 1), 11, l - 1, 9, I[1]); R(b, x + (e ? 0 : 1), 20, l - 1, 10, q.dia ? '#41606f' : '#7a5a38'); R(b, x + (e ? l - 2 : 1), 11, 1, 19, '#ffffff', q.dia ? .45 : .22); } } if (l > 3) R(b, 54, 9, 1, 25, '#10171c'); }
    if (q.freia) R(b, 2, 27, 2, 5, '#ff6a50'); if (q.seta) { R(b, 65, 31, 2, 2, '#ffb02e'); R(b, 4, 32, 2, 1, '#ffb02e'); }
  }

  // ================= a câmera =================
  const X = x => Math.round(x * 2) - cx, Y = y => Math.round(y * 2) + cy, bloco = (x, y, l, a, cor, o) => R(G, Math.round(x) * 2 - cx, Math.round(y) * 2 + cy, l * 2, a * 2, cor, o);
  const poe = (img, x, y, vira) => { const l = img.width * 2, a = img.height * 2; if (!vira) return G.drawImage(img, X(x), Y(y), l, a); G.save(); G.translate(X(x) + l, Y(y)); G.scale(-1, 1); G.drawImage(img, 0, 0, l, a); G.restore(); }, bicho = (img, x, y, vira) => poe(img, x - img.width / 2, y - img.height, vira);
  const recorta = (x, y, l, a, faz) => { G.save(); G.beginPath(); G.rect(X(x), Y(y), l * 2, a * 2); G.clip(); faz(); G.restore(); };
  // anda: quanto a câmera foi pro lado; sobe: quanto ainda falta descer das torres até a casa
  function fundo(dia, anda, sobe) { const n = dia ? 'dia' : 'noite', ceu = guarda('ceu' + n, () => fazCeu(dia)), t = guarda('torres' + n, () => fazTorres(dia)), c = guarda('chao' + n, () => fazChao(dia)), l = ceu.width * 2, a = ceu.height * 2; G.imageSmoothingEnabled = false; cx = Math.round(anda); cy = Math.round(sobe); G.drawImage(ceu, -Math.round(anda * .25), -CEU * 2 + Math.round(sobe * .62), l, a); G.drawImage(t, -Math.round(anda * .7), -CEU * 2 + cy, l, a); G.drawImage(c, -cx, -CEU * 2 + cy, l, a); }
  // x: a traseira (ou a frente, virado). chao: onde o pneu encosta. inc: o focinho desce (+) ou sobe (−), em pontos da tela
  function poeFretado(x, chao, q) {
    const v = q.vira, N = 12, x0 = X(x), y0 = Y(chao - SOLA) + (q.sobe || 0); for (const [a, l, o] of [[4, 62, .42], [8, 54, .30]]) bloco(x + a, chao - (o > .4 ? 1 : 2), l, 2, '#0c0f16', o); if (!q.dia) { G.globalCompositeOperation = 'lighter'; const f = v ? x + 3 : x + 68; for (let i = 0; i < 26; i++) { const d = i, y = chao - 11 + i * .34; bloco(v ? f - d - 1 : f + d, y, 1, Math.round(3 + i * .30), '#ffe6a8', .24 * Math.pow(1 - i / 26, 1.3)); } for (let i = 0; i < 4; i++) bloco(x + 5 + i * 2, chao + i, 60 - i * 4, 1, '#ffcf7a', .10 - i * .02); G.globalCompositeOperation = 'source-over'; }
    monta(q); for (let i = 0; i < N; i++) { const a = i * LC / N, l = LC / N, d = Math.round((q.inc || 0) * ((i + .5) / N - .5) * 2); if (v) { G.save(); G.translate(x0 + (LC - a) * 2, y0 + d); G.scale(-1, 1); G.drawImage(bc, a, 0, l, AC, 0, 0, l * 2, AC * 2); G.restore(); } else G.drawImage(bc, a, 0, l, AC, x0 + a * 2, y0 + d, l * 2, AC * 2); }
    const f = pneu(((Math.floor((q.giro || 0) / .21) % 6) + 6) % 6); for (const r of RODAS) poe(f, x + (v ? LC - r : r) - 6, chao - 11);
    if (q.freia) { const t = v ? x + LC - 3 : x + 3; luz(G, X(t), Y(chao - 9), 9, '#ff5a40', .5); } if (!q.dia) luz(G, X(v ? x + 5 : x + 67), Y(chao - 10), 7, '#fff3c8', .45);
  }
  const PUFF = [2, 3, 4, 5], fumaca = (onde, chao, k, dia, para) => { if (k < 0 || k > 1.1) return; for (let i = 0; i < 8; i++) { const t = (k - i * .045) / .72; if (t <= 0 || t >= 1) continue; const r = PUFF[Math.min(3, Math.floor(t * 4.4))], img = guarda('puff' + r + dia, () => { const [c, g2] = tela(r * 2 + 1, r * 2 + 1); for (let j = -r; j <= r; j++) for (let i2 = -r; i2 <= r; i2++) { const d = i2 * i2 + j * j; if (d <= r * r + .6) R(g2, i2 + r, j + r, 1, 1, i2 + j < -r * .4 ? (dia ? '#f1f1f0' : '#7f88a6') : (dia ? '#cfd1d5' : '#565f7c')); } return c; }); G.globalAlpha = .62 * (1 - t) * (1 - t * .4); poe(img, onde(i * .045) + (para || -1) * (t * 7 + 2) - r, chao - 5 - t * (6 + i % 3 * 2) - r); G.globalAlpha = 1; } };
  const portaDeCasa = a => { if (a <= .02) return; const l = Math.max(3, Math.round(11 - 8 * a)); bloco(m + 3, yg - 18, 11, 18, '#24130f'); bloco(m + 3, yg - 18, l, 18, l > 5 ? '#7d4230' : '#6f3a29'); bloco(m + 3, yg - 18, 1, 18, '#93523c'); bloco(m + 2 + l, yg - 18, 1, 18, '#4a2a20'); if (l > 5) bloco(m + 5, yg - 14, l - 5, 3, '#5f3022'); };

  // ================= o movimento =================
  // chega freando por igual, balança na suspensão e sai acelerando. d: quanto falta (−) ou já andou (+)
  function anda(k, t0, t1, D, sai, a) {
    if (k < t1) { const s = Math.max(0, (k - t0) / (t1 - t0)); return { d: -D * (1 - s) * (1 - s), corre: k > t0, inc: 2.4 * liso(.05, .4, s), freia: s > .15 }; }
    if (k < sai) { const u = k - t1; return { d: 0, corre: false, inc: 2.6 * Math.exp(-6 * u) * Math.cos(15 * u), freia: true }; }
    const t = k - sai; return { d: .5 * a * t * t, corre: true, inc: -2.6 * liso(0, .14, t) * (1 - .6 * liso(.35, .9, t)), freia: false };
  }
  const seg = (a, b, k) => Math.max(0, Math.min(1, (k - a) / (b - a))), mola = (t, a) => t < 0 ? 0 : a * 1.7 * Math.exp(-9 * t) * Math.sin(18 * t), treme = k => k % .20 < .07 ? -1 : 0, pisca = t => t % 2.3 > 2.16;
  const sombra = (x, y, l = 9) => bloco(x - (l >> 1), y - 1, l, 2, '#0c0f16', .26), placa = () => poe(guarda('placa', fazPlaca), sx - 6, yc + 9 - PLACA);
  // sobe os dois degraus, some no corredor e aparece na janela do lado
  function embarca(k, t, x, cara) {
    const a = seg(t, t + .15, k), b2 = seg(t + .17, t + .30, k), c = seg(t + .31, t + .44, k), y = entre(entre(yc + 6, yc - 7, a), yc - 11, b2) - Math.sin(a * Math.PI) * 5 - Math.sin(b2 * Math.PI) * 2, faz = () => bicho(costas(a > 0 && a < 1 || b2 > 0 && b2 < 1 ? 1 + Math.floor(k * 14) % 2 : 0), bx + x - 11 * c, y);
    if (a < .55) { sombra(bx, yc + 6); faz(); } else if (c < 1) recorta(P + x + PORTA, yc - 31, 9, 25, faz);
  }
  const noBanco = (k, t, cara) => k < t + .40 ? null : { cara, x: 11 * (1 - liso(t + .40, t + .56, k)), y: k < t + .60 ? -1 : 0 };
  function sono(x, y, k) { for (let i = 0; i < 2; i++) { const z = ((k + i * .45) % .9) / .9, a = 3 + i, X1 = x + z * 5, Y1 = y - z * 14; bloco(X1, Y1, a, 1, '#ffffff', 1 - z); bloco(X1, Y1 + a - 1, a, 1, '#ffffff', 1 - z); for (let j = 1; j < a - 1; j++) bloco(X1 + a - 1 - j, Y1 + j, 1, 1, '#ffffff', 1 - z); } }

  const chamine = (vida, cor, o) => { for (let i = 0; i < 4; i++) { const t = (vida * .42 + i * .25) % 1; bloco(m + 9 + Math.sin(t * 5 + i) * 2, yg - 49 - t * 17, 2 + Math.round(t * 3), 2 + Math.round(t * 2), cor, o * (1 - t)); } };

  // ================= as quatro manhãs. Cada uma nasce da noite anterior =================
  // terça: dormiu bem. quarta: perdeu a hora jogando bola. quinta: a hora extra vai junto, no teto. sexta: olha quem está dirigindo
  const PARA = 1.42, EXTRA = [0, 0, .50, .54], pulaEm = n => n === 1 ? 1.64 : PARA + .30 + EXTRA[n], saiEm = n => n === 1 ? 2.24 : pulaEm(n) + .70, MANHA = [0, 1, 2, 3].map(n => saiEm(n) + .94), ATALHO = [0, 1, 2, 3].map(n => pulaEm(n) - .12), FIXA = [1.70, 1.60, 1.70, 1.98];
  function manha(tela2, n, k, vida) {
    G = tela2; const sai = saiEm(n), pula = pulaEm(n), fecha = pula + .42; fundo(true, SOBRA * 2 * liso(sai + .06, sai + .94, k), 0); chamine(vida, '#ffffff', .62);
    if (n === 1) atrasado(k, vida, sai, pula, fecha); else {
      const a = anda(k, .56, PARA, 82, sai, 300), abre = liso(PARA + .10, PARA + .24, k) * (1 - liso(fecha, fecha + .14, k)), fim = n === 2 ? 1.04 : .94, s = seg(.14, fim, k), x = entre(m + 8.5, bx, s), passo = s > 0 && s < 1, y = entre(yg + 1, yc + 6, s) - (passo ? Math.abs(Math.sin(k * 10 * Math.PI)) : 0), vira = n === 2 ? pula - .10 : PARA + .20;
      portaDeCasa(1 - liso(.40, .54, k)); const T = PARA + .14, pilha = guarda('pilha', Casa.pecas), cima = yc - 38, voa = n === 2 && k > T;
      const poePilha = noTeto => { let alto = 0; pilha.forEach((q, i) => { const t = seg(T + i * .018, T + .34 + i * .045, k), v = Math.sin(vida * 5.2 + i * .5) * i * (noTeto ? .10 : .20) - (k > sai ? i * 1.0 * liso(0, .3, k - sai) * (1 - .5 * liso(.4, .9, k - sai)) : 0), X1 = entre(x, P + 38.5 + a.d, t) + v, Y1 = entre(y - 15, cima, t) - Math.sin(t * Math.PI) * 24 - alto; poe(q.c, X1 - 13, Y1 - 14); alto += q.alto; }); };
      const quica = mola(k - pula - .15, 2) + mola(k - pula - .30, 1.5) + (n === 2 ? mola(k - T - .50, 2) : 0), parado = k > PARA && k < sai; if (k > .56) { poeFretado(P + a.d, yc - 1, { dia: true, lado: true, abre, giro: a.d / 5, corre: a.d * 2, inc: a.inc, sobe: Math.round(quica) + (parado ? treme(k) : 0), bal: a.corre ? Math.floor(vida * 6) % 2 : 0, vago: true, fred: n === 3 && k > PARA + .15, bob: noBanco(k, pula, n === 2 ? 'dormindo' : n === 3 ? 'susto' : pisca(vida) ? 'dormindo' : 'acordado'), freia: a.freia, seta: k > fecha && k < sai + .5 && Math.floor(k * 6) % 2 === 0 }); fumaca(t => P + 3 + 150 * t * t, yc - 1, k - sai, true); }
      if (voa) poePilha(true); placa(); if (n === 2 && k > pula + .75) sono(P + a.d + 46, yc - 33, k);
      // espera no ponto, olha o fretado chegando e embarca
      if (k < pula) {
        const susto = n === 3 && k > PARA + .44 && k < pula - .10, salto = n === 3 ? Math.sin(seg(PARA + .30, PARA + .46, k) * Math.PI) * 7 : n === 2 ? Math.sin(seg(T - .02, T + .16, k) * Math.PI) * 4 : 0; sombra(x, entre(yg + 1, yc + 6, s));
        if (k > vira && !susto) bicho(costas(0), x, y - salto); else if (!passo && k > fim + .06 && k < PARA - .02 && n !== 2) bicho(lado(0), x, y, true); else bicho(frente(susto ? 'susto' : n === 2 ? (Math.floor(vida * 1.6) % 2 ? 'dormindo' : 'acordado') : pisca(vida) ? 'dormindo' : 'acordado', passo ? 1 + Math.floor(k * 10) % 2 : 0), x, y - salto); if (n === 2 && !voa) poePilha(false);
      } else if (k >= pula) embarca(k, pula, a.d);
    }
    Predio2D.vinheta(G);
  }
  // o fretado já ia embora: ele sai correndo, dá a volta por trás, late, e o motorista freia
  function atrasado(k, vida, sai, pula, fecha) {
    const t = Math.max(0, k - .12), v = 12.9, d = k < 1.04 ? -7.7 + 7 * t * t : k < 1.32 ? -1.8 * Math.pow(1 - (k - 1.04) / .28, 2) : k < sai ? 0 : 150 * (k - sai) * (k - sai), u = k - 1.32, w2 = k - sai, inc = k < 1.04 ? -1.6 * liso(.12, .3, k) * (1 - liso(.5, .9, k)) : k < 1.32 ? 2.4 * liso(1.04, 1.16, k) : k < sai ? 2.6 * Math.exp(-6 * u) * Math.cos(15 * u) : -2.6 * liso(0, .14, w2) * (1 - .6 * liso(.35, .9, w2)), abre = k < .5 ? 1 - liso(0, .13, k) : liso(1.38, 1.50, k) * (1 - liso(fecha, fecha + .14, k));
    portaDeCasa(liso(.20, .27, k) * (1 - liso(.94, 1.10, k))); const s = seg(.28, .58, k); if (k > .24 && s < 1) { const y = entre(yg + 1, yg + 24, s); if (y < yg + 6) sombra(entre(m + 8.5, m - 2, s), y); bicho(frente('acordado', 1 + Math.floor(k * 15) % 2), entre(m + 8.5, m - 2, s), y - Math.abs(Math.sin(k * 15 * Math.PI)) * 2); }
    // a bola escapa pela porta, passa por cima do fretado e vai parar no ponto
    const b1 = k - .30, bola = () => { let x, y, q = 0; if (b1 < .65) { x = entre(m + 11, m + 21, b1 / .65); y = yg - 4 - 160 * b1 + 352.6 * b1 * b1; } else { const r = b1 - .65, a = r < .34 ? [r / .34, 8] : r < .54 ? [(r - .34) / .20, 3] : [0, 0]; q = 1; x = m + 21 + 4.5 * (1 - Math.exp(-3.4 * r)); y = yc + 6 - Math.sin(a[0] * Math.PI) * a[1]; } if (q) sombra(x, yc + 6, 7); poe(Casa.bola(), x - 4.5, y - 9); };
    if (b1 > 0 && b1 < .24) bola(); const corre = k > .12 && k < 1.32 || k > sai, quica = mola(k - pula - .15, 2.5) + mola(k - pula - .30, 2); poeFretado(P + d, yc - 1, { dia: true, lado: true, abre, giro: d / 5, corre: d * 2, inc, sobe: Math.round(quica) + (corre ? 0 : treme(k)), bal: corre ? Math.floor(vida * 6) % 2 : 0, vago: true, bob: (q => q && { ...q, y: q.y + (Math.floor(k * 9) % 2 ? 0 : 1) })(noBanco(k, pula, 'ofegante')), freia: k > 1.04 && k < sai, seta: (k < .7 || k > fecha && k < sai + .5) && Math.floor(k * 6) % 2 === 0 }); fumaca(t => P - 4.7 + 7 * t * t, yc - 1, k - .12, true); fumaca(t => P + 3 + 150 * t * t, yc - 1, k - sai, true);
    if (b1 >= .24) bola(); placa(); if (k > .86 && k < pula) { const e = seg(.86, 1.58, k), x = entre(-12, bx, e); sombra(x, yc + 6, e < 1 ? 15 : 9); if (e < 1) bicho(lado(Math.floor(k * 14) % 2), x, yc + 6 - Math.abs(Math.sin(k * 14 * Math.PI)) * 2); else bicho(costas(0), x, yc + 6); } else if (k >= pula) embarca(k, pula, d);
  }

  // ================= a volta pra casa =================
  // vem do outro lado da rua e cobre a casa. Quando vai embora, o Bob está embaixo do poste. Só a primeira noite mostra a chegada
  const MEIO = 1.44, FIM = 3.86, VOLTA = n => n ? FIM - MEIO : FIM;
  function volta(tela2, n, k, vida) {
    G = tela2; if (n) k += MEIO; const para = 1.22, sai = 1.68, a = anda(k, .32, para, 84, sai, 330), x = m - 36 - a.d, chao = yg + 19, vira = 2.52, porta = 2.94, dentro = 3.14; fundo(false, 0, (1 - liso(0, 1.02, k)) * (CEU - 4) * 2);
    for (let y = yg - 39; y < yg + 7; y++) { const l = Math.round(2 + (y - yg + 39) * .40); bloco(m - 18 - l, y, l * 2, 1, '#ffd68a', .15 * (1 - (y - yg + 39) / 70)); } for (let j = -3; j <= 3; j++) { const l = Math.round(17 * Math.sqrt(1 - j * j / 12)); bloco(m - 18 - l, yg + 4 + j, l * 2, 1, '#ffdc94', .13); bloco(m - 18 - (l >> 1), yg + 4 + j, l, 1, '#ffdc94', .10); } luz(G, X(m - 18), Y(yg - 39), 24, '#ffdf9a', .55);
    portaDeCasa(liso(porta - .16, porta - .04, k) * (1 - liso(dentro + .04, dentro + .18, k)));
    if (k > dentro + .26) { bloco(m - 12, yg - 17, 9, 8, '#ffd98a'); bloco(m - 12, yg - 17, 9, 2, '#fff1bf'); bloco(m - 8, yg - 17, 1, 8, '#a9743c'); bloco(m - 12, yg - 13, 9, 1, '#a9743c'); bloco(m + 6, yg - 14, 5, 3, '#ffd98a'); luz(G, X(m - 8), Y(yg - 13), 34, '#ffb552', .6); chamine(vida, '#c3cbe0', .5); }
    // desceu do lado de lá: fica olhando o fretado sumir, depois vai pra porta
    const perfil = n === 2 ? ladoNota : lado; if (k > para + .30 && k < dentro) { const s = seg(vira + .09, porta, k), X1 = entre(m - 15, m + 8.5, s), e = seg(porta, dentro, k); if (!e) sombra(X1, yg + 5, 13); if (e > 0) recorta(m + 3, yg - 18, 11, 24, () => { bicho(costas(1 + Math.floor(k * 11) % 2), m + 8.5, entre(yg + 5, yg - 1, e)); bloco(m + 3, yg - 18, 11, 18, '#24130f', liso(.40, 1, e)); }); else if (k < vira) bicho(perfil(0), X1, yg + 5, true); else if (k < vira + .09) bicho(frente('acordado', 0), X1, yg + 5); else bicho(perfil(s > 0 && s < 1 ? Math.floor(k * 12) % 2 : 0), X1, yg + 5 - (s > 0 && s < 1 ? Math.abs(Math.sin(k * 12 * Math.PI)) : 0)); }
    if (k > .32 && x > -LC) { const foi = liso(para + .12, para + .28, k); poeFretado(x, chao, { vira: true, giro: -a.d / 5, corre: a.d * 2, inc: a.inc * -1, sobe: Math.round(mola(k - para - .34, 2)) + (a.corre ? 0 : treme(k)), bal: a.corre ? Math.floor(vida * 6) % 2 : 0, vago: true, passo: k, rosto: n === 3 ? { i: 1 } : null, bob: k < 1.14 ? { cara: 'acordado', corredor: entre(JAN[0] + 5, JAN[3] + 5, liso(.40, 1.14, k)) } : foi < 1 ? { cara: pisca(vida) ? 'dormindo' : 'acordado', x: 11 * foi, y: foi > 0 ? -1 : 0 } : null, freia: a.freia, seta: k > sai - .35 && k < sai + .4 && Math.floor(k * 6) % 2 === 0 }); fumaca(t => m - 36 + LC - 3 - 165 * t * t, chao, k - sai, false, 1); }
    placa(); Predio2D.vinheta(G);
  }

  // adianta a pintura, uma peça por quadro, enquanto a tela está parada em outra cena
  function aquece(dia) { const n = dia ? 'dia' : 'noite', q = [['ceu' + n, () => fazCeu(dia)], ['torres' + n, () => fazTorres(dia)], ['chao' + n, () => fazChao(dia)], ['placa', fazPlaca], ['lata' + dia + dia, () => lataria(dia, dia)], ['pilha', Casa.pecas]].find(([k]) => !pronto[k]); if (q) guarda(...q); }

  // o que toca, contado do começo de cada cena
  const passos = (de, ate, S, n) => Array.from({ length: n }, (_, i) => [de + (ate - de) * i / (n - 1), S.patinha]);
  const SOBE = (S, t) => [[t + .13, S.patinha], [t + .28, S.patinha], [t + .40, S.ar2], [t + .58, S.clique]];
  const sonsDaManha = (n, S) => n === 1 ? [[.01, S.ar2], [.10, () => S.motorzao(.9, 1)], [.26, S.portinha], ...passos(.32, .52, S, 4), [.34, () => S.quica(.5)], [.95, () => S.quica(.7)], [.90, S.late], ...passos(.92, 1.54, S, 9), [1.04, S.freio], [1.29, () => S.quica(.35)], [1.38, S.ar2], ...SOBE(S, pulaEm(1)), [saiEm(1), () => S.motorzao(1, 1)]]
    : [[.04, S.portinha], ...passos(.18, .90, S, 8), [.50, () => S.motorzao(.92, 0)], ...(n === 3 ? [[.72, S.buzina]] : []), [1.10, S.freio], [PARA + .10, S.ar2], ...(n === 2 ? [0, 1, 2, 3, 4, 5].map(i => [PARA + .48 + i * .045, () => S.empilha(.9 + i * .12)]) : []), ...(n === 3 ? [[PARA + .28, S.susto]] : []), ...SOBE(S, pulaEm(n)), [saiEm(n), () => S.motorzao(1, 1)]];
  const sonsDaVolta = (n, S) => [[.30, () => S.motorzao(.90, 0)], [.92, S.freio], [1.30, S.ar2], [1.56, S.ar2], [1.68, () => S.motorzao(1.05, 1)], [2.30, S.grilo], ...passos(2.60, 2.92, S, 5), [2.80, S.portinha], [3.28, S.portinha], [3.40, S.clique], [3.50, S.grilo]].map(([t, f]) => [t - (n ? MEIO : 0), f]).filter(([t]) => t >= 0);

  // o saguão da firma usa a mesma rua, o mesmo fretado e o mesmo Bob, só que com a rua mais pra cima na tela
  const usa = (g, x, y) => { G = g; cx = x; cy = y; return { P, bx, yc, PORTA, JAN }; };

  return { prepara, aquece, usa, fretado: poeFretado, bicho, recorta, sombra, fumaca, mola, treme, seg, pisca, costas, frente, manha, volta, MANHA, ATALHO, FIXA, VOLTA, parada: n => n ? 2.44 - MEIO : 2.44, sonsDaManha, sonsDaVolta, poses(g, q) { G = g; fundo(q.dia, 0, 0); if (!q.dia) { luz(G, X(m - 18), Y(yg - 38), 24, '#ffdf9a', .6); } if (q.longe) poeFretado(m - 36, yg + 19, { dia: q.dia, vira: true, vago: false, bob: { cara: 'acordado' }, giro: 0, ...q.f }); if (q.casa) portaDeCasa(); for (const [img, x, y, v] of q.antes ? q.antes({ lado, frente, costas, m, yg, yc, bx }) : []) bicho(img, x, y, v); if (q.perto) poeFretado(P, yc - 1, { dia: q.dia, lado: true, giro: 0, ...q.f }); poe(guarda('placa', fazPlaca), sx - 6, yc + 9 - PLACA); for (const [img, x, y, v] of q.depois ? q.depois({ lado, frente, costas, m, yg, yc, bx }) : []) bicho(img, x, y, v); Predio2D.vinheta(G); } };
})();
