// Tudo que se mexe nos mapas: o jogador, o Bob, as fases, os chefes, a ponte, o portão, a Forja, o Baú, a névoa e as luzes.
// Não sabe de regras nem de toques: recebe o que mostrar (V, montado em tela.js) e pinta. A paisagem parada é de vale.js e mina.js.
// O jogador, a barraca, os emblemas, as bases e a bandeira vieram da prévia; o Bob e os chefes são os do jogo.
(function (root) {
  'use strict';
  const T = root.Tinta, { LINHA, AMARELO, VERDE, CORES, R, entre, entra, vai, mix, claro, escuro, escala, numero, papel, folha, xy, ponto, oval, chanfro, estrela, ladrilho, letras, bloco, carimbo, halo, dado } = T;
  const { MEIO } = root.Vale, { lasca, AGUA } = root.Mina, sen = Math.sin, abs = Math.abs;
  let g = null;   // o papel da vez, pros carimbos prontos

  // ==================== Peças ====================
  const AZUL = ['#15355c', '#2259b3', '#37acff', '#a8faff'], VERMELHO = ['#702241', '#c33644', '#fd684b', '#ffdb92'], MENTA = ['#085164', '#009882', '#22d8ac', '#adffcd'], OURO = ['#75371b', '#e27526', '#ffc337', '#fff99c'], APAGADO = ['#263248', '#43556a', '#708091', '#aeb89e'];
  function base(x, y, p) {
    oval(x + 1, y + 4, 23, 9, '#132c3e4d'); oval(x, y + 2, 21, 9, '#192637'); xy(x - 21, y - 1, 43, 5, '#192637'); oval(x, y + 2, 19, 7, '#405467'); xy(x - 19, y - 2, 39, 5, '#53627a');
    for (let i = -16; i < 18; i += 6) { const j = R(Math.sqrt(1 - (i / 21) ** 2) * 8); xy(x + i, y + j - 4, 1, 5, '#202239'); xy(x + i + 1, y + j - 3, 1, 4, '#748c9a'); }
    oval(x, y - 1, 20, 8, '#0d2435'); oval(x, y - 2, 19, 7, p[2]); oval(x, y - 3, 17, 6, p[3]); oval(x, y - 2, 15, 5, p[1]); oval(x, y - 3, 13, 4, p[0]);
  }
  const FORMA = { fase: [[-1, -1], [-1, 0], [0, 0], [1, 0]], elite: [[-1, -1], [1, -1], [0, 0], [-1, 0], [1, 0]] };
  function pecaDoLugar(x, y, elite, p, morto) {
    const F = FORMA[elite ? 'elite' : 'fase']; for (const [i, j] of F) xy(x + i * 9 - 5, y + 9 * j - 12, 12, 13, '#1b223b'); for (const [i, j] of F) ladrilho(x + i * 9 - 4, y + j * 9 - 11, 10, p);
    if (elite) for (const k of [-1, 1]) { const a = x + 9 * k, b = y - 20; xy(a - 2, b - 3, 6, 4, '#351731'); xy(a - 1, b - 2, 4, 3, morto ? p[3] : '#ffca55'); }
    if (morto) for (let i = 0; i < 3; i++) xy(x - 10 + 7 * i, y - 11, 7, 4, '#291f34');
  }
  function emblema(x, y, elite, t, foco, morto) {
    const p = morto ? APAGADO : elite ? VERMELHO : AZUL; base(x, y, p); y -= 6 + R(sen(t * .003 + x) * 1.6);
    if (!morto) { halo(x, y - 12, foco ? 29 : 19, foco ? '#fff0ae9a' : '#fef7c555'); if (t % 2200 < 1280) estrela(x + (elite ? -15 : 15), y - 20 - R(t % 2200 / 230), '#fff6bf', t % 2200 < 680 ? 1 : 2); }
    pecaDoLugar(x, y, elite, p, morto);
  }
  // o prêmio a mais do elite fica à vista, até alguém ganhar
  const moedas = (x, y, t) => { oval(x + 4, y + 1, 9, 2, '#17233b66'); letras(x - 1, y - 9, ['..kkkk...', '.klyyYk..', '.kyyYYk..', 'kkkkkkk..', 'klyyYkkkk', 'kyyYYklyk', 'kkkkkkyYk', 'klyyYklyk', 'kyyYYkyYk', 'kkkkkkkkk'], { k: '#3a1f2c', l: '#fff6c2', y: AMARELO, Y: '#c9781c' }); if (t % 2300 < 220) estrela(x + 2, y - 7, '#ffffff', t % 2300 < 110 ? 1 : 2); };
  const visto = (x, y) => { for (const [u, v] of [[-4, 0], [-3, 1], [-2, 2], [-1, 1], [0, 0], [1, -1], [2, -2], [3, -3]]) xy(x + u - 1, y + v - 1, 3, 3, '#fff9c6'); };
  // sobe: de 0 a 1, enquanto a bandeira é hasteada
  function bandeira(x, y, t, sobe = 1) {
    oval(x, y + 1, 7, 2, '#15333f4f'); const m = R(25 * entre(sobe * 2)); xy(x - 2, y + 1 - m, 4, m, '#35243a'); xy(x - 1, y + 1 - m, 2, m - 1, '#d18229'); if (sobe < .5) return;
    chanfro(x - 3, y - 27, 6, 6, 1, '#4e3330'); xy(x - 2, y - 26, 4, 4, '#fbae2c'); xy(x - 2, y - 26, 3, 2, '#fffc8c');
    const h = R(sen(t / 330)), n = R(18 * entre(sobe * 2 - 1)); for (let i = 0; i < n; i++) { const v = y - 22 + R(i / 15 * h), d = i > 13; xy(x + i + 1, v, 1, 15, '#122e38'); xy(x + i + 1, v + 1, 1, 13, '#157069'); xy(x + i + 1, v + 2, 1, 10, d ? '#0f9569' : '#14b580'); }
    if (n > 17) { xy(x + 19, y - 21 + h, 1, 14, '#132c39'); visto(x + 10, y - 15); }
  }
  function seta(x, y, c = '#fffdf0') { for (const d of [1, 0]) for (let i = -6; i <= 6; i++) xy(x + i - d, y - abs(i) - d, 1 + 2 * d, 3 + 3 * d, d ? '#452a3c' : c); }

  // ==================== Bob ====================
  const bobs = {};   // o mesmo desenho do bob.js, passado pra pixels
  function bobDe(cara) {
    if (bobs[cara]) return bobs[cara]; const F = folha(32, 32), re = /x="(\d+)" y="(\d+)" width="(\d+)" height="1" fill="([^"]+)"/g; let m;
    if (root.Bob) { const s = root.Bob.svg(cara); while ((m = re.exec(s))) { F.g.fillStyle = m[4]; F.g.fillRect(+m[1], +m[2], +m[3], 1); } } return (bobs[cara] = F);
  }
  // x, y = o pé do balcão. o: { cara (sem cara, a barraca está fechada), pula }
  function barraca(x, y, t, o) {
    const aberta = !!o.cara; oval(x, y + 1, 32, 8, '#17294049'); oval(x, y, 27, 6, '#21374270'); chanfro(x - 25, y - 30, 50, 33, 2, '#2c2130'); xy(x - 22, y - 25, 44, 20, '#613137'); for (let i = 0; i < 8; i++) xy(x - 20 + i * 5, y - 26, 4, 20, '#402832');
    for (const k of [-1, 1]) { const a = x + k * 22; xy(a - 3, y - 28, 6, 28, '#342533'); xy(a - 2, y - 25, 4, 23, '#925035'); xy(a - 2, y - 21, 1, 17, '#e59d4b'); }
    if (aberta) { const pula = R(o.pula || 0), j = R(y + sen(t / 391) * .42) - 26 - pula; g.drawImage(bobDe(o.cara).c, 0, 2, 32, 21 + Math.min(5, pula), R(x) - 16, j, 32, 21 + Math.min(5, pula)); }
    else { for (let i = 0; i < 4; i++) { xy(x - 19, y - 24 + i * 5, 38, 4, '#8c4d38'); xy(x - 19, y - 24 + i * 5, 38, 1, '#bb7b43'); } chanfro(x - 5, y - 20, 11, 11, 3, '#5a3031'); chanfro(x - 4, y - 19, 9, 9, 2, '#cd691b'); chanfro(x - 4, y - 19, 8, 7, 2, '#ffdc39'); xy(x - 2, y - 19, 4, 1, '#fff9ad'); xy(x - 1, y - 17, 2, 4, '#eb8b18'); }
    xy(x - 25, y - 8, 50, 11, '#372331'); xy(x - 24, y - 7, 48, 8, '#995536'); for (let i = 0; i < 8; i++) { xy(x - 23 + 6 * i, y - 5, 5, 5, '#b97239'); ponto(x - 22 + 6 * i, y - 4, '#6b4030'); }
    xy(x - 27, y - 9, 54, 5, '#36202f'); xy(x - 26, y - 8, 52, 3, '#de8541'); xy(x - 26, y - 8, 52, 1, '#ffe69c');
    if (aberta) for (const i of [-1, 1]) { const a = x + i * 9; chanfro(a - 3, y - 10, 7, 5, 1, '#4d3035'); xy(a - 2, y - 10, 5, 4, '#ddd3bd'); xy(a - 2, y - 10, 5, 3, '#fff6e3'); ponto(a, y - 7, '#a58d7b'); }
    const toldo = aberta ? ['#bf2945', '#fb5144', '#ffac73'] : ['#0b676b', '#15a69c', '#7ae0ae'], creme = ['#e6a870', '#ffe9b9', '#fffcea'];
    for (let j = 0; j < 11; j++) { const w = 22 + Math.floor(j * .6); if (!j) xy(x - w - 2, y - 42, w * 2 + 4, 2, '#331e33'); xy(x - w - 2, y - 40 + j, w * 2 + 4, 1, '#331e33'); for (let i = 0; i < 7; i++) { const a = R(i * 2 * w / 7) - w, b = R((i + 1) * 2 * w / 7) - w; xy(x + a, y - 40 + j, b - a, 1, (i % 2 ? creme : toldo)[j === 0 ? 2 : j >= 9 ? 0 : 1]); if (j === 1 && !(i % 2)) xy(x + a + 1, y - 40 + j, b - a - 2, 1, toldo[2]); } }
    for (let i = 0; i < 7; i++) { const a = x - 28 + i * 8, c = i % 2 ? ['#d59c67', '#ffe8b3', '#fffae9'] : toldo; chanfro(a - 1, y - 31, 10, 8, 2, '#352135'); chanfro(a, y - 31, 8, 6, 1, c[0]); xy(a, y - 31, 8, 3, c[1]); xy(a, y - 31, 8, 1, c[2]); }
    for (const k of [-1, 1]) { const a = x + k * 27; xy(a - 1, y - 25, 2, 7, '#4f3634'); chanfro(a - 3, y - 19, 6, 8, 1, '#4a262e'); xy(a - 2, y - 18, 4, 5, '#f59422'); xy(a - 1, y - 18, 2, 4, '#fff489'); }
  }

  // ==================== Chefe ====================
  // A caveira que o jogo já usa pro chefe, montada com blocos de verdade. Cada chefe se mexe do jeito da regra dele
  const CRANIO = ['.XXXXX.', 'XXXXXXX', 'X..X..X', 'XXXXXXX', '.XX.XX.', '.X.X.X.'], CS = 9;
  const CHEFES = { encolhe: { cor: '#b48cff', olho: '#aef4ff' }, pressa: { cor: '#ff6b57', olho: '#fff1b8' }, semcor: { cor: '#8ea3a4', olho: '#ffffff' }, guardiao: { cor: '#8fdde8', olho: '#ffd66b' }, carregador: { cor: '#e8b98a', olho: '#ffffff' }, ninguem: { cor: '#b48cff', olho: '#ffc53d' } };
  function cranio(x, y, quem, t, o) {   // x = meio, y = chão. o: { olha: [x, y] de quem ele segue, acordado, treme, parado }
    const Q = CHEFES[quem] || CHEFES.ninguem, vivo = !o.parado, sobe = vivo ? R(sen(t / 900) * 1.4) : 0, bate = quem === 'pressa' && vivo ? (Math.floor(t / 110) % 6 < 4 ? Math.floor(t / 110) & 1 : 0) : 0;
    // Encolhe: aperta e solta. Os blocos se espremem pro meio
    const c = (t % 2800) / 2800, k = quem === 'encolhe' && vivo ? 1 - .15 * (c < .12 ? c / .12 : c < .5 ? 1 : c < .62 ? 1 - (c - .5) / .12 : 0) : 1;
    const px = i => R(x + (i - 3) * CS * k - CS / 2), py = j => R(y - 3 - (6 - j) * CS * k) - sobe + (j >= 4 ? bate : 0) + (o.treme ? R((Math.random() * 2 - 1) * o.treme) : 0);
    oval(x, y, 27, 5, '#1d143a88'); xy(px(1) - 1, py(1), px(5) + CS - px(1) + 2, py(4) + CS - py(1), '#0b0716');
    CRANIO.forEach((l, j) => [...l].forEach((ch, i) => {
      if (ch !== 'X') return; let cor = j >= 4 ? escuro(Q.cor, .14) : Q.cor;
      if (quem === 'semcor') { const h = (i * 7 + j * 13) % 11, f = Math.floor(t / 700 + h * .6) % 11; cor = f === 0 && vivo ? mix(CORES[(i + j) % 4], Q.cor, R(((t / 700 + h * .6) % 1) * 9) / 10) : h % 3 ? cor : claro(cor, .16); }
      carimbo(px(i), py(j), mix(cor, '#5a3a86', .16), CS);
    }));
    // os olhos seguem o jogador; de vez em quando piscam
    const fecha = !o.acordado || (vivo && t % 4300 < 110);
    for (const i of [1, 4]) {
      const X = px(i), Y = py(2), w = px(i + 1) + CS - X; xy(X, Y, w, CS, '#0b0716'); if (fecha) { xy(X + 3, Y + 5, w - 6, 1, mix(Q.olho, '#0b0716', .55)); continue; }
      const [ax, ay] = o.olha || [x, y + 60], d = quem === 'pressa' && vivo ? (Math.floor(t / 260) % 2 ? 1 : -1) * 3 : 0, m = R(X + w / 2 + entre(R((ax - X - w / 2) / 14) + d, -4, 4)), n = Y + 2 + entre(R((ay - Y) / 60), -1, 1);
      xy(m - 4, n + 1, 8, 5, Q.olho); xy(m - 3, n, 6, 7, Q.olho); xy(m - 1, n + 2, 3, 4, '#0b0716');
      for (let q = 0; q < w; q++) { const f = i === 1 ? q / w : 1 - q / w; xy(X + q, Y, 1, 1 + R(f * 4.4), '#0b0716'); if (q > 1 && q < w - 1) xy(X + q, Y + R(f * 4.4), 1, 1, escuro(Q.cor, .35)); }   // a pálpebra desce na direção do nariz
    }
  }
  // O Guardião de Quartzo: a mesma caveira de blocos, agora com ombros e peito de armadura. Os três cristais ficam no ombro esquerdo, no peito e no direito
  const GOLEM = ['...QQQQQ...', '..QQQQQQQ..', '..Q..Q..Q..', '.AQQQQQQQA.', 'AAA.Q.Q.AAA', 'AAAAAAAAAAA', 'AA.AAAAA.AA', '...AA.AA...'], GS = 9, JOIAS = [[-41, -25], [0, -20], [41, -25]];
  // joias: quantos cristais ainda estão inteiros. Quebra da esquerda pra direita, e o lugar vazio fica à vista
  // nu: sem a armadura, só a caveira. rachas: de 0 a 1
  function golem(x, y, t, o) {
    const Q = CHEFES.guardiao, vivo = !o.parado, sobe = vivo ? R(sen(t / 1100)) : 0, tr = o.treme ? R((Math.random() * 2 - 1) * o.treme) : 0, px = i => x + (i - 5) * GS - 4, py = j => y - 3 - (8 - j) * GS - (j < 6 ? sobe : 0) + tr;
    oval(x, y, 44, 7, '#06182899'); xy(px(2), py(1), GS * 7, GS * 3, '#0b1226'); if (!o.nu) xy(px(0) + 4, py(5), GS * 10, GS * 2, '#0b1226');
    GOLEM.forEach((l, j) => [...l].forEach((ch, i) => { if (ch === '.' || (o.nu && ch === 'A')) return; const h = (i * 5 + j * 3) % 7; carimbo(px(i), py(j), ch === 'Q' ? (h === 1 ? '#e3f8fb' : h === 4 ? '#a3d3e6' : '#c3e9f2') : (h === 2 ? '#5f7fb8' : h === 5 ? '#3f5890' : '#4d6aa3'), GS); }));
    const fecha = !o.acordado || (vivo && t % 5200 < 110);
    for (const i of [3, 6]) { const X = px(i), Y = py(2), w = GS * 2; xy(X, Y, w, GS, '#0b1226'); if (fecha) { xy(X + 4, Y + 5, w - 8, 1, mix(Q.olho, '#0b1226', .5)); continue; }
      const [ax, ay] = o.olha || [x, y + 60], m = R(X + w / 2 + entre(R((ax - X - w / 2) / 14), -4, 4)), n = Y + 2 + entre(R((ay - Y) / 60), -1, 1); xy(m - 4, n + 1, 8, 5, Q.olho); xy(m - 3, n, 6, 7, Q.olho); xy(m - 1, n + 2, 3, 4, '#0b1226'); for (let q = 0; q < w; q++) xy(X + q, Y, 1, 1 + R((i === 3 ? q / w : 1 - q / w) * 4), '#0b1226'); }
    if (o.nu) return; JOIAS.forEach(([a, b], i) => joia(x + a, y + b - sobe + tr, 11, 17, i < 3 - (o.joias == null ? 3 : o.joias))); if (o.rachas > 0) rachado(x, y - sobe + tr, o.rachas);
  }
  // um cristal lapidado. quebrada: só o encaixe escuro, com uma rachadura
  function joia(x, y, w, h, quebrada) {
    const p = quebrada ? ['#0b1226', '#1c2747', '#253358', '#33457a', '#33457a'] : AGUA, m = w >> 1, k = Math.round(h * .3);
    for (const c of [1, 0]) for (let j = 0; j < h; j++) { const u = j < k ? R(m * (j + 1) / k) : j >= h - k ? R(m * (h - j) / k) : m; if (c) { xy(x - u - 1, y - (h >> 1) + j - 1, u * 2 + 3, 3, p[0]); continue; } xy(x - u, y - (h >> 1) + j, u * 2 + 1, 1, p[2]); xy(x + 1, y - (h >> 1) + j, u, 1, p[1]); if (j >= k && j < h - k) xy(x - u, y - (h >> 1) + j, 2, 1, p[3]); }
    if (quebrada) { for (const [a, b] of [[-2, -4], [-1, -3], [0, -1], [-1, 0], [1, 1], [2, 3]]) ponto(x + a, y + b, '#0b1226'); return; } xy(x - 1, y - (h >> 1) + 2, 2, 3, p[4]); ponto(x - m + 1, y - 1, p[4]);
  }
  // ==================== O portão da mina ====================
  // Um arco de oito pedras, cada uma com um cristal. A última limpeza acende um por bloco, da esquerda pra direita, na cor dele.
  // o: { cores: [8 cores], acesos: quantos já acenderam, abre: de 0 (fechado) a 1, brilho: de 0 a 1 }
  const ARCO = [[-32, -31], [-29, -45], [-20, -55], [-7, -60], [7, -60], [20, -55], [29, -45], [32, -31]], PEDRA = ['#1f1b3a', '#4a3a6e', '#6d5794', '#a68fcb'], VAO = 25;
  const cristalDoArco = i => ARCO[i];
  function portao(x, y, t, o) {
    const abre = entre(o.abre || 0), alto = i => 30 + R(22 * Math.sqrt(Math.max(0, 1 - (i / VAO) ** 2)));   // a altura do vão a cada passo do meio pra fora
    oval(x, y + 1, 42, 5, '#0d0b2266'); for (let i = -VAO; i <= VAO; i++) xy(x + i, y - alto(i), 1, alto(i), '#0c0a20');
    if (abre > 0) {   // o que tem atrás: o clarão turquesa e os trilhos sumindo no escuro
      g.globalAlpha = abre; for (let i = -VAO + 2; i <= VAO - 2; i++) for (let k = 0; k < 4; k++) { const h = R(alto(i) * [.92, .7, .5, .3][k]); xy(x + i, y - h, 1, h, ['#123049', '#15506a', '#1a7c8c', '#2bb3b4'][k] + 'a8'); }
      for (const s of [-1, 1]) for (let k = 0; k < 22; k++) xy(x + s * (6 - k * .17) - 1, y - k, 2, 1, k % 5 ? '#c3d6ee' : '#7a4a3a'); for (let k = 0; k < 20; k += 5) xy(x - 8 + k * .22, y - k - 1, 16 - k * .44, 2, '#7a4a3a'); g.globalAlpha = 1;
    }
    for (const s of [-1, 1]) for (let i = R(VAO * abre); i <= VAO; i++) { const k = i - R(VAO * abre), X = x + s * i, h = alto(i) - 1; xy(X, y - h, 1, h, k % 7 === 6 ? '#2a1a2e' : k % 7 === 0 ? '#a8623f' : '#7d4a37'); for (const f of [8, 27]) if (h > f) { xy(X, y - f - 3, 1, 4, '#262345'); ponto(X, y - f - 3, '#7f8fb8'); } if (k < 5 && h > 16) xy(X, y - 21 + k, 1, 9 - k * 2, k < 2 ? '#2f8c98' : '#1b4f66'); }
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) ladrilho(x + s * 32 - 7, y - 12 - j * 12, 14, PEDRA);   // os pés do arco
    ARCO.forEach(([a, b], i) => { const liga = i < (o.acesos == null ? 0 : o.acesos), c = liga ? o.cores[i % o.cores.length] : null; ladrilho(x + a - 7, y + b - 7, 14, PEDRA); if (c) halo(x + a, y + b, 11, c + '80'); losango(x + a, y + b, c); });
    if (o.brilho > 0) { g.globalAlpha = o.brilho * .8; for (const [a, b] of ARCO) xy(x + a - 6, y + b - 6, 12, 12, '#ffffff'); g.globalAlpha = 1; }
  }
  // o cristalzinho cravado em cada pedra. Sem cor = apagado
  function losango(x, y, c) { const p = c ? [LINHA, escuro(c, .22), c, claro(c, .62)] : ['#1b1838', '#332e58', '#453f70', '#6f69a0']; for (let j = -5; j <= 5; j++) { const u = 4 - Math.max(0, abs(j) - 1); if (u < 0) continue; xy(x - u - 1, y + j, u * 2 + 3, 1, p[0]); } for (let j = -4; j <= 4; j++) { const u = 3 - Math.max(0, abs(j) - 1); if (u < 0) continue; xy(x - u, y + j, u * 2 + 1, 1, p[2]); xy(x + 1, y + j, u, 1, p[1]); } xy(x - 1, y - 3, 1, 3, p[3]); ponto(x - 2, y - 1, p[3]); }

  // ==================== Forja e Baú ====================
  // Dois vultos que ninguém confunde: a fornalha alta com a bigorna na frente, e a arca larga e baixa
  function forja(x, y, t, n) {
    const viva = n.modo === 'vivo'; oval(x, y + 2, 31, 6, '#0a102466');
    xy(x - 23, y - 47, 14, 24, '#1a1830'); xy(x - 22, y - 46, 12, 23, '#5a5480'); xy(x - 22, y - 46, 3, 23, '#7f79a8'); xy(x - 25, y - 50, 18, 5, '#1a1830'); xy(x - 24, y - 49, 16, 3, '#8e88b8');   // a chaminé
    chanfro(x - 27, y - 32, 40, 34, 4, '#1a1830'); chanfro(x - 26, y - 31, 38, 32, 4, '#4b4672'); for (const [a, b, w] of [[-24, -29, 9], [-14, -30, 12], [0, -29, 10], [-25, -21, 7], [5, -21, 6], [-25, -12, 6], [6, -12, 5], [-25, -5, 7], [5, -5, 6]]) { chanfro(x + a, y + b, w, 7, 1, '#625c8c'); xy(x + a + 1, y + b, w - 2, 1, '#8e88b8'); }
    for (let i = -10; i <= 10; i++) { const h = 10 + R(9 * Math.sqrt(1 - (i / 10.5) ** 2)); xy(x - 7 + i, y - h, 1, h, '#160d1c'); if (abs(i) < 9 && viva) { const q = h - 3 - abs(i % 5 - 2); xy(x - 7 + i, y - q, 1, q, '#d5482f'); xy(x - 7 + i, y - R(q * .7), 1, R(q * .7), '#ff8a2b'); if (abs(i) < 7) xy(x - 7 + i, y - R(q * .42), 1, R(q * .42), '#ffd35a'); if (abs(i) < 4) xy(x - 7 + i, y - R(q * .2), 1, R(q * .2), '#fff6c2'); } }
    if (!viva) xy(x - 13, y - 3, 12, 2, '#5a3230');
    xy(x + 14, y - 6, 14, 8, '#23172a'); xy(x + 15, y - 5, 12, 6, '#7d4a37'); xy(x + 15, y - 5, 12, 1, '#c08250');   // o cepo e a bigorna
    letras(x + 8, y - 18, ['.....kkkkkkkkkkkkkkkk.', 'kkkkkkhhhhhhhhhhhhhhk.', 'kmmmmmmmmmmmmmmmmmmdk.', '.kkmmmmmmmmmmmmmmmddk.', '...kkkkmmmmmmmmddkkk..', '......kkmmmmmmdkk.....', '.......kmmmmmmdk......', '......kkmmmmmmdkk.....', '.....kmmmmmmmmmmdk....', '.....kddddddddddddk...', '.....kkkkkkkkkkkkkk...'], { k: '#15142c', h: '#e4edfb', m: '#8d9cc4', d: '#56628e' });
    xy(x + 20, y - 24, 9, 6, '#15142c'); xy(x + 21, y - 23, 7, 4, '#c9d5ec'); xy(x + 21, y - 23, 7, 1, '#ffffff'); for (let i = 0; i < 8; i++) { xy(x + 13 - i + 6, y - 22 - (i >> 2), 2, 3, '#15142c'); xy(x + 13 - i + 6, y - 21 - (i >> 2), 1, 1, '#c08250'); }   // o martelo descansa em cima
  }
  function bau(x, y, t, n) {
    const viva = n.modo === 'vivo', aberto = n.modo === 'feito', M = ['#1d1230', '#6b3b3f', '#a3603f', '#d8934f'], O = ['#5c3417', '#c9781c', '#ffc337', '#fff3b0']; oval(x, y + 2, 32, 6, '#0a102466');
    chanfro(x - 31, y - 4, 62, 8, 2, '#1a1830'); chanfro(x - 30, y - 4, 60, 6, 2, '#5a5480'); xy(x - 28, y - 4, 56, 1, '#9a94c4');   // a laje
    xy(x - 26, y - 23, 52, 20, M[0]); xy(x - 25, y - 22, 50, 18, M[1]); for (let i = 0; i < 4; i++) { xy(x - 25, y - 21 + i * 5, 50, 3, M[2]); xy(x - 25, y - 21 + i * 5, 50, 1, M[3]); }
    if (aberto) { chanfro(x - 28, y - 47, 56, 20, 6, M[0]); chanfro(x - 27, y - 46, 54, 18, 6, M[1]); xy(x - 22, y - 46, 44, 2, M[3]); chanfro(x - 23, y - 42, 46, 12, 3, '#3a1d30'); xy(x - 20, y - 41, 40, 1, '#5b2f3c'); xy(x - 26, y - 29, 52, 7, '#120c20'); xy(x - 24, y - 26, 48, 3, '#1f1530'); }
    else { chanfro(x - 28, y - 40, 56, 19, 6, M[0]); chanfro(x - 27, y - 39, 54, 17, 6, M[1]); xy(x - 22, y - 38, 44, 3, M[3]); xy(x - 25, y - 34, 50, 4, M[2]); xy(x - 25, y - 34, 50, 1, M[3]); xy(x - 25, y - 28, 50, 4, M[2]); }
    for (const a of [-22, 15]) { const c = aberto ? -23 : -39; if (aberto) { xy(x + a - 1, y - 47, 9, 6, O[0]); xy(x + a, y - 46, 7, 4, O[1]); xy(x + a, y - 46, 5, 4, O[2]); } xy(x + a - 1, y + c, 9, 36 + (aberto ? -16 : 0), O[0]); xy(x + a, y + c + 1, 7, 34 + (aberto ? -16 : 0), O[1]); xy(x + a, y + c + 1, 5, 34 + (aberto ? -16 : 0), O[2]); xy(x + a, y + c + 1, 1, 34 + (aberto ? -16 : 0), O[3]); }
    xy(x - 27, y - 23, 54, 4, O[0]); xy(x - 26, y - 22, 52, 2, O[2]); xy(x - 26, y - 22, 52, 1, O[3]);
    if (!aberto) { chanfro(x - 8, y - 28, 16, 17, 2, O[0]); chanfro(x - 7, y - 27, 14, 15, 2, O[2]); xy(x - 6, y - 27, 12, 1, O[3]); losango(x, y - 20, viva ? '#2fe0d2' : null); }
  }
  // ==================== O Carregador ====================
  // Um gigante cansado, de pé, com um pedaço da cidade em cima dos ombros. Feito dos mesmos blocos dos outros chefes, mas a cara dele é de sono, e não de briga.
  // o: { lado: -1 a 1, pra que ombro ele pende · pouso: de 0 (carregando) a 1 (sentado, com a cidade no chão) · acordado, treme, parado }
  const GIGANTE = ['AA.QQQQQ.AA', 'AAQQQQQQQAA', '.AQQQQQQQA.', '.AQQQQQQQA.', '..QQQQQQQ..', '..AAAAAAA..', '..AA...AA..'], CG = 9;
  function gigante(x, y, t, o) {
    const vivo = !o.parado, P = entre(o.pouso || 0), senta = entra(P * 1.25), pende = R((o.lado || 0) * 3 * (1 - senta)), folego = vivo ? R(sen(t / 1300) * 1.3 * (1 - P * .5)) : 0, tr = o.treme ? R((Math.random() * 2 - 1) * o.treme) : 0, baixa = R(senta * 13);
    oval(x, y + 1, 46, 7, '#5a3f5e66'); const px = i => x + (i - 5) * CG - 4 + (i > 1 && i < 9 ? 0 : 0) + tr, py = j => y - 2 - (GIGANTE.length - j) * CG - (j < 5 ? folego : 0) + baixa;
    // atrás: a laje com a cidade em cima. Ela desce devagar e encosta na ilha, ao lado dele
    const topo = () => { const X = x + pende + tr, Y0 = py(0) - 3, Y = R(vai(Y0, y - 6, senta)), inc = i => R(i * pende * .045 * (1 - senta)); for (let i = -50; i <= 50; i++) { const h = 9 + R(3 * Math.sqrt(Math.max(0, 1 - (i / 51) ** 2))) + (abs(i * 7) % 5 === 0 ? 2 : 0); xy(X + i, Y - 7 + inc(i), 1, h, '#4b2f4a'); xy(X + i, Y - 6 + inc(i), 1, h - 2, i % 9 ? '#a8746b' : '#8a5a5c'); xy(X + i, Y - 7 + inc(i), 1, 3, i % 4 ? '#a9cf74' : '#cfe58f'); }
      for (const [a, w, n, c] of [[-38, 13, 2, 0], [-22, 14, 3, 1], [-5, 13, 2, 2], [11, 15, 4, 3], [28, 13, 2, 0], [41, 11, 1, 1]]) predinho(X + a, Y - 7 + inc(a), w, n, c, t); };
    if (P < .5) topo();
    GIGANTE.forEach((l, j) => [...l].forEach((ch, i) => { if (ch === '.') return; const braco = ch === 'A' && j < 5 && (i < 2 || i > 8), h = (i * 5 + j * 3) % 7; if (braco && senta > .5) return; carimbo(px(i) + (j < 5 ? pende : 0), py(j) + (braco ? baixa * 2 : 0), ch === 'Q' ? (h === 1 ? '#f6d3a8' : h === 4 ? '#d8a375' : '#e8b98a') : (h === 2 ? '#b98a86' : h === 5 ? '#8f6472' : '#a3747a'), CG); }));
    if (senta > .5) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) carimbo(x + s * (26 + k * 3) - 4, y - 32 + baixa + k * 8, '#a3747a', CG);   // sentado, os braços descansam ao lado do corpo
    // a cara: olheiras, pálpebras pesadas e, no fim, um sorriso
    const X = x + pende + tr, Y = py(2), dorme = P > .6 || !o.acordado || (vivo && t % 5400 < 160);
    for (const s of [-1, 1]) { const a = X + s * 13; if (dorme) { xy(a - 6, Y + 5, 12, 2, '#5a3440'); if (P > .6) { xy(a - 6, Y + 4, 2, 1, '#5a3440'); xy(a + 4, Y + 4, 2, 1, '#5a3440'); } continue; } const [ax] = o.olha || [x], m = entre(R((ax - a) / 16), -2, 2); chanfro(a - 7, Y - 1, 14, 10, 2, '#5a3440'); chanfro(a - 6, Y, 12, 8, 2, '#fffaf0'); xy(a - 2 + m, Y + 2, 5, 6, '#3a1f2c'); ponto(a - 1 + m, Y + 3, '#ffffff'); xy(a - 7, Y - 1, 14, 4, '#cf9a72'); xy(a - 6, Y + 3, 12, 1, '#5a3440'); xy(a - 5, Y + 11, 10, 1, '#c08a72'); }
    if (P > .6) { for (let i = -6; i <= 6; i++) xy(X + i, Y + 17 - R(3 * (i / 6) ** 2), 1, 2, '#5a3440'); } else { xy(X - 5, Y + 17, 10, 2, '#5a3440'); ponto(X - 6, Y + 18, '#5a3440'); ponto(X + 5, Y + 18, '#5a3440'); }
    if (P <= .4 && vivo) { const f = t % 2600 / 2600; if (f < .7) { const b = Y - 6 + R(f * 26); xy(X + 27, b, 3, 4, '#5b8fc0'); xy(X + 28, b - 2, 1, 2, '#5b8fc0'); xy(X + 28, b + 1, 1, 2, '#d8f0ff'); } }   // uma gota de suor
    if (P >= .5) topo();
    if (P > .8 && vivo) for (let i = 0; i < 3; i++) { const f = (t / 2400 + i / 3) % 1, a = X + 24 + f * 18, b = Y - 8 - f * 24, s = 3 + R(f * 3); g.globalAlpha = entre((1 - f) * 2); xy(a, b, s, 1, '#fffaf0'); xy(a, b + s, s, 1, '#fffaf0'); for (let k = 0; k <= s; k++) ponto(a + s - 1 - R(k * (s - 1) / s), b + k, '#fffaf0'); g.globalAlpha = 1; }
  }
  // uma casa das que ele carrega: blocos do jogo, com janela acesa
  function predinho(x, y, w, n, c, t) { const cores = root.CidadeMundo.PAREDE; for (let i = 0; i < n; i++) { bloco(x - (w >> 1), y - (i + 1) * 9, w, 8, cores[(c + i) % 4]); for (const a of w > 12 ? [-4, 2] : [-1]) { xy(x + a - 1, y - (i + 1) * 9 + 2, 4, 5, '#4b2f4a'); xy(x + a, y - (i + 1) * 9 + 3, 2, 3, (t / 900 + c * 3 + i + a) % 9 < 1 ? '#7f8fb8' : '#ffe08a'); } } const b = y - n * 9; for (let j = 0; j < 5; j++) { xy(x - (w >> 1) - 2 + j * 1.6, b - j - 1, w + 4 - j * 3.2, 1, j ? '#c8503f' : '#3a1f2c'); } if (c % 2) { xy(x + (w >> 2), b - 8, 3, 6, '#7a4a4a'); xy(x + (w >> 2), b - 8, 3, 1, '#d9a58a'); } }

  // ==================== As construções em miniatura ====================
  // O tabuleiro com que a fase vai começar, bloco por bloco, nas cores de verdade. casas: 64 números, -1 = vazio. pid: de que peça é cada uma, pro contorno
  // torta: a Casa Torta pende pro lado, um pixel por andar
  function maquete(x, y, casas, pid, s, apagada, torta, cristal) {   // x = meio, y = chão
    const n = 8, L = n * s, X = R(x - L / 2), pende = k => torta ? 5 - (k >> 3) : 0, y0 = y - L; for (let k = 0; k < 64; k++) { if (casas[k] < 0) continue; const x0 = X + pende(k), a = x0 + (k & 7) * s, b = y0 + (k >> 3) * s; xy(a - 1, b - 1, s + 2, s + 2, LINHA); }
    for (let k = 0; k < 64; k++) { if (casas[k] < 0) continue; const x0 = X + pende(k), a = x0 + (k & 7) * s, b = y0 + (k >> 3) * s, c = apagada ? '#8a94a0' : CORES[casas[k]], junto = q => q >= 0 && q < 64 && pid[q] === pid[k], d = (k & 7) < 7 && junto(k + 1) ? s : s - 1, e = junto(k + 8) ? s : s - 1; xy(a, b, d, e, c); if (!junto(k - 8)) xy(a, b, d, 1, claro(c, .5)); if (!((k & 7) && junto(k - 1))) xy(a, b, 1, e, claro(c, .35)); if (!junto(k + 8)) xy(a, b + e - 1, d, 1, escuro(c, .3)); }
    if (Number.isInteger(cristal)) joia(X + (cristal & 7) * s + 2, y0 + (cristal >> 3) * s + 2, 5, 5, apagada);
  }
  // A escada de peças que sobe da mina: um degrau por bloco da última jogada. feitos: quantos já chegaram
  const degrau = i => [R(sen(i * .9) * 5), 6 - i * 8];
  function escada(x, y, t, o) {
    halo(x, y - 30, 40, '#ffe9a86e'); for (let i = 0; i < 9; i++) { g.globalAlpha = .16 + .05 * sen(t / 600 + i); xy(x - 15 - i, y - 74 + i * 9, 30 + i * 2, 9, '#fff3c4'); } g.globalAlpha = 1;
    for (let i = 0; i < Math.min(8, o.feitos); i++) { const [a, b] = degrau(i); xy(x + a - 11, y + b + 6, 22, 2, '#0a102455'); bloco(x + a - 11, y + b, 22, 6, o.cores[i % o.cores.length]); }
  }
  // onde está cada bloco da armadura, contado do pé do golem: é de lá que os pedaços voam quando ela estoura
  const pecasDaArmadura = () => GOLEM.flatMap((l, j) => [...l].map((ch, i) => ch === 'A' ? [(i - 5) * GS, -3 - (8 - j) * GS + 4] : null)).filter(Boolean);
  // rachas: de 0 a 1, o quanto a armadura já rachou. As linhas são sempre as mesmas, e crescem do cristal do peito pra fora
  const RACHAS = [[[0, -20], [-7, -24], [-12, -19], [-20, -23], [-27, -17], [-34, -21], [-44, -14]], [[0, -20], [6, -26], [13, -21], [21, -27], [29, -19], [36, -24], [45, -17]], [[0, -20], [-4, -12], [2, -6], [-2, 0]], [[0, -20], [3, -32], [-3, -41], [4, -50], [-1, -60]], [[-20, -23], [-24, -31], [-33, -34]], [[21, -27], [26, -35], [35, -37]]];
  function rachado(x, y, k) { for (const luz of [0, 1]) for (const l of RACHAS) { const n = (l.length - 1) * k; for (let i = 0; i < n; i++) { const [a, b] = l[i], [c, d] = l[i + 1], f = Math.min(1, n - i), m = Math.max(abs(c - a), abs(d - b)); for (let q = 0; q <= m * f; q++) { const X = x + a + (c - a) * q / m, Y = y + b + (d - b) * q / m; if (luz) ponto(X, Y, '#dffffb'); else xy(X - 1, Y - 1, 3, 3, '#0f6d84'); } } } }
  const planalto = (x, y) => { oval(x, y, 35, 10, '#3d2852'); oval(x, y - 2, 34, 9, '#97749a'); oval(x, y - 4, 32, 8, '#4b3d68'); };

  // ==================== O jogador ====================
  // x = meio, y = chão. p: { anda, salto, lado (-1, 0 ou 1), cara, estica (cresce ou amassa) }
  function jogador(x, y, t, p) {
    x = R(x); y = R(y); const anda = p.anda, b = anda ? abs(sen(t / 58)) * 4 : Math.max(0, sen(t / 298)) * .9, e = R(p.estica || 0), l = -R((p.estica || 0) / 2), dir = p.lado || 0, k = p.salto || 0;
    oval(x, y, Math.max(6, 12 - R(k / 6)), 3, '#15283766'); y -= R(b + k);
    for (const i of [-1, 1]) { const u = anda ? R(1.8 * sen(t / 62) * i) : 0; chanfro(x + 5 * i - 4, y - 5 + u, 8, 6, 1, '#302032'); xy(x + 5 * i - 3, y - 4 + u, 5, 3, '#ae5227'); xy(x + 5 * i - 3, y - 4 + u, 5, 1, '#f38b2f'); }
    const s = dir < 0 ? 1 : -1, voa = anda ? 2 : 1; for (let j = 0; j < 13; j++) { const a = x + s * (6 + j), y0 = y - 9 - (anda ? R(j * .25) : 0) + R(1.4 * voa * sen(j * .34 - t / (anda ? 90 : 210))); xy(a, y0, 1, 6, '#521c35'); xy(a, y0 + 1, 1, 3, '#ee4239'); ponto(a, y0 + 1, '#ff9460'); }
    chanfro(x - 10, y - 10, 21, 8, 2, '#342136'); xy(x - 9, y - 8, 19, 4, '#c8213b'); xy(x - 8, y - 7, 16, 2, '#ff4f32');
    // um bloco do tabuleiro, com luz no canto de cima
    chanfro(x - 12 - l, y - 27 - e, 25 + l * 2, 22 + e, 3, '#322137'); chanfro(x - 10 - l, y - 25 - e, 21 + l * 2, 19 + e, 1, '#ce5b14'); chanfro(x - 10 - l, y - 25 - e, 21 + l * 2, 17 + e, 1, '#ffae19'); chanfro(x - 9 - l, y - 24 - e, 18 + l * 2, 15 + e, 1, '#ffdb36');
    xy(x - 9 - l, y - 25 - e, 18 + l * 2, 2, '#fffb9e'); xy(x - 10 - l, y - 24 - e, 2, 14 + e, '#ffe485'); xy(x - 8 - l, y - 22 - e, 4, 2, '#fffadd'); xy(x - 8 - l, y - 20 - e, 2, 2, '#fffcd9'); xy(x + 10 + l, y - 23 - e, 1, 12 + e, '#fa8c17');
    const pisca = p.cara === 'pisca' || (!p.cara && !p.parado && t % 3640 > 3500);
    for (const q of [-1, 1]) { const a = x + q * 5 + dir * 2, c = y - 18 - R(e * .6);
      if (p.cara === 'feliz') { xy(a - 2, c + 2, 4, 2, '#361c32'); xy(a - 1, c + 1, 2, 1, '#361c32'); } else { xy(a - 1, pisca ? c + 5 : c, 3, pisca ? 1 : p.cara === 'susto' ? 7 : 6, '#342031'); if (!pisca) ponto(a - 1, c, '#fffdeb'); }
      xy(x + 7 * q - 1, y - 12, 3, 2, '#ff8f29'); }
  }

  // ==================== A ponte ====================
  // Cada linha que a última jogada limpou é uma faixa, da margem do jogador até a outra. Mais linhas, ponte mais larga
  const LARGURA = [22, 24, 28, 32, 36];
  function tabuas(c, faixas) {   // onde cai cada bloco: [{ i: tábua, f: faixa, x, y, w, h, cor }]
    const n = faixas[0].length, L = LARGURA[Math.min(4, faixas.length)], w = L / faixas.length, out = [];
    for (let i = 0; i < n; i++) { const k = (i + .5) / n, X = vai(c.de[0], c.ate[0], k), Y = vai(c.de[1] - 1, c.ate[1] + 3, k); faixas.forEach((l, f) => { const a = R(X - L / 2 + f * w), b = R(X - L / 2 + (f + 1) * w); out.push({ i, f, x: a, y: R(Y) - 2, w: b - a - 1, h: 5, cor: CORES[l[i]] || AMARELO }); }); }
    return out;
  }
  // P: { c: o cruzamento, l: tabuas(), prontas: quantas já caíram, afunda: [quanto cada uma cede], brilho: 0 a 1 }
  function ponte(P) {
    const { c, l } = P, n = l[l.length - 1].i + 1, L = l[l.length - 1].x + l[l.length - 1].w - l.find(q => q.i === l[l.length - 1].i).x, m = L / 2 + 1, feita = P.prontas >= n;
    if (P.prontas > 0) for (const q of l) if (q.i < P.prontas) xy(q.x - 1, q.y + 5, q.w + 3, 4, '#0f3f5e8c');   // a sombra na água
    for (let i = Math.min(n, P.prontas) - 1; i >= 0; i--) for (const q of l) if (q.i === i) { const y = q.y + R((P.afunda && P.afunda[i]) || 0); bloco(q.x, y, q.w, q.h, q.cor); xy(q.x + 2, y + 1, Math.min(3, q.w - 3), 1, claro(q.cor, .85)); }
    if (feita) for (const s of [-1, 1]) for (let i = 0; i <= 44; i++) { const f = i / 44, x = vai(c.de[0], c.ate[0], f) + s * (m + 2), y = vai(c.de[1], c.ate[1], f) - 6 + R(3 * sen(f * Math.PI)); ponto(x, y + 1, '#4a2a33'); ponto(x, y, '#ffe9a8'); if (i % 11 === 5) { xy(x - 1, y, 2, 5, '#5e3428'); ponto(x - 1, y, '#fff3c0'); } }
    if (P.clarao > 0) { g.globalAlpha = P.clarao * .75; for (const q of l) xy(q.x, q.y, q.w, q.h, '#ffffff'); g.globalAlpha = 1; }   // com movimento reduzido ela acende inteira, sem nada correndo
    if (P.brilho > 0) { const v = P.brilho; for (const q of l) { const f = 1 - abs(q.i / n - (1.3 - v * 1.6)) * 5; if (f > 0) { g.globalAlpha = Math.min(.85, f); xy(q.x, q.y, q.w, q.h, '#ffffff'); g.globalAlpha = 1; } } }
  }

  // ==================== Caminhos ====================
  // por onde o jogador já passou: blocos verdes encaixados na estrada
  function pegadas(pts, c, ate = 1) { for (let i = 11; i < pts.length * ate - 9; i += 11) { const [x, y] = pts[i]; if (c && i / pts.length > c.ini - .03 && i / pts.length < c.fim + .03) continue; carimbo(x - 2, y - 2, VERDE, 5); } }
  // o caminho que está escolhido agora: pedras claras, com uma estrela andando na frente
  function aceso(pts, c, t, parado) {
    const naPonte = f => c && f > c.ini - .03 && f < c.fim + .03; for (let i = 5; i < pts.length - 4; i += 5) if (!naPonte(i / pts.length)) oval(...pts[i], 3, 2, '#ffffa154');
    for (let i = 12; i < pts.length - 8; i += 12) if (!naPonte(i / pts.length)) { const [x, y] = pts[i]; oval(x, y, 3, 3, '#a85328'); oval(x, y - 1, 2, 2, '#fffce4'); }
    if (!parado) { const [a, b] = pts[Math.min(pts.length - 1, Math.floor(t % 1500 / 1500 * pts.length))]; halo(a, b, 13, '#fff995bd'); estrela(a, b - 2, '#ffff98', 2); }
  }

  // ==================== Névoa ====================
  // Uma textura de montinhos que se repete, passada duas vezes em velocidades diferentes. Quanto mais longe da frente, mais fechada:
  // as formas e as luzes continuam aparecendo, só as cores é que somem
  const NT = 256, NIVEIS = 6, FORCA = [0, .3, .5, .64, .74, .81];
  let tex = null; function nuvens() {
    if (tex) return tex; const d = dado(9), z = new Float32Array(NT * NT), tom = new Uint8Array(NT * NT);
    for (let i = 0; i < 330; i++) { const r = 6 + d() * d() * 27, ry = r * .6, cx = d() * NT, cy = d() * NT, h = .3 + d() * .7; for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(r); x <= r; x++) { const q = x * x / (r * r) + y * y / (ry * ry); if (q >= 1) continue; const v = h * Math.sqrt(1 - q), k = ((R(cy + y) & 255) << 8) | (R(cx + x) & 255); if (v > z[k]) { z[k] = v; tom[k] = q > .42 && y + x * .25 < -ry * .3 ? 2 : y > ry * .42 ? 0 : 1; } } }
    return (tex = { alt: Uint8Array.from(z, v => entre(v) * 255), tom });
  }
  function criaNevoa() {
    let cores = null, ALTO = 0; const doMundo = M => { ALTO = M.alto; cores = new Uint32Array(ALTO * 3 * NIVEIS); for (let y = 0; y < ALTO; y++) { const c = escala(M.corDe(y), M.nevoa); [mix(c, '#0e1a36', .26), c, mix(c, '#dff3f2', .3)].forEach((k, j) => { const n = numero(k) & 0xffffff; for (let i = 0; i < NIVEIS; i++) cores[y * 3 * NIVEIS + j * NIVEIS + i] = (n | R(FORCA[i] * 255) << 24) >>> 0; }); } N.feito = -1e9; };
    // ilha: { x, y, rx, ry, f }, um pedaço de névoa que fica parado mesmo com o céu limpo em volta. f: de 1 a 0, o quanto ela ainda está lá
    const N = { mundo: doMundo, frente: 0, rampa: 135, sopro: 0, ilha: null, F: null, y0: 0, feito: -1e9,
      em: y => entre((N.frente - y) / N.rampa),   // o quanto está fechada numa altura
      pinta(W, H, cam, cx, t, ja) {
        const h = H + 48; if (!N.F || N.F.w !== W || N.F.h !== h) { N.F = folha(W, h); N.im = N.F.g.createImageData(W, h); N.px = new Uint32Array(N.im.data.buffer); ja = true; }
        if (!ja && t - N.feito < 75 && abs(cam - 24 - N.y0) < 22) return; N.feito = t; N.y0 = cam - 24;
        const { alt, tom } = nuvens(), px = N.px, a1 = t * .0052, a2 = -t * .0034, b1 = sen(t / 5200) * 5, meio = cx, S = N.sopro, I = N.ilha && N.ilha.f > 0 ? N.ilha : null; px.fill(0);
        for (let j = 0; j < h; j++) {
          const y = N.y0 + j; if (y < 0 || y >= ALTO) continue; const v = (N.frente - y) / N.rampa, di = I ? (y - I.y) / I.ry : 9, naIlha = di > -1.3 && di < 1.3; if (v < -.32 && !naIlha) { if (!I || di >= 1.3) break; continue; }   // daqui pra baixo o céu está limpo
          const l1 = ((R(y + b1) & 255) << 8), l2 = ((R(y * 1.15 + 97) & 255) << 8), T0 = y * 3 * NIVEIS, o = j * W;
          for (let x = 0; x < W; x++) {
            const u = x - meio, ab = S ? (u < 0 ? -S : S) : 0, k1 = l1 | (R(u - ab + a1) & 255), k2 = l2 | (R(u * .85 - ab * .6 + a2 + 60) & 255), h1 = alt[k1], h2 = alt[k2], topo = h1 > h2 ? h1 : h2;
            let V = v; if (naIlha) { const dx = (u + MEIO - I.x) / I.rx, p = (I.f * 1.18 - Math.sqrt(dx * dx + di * di)) * 1.2; if (p > V) V = p; }
            const q = V * 1.5 + (topo / 255 - .62) * .62; if (q <= 0) continue; const n = q >= 1 ? NIVEIS - 1 : 1 + ((q * (NIVEIS - 1)) | 0); px[o + x] = cores[T0 + tom[h1 > h2 ? k1 : k2] * NIVEIS + (n > NIVEIS - 1 ? NIVEIS - 1 : n)];
          }
        }
        N.F.g.putImageData(N.im, 0, 0);
      } };
    return N;
  }

  // ==================== Lugares ====================
  // Um por tipo de encontro. alto e largo: o tamanho, pra seta e pro toque. pe: onde o jogador fica, contado do chão do lugar.
  // desenha: o lugar. brilha: o que atravessa a névoa. Um tipo novo sem desenho próprio aparece como uma fase comum
  // n: { id, modo ('vivo', 'feito', 'perdido'), foco, comigo (o jogador está nele), bandeira (0 a 1), cara e pula do Bob, chefe, ... }
  const fase = elite => ({
    alto: 36, largo: 46, pe: [0, -2],
    desenha(x, y, n, t) {
      if (n.comigo) { base(x, y, OURO); halo(x, y - 12, 34, '#fff5c261'); } else if (n.modo === 'feito') { base(x, y, MENTA); bandeira(x - 7, y - 3, t, n.bandeira); }
      else { if (n.modo === 'perdido') g.globalAlpha = .7; emblema(x, y, elite, t, n.foco, n.modo === 'perdido'); g.globalAlpha = 1; if (elite && n.modo !== 'perdido') moedas(x + 19, y + 6, t); }
    },
    brilha(x, y, n, t, f) {
      if (n.modo !== 'vivo' || n.comigo || f < .05) return; const s = 24 + sen(t / 500 + x) * 2, c = elite ? '#ff5a3c' : '#4fb8ff';
      halo(x, y - 10, s, c + '8c'); g.globalAlpha = .5 * Math.min(1, f * 1.6); pecaDoLugar(x, y - 6 - R(sen(t * .003 + x) * 1.6), elite, elite ? VERMELHO : AZUL); g.globalAlpha = 1;
    },
  });
  const LUGARES = {
    fase: fase(false), elite: fase(true),
    // uma construção da Cidade: a miniatura do tabuleiro em cima da base. n.maquete: { casas, pid }, posta por tela.js
    predio: {
      alto: 46, largo: 52, pe: [0, 6],
      desenha(x, y, n, t) {
        const m = n.maquete, morto = n.modo === 'perdido', feito = n.modo === 'feito', p = morto ? APAGADO : n.comigo ? OURO : feito ? MENTA : ['#4b2f4a', '#a8746b', '#f0b983', '#fff0c4']; if (!morto && !feito) halo(x, y - 18, n.foco ? 40 : 28, n.foco ? '#fff0ae8c' : '#fef7c54a'); base(x, y, p);
        if (feito) return bandeira(x - 7, y - 3, t, n.bandeira); if (m) maquete(x, y - 3 - (morto ? 0 : R(sen(t * .0022 + x) * 1.2)), m.casas, m.pid, 5, morto, m.torta, m.cristal); else emblema(x, y, false, t, n.foco, morto);
      },
      brilha(x, y, n, t, f) { if (n.modo !== 'vivo' || n.comigo || f < .05) return; halo(x, y - 16, 26 + sen(t / 500 + x) * 2, '#ffb36b7a'); if (n.maquete) { g.globalAlpha = .55 * Math.min(1, f * 1.6); maquete(x, y - 3, n.maquete.casas, n.maquete.pid, 5, false, n.maquete.torta); g.globalAlpha = 1; } },
    },
    // só aparece depois que o Guardião cai. n.escada: { cores, feitos }
    subida: {
      alto: 66, largo: 48, pe: [0, 12],
      desenha(x, y, n, t) { if (n.escada && n.escada.feitos) escada(x, y, t, n.escada); },
      brilha(x, y, n) { if (n.escada && n.escada.feitos > 7) halo(x, y - 34, 40, '#fff3c45a'); },
    },
    loja: {
      alto: 54, largo: 62, pe: [0, 23],
      desenha(x, y, n, t) { barraca(x, y - 10, t, n); },
      brilha(x, y, n, t, f) { y -= 10; for (const k of [-1, 1]) { halo(x + k * 27, y - 16, 8 + f * 7, f > .1 ? '#ffb02e90' : '#ffa5105e'); if (f > .1) { xy(x + k * 27 - 1, y - 18, 2, 4, '#fff489'); } } if (n.cara && f > .1) { halo(x, y - 16, 24 + sen(t / 400) * 1.5, '#ffbb4a55'); } },
    },
    forja: {
      alto: 54, largo: 62, pe: [0, 20],
      desenha(x, y, n, t) { if (n.modo === 'perdido') g.globalAlpha = .42; forja(x, y, t, n); g.globalAlpha = 1; },
      brilha(x, y, n, t, f) { if (n.modo !== 'vivo') return; halo(x - 7, y - 10, 30 + f * 8, '#ff8a2b' + (f > .1 ? '78' : '60')); if (f > .3) { xy(x - 12, y - 9, 10, 6, '#ff8a2b'); xy(x - 10, y - 7, 6, 4, '#ffd35a'); } },
    },
    bau: {
      alto: 46, largo: 62, pe: [0, 20],
      desenha(x, y, n, t) { if (n.modo === 'perdido') g.globalAlpha = .42; bau(x, y, t, n); g.globalAlpha = 1; },
      brilha(x, y, n, t, f) { if (n.modo !== 'vivo') return; halo(x, y - 20, 26 + f * 8, '#3fe0d0' + (f > .1 ? '78' : '55')); if (f > .3) losango(x, y - 20, '#2fe0d2'); },
    },
    // o baú pequeno do outro lado da ponte abandonada. A ponte e a névoa que a esconde são da obra (farol/cenas.js). baixo: o toque também pega a ponte
    ponte: {
      alto: 20, largo: 34, baixo: 32, pe: [-24, 6],
      desenha(x, y, n, t) { const viva = n.modo === 'vivo' && !n.aberto; if (viva) halo(x, y - 8, 25 + sen(t / 520) * 1.5, '#3fe0d078'); root.FarolArte.bau(xy, x, y, { aberto: n.aberto, apagado: n.modo === 'perdido' }); },   // a luz fica atrás dele: na clareira do Farol não tem névoa pra atravessar
      brilha(x, y, n, t) { if (n.modo === 'vivo' && !n.aberto && t % 2600 < 420) estrela(x + 9, y - 15, '#dffffb', t % 2600 < 210 ? 1 : 2); },
    },
    // fechado e apagado atrás do chefe; aceso e aberto depois. n.portao: { cores, acesos, abre, brilho }
    portao: {
      alto: 44, largo: 60, pe: [0, 5],
      desenha(x, y, n, t) { portao(x, y, t, n.portao || { cores: [AMARELO], acesos: 0, abre: 0 }); },
      brilha(x, y, n) { const o = n.portao; if (o && o.abre > 0) { halo(x, y - 20, 34, '#3fe0d0' + ('0' + R(110 * o.abre).toString(16)).slice(-2)); } },
    },
    chefe: {
      alto: 62, largo: 78, pe: [20, 37],
      desenha(x, y, n, t) { if (n.chefe !== 'carregador') planalto(x, y); if (n.vencido && n.chefe === 'carregador') gigante(x, y + 14, t, { ...n, pouso: n.pouso == null ? 1 : n.pouso, acordado: true }); else if (n.vencido) bandeira(x - (n.aoLado ? 32 : 9), y + 3, t, n.bandeira); else if (n.chefe === 'guardiao') golem(x, y + 1, t, n); else if (n.chefe === 'carregador') gigante(x, y + 14, t, n); else cranio(x, y + 1, n.chefe, t, n); if (n.comigo) { base(x + 20, y + 39, n.vencido ? MENTA : OURO); halo(x + 20, y + 20, 28, '#fff46770'); } },
      brilha(x, y, n, t, f) {
        if (n.vencido || f < .05) return; const Q = CHEFES[n.chefe] || CHEFES.ninguem; if (n.chefe === 'carregador') return halo(x, y - 40, 52, '#fff0b46a'); halo(x, y - 26, 44 + R(sen(t / 420) * 2), Q.cor + '59'); if (!n.acordado || (!n.parado && t % 4300 < 110)) return;
        g.globalAlpha = Math.min(1, f * 1.5); olhos(x, y - 32, Q.olho, 13, 1); g.globalAlpha = 1;
      },
    },
  };
  // dois olhos brilhando no escuro: separa = distância do meio até cada um
  // a sombra do chefe na névoa: só a forma, um pouco mais escura que o ar, e os olhos acesos
  const SOMBRA = 6; function sombra(x, y, quem) { const l = quem === 'guardiao' ? GOLEM : quem === 'carregador' ? GIGANTE : CRANIO, s = quem === 'guardiao' || quem === 'carregador' ? 5 : SOMBRA; l.forEach((f, j) => [...f].forEach((ch, i) => { if (ch !== '.') xy(x + (i - f.length / 2) * s, y + (j - 3) * s, s, s, '#1b1c45'); })); }
  function olhos(x, y, cor, separa, grande) { for (const s of [-1, 1]) { const X = R(x + s * separa); halo(X, y, 13, cor + '8a'); if (grande) { xy(X - 4, y - 1, 8, 4, cor); xy(X - 3, y - 2, 6, 6, cor); xy(X - 1, y - 1, 2, 4, '#0b0716'); for (let q = -4; q < 5; q++) xy(X + q, y - 3, 1, 1 + R((4 - q * s) / 3), '#1a1236'); } else { xy(X - 3, y, 6, 2, cor); xy(X - 2, y - 1, 5, 4, cor); xy(X, y, 1, 3, '#0b0716'); for (let q = -3; q < 4; q++) xy(X + q, y - 2, 1, 1 + R((3 - q * s) / 3), '#221a48'); } } }
  const lugar = t => LUGARES[t] || LUGARES.fase;

  // ==================== O quadro ====================
  // farol: a obra da pessoa, se a região tem uma: chao, meio, recorta e frente pintam cada camada dela na hora certa
  // V: { ctx, W, H, cam, cx, M: o mundo de vale.js, nos (de cima pra baixo), pontes, andados: [chaves], aceso: chave, eu, sel, po, N: névoa, espreita, reduz }
  function pinta(V, t) {
    g = V.ctx; papel(g); const { M, W, H, cam, cx, N, eu } = V, t0 = V.reduz ? 0 : t, dx = cx - MEIO, vejo = (y, m = 40) => y > cam - m && y < cam + H + m;
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(M.c, M.ox - dx, cam, W, H, 0, 0, W, H); g.setTransform(1, 0, 0, 1, dx, -cam);
    // água
    if (!V.reduz) for (const [x, y, f] of M.brilhos) if (vejo(y, 4)) { const a = sen(t0 / 540 + f); if (a > -.1) xy(x + sen(t0 / 1850 + f) * 4, y, R(a * 5) + 1, 1, '#c6fff2'); }
    for (const [x, y, w] of M.quedas) if (vejo(y)) { for (let i = 0; i < 8; i++) xy(x + ((i * 7) % w), y - 23 + R((t0 / 79 + i * 5.67) % 20), 1, 3, '#e4fff9'); for (let i = 0; i < 5; i++) oval(x + i * w / 5, y - R(sen(i + t0 / 240)), 3, 1, '#c5fffa'); }
    if (V.farol) V.farol.chao(g, t0);
    for (const P of V.pontes) ponte(P);
    for (const [k, ate] of V.andados) pegadas(M.trilhas[k], M.cruza[k], ate);
    if (V.aceso) aceso(M.trilhas[V.aceso], M.cruza[V.aceso], t0, V.reduz);
    for (const v of V.nos) if (vejo(v.y, 80)) lugar(v.no.tipo).desenha(v.x, v.y, v, t0);
    if (eu.vis) jogador(eu.x, eu.y, t0, eu);
    if (M.frente && vejo(M.frente.y + 40, 60)) { g.drawImage(M.frente.c, -M.ox, M.frente.y); portao(M.porta[0], M.porta[1], t0, V.porta); halo(M.porta[0], M.porta[1] - 20, 34, '#3fe0d06e'); }
    for (const p of V.po) xy(p.x, p.y, p.t > p.vida * .7 ? Math.max(1, p.s - 1) : p.s, p.t > p.vida * .7 ? Math.max(1, p.s - 1) : p.s, p.c);

    if (V.farol) V.farol.meio(g, t0);
    // névoa, e por cima dela só o que tem luz própria. Onde a luz do Farol bate, ela não entra
    N.ilha = V.farol ? V.farol.ilha() : null;
    if (N.frente > cam - 50 || (N.ilha && N.ilha.f > 0 && vejo(N.ilha.y, 60))) { N.pinta(W, H, cam, cx, t0, V.sopra); if (V.farol) V.farol.fura(N, dx); g.save(); if (V.farol) V.farol.recorta(g); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(N.F.c, 0, N.y0 - cam); g.restore(); }
    for (const [x, y] of M.lampioes) if (vejo(y)) { const f = N.em(y); halo(x, y, 10 + f * 5 + sen(t0 / 460 + x) * 1.4, f > .1 ? '#ffbb377a' : '#ffbb3766'); if (f > .1) xy(x - 1, y - 1, 3, 3, '#ffe98a'); }
    for (const [x, y, k] of M.brasas) if (vejo(y) && !V.reduz) { const f = (t0 / 1700 + k) % 1, a = N.em(y); if (a < .8) xy(x + sen(k * 5 + f * 5) * 3, y - f * 20, f < .6 ? 2 : 1, f < .6 ? 2 : 1, f < .35 ? '#ffd27a' : f < .7 ? '#ff7a3d' : '#a8364a'); }
    if (!V.reduz) for (const [x, y, k] of M.faiscas) if (vejo(y, 6) && sen(k * 3 + t0 / 630) > .51) { const q = x + 4 * Math.cos(k + t0 / 1860), r = y + 3 * sen(k + t0 / 740); ponto(q, r, '#fff6a4'); if (k > 5) halo(q, r, 4, '#ffe23c70'); }
    for (const v of V.nos) if (vejo(v.y, 80) && lugar(v.no.tipo).brilha) lugar(v.no.tipo).brilha(v.x, v.y, v, t0, N.em(v.y));

    if (V.farol) V.farol.frente(g, t0);
    if (V.clarao > 0) { g.globalAlpha = V.clarao; xy(cx * -1 + MEIO - 4, cam, W + 8, H, '#eafffb'); g.globalAlpha = 1; }
    // pra onde dá pra ir, e quem está escolhido
    const pulo = V.reduz ? 0 : R(sen(t0 / 246) * 1.6); for (const v of V.nos) if (v.seta && vejo(v.y, 90)) seta(v.x + (v.chefe === 'carregador' ? 20 : 0), v.y - (v.chefe === 'guardiao' ? 82 : v.chefe === 'carregador' ? -8 : lugar(v.no.tipo).alto) - 4 + pulo, V.sel === v.id ? '#ffe27a' : '#fffdf0');
    if (eu.vis && eu.seta) seta(eu.x, eu.y - 34 + pulo);
    // o chefe espia de longe, no alto da tela, até você chegar perto
    if (V.espreita > .02) { const Q = CHEFES[V.chefe] || CHEFES.ninguem; const X = MEIO + V.espiaX, Y = cam + V.espiaY + R(sen(t0 / 1300)); g.globalAlpha = V.espreita * .42; sombra(X, Y, V.chefe); if (V.reduz || t0 % 5100 > 150) { g.globalAlpha = V.espreita; olhos(X, Y - 3, Q.olho, 9, 0); } g.globalAlpha = 1; }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  root.Cena = { maquete, gigante, degrau, pinta, criaNevoa, tabuas, lugar, cristalDoArco, pecasDaArmadura, joia, CHEFES, bobDe, jogador, cranio, barraca, base, emblema, usa(ctx) { g = ctx; papel(ctx); } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
