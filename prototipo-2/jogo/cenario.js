// ---------- O cenário do treino: a prensa vista de frente. O tabuleiro é a mesa dela, a mão vem pela esteira ----------
// Usa os mesmos pontos de desenho da abertura, então o corte da história pro treino não muda de estilo.
// Em cima, atrás da viga, ficam o galpão, o Seu Osmar e o Bob.
const Cenario = (() => {
  const { mix, tela, R, acaso, sorte, liso, entre, tons, veu, luz, disco, poe, zebra, memo } = Px, calmo = Cinema.calmo;
  const FERRO = '#9a6a48', ACO = '#2c484e', LN = '#0d181b';
  let fundo, fk, gente, gk, L = null, galpao = null, cam = null, lampadas = [], humor = 'normal', humorAte = 0, bob = 'olha', bobAte = 0, pulo = -9, forca = 0, anda = 0, andaAte = -9, falando = 0, poeira = [], agora = 0;

  // ---- o mapa da tela, em pontos do desenho: galpão, viga, painel, mesa (o tabuleiro) e esteira (a mão).
  // S é quanto cada ponto ocupa na tela. N é o lado de cada casa. O tabuleiro fica do maior tamanho que cabe, e o que sobra é do galpão
  // e: letra e painel crescem na janela grande do computador. k: 0 é a tela baixa (o navegador do celular com as barras dele), 1 é a alta
  const TRILHO = 4, VIGA = 13;
  function mapa(w, h, licoes = 5) {
    const d = devicePixelRatio || 1, S = Math.max(1, Math.floor(Math.min(w / 160, h / 214) * d + .01)) / d, W = Math.ceil(w / S), H = Math.ceil(h / S), pt = v => Math.round(v / S), e = Math.max(1, Math.min(1.35, w / 440)), k = Math.max(-.35, Math.min(1, (h - 640) / 172)), lado = n => 8 * n + 7 + TRILHO * 2, casa = (a, b) => Math.max(9, Math.min(26, Math.floor(56 / S), Math.floor((Math.min(a, b) - 7 - TRILHO * 2) / 8))), base = { S, W, H, licoes, B: TRILHO };
    if (w > h * 1.1) { // celular deitado: o tabuleiro vai pra direita, o resto se empilha na esquerda
      const N = casa(H - 10, W * .55), m = lado(N), wl = W - m - 12, a = pt(76), b = pt(80), c = Math.max(pt(70), H - VIGA - a - b - 14); return gentes(Object.assign(base, { deitado: true, letra: .82, N, cena: { x: 0, y: 0, w: wl, h: c }, viga: { x: 0, y: c, w: wl, h: VIGA }, painel: { x: 5, y: c + VIGA + 4, w: wl - 10, h: a }, mao: { x: 0, y: H - b - 5, w: wl, h: b }, mesa: { x: W - m - 5, y: Math.round((H - m) / 2), w: m, h: m } }), 46);
    }
    const painel = pt((76 + 20 * k) * e), mao = pt((80 + 32 * k) * e), pe = 5, sobra = H - VIGA - painel - mao - pe - 14, N = casa(W - 10, sobra - pt(80 + 34 * k)), m = lado(N), folga = Math.max(0, sobra - m - pt(270 * e)), c = sobra - m - folga, x = Math.round((W - m) / 2), y1 = c + VIGA + 4 + Math.round(folga * .25), y2 = y1 + painel + 5 + Math.round(folga * .25);
    return gentes(Object.assign(base, { letra: painel * S / 96, N, cena: { x: 0, y: 0, w: W, h: c }, viga: { x: 0, y: c, w: W, h: VIGA }, painel: { x: x - 1, y: y1, w: m + 2, h: painel }, mesa: { x, y: y2, w: m, h: m }, mao: { x: 0, y: H - mao - pe, w: W, h: mao } }), k < .35 ? 45 : 60);
  }
  // onde ficam o Seu Osmar, o Bob e o balão, que começa embaixo dos botões (acima: até onde eles vão). Sem altura pro balão e pro Bob, o Bob sai
  function gentes(r, acima) { const c = r.cena, topo = Math.max(3, Math.min(16, Math.round((c.h - 52) * .4))), pt = v => Math.round(v / r.S); r.osmar = { x: Math.round(Math.max(27, Math.min(40, c.w * .19))), y: topo + 102 }; r.temBob = c.h >= pt(acima + 66) + 34 && c.w > 120; r.bob = { x: c.w - 24 }; const y = pt(acima), x = r.osmar.x + 21; r.balao = { x, y, w: c.w - x - pt(10), h: c.h - y - (r.temBob ? 34 : 0) }; return r; }

  // ---- L é o mapa em uso. Quem mede é o jogo
  function monta(cvFundo, cvGente) { fundo = cvFundo; gente = cvGente; fk = fundo.getContext('2d'); gk = gente.getContext('2d'); }
  function mede(l) {
    L = l; for (const c of [fundo, gente]) { c.width = L.W; c.height = L.H; c.style.width = L.W * L.S + 'px'; c.style.height = L.H * L.S + 'px'; } fk.imageSmoothingEnabled = gk.imageSmoothingEnabled = false; galpao = null; pintaFundo();
  }

  const rebite = (g, x, y, cor) => { R(g, x, y, 2, 2, mix(cor, '#000000', .5)); R(g, x, y, 1, 1, mix(cor, '#ffffff', .5)); };
  // chapa de aço com luz de cima, junta e um pouco de sujeira
  function chapa(g, x, y, w, h, cor, semente = 0) { tons(g, x, y, w, h, [mix(cor, '#000000', .34), mix(cor, '#000000', .18), cor, mix(cor, '#ffffff', .10)], (i, j) => 2.1 - j / Math.max(60, h) * 1.2 + (acaso((x + i) >> 2, (y + j) >> 1, semente) - .5) * .5 + (j === 0 ? 1 : 0)); }
  // peça de ferro velho: a mesma cor da prensa da abertura
  function ferro(g, x, y, w, h, emPe) { R(g, x, y, w, h, FERRO); if (emPe) { R(g, x, y, 1, h, '#dba86f'); R(g, x + w - 2, y, 2, h, '#6b4730'); } else { R(g, x, y, w, 1, '#f0cf98'); R(g, x, y + 1, w, 1, '#b98455'); R(g, x, y + h - 2, w, 1, '#6b4730'); R(g, x, y + h - 1, w, 1, '#3f271d'); } const n = Math.round(w * h / 60); for (let i = 0; i < n; i++) { const a = x + 1 + acaso(i, x, 31) * (w - 3), b = y + 2 + acaso(i, y, 32) * (h - 5); R(g, a, b, 1 + acaso(i, 1, 33) * 2, 1, acaso(i, 2, 34) > .5 ? '#7a5038' : '#b47c50'); } }

  function pintaFundo() {
    const g = fk, { W, H, cena, viga, painel, mesa, mao } = L, q = sorte(12); g.clearRect(0, 0, W, H); R(g, 0, 0, W, H, LN);
    // o galpão atrás, com as três primeiras fileiras de luz acesas: é o que a abertura deixou
    { const h = cena.h + 6, luzes = [1, 1, .9, .7, .3, 0], v = Galpao.vista(cena.w, h, { X: -1.4, Y: 4.8, Z: 2.4, f: Math.max(70, Math.min(150, cena.w * .55)), hy: Math.round(h * .60), luzes, semPatio: 1 }); galpao = v; cam = v.cam; poe(g, v, cena.x, cena.y); poe(g, veu(cena.w, h, '#0d0a12', (x, y) => .22 + Math.pow(y / h, 2) * .34 + Math.max(0, Math.abs(x / cena.w - .5) - .3) * .5, 9), cena.x, cena.y); }
    // o corpo da máquina: aço no meio, colunas de ferro dos lados
    chapa(g, viga.x, viga.y, viga.w, H - viga.y, ACO, 2); if (L.deitado) { chapa(g, viga.w, 0, W - viga.w, H, ACO, 3); ferro(g, viga.w, 0, 3, H, true); } for (let y = viga.y + 40; y < mao.y; y += 46) { R(g, viga.x, y, viga.w, 1, '#1d3238'); R(g, viga.x, y + 1, viga.w, 1, '#3d5f66'); }
    const cl = L.deitado ? 4 : Math.max(4, mesa.x - viga.x - 2); for (const x of [viga.x, viga.x + viga.w - cl]) { ferro(g, x, viga.y, cl, mao.y - viga.y + 4, true); for (let y = viga.y + viga.h + 6; y < mao.y - 4; y += 22) rebite(g, x + (cl >> 1) - 1, y, FERRO); }
    // a viga de cima: ferro, faixa zebrada e as lâmpadas do treino
    R(g, viga.x, viga.y - 1, viga.w, 1, LN); ferro(g, viga.x, viga.y, viga.w, viga.h); zebra(g, viga.x, viga.y + 3, viga.w, viga.h - 7, 0, '#ffcb3d', '#1d1a1c', 10); R(g, viga.x, viga.y + viga.h, viga.w, 1, LN); for (let j = 0; j < 4; j++) R(g, viga.x, viga.y + viga.h + 1 + j, viga.w, 1, '#0b1416', .5 - j * .11);
    { const n = L.licoes, l = n * 8 + 5, x = viga.x + 5, y = viga.y + 1, h = viga.h - 3; R(g, x - 1, y - 1, l + 2, h + 2, LN); chapa(g, x, y, l, h, '#3f5a60', 4); R(g, x, y, l, 1, '#8fa3a8'); lampadas = Array.from({ length: n }, (_, i) => [x + 3 + i * 8, y + (h >> 1) - 2]); for (const [a, b] of lampadas) { R(g, a - 1, b - 1, 7, 7, LN); } }
    // o painel de controle, um rebaixo escuro onde ficam a meta e os mostradores
    { const { x, y, w, h } = painel; R(g, x - 1, y - 1, w + 2, h + 2, LN); chapa(g, x, y, w, h, '#1f343a', 6); R(g, x, y + h - 1, w, 1, '#3d5f66'); for (const [a, b] of [[x + 1, y + 1], [x + w - 3, y + 1], [x + 1, y + h - 3], [x + w - 3, y + h - 3]]) rebite(g, a, b, '#4b6a70'); }
    // a mesa da prensa em volta do tabuleiro: aço claro, trilho escuro e marca amarela nos cantos
    { const { x, y, w, h } = mesa; R(g, x - 2, y - 2, w + 4, h + 4, LN); R(g, x - 1, y - 1, w + 2, h + 2, '#5f787d'); R(g, x - 1, y - 1, w + 2, 1, '#a9bcc0'); R(g, x - 1, y - 1, 1, h + 2, '#8aa0a5'); R(g, x - 1, y + h, w + 2, 1, '#33484e'); R(g, x, y, w, h, '#101d21'); const c = 9; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = a ? x + w - c : x, Y = b ? y + h - 2 : y, V = a ? x + w - 2 : x, Z = b ? y + h - c : y; R(g, X, Y, c, 2, '#d8a530'); R(g, V, Z, 2, c, '#d8a530'); for (let i = 0; i < 4; i++) { R(g, X + q() * c, Y + q() * 2, 1, 1, '#5a4a26'); R(g, V + q() * 2, Z + q() * c, 1, 1, '#5a4a26'); } } R(g, x - 2, y + h + 2, w + 4, 2, '#0b1416', .5);
      // as 64 casas são pintadas aqui: quando um bloco pula ou cai, o cimento continua embaixo dele
      for (let k = 0; k < 64; k++) poe(g, Pecas.vaga((k * 7 + (k >> 3) * 5) % 4, L.N), x + L.B + (k % 8) * (L.N + 1), y + L.B + (k >> 3) * (L.N + 1)); }
    // a esteira: borracha entre dois trilhos, com rolo nas pontas
    { const { x, y, w, h } = mao; R(g, x, y - 1, w, 1, LN); ferro(g, x, y, w, 4); ferro(g, x, y + h - 4, w, 4); R(g, x, y + 4, w, h - 8, '#1b2326'); R(g, x, y + 4, w, 2, '#0e1416'); for (let i = 0; i < w; i += 12) { rebite(g, x + i + 4, y + 1, FERRO); rebite(g, x + i + 4, y + h - 3, FERRO); } if (y + h < H) { chapa(g, 0, y + h, W, H - y - h, '#1a2a2f', 8); zebra(g, 0, y + h + 2, W, 3, 0, '#6b5520', '#141a1c', 10); } }
  }

  // ================= gente, luz e esteira: o que se mexe =================
  // o que cada um faz. humor do Seu Osmar: 'normal', 'aponta', 'bom', 'ruim'. do Bob: 'olha', 'feliz', 'susto', 'triste'
  const osmar = (h, dura = 0) => { humor = h; humorAte = dura ? agora + dura : 0; }, cara = (c, dura = 0) => { bob = c; bobAte = dura ? agora + dura : 0; };
  // a prensa bateu: tudo pula, e cai poeira do teto
  function bate(f = 1) { pulo = agora; forca = f; if (!calmo) for (let i = 0; i < 8 + f * 5; i++) poeira.push([L.cena.x + Math.random() * L.cena.w, L.cena.y - Math.random() * 14, 26 + Math.random() * 50, agora]); }
  const esteira = s => { andaAte = agora + s; };
  const boca = v => { falando = v; };

  const LUZ = { apagada: ['#3a1f1c', '#5a2f29', '#241210'], agora: ['#ffcb3d', '#fff0b0', '#a5741a'], feita: ['#3fbf82', '#c8ffe0', '#1f6b49'] };
  function pinta(ts, passo) {
    const dt = Math.min(.1, Math.max(0, ts - agora)); agora = ts; if (!L) return; const g = gk, { W, H, cena, viga, mao, licoes } = L; if (humorAte && agora > humorAte) { humor = 'normal'; humorAte = 0; } if (bobAte && agora > bobAte) { bob = 'olha'; bobAte = 0; }
    g.clearRect(0, 0, W, viga.y + viga.h); const d = agora - pulo, sobe = !calmo && d < .22 ? Math.round(Math.sin(d / .22 * 3.14) * Math.min(4, 1 + forca)) : 0;
    g.save(); g.beginPath(); g.rect(cena.x, cena.y, cena.w, viga.y - cena.y); g.clip();
    // a esteira lá de trás levando fardo, os fachos e a poeira na luz
    g.save(); g.translate(cena.x, cena.y); g.globalAlpha = .55; Galpao.esteira(g, cam, galpao.luzes, agora, 1); g.globalAlpha = 1; Cinema.poeira(g, agora, 0, 0, cena.w, viga.y - cena.y, Math.round(cena.w / 9), '#ffe2a8', .5, 8); g.restore();
    poeira = poeira.filter(p => { const t = agora - p[3], y = p[1] + p[2] * t + 60 * t * t; if (y > viga.y) return false; R(g, p[0], y, 1, 2, '#d8b98a', .6); return true; });
    pessoa(g, sobe); if (L.temBob) cao(g, sobe); g.restore();
    // as lâmpadas da viga: verde é lição feita, amarela é a de agora
    lampadas.forEach(([x, y], i) => { const k = i < passo ? 'feita' : i === passo ? (Math.floor(agora * 2.4) % 2 || calmo ? 'agora' : 'apagada') : 'apagada', c = LUZ[k]; R(g, x, y, 5, 5, c[0]); R(g, x, y, 5, 1, c[1]); R(g, x + 1, y + 1, 1, 1, c[1]); R(g, x, y + 4, 5, 1, c[2]); R(g, x + 4, y, 1, 5, c[2]); if (k !== 'apagada') luz(g, x + 2, y + 2, 7, c[0], .5); });
    // a borracha da esteira: divisas que correm quando chega peça
    const vai = agora < andaAte; if (vai) anda += dt * 105; if (vai || !L.esteiraOk) { L.esteiraOk = !vai; const { x, y, w, h } = mao; g.clearRect(x, y + 4, w, h - 8); const p = 14, o = Math.floor(anda) % p; for (let i = -1; i <= w / p + 1; i++) { const X = x + i * p + p - o; for (let j = 0; j < h - 10; j++) { const k = Math.abs(j - (h - 10) / 2), xx = Math.round(X + k * .42); if (xx >= x && xx < x + w - 1) R(g, xx, y + 5 + j, 2, 1, '#2a363a'); } } }
  }

  // o Seu Osmar atrás da viga, da cintura pra cima. Ainda de capacete: ele só passa pro Bob depois do treino
  function pessoa(g, sobe) {
    const p = { olha: 1, boca: falando ? [0, 1, 2, 1, 0, 2][Math.floor(agora * 9) % 6] : 0, pisca: agora % 3.3 < .13 ? 1 : 0, semChave: 0 }, x = L.osmar.x, y = L.osmar.y - sobe, r = Math.sin(agora * 1.7) > .3 ? 1 : 0;
    if (humor === 'normal' && !falando && agora % 9 > 5.4) { p.olha = 0; p.desce = 1; } p.respira = r;
    if (humor === 'aponta') { p.mD = [66, 62 + (Math.floor(agora * 3) % 2)]; p.dD = 'baixo'; }
    if (humor === 'bom') { p.testa = 1; p.mD = [63, 57]; p.dD = 'polegar'; p.olha = 1; }
    if (humor === 'ruim') { p.testa = -1; p.mD = [63, 56]; p.dD = 'cima'; p.olha = 1; if (humorAte - agora > 1.2 && Math.floor(agora * 8) % 2) p.mD[0] += 2; }
    disco(g, x, viga(), 24, 3, '#0b0810', .5); Elenco.poeOsmar(g, x, y, p);
  }
  const viga = () => L.viga.y;
  // o Bob em cima da viga, de olho no tabuleiro
  function cao(g, sobe) {
    const { x } = L.bob, y = L.viga.y + 1, o = {}; let dy = sobe * 1.4; if (bob === 'olha') { o.vx = Math.floor(agora / 2.6) % 3 === 2 ? -1 : 0; o.vy = 1; if (agora % 2.9 < .12) o.olho = 'fecha'; if (Math.floor(agora / 2.6) % 3 === 2) o.vy = 0; } if (bob === 'feliz') { o.cara = 'feliz'; dy += Math.abs(Math.sin(agora * 11)) * 3; } if (bob === 'susto') { o.olho = 'susto'; o.vy = 1; if (agora - pulo < .12) o.estica = [.94, 1.08]; } if (bob === 'triste') o.cara = 'triste';
    disco(g, x, y - 1, 13, 1.6, '#120c0c', .5); Elenco.poeBob(g, x, y - Math.round(dy), o);
  }
  return { mapa, monta, mede, pinta, osmar, cara, bate, esteira, boca, ferro, get L() { return L; } };
})();
