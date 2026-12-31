// A paisagem do Vale das Peças: tudo que fica parado (céu, grama, rios, estradas, pedras, árvores, ruínas).
// É a arte da prévia vale-das-pecas.html, trazida quase inteira: a coluna do meio (224 × 710) nasce com os mesmos sorteios,
// então as árvores e as pedras estão nos lugares de lá. O que é novo aqui:
//   · o mundo se estende pros lados (telas largas) e pra baixo (o começo da viagem precisa de campo);
//   · no primeiro rio só existem os dois ancoradouros: a ponte é a jogada de quem vence (cena.js);
//   · a estrada do normal é florida e a do elite é queimada, rachada e cheia de espinhos.
// Medidas em pixels da arte, com x = 0 na esquerda da coluna da prévia.
(function (root) {
  'use strict';
  const T = root.Tinta, { R, entre, vai, mix, escala, numero, papel, folha, xy, ponto, oval, chanfro, estrela, ladrilho, halo, dado } = T;
  // O vale cresceu: com quatro fases antes do chefe, entraram MAIS linhas entre o primeiro trecho e a montanha.
  // corDe(y) diz de que altura do mundo antigo vem a cor de cada linha: assim o verde vira outono aos poucos, sem emenda
  const MAIS = 446, corDe = y => y <= 218 ? y : y >= 423 + MAIS ? y - MAIS : 218 + (y - 218) * 205 / (205 + MAIS);
  const LARGO = 224, MEIO = 112, ALTO0 = 710 + MAIS, ALTO = 840 + MAIS, sen = Math.sin, cos = Math.cos, abs = Math.abs;

  const NEVOA = [[0, '#2f2658'], [110, '#3b3068'], [210, '#443f74'], [290, '#3b4f78'], [420, '#3c6283'], [530, '#4f7f98'], [840, '#5f97a4']];   // a cor da névoa, nas alturas do mundo antigo (corDe)

  // ==================== Rios e caminhos ====================
  const rioY = (i, x) => i === 0 ? 522 + MAIS + R(7 * sen(x * .032 + 1.8) + 4 * sen(x * .06)) : i === 1 ? 281 + MAIS + R(7 * sen(x * .027) + 4 * sen(x * .053 + 1)) : 486 + R(6 * sen(x * .03 + 4) + 4 * sen(x * .05 + 2));   // de baixo pra cima
  const doRio = (x, y) => Math.min(...[0, 1, 2].map(i => abs(rioY(i, x) - y)));
  // uma curva de Bézier vira uma fila de pontos a 1 pixel um do outro: serve pra pintar a estrada e pra andar nela
  function trilha([p, c, d, z]) {
    const L = [0], pts = []; for (let i = 0; i <= 150; i++) { const t = i / 150, u = 1 - t, q = [0, 1].map(j => u ** 3 * p[j] + 3 * u * u * t * c[j] + 3 * u * t * t * d[j] + t ** 3 * z[j]); if (i) L[i] = L[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]); pts.push(q); }
    const n = R(L[150]), out = []; for (let i = 0, j = 0; i <= n; i++) { while (j < 150 && L[j] < i * L[150] / n) j++; out.push(pts[j]); }
    out[0] = p; out[n] = z; return out;
  }
  // um trecho em pedaços: curvas e retas, uma depois da outra. segue: no fim, continua por outro trecho, a partir do ponto mais perto
  function emPedacos({ partes, segue }, prontas) {
    const reta = ([p, q]) => { const n = R(Math.hypot(q[0] - p[0], q[1] - p[1])); return Array.from({ length: n + 1 }, (_, i) => [vai(p[0], q[0], i / n), vai(p[1], q[1], i / n)]); }, l = partes.flatMap((p, i) => (p.length === 2 ? reta(p) : trilha(p)).slice(i ? 1 : 0)), so = l.length;
    if (segue) { const z = prontas[segue], [x, y] = l[so - 1]; let m = 0; z.forEach((p, i) => { if (Math.hypot(p[0] - x, p[1] - y) < Math.hypot(z[m][0] - x, z[m][1] - y)) m = i; }); l.push(...z.slice(m + 1)); } return { l, so };   // so: até onde é estrada nova
  }
  // onde uma trilha cruza um rio: os dois ancoradouros, e em que ponto dela cada um está (0 a 1)
  const ALCANCE = [22, 19, 19];
  function cruzamento(pts) {
    for (const k of [0, 1, 2]) { const l = pts.map((p, i) => i).filter(i => abs(rioY(k, pts[i][0]) - pts[i][1]) <= ALCANCE[k]); if (l.length > 8) { const a = l[0], b = l[l.length - 1]; return { rio: k, de: pts[a], ate: pts[b], ini: a / (pts.length - 1), fim: b / (pts.length - 1) }; } }
    return null;
  }

  // ==================== Peças da paisagem ====================
  function pedra(x, y, s = 1) {
    const r = R(4 * s), a = R(3 * s);
    oval(x, y + 1, r + 2, 2, '#102a4444'); chanfro(x - r - 1, y - a * 2 - 1, r * 2 + 2, a * 2 + 3, 2, '#274057'); chanfro(x - r, y - 2 * a, r * 2, a * 2 + 1, 2, '#637484'); chanfro(x - r, y - a * 2, r + 2, a * 2 - 1, 1, '#98a7a6');
    xy(x - r + 2, y - 2 * a, r, 2, '#d3dab6'); xy(x, y - a * 2 + 2, r - 1, a, '#72889a');
  }
  const MATAS = [
    ['#113741', '#10534d', '#147459', '#27a35c', '#5ccd63', '#c8ee74'], ['#0c3240', '#13454c', '#0d6761', '#1a8c69', '#46b56a', '#9bdb70'], ['#123845', '#194849', '#276752', '#418b50', '#75ba4f', '#e3e86b'],
    ['#321f46', '#592b52', '#9b3d4f', '#cf6042', '#f4963b', '#ffdc68'], ['#301f4e', '#4c2958', '#733967', '#99487a', '#de6273', '#ffa473'], ['#211e47', '#37275b', '#513878', '#78549a', '#ae78c0', '#e6a3ce'],
  ];
  function arvore(x, y, s, mata, pinheiro, D) {
    const p = MATAS[mata], a = R(9 * s), b = R((pinheiro ? 24 : 20) * s), h = R(5 * s);
    oval(x + 2, y + 1, a + 2, R(a * .43), '#10263d52'); oval(x, y, R(a * .58), 2, '#0b274c64');
    xy(x - 3, y - h - 4, 7, h + 5, p[0]); xy(x - 2, y - h, 4, h, '#653d3e'); xy(x - 2, y - h, 2, h, '#b4673d'); xy(x - 2, y - 2, 1, 2, '#f6aa53');
    const copa = (X, Y, raio) => {
      const w = R(raio), l = R(w * (pinheiro ? .85 : .8)), k = R(w * .22);
      if (pinheiro) for (let v = 0; v < 2; v++) { const borda = v ? 0 : 1; for (let i = -2; i <= l + 1; i += 2) { const u = R(w * (.45 + .55 * (i + 2) / (l + 3))) + borda; xy(X - u, Y + i - l - borda, 2 * u + 1, 2 + 2 * borda, v ? i < l - 2 ? p[2] : p[1] : p[0]); } }
      else { chanfro(X - w - 1, Y - l - 1, w * 2 + 3, l * 2 + 3, k + 2, p[0]); chanfro(X - w, Y - l, w * 2 + 1, l * 2 + 1, k + 2, p[1]); }
      const topo = Y - l; chanfro(X - w, Y - l, w * 2 - 1, pinheiro ? l + 1 : l + R(l * .5), k, p[2]); chanfro(X - w, topo, w + R(w * .63), l, k, p[3]);
      xy(X - w + 1, topo + 1, 2, Math.max(1, l - 2), p[4]); xy(X - w + 2, topo, Math.max(1, w + 1), 2, p[4]); xy(X - w + 2, topo, Math.max(1, w - 2), 1, p[5]); xy(X - w + 2, topo + 2, 2, 1, p[5]);
      for (let i = 0; i < (w >> 1) + 1; i++) { const u = D.rola(-w + 1, w - 2); xy(X + u, topo + D.rola(2, Math.max(2, l - 1)), 2, 2, u < 0 ? D.pega([p[3], p[4]]) : D.pega([p[2], p[3]])); }
    };
    if (pinheiro) for (let i = 0; i < 3; i++) copa(x, y - h - i * R(b * .26), a - i * R(a * .23));
    else { copa(x, y - h - a * .58, a); copa(x - a * .48, y - h - a * .6, a * .67); copa(x + a * .46, y - h - a * .86, a * .69); copa(x - 1, y - h - a * 1.42, a * .74); }
  }
  function capim(x, y, p, flor) {
    const c = p[1]; xy(x - 2, y - 1, 4, 2, p[0]); xy(x - 1, y - 3, 2, 3, c); xy(x + 1, y - 2, 2, 2, c); ponto(x - 2, y - 2, p[2]); ponto(x - 1, y - 3, p[2]);
    if (flor) { xy(x - 2, y - 3, 2, 2, flor); xy(x + 1, y - 2, 2, 2, '#ffdd7a'); ponto(x - 1, y - 3, '#ffffbc'); }
  }
  // só o poste: a luz de dentro depende da névoa (cena.js)
  function lampiao(x, y) {
    oval(x + 1, y, 5, 2, '#27324263'); xy(x - 2, y - 11, 4, 12, '#382732'); xy(x - 1, y - 10, 2, 10, '#bc7344'); xy(x - 4, y - 16, 8, 8, '#402735'); xy(x - 3, y - 15, 6, 5, '#ed7139'); xy(x - 2, y - 14, 4, 4, '#ffe975');
    xy(x - 5, y - 17, 10, 2, '#33263a'); xy(x - 3, y - 19, 6, 2, '#554043'); xy(x - 1, y - 20, 2, 1, '#372638');
  }
  // ---- o lado do elite
  function seca(x, y, s, D) {   // árvore queimada: tronco torto, galhos nus e umas brasas
    const h = R(24 * s), k = '#1d1426', m = '#4a2f3d', l = '#7c4a4a'; oval(x + 2, y + 1, 8, 2, '#10192a5c');
    const galho = (x0, y0, dx, dy) => { const n = Math.max(abs(dx), abs(dy)); for (let i = 0; i <= n; i++) xy(x0 + dx * i / n - 1, y0 + dy * i / n - 1, 3, 3, k); for (let i = 0; i < n; i++) ponto(x0 + dx * i / n, y0 + dy * i / n, i < n * .6 ? m : l); };
    galho(x, y - h * .45, -9 * s, -8 * s); galho(x, y - h * .6, 9 * s, -9 * s); galho(x - 5 * s, y - h * .45 - 4 * s, 0, -7 * s); galho(x + 5 * s, y - h * .6 - 5 * s, 5 * s, -1); galho(x, y - h * .8, -5 * s, -8 * s); galho(x, y - h * .8, 3 * s, -9 * s);
    xy(x - 4, y - 3, 8, 4, k); xy(x - 3, y - h, 6, h, k); xy(x - 2, y - h + 1, 4, h - 2, m); xy(x - 2, y - h + 1, 1, h - 3, l); xy(x - 3, y - 2, 6, 2, m);
    for (let i = 0; i < 3; i++) { const v = y - D.rola(3, h - 3); xy(x - 1 + D.rola(-1, 1), v, 2, 2, '#d5482f'); ponto(x, v, '#ffb04a'); }
  }
  function espinhos(x, y, D) {   // moita seca: três montinhos escuros, galhos cruzados e as pontas pra cima
    oval(x + 1, y + 1, 11, 3, '#10192a5c'); const m = D() < .5 ? 1 : -1, bolas = [[-6 * m, -4, 5, 4], [6 * m, -3, 4, 3], [0, -6, 6, 5]];
    for (const [a, c] of [[-162, 3], [-138, 4], [-115, 3], [-92, 5], [-68, 3], [-44, 4], [-20, 3]]) { const f = a * Math.PI / 180, u = cos(f), v = sen(f); for (let i = 0; i < c; i++) { const X = x + u * (8 + i) * m, Y = y - 5 + v * (5.5 + i); xy(X - 1, Y - 1, 3, 3, '#24142a'); } }
    for (const [a, c] of [[-162, 3], [-138, 4], [-115, 3], [-92, 5], [-68, 3], [-44, 4], [-20, 3]]) { const f = a * Math.PI / 180, u = cos(f), v = sen(f); for (let i = 0; i < c; i++) ponto(x + u * (8 + i) * m, y - 5 + v * (5.5 + i), i > c - 2 ? '#ffd2a1' : '#a8584f'); }
    for (const [a, b, r, s] of bolas) oval(x + a, y + b, r + 1, s + 1, '#24142a'); for (const [a, b, r, s] of bolas) oval(x + a, y + b, r, s, '#4b2238'); for (const [a, b, r, s] of bolas) oval(x + a - 1, y + b - 1, Math.max(1, r - 2), Math.max(1, s - 2), '#6d3044');
    for (let i = 0; i < 5; i++) { const a = D.rola(-7, 5), b = D.rola(-9, -3); xy(x + a, y + b, 3, 1, '#98485280'); ponto(x + a + 1, y + b - 1, '#c4705a'); }
    if (D() < .6) xy(x + D.rola(-4, 4), y - D.rola(4, 7), 2, 2, '#ff7a4a');
  }

  // ==================== O mundo inteiro ====================
  // reg: a região (regioes.js). largura: quantos pixels da arte a tela mostra. Devolve a imagem pronta e as coisas que se mexem
  // O mundo sai em passos: quem tem pressa pede tudo de uma vez (cria), e quem está com o menu na frente vai montando aos pedacinhos (veja adianta, em tela.js).
  // Entre um passo e outro o papel pode ter ido pra outra mão: por isso cada pausa devolve o dela
  function cria(...o) { const p = passos(...o); for (;;) { const q = p.next(); if (q.done) return q.value; } }
  function* passos(reg, largura) {
    const ox = Math.max(8, Math.ceil((largura - LARGO) / 2) + 8), W = LARGO + ox * 2, F = folha(W, ALTO, null, true), g = F.g, X0 = -ox, X1 = LARGO + ox, sobra = (W - LARGO) / LARGO;
    const D = dado(82), E = dado(4711);   // D: os sorteios da prévia, na mesma ordem. E: os do que é novo
    const antes = papel(g); g.setTransform(1, 0, 0, 1, ox, 0);
    // Os trechos de um lugar que só existe às vezes (pede) ficam fora da paisagem: ela nasce igual com ou sem eles, e a estrada deles é um remendo à parte
    const extra = k => k.split('>').some(id => reg.nos[id].pede), deSempre = Object.keys(reg.caminhos).filter(k => !extra(k));
    const trilhas = {}, cruza = {}; for (const k of deSempre) { trilhas[k] = trilha(reg.caminhos[k]); const c = cruzamento(trilhas[k]); if (c) cruza[k] = c; }
    // numa tela larga a estrada do começo continua até sumir na mata
    const [ax, ay] = trilhas['inicio>primeira'][0], fora = []; for (let x = ax; x > X0 - 12; x--) fora.push([x, ay + 7 * sen((ax - x) * .022)]);
    const estradas = [...Object.entries(trilhas).filter(([k]) => reg.nos[k.split('>')[1]].tipo !== 'portao'), ['fora', fora]], constroi = new Set(reg.constroi || []);   // a subida até o portão não é estrada
    const brilhos = [], quedas = [], lampioes = [], faiscas = [], brasas = [];
    const novas = Object.fromEntries(Object.keys(reg.caminhos).filter(extra).map(k => [k, emPedacos(reg.caminhos[k], trilhas)])), chaoNovo = Object.values(novas).flatMap(n => n.l.slice(0, n.so).filter((p, i) => i % 3 === 0));
    // O que ficaria na frente da obra ou em cima de uma estrada nova é sorteado do mesmo jeito, só não aparece: assim o resto da mata não muda de lugar
    const rascunho = folha(W, 8).g, daNova = (x, y) => Math.min(99, ...chaoNovo.map(p => Math.hypot(p[0] - x, p[1] - y))), tapa = (x, y, s) => daNova(x, y) < 10 * s + 9 || daNova(x, y - 18 * s) < 11 * s + 9 || (!!reg.obra && abs(x - reg.obra.x) < 22 + 9 * s && y > reg.obra.y - 2 && y - 34 * s < reg.obra.y);
    const seCabe = (x, y, s, f) => { if (!tapa(x, y, s)) return f(); const a = papel(rascunho); f(); papel(a); };

    // distância até a estrada mais próxima, pra árvore nenhuma nascer no caminho
    const dist = new Float32Array(W * ALTO).fill(99 * 99);
    for (const [, l] of estradas) for (let m = 0; m < l.length; m += 2) { if (m % 24 === 22) yield; const [x, y] = l[m], cx = R(x) + ox, cy = R(y); for (let i = Math.max(0, cy - 33); i <= Math.min(ALTO - 1, cy + 33); i++) for (let j = Math.max(0, cx - 33); j <= Math.min(W - 1, cx + 33); j++) { const q = (cx - j) * (cx - j) + (cy - i) * (cy - i), k = i * W + j; if (q < dist[k]) dist[k] = q; } }
    const daEstrada = (x, y) => Math.sqrt(dist[entre(R(y), 0, ALTO - 1) * W + entre(R(x) + ox, 0, W - 1)]);
    // as estradas de elite (queimadas) e as normais de uma bifurcação (floridas), com o lugar aonde cada uma chega
    const alvoDe = k => reg.nos[k.split('>')[1]], elites = deSempre.filter(k => alvoDe(k).tipo === 'elite').map(k => ({ l: trilhas[k], e: alvoDe(k), lado: alvoDe(k).x > MEIO ? 1 : -1 }));
    const floridas = deSempre.filter(k => alvoDe(k).tipo === 'fase' && reg.nos[k.split('>')[0]].vai.length > 1).map(k => trilhas[k]);
    const queimado = (x, y) => elites.some(({ l, e, lado }) => (x - MEIO) * lado > 16 && y > e.y - 30 && y < e.y + 94 && l.some(p => Math.hypot(p[0] - x, p[1] - y) < 46));
    const vezes = n => R(n * (ALTO0 - 84) / 626);   // o mundo é mais alto: a mesma quantidade de coisas por pedaço
    // um ponto qualquer da parte nova do mundo (os lados e o pé)
    const aLados = (W - LARGO) * (ALTO - 84), aPe = LARGO * (ALTO - ALTO0), novo = () => { if (E() * (aLados + aPe) < aPe) return [E.rola(0, LARGO), E.rola(ALTO0, ALTO - 1)]; const x = E.rola(1, ox); return [E() < .5 ? -x : LARGO + x, E.rola(84, ALTO - 1)]; };

    // ---------- Grama ----------
    const PASTO = [[80, '#594488'], [134, '#6e558f'], [168, '#8b698a'], [194, '#b0806c'], [217, '#cf9c57'], [260, '#98b757'], [307, '#78bc56'], [423, '#5fc46b'], [475, '#7cca65'], [535, '#62c06d'], [615, '#8ed665'], [710, '#46a75e']], faixa = [];
    { const im = g.createImageData(W, ALTO), px = new Uint32Array(im.data.buffer);
      for (let y = 75; y < ALTO; y++) {
        if (y % 36 === 0) yield; const c = escala(corDe(y), PASTO), l = faixa[y] = [mix(c, '#103a55', .40), mix(c, '#145351', .24), mix(c, '#16694c', .106), c, mix(c, '#ffe981', .16), mix(c, '#ffee9c', .32)], n = l.map(numero);
        for (let x = X0 - (X0 & 1); x < X1; x += 2) {
          const o = sen(x * .035 + y * .06) + cos(x * .12 - sen(y * .123) * 2) + sen(y * .1 + x * .043) + cos(x * .094 + y * .181) * .51, luz = 1.5 - abs(108 - x) / 54 + o * .56 + sen(x * .125 + y * .188) * .16, v = n[entre(Math.floor(2.8 + luz), 0, 4)], q = y * W + x + ox;
          px[q] = v; if (x + 1 < X1) px[q + 1] = v;
        }
      }
      g.putImageData(im, 0, 0); }
    const talo = (x, y, i, S) => { const c = faixa[y]; xy(x, y, S.rola(1, 3), 1, S.pega([c[0] + '50', c[2] + '88', c[5] + 'bd'])); if (i % 9 === 0) xy(x - 1, y - 1, 2, 1, c[5]); };
    const tufo = (x, y, i, S) => { if (daEstrada(x, y) < 10 || doRio(x, y) < 12) return; const l = faixa[y]; capim(x, y, [l[0], l[2], l[5]], i % 4 === 0 ? S.pega(['#ff8680', '#ffffeb', '#f96070', '#fff2a6']) : ''); };
    for (let i = 0; i < vezes(5900); i++) { if (i % 420 === 419) yield; const x = D.rola(0, LARGO), y = D.rola(84, ALTO0 - 1); talo(x, y, i, D); }
    for (let i = 0; i < vezes(610); i++) { if (i % 160 === 159) yield; const x = D.rola(0, LARGO), y = D.rola(117, ALTO0 - 6); tufo(x, y, i, D); }
    const parte = (aLados + aPe) / (LARGO * (ALTO0 - 84)); for (let i = 0; i < vezes(5900) * parte; i++) { if (i % 420 === 419) yield; talo(...novo(), i, E); } for (let i = 0; i < vezes(610) * parte; i++) { if (i % 160 === 159) yield; const [x, y] = novo(); if (y > 117 && y < ALTO - 6) tufo(x, y, i, E); }

    // ---------- Céu e montanhas ----------
    yield;
    for (let y = 0; y < 108; y++) xy(X0, y, W, 1, escala(y, [[0, '#191d46'], [22, '#392765'], [54, '#96539a'], [75, '#ff9374'], [106, '#ffd59d']]));
    halo(100, 60, 59, '#ffb06e47');
    for (let i = 0; i < 60; i++) { const x = D.rola(2, LARGO - 1), y = D.rola(2, 54); if (i % 17 === 0) estrela(x, y, '#ffdcb0'); else ponto(x, y, '#ffecd7aa'); }
    for (let i = 0; i < 60 * sobra; i++) { const x = E.rola(2, ox), X = i & 1 ? -x : LARGO + x, y = E.rola(2, 54); if (i % 17 === 0) estrela(X, y, '#ffdcb0'); else ponto(X, y, '#ffecd7aa'); }
    halo(43, 29, 26, '#ffbf6a33'); oval(43, 29, 10, 10, '#ffe69e'); oval(47, 26, 9, 9, '#4b3378');
    const nuvem = (x, S) => { const y = S.rola(28, 67); xy(x, y, S.rola(8, 24), 1, '#ffa7a055'); xy(x + 6, y - 1, S.rola(6, 10), 1, '#ffa7a033'); };
    for (let i = 0; i < 26; i++) nuvem(D.rola(0, 214), D); for (let i = 0; i < 26 * sobra; i++) nuvem(i & 1 ? -E.rola(10, ox + 10) : LARGO + E.rola(0, ox), E);
    [['#825191', '#a96098'], ['#4e3874', '#6e4688'], ['#292954', '#403564']].forEach((cor, i) => {
      const serra = (x, fim, S) => { while (x < fim) { const a = S.rola(17, 38), y = R(49 + i * 14 + sen(x * .043 - 3) * 9) + S.rola(-8, 7); for (let j = -a; j < a; j += 2) { const b = y + R(abs(j) * (.7 + S() * .2)); xy(x + j, b, 2, 108 - b, j > 0 ? cor[0] : cor[1]); if (j > 1 && j < a * .6) xy(x + j, b + 2, 2, R((a * .6 - j) * .48), cor[1]); } x += S.rola(21, 43); } };
      serra(X0 - 24, -30, E); serra(-21, LARGO, D); serra(LARGO + 8, X1 + 20, E);
    });

    // ---------- Barrancos ----------
    function barranco(h, c, rocha, sal) {
      const alt = x => { x = Math.floor(x / 3) * 3; return R(h + sen(x * .041 + sal) * 7 + cos(x * .133) * 2 + cos(x * .07 + sal) * 3); };
      for (let x = X0; x < X1; x++) { const y = alt(x), u = alt(x + 1); xy(x, y - 2, 1, 2, c[3]); xy(x, y, 1, 3, c[1]); xy(x, y + 3, 1, 10, rocha[0]); xy(x, y + 13, 1, 3, '#0e204444'); xy(x, y + 2, 1, 2, c[0]); if (y < u) xy(x, y + 3, 1, u - y + 3, rocha[0]); }
      const pedras = (x, fim, S) => { while (x < fim) {
        const w = S.rola(3, 9), y = alt(entre(x + 1, X0, X1)) + 4; if (daEstrada(x, y) < 15) { x++; continue; }
        const a = S.rola(5, 10); xy(x, y, w - 1, a, rocha[1]); xy(x, y + 2, 2, a - 2, rocha[2]); xy(x, y + a - 2, w - 1, 2, rocha[0]); xy(x, y - 5, w, 2, c[3]); xy(x, y - 3, w, 3, c[1]); xy(x, y - 2, w - 1, 1, c[2]);
        if (S() < .28) { xy(x + 1, y - 2, 2, S.rola(4, 10), c[1]); xy(x + 2, y - 3, 1, 4, c[3]); } x += w;
      } };
      pedras(X0, -1, E); pedras(-1, LARGO, D); pedras(LARGO, X1, E);
    }
    yield; barranco(98, ['#241d44', '#584477', '#8967ab', '#b485bd'], ['#23213e', '#45305b', '#67436a'], 1);
    yield; barranco(154, ['#422853', '#705277', '#906693', '#b287ab'], ['#382347', '#68395e', '#97577b'], 0);
    yield; barranco(272, ['#4a3040', '#9a6540', '#d39a4c', '#f3cf73'], ['#2f2440', '#694452', '#97604f'], 1.4);
    yield; barranco(514, ['#2f5a45', '#6b8f45', '#a9b552', '#dcd766'], ['#2a2f48', '#6a4a52', '#93664f'], 4.1);
    yield; barranco(309 + MAIS, ['#23544b', '#498b4c', '#7abb59', '#afd763'], ['#233048', '#584256', '#825c53'], 2.6);

    // ---------- Rios ----------
    for (const i of [0, 1, 2]) {
      yield;
      for (let x = X0; x < X1; x++) {
        const y = rioY(i, x), a = R(sen(x * .095) * 1.45 + cos(x * .18)), t = y - 13 - a, b = y + 13 - a, f = 10 + R(cos(x * .13) * 2);
        xy(x, t - 5, 1, b - t + 10, '#1a624d'); xy(x, t - 5, 1, 1, '#baea78'); xy(x, t - 4, 1, 2, '#4a974d'); xy(x, t - 2, 1, 4, '#493d49'); xy(x, t, 1, 2, ((x % 7) + 7) % 7 > 4 ? '#284557' : '#886151');
        xy(x, t + 2, 1, b - t - 2, '#195b72'); xy(x, t + 5, 1, b - t - 8, '#1988ab'); xy(x, t + f, 1, b - t - f, '#20abc1'); xy(x, b - 5, 1, 6, '#35cad0'); xy(x, b, 1, 2, '#9ff2d1'); xy(x, b + 2, 1, 1, '#357f56'); xy(x, b + 3, 1, 2, '#b8dd66'); xy(x, b + 5, 1, 1, '#7db849');
      }
      const onda = (x, k, S) => { const y = rioY(i, x) + S.rola(-10, 10); xy(x, y, S.rola(1, 8), 1, S.pega(['#c7fff17a', '#65f2e687', '#1061a07a', '#17889d85'])); if (k % 5 === 0) brilhos.push([x, y, k * 3 + i * 38]); };
      for (let k = 0; k < 110; k++) onda(D.rola(0, LARGO), k, D); for (let k = 0; k < 110 * sobra; k++) onda(k & 1 ? -E.rola(1, ox) : LARGO + E.rola(0, ox), k, E);
      const naAgua = (x, S) => { const y = rioY(i, x) + S.rola(0, 8); oval(x, y, 6, 2, '#81e3cc'); pedra(x, y, .78); xy(x + 2, y + 1, 6, 1, '#5bd4d5'); };
      for (const x of [[15, 81, 101, 190, 209], [4, 77, 123, 197, 210], [12, 84, 152, 206]][i]) naAgua(x, D); for (let x = 40; x < ox; x += E.rola(30, 60)) { naAgua(-x, E); naAgua(LARGO + x + 12, E); }
    }
    function cachoeira(x, y, w) {
      for (const [q, ww] of [[-5, 5], [w, 5]]) { xy(x + q, y - 25, ww, 25, '#18364d'); xy(x + q + 1, y - 23, 2, 17, '#447068'); pedra(x + q + 1, y - 12, 1.3); pedra(x + q + 2, y - 21, 1.3); }
      xy(x, y - 25, w, 26, '#5bd9e7'); xy(x + 1, y - 24, w - 5, 24, '#44adae'); xy(x + 3, y - 24, w - 4, 24, '#48d5e9'); xy(x + 4, y - 23, 3, 20, '#a3f9e3'); xy(x + w - 4, y - 24, 2, 23, '#a3eeea'); xy(x, y - 25, w, 2, '#e1fff7');
      for (let i = 0; i < 16; i++) oval(x + D.rola(-2, w + 2), y + D.rola(-1, 1), D.rola(1, 5), D.rola(1, 3), D.pega(['#b4fff2', '#73efeb', '#71cdd8'])); quedas.push([x, y, w]);
    }
    cachoeira(40, rioY(0, 40), 17); cachoeira(209, rioY(1, 209), 12); cachoeira(110, rioY(2, 110), 14);

    // ---------- Estradas ----------
    // uma camada de cada vez em todas elas, pra as bifurcações ficarem lisas
    const naMargem = (k, x, y, d) => { const c = cruza[k]; return !!c && abs(rioY(c.rio, x) - y) < d + (constroi.has(k) ? 11 : 0); };
    for (let k = 0; k < 5; k++) for (const [nome, l] of estradas) for (let m = 0; m < l.length; m += 2) {
      if (m % 80 === 78) yield;
      const [x, y] = l[m]; if (naMargem(nome, x, y, 15)) continue;
      const tom = y < 159 ? ['#30294e', '#493754', '#775965', '#bf8a79', '#e9b885'] : ['#29494988', '#806340', '#c58444', '#f6b953', '#ffdd84'], raio = [10, 8, 8, 7, 6][k]; oval(x, y + [3, 2, 1, 0, 0][k], raio, raio, tom[k]);
    }
    for (const [nome, l] of estradas) { yield; const S = nome === 'fora' ? E : D; for (let i = 1; i < l.length - 2; i += 2) {
      const [x, y] = l[i]; if (naMargem(nome, x, y, 16)) continue;
      const d = [S.rola(-5, 4), S.rola(-4, 5)], cor = y < 159 ? ['#d19b7e', '#f4ca8a'] : ['#edb05b', '#ffe8a0']; xy(x + d[0], y + d[1], S.rola(1, 3), 1, S.pega(cor));
      if (i % 14 === 1) { const u = S.rola(-2, 1), v = S.rola(-2, 0); chanfro(x + u - 3, y + v - 1, 7, 5, 1, cor[0]); chanfro(x + u - 3, y + v - 2, 7, 5, 1, cor[1]); }
    } }
    // a do elite: terra queimada em volta, a estrada escurece, racha e perde pedaços
    for (const { l: TE } of elites) {
      yield;
      const n = TE.length; for (let i = R(n * .34); i < n; i += 3) { const [x, y] = TE[i], f = entre((i / n - .34) / .3); for (let k = 0; k < 9 * f; k++) { const a = E() * 7, r = 7 + E() * 19, X = x + cos(a) * r, Y = y + sen(a) * r * .8; if (daEstrada(X, Y) > 8) xy(X, Y, E.rola(2, 5), E.rola(1, 2), E.pega(['#5b3a3a88', '#7a4a3c77', '#3a2b3e88', '#8f5a3c66'])); } }
      for (let i = R(n * .38); i < n - 4; i++) { const [x, y] = TE[i], f = entre((i / n - .38) / .4); if (E() < f * .95) { const a = E() * 7, r = E() * 6.5; xy(x + cos(a) * r, y + sen(a) * r, E.rola(1, 4), 1, E.pega(['#b5673f', '#8a4a3a', '#d58a4c'])); } }
      for (const q of [.5, .62, .73, .84]) { const i = R(n * q), [x, y] = TE[i], s = E() < .5 ? -1 : 1; let X = x - s * 7, Y = y + 2; for (let k = 0; k < 11; k++) { xy(X, Y, 2, 2, '#4d2b35'); ponto(X, Y - 1, '#ffe2a0'); X += s * E.rola(1, 2); Y += E.rola(-1, 1); } }   // rachaduras
      for (const q of [.57, .69, .8]) { const [x, y] = TE[R(n * q)], s = q === .69 ? -1 : 1; oval(x + s * 6, y, 3, 2, '#6d7c4c'); oval(x + s * 7, y, 2, 1, '#4e5a48'); xy(x + s * 6 - 2, y - 2, 5, 1, '#8a4a3a'); }   // pedaços que faltam
    }
    for (const TN of floridas) { const n = TN.length; for (let i = R(n * .3); i < n - 6; i += 5) for (const s of [-1, 1]) { const [x, y] = TN[i], [u, v] = TN[Math.min(n - 1, i + 3)], L = Math.hypot(u - x, v - y) || 1, X = x + s * (v - y) / L * E.rola(12, 17), Y = y - s * (u - x) / L * 12 + E.rola(-2, 2); if (daEstrada(X, Y) > 9 && doRio(X, Y) > 15 && E() < .8) capim(X, Y, ['#2c7a4c', '#53b85a', '#c8f07c'], E.pega(['#ffffff', '#ff9ac0', '#9fd8ff', '#fff2a6', '#ffffff'])); } }

    // ---------- Pontes ----------
    yield;
    function ancoradouro([x0, y0]) {
      const x = R(x0), y = R(y0); xy(x - 13, y - 2, 27, 6, '#593246'); xy(x - 13, y - 2, 27, 4, '#b77039'); xy(x - 12, y - 2, 25, 1, '#ffe692');
      for (const s of [-1, 1]) { const q = x + s * 13; xy(q - 2, y - 7, 5, 12, '#543439'); xy(q - 1, y - 6, 3, 9, '#ac6335'); xy(q - 1, y - 6, 1, 8, '#e3a74a'); xy(q - 2, y - 7, 5, 3, '#5e3428'); xy(q - 1, y - 7, 3, 2, '#ffe891'); }
    }
    // a do segundo rio é uma ponte comum, velha, que já estava lá
    function pinguela({ de, ate }) {
      const n = 9; for (const s of [-1, 1]) for (let i = 0; i <= 40; i++) { const x = vai(de[0], ate[0], i / 40) + s * 11, y = vai(de[1], ate[1], i / 40); xy(x, y - 1, 2, 4, '#3d2733'); }
      for (let i = 0; i < n; i++) { const x = R(vai(de[0], ate[0], (i + .5) / n)), y = R(vai(de[1], ate[1], (i + .5) / n)), c = [['#8a5535', '#c98a52'], ['#7c4a33', '#b87a48'], ['#94603c', '#d69a5e']][i * 7 % 3]; xy(x - 10, y - 2, 21, 5, '#38222e'); xy(x - 10, y - 2, 21, 3, c[0]); xy(x - 10, y - 2, 21, 1, c[1]); ponto(x - 8, y - 1, '#4c2d2c'); ponto(x + 8, y - 1, '#4c2d2c'); if (i % 4 === 1) xy(x - 6 + i, y - 2, 4, 2, '#6fa253'); }
      for (const s of [-1, 1]) for (let i = 0; i <= 40; i++) { const f = i / 40; ponto(vai(de[0], ate[0], f) + s * 12, vai(de[1], ate[1], f) - 5 + R(3 * sen(f * Math.PI)), '#f0d79a'); }
    }
    for (const k in cruza) { const c = cruza[k]; if (constroi.has(k)) { for (let i = 0; i < 9; i++) { const x = vai(c.de[0], c.ate[0], (i + .5) / 9), y = vai(c.de[1], c.ate[1], (i + .5) / 9); if (i > 1 && i < 7) { oval(x, y + 1, 9, 2, i & 1 ? '#17709033' : '#1061a02b'); } } } else pinguela(c); ancoradouro(c.de); ancoradouro(c.ate); }

    // ---------- Árvores, pedras, ruínas ----------
    const lugares = Object.values(reg.nos).filter(n => n.tipo !== 'inicio' && n.tipo !== 'portao' && !n.pede);
    function livre(x, y, s) {
      if (daEstrada(x, y) < 10 * s + 9 || daEstrada(x, y - 18 * s) < 11 * s + 9 || doRio(x, y) < 16 || doRio(x, y - 16 * s) < 14) return false;
      if (quedas.some(([qx, qy, w]) => x > qx - 26 && x < qx + w + 6 && y > qy - 76 && y < qy)) return false;   // as cachoeiras
      if (y < 135 && x > 55 && x < 168) return false;                       // o alto da montanha
      if (lugares.some(n => (n.tipo === 'fase' || n.tipo === 'elite') && abs(x - n.x) < 31 && y > n.y - 31 && y < n.y + 43)) return false;   // copa nenhuma na frente das fases
      return !lugares.some(n => abs(x - n.x) < (n.tipo === 'loja' ? 37 : 29) && y > n.y - 40 && y < n.y + 25 * s);
    }
    const ts = [];
    for (let y = 100; y < 734 + MAIS; y += D.rola(11, 19)) for (let x = D.rola(-13, 2); x < 249; x += D.rola(13, 24)) { let s = D.rola(8, 14) * .1; if (x > 23 && x < LARGO - 23 && D() > .46) continue; if (Math.min(x, LARGO - x) > 25) s *= .85; ts.push([x, y + D.rola(-5, 5), s, D() > .54]); }
    for (let i = 0; i < vezes(135); i++) { const x = D.rola(-3, LARGO + 5), y = D.rola(117, ALTO0 - 18); if (!livre(x, y, .45) || D() >= .48) continue; const s = D.rola(5, 14) * .1; if (!Object.values(cruza).some(c => [c.de, c.ate].some(p => abs(p[0] - x) < 24 && abs(p[1] - y) < 14)) && !queimado(x, y)) seCabe(x, y, .45, () => pedra(x, y, s)); }
    ts.push([18, 944, 1.3, true], [67, 936, 1, false], [200, 1025, 1.36, false], [194, 1069, 1.35, true], [24, 1029, 1.1, true], [30, 1049, 1.25, false], [99, 836, 1.2, true], [115, 831, .9, true], [118, 846, .75, false], [116, 775, 1.2, false], [172, 176, 1.26, true], [128, 1117, 1.24, false], [64, 1111, 1.2, true]);
    ts.push([108, 590, 1.1, true], [123, 598, .9, false], [113, 536, 1.1, false], [58, 330, 1.2, true], [44, 352, 1, false], [192, 350, 1.2, true], [198, 304, 1.1, false], [94, 372, 1, true]);
    for (let y = 102; y < ALTO + 26; y += E.rola(11, 18)) {   // os lados e o pé do mundo
      if (y > 734 + MAIS) for (let x = E.rola(-13, 2); x < 238; x += E.rola(14, 26)) if (E() < .3 + .6 * abs(x - 112) / 112 + entre((y - 790 - MAIS) / 70)) ts.push([x, y + E.rola(-5, 5), E.rola(9, 14) * .1, E() > .5]);
      for (let x = 238; x < X1 + 18; x += E.rola(13, 24)) ts.push([x, y + E.rola(-6, 6), E.rola(9, 15) * .1, E() > .5]); for (let x = -16; x > X0 - 18; x -= E.rola(13, 24)) ts.push([x, y + E.rola(-6, 6), E.rola(9, 15) * .1, E() > .5]);
    }
    ts.sort((a, b) => a[1] - b[1]); let feitas = 0;
    for (const [x, y, s, p] of ts) {
      if (++feitas % 10 === 0) yield;
      if (!livre(x, y, s)) continue;
      const q = corDe(y), mata = q < 169 ? 5 : q < 240 ? D.pega([3, 4]) : q < 265 ? D.pega([2, 3]) : q < 324 ? D.pega([2, 0]) : D.pega([0, 0, 1, 2]);
      if (queimado(x, y)) { if (abs(x - MEIO) > 28 || E() < .5) seCabe(x, y, s, () => seca(x, y, Math.max(.95, s), E)); continue; }
      seCabe(x, y, s, () => arvore(x, y, s, mata, p, D));
    }
    for (const { l: TE, e, lado } of elites) { const n = TE.length; for (const [q, dx, dy] of [[.44, 13, 15], [.55, -21, 2], [.6, 22, 4], [.74, -22, 3], [.8, 23, 0], [.97, -29, 6]]) { const [x, y] = TE[R(n * q)]; seCabe(x + dx * lado, y + dy, .5, () => espinhos(x + dx * lado, y + dy, E)); brasas.push([x + dx * lado, y + dy - 6, E() * 7]); } for (const [dx, dy, s] of [[26, -8, 1.15], [29, 52, 1.2], [-28, 20, 1.05], [16, 84, 1]]) seCabe(e.x + dx * lado, e.y + dy, s, () => seca(e.x + dx * lado, e.y + dy, s, E)); for (let i = 0; i < 14; i++) { const [x, y] = TE[R(n * (.45 + E() * .54))]; brasas.push([x + E.rola(-26, 26), y + E.rola(-16, 10), E() * 7]); } }
    for (const lado of [-1, 1]) for (let i = 0; i < 3; i++) {   // colunas em volta do chefe
      const x = MEIO + lado * (46 + i * 22), y = 112 - i * 7, n = [3, 2, 4][i], y0 = y - 12 * n; for (let j = 0; j < n; j++) ladrilho(x - 6, y - 12 * j - 11, 12, ['#242345', '#483265', '#644582', '#9278b2']);
      xy(x - 7, y0 - 1, 14, 4, '#241c42'); xy(x - 6, y0, 12, 2, '#b18fcd'); xy(x - 4, y0 + 4, 8, 7, '#44305f'); xy(x - 2, y0 + 5, 4, 4, '#cf83bf'); xy(x - 1, y0 + 6, 2, 2, '#5e3973');
    }
    for (const [x, y] of [[66, 138], [161, 126], [29, 167], [132, 934], [43, 1072], [16, 786], [145, 700], [176, 998], [78, 878], [206, 545], [112, 640], [178, 330], [52, 404], [40, 262]]) { lampiao(x, y); lampioes.push([x, y - 13]); }
    for (let i = 0; i < vezes(86); i++) { const x = D.rola(0, LARGO), y = D.rola(79, ALTO0 - 29); if (daEstrada(x, y) > 15) faiscas.push([x, y, D() * 7]); } for (let i = 0; i < vezes(86) * parte; i++) { const [x, y] = novo(); if (daEstrada(x, y) > 15) faiscas.push([x, y, E() * 7]); }

    // ---------- A estrada que só aparece com a luz do Farol ----------
    yield;
    // Um pedaço da paisagem com a estrada nova pintada por cima. Onde ela encontra uma de sempre, o miolo da antiga volta: a emenda some
    let remendo = null; if (chaoNovo.length) {
      const xs = chaoNovo.map(p => p[0]), ys = chaoNovo.map(p => p[1]), x0 = Math.floor(Math.min(...xs)) - 14, y0 = Math.floor(Math.min(...ys)) - 14, w = Math.ceil(Math.max(...xs)) + 15 - x0, h = Math.ceil(Math.max(...ys)) + 17 - y0, Q = folha(w, h, null, true), S = dado(121), perto = (x, y) => Math.min(...[0, 1, 2].map(i => abs(rioY(i, x) - y))) < 15;
      Q.g.drawImage(F.c, x0 + ox, y0, w, h, 0, 0, w, h); const velho = Q.g.getImageData(0, 0, w, h); papel(Q.g); Q.g.setTransform(1, 0, 0, 1, -x0, -y0);
      for (let k = 0; k < 5; k++) for (const [x, y] of chaoNovo) if (!perto(x, y)) { const raio = [10, 8, 8, 7, 6][k]; oval(x, y + [3, 2, 1, 0, 0][k], raio, raio, ['#29494988', '#806340', '#c58444', '#f6b953', '#ffdd84'][k]); }
      for (const [x, y] of chaoNovo) if (!perto(x, y)) { xy(x + S.rola(-5, 4), y + S.rola(-4, 5), S.rola(1, 3), 1, S.pega(['#edb05b', '#ffe8a0'])); if (S() < .12) { const u = S.rola(-4, 1), v = S.rola(-3, 0); chanfro(x + u, y + v, 7, 5, 1, '#edb05b'); chanfro(x + u, y + v - 1, 7, 5, 1, '#ffe8a0'); } }
      Q.g.setTransform(1, 0, 0, 1, 0, 0); const novo = Q.g.getImageData(0, 0, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (daEstrada(x + x0, y + y0) < 7) for (let c = 0, i = (y * w + x) * 4; c < 4; c++) novo.data[i + c] = velho.data[i + c]; Q.g.putImageData(novo, 0, 0); remendo = { c: Q.c, x: x0, y: y0 };
    }
    for (const k in novas) { trilhas[k] = novas[k].l; const c = cruzamento(trilhas[k]); if (c) cruza[k] = c; }
    g.setTransform(1, 0, 0, 1, 0, 0); papel(antes); yield; const pronta = folha(W, ALTO); pronta.g.drawImage(F.c, 0, 0);
    return { remendo, c: pronta.c, ox, w: W, alto: ALTO, trilhas, cruza, brilhos, quedas, lampioes, faiscas, brasas, nevoa: NEVOA, corDe };
  }

  root.Vale = { cria, passos, corDe, rioY, trilha, pedra, arvore, lampiao, LARGO, MEIO, ALTO };
})(typeof globalThis !== 'undefined' ? globalThis : this);
