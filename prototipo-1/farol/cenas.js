// O Farol no mapa: a torre de pé, os blocos chegando, a luz que acende e a travessia da ponte.
// Quem manda no mapa é mapa/tela.js: aqui só entra o que é da obra, com o relógio e a câmera que ele empresta (K).
// Regra das cenas: tudo já está guardado antes de a primeira delas começar. Fechar a página no meio não perde nada, e um toque sempre encurta.
(function (root) {
  'use strict';
  const T = root.Tinta, A = root.FarolArte, M = root.Mapa, { R, entre, entra, xy, halo, bloco, claro, papel, folha, letras } = T, leva1 = T.vai, hex = f => ('0' + R(255 * entre(f)).toString(16)).slice(-2);

  // Os sons, no molde de mapa/sons.js. Cada cor é uma nota da mesma escala: qualquer mistura de blocos soa bem, e cada aventura toca a sua
  const NOTA = [0, 2, 4, 7, 9];
  root.FarolSons = {
    fBloco: ({ tone, noise, semi }, t, a) => { const n = NOTA[a.cor || 0] + 12 * (a.oitava || 0); tone(semi(392, n), t, a.vidro ? .3 : .09, 'triangle', .3); tone(semi(196, n), t, .06, 'square', .07); if (a.vidro) tone(semi(784, n + 7), t + .03, .3, 'sine', .14); else noise(t, .02, .14, 1500); },
    // um andar fecha: o brilho corre numa escadinha de quatro notas e termina no encaixe. Cada andar da mesma aventura sobe um degrau, como um combo
    fAndar: ({ tone, noise, sweep, semi }, t, a) => { const n = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][a.passo % 10], d = a.forte ? .25 : .14; sweep(t, d, .1, 'bandpass', 1500, 5200, 1.2); (a.forte ? [0, 4, 7, 12] : [0, 7]).forEach((k, i, l) => tone(semi(523.25, n + k), t + d * i / l.length, .09, 'triangle', .19)); tone(158, t + d, .1, 'triangle', a.forte ? .8 : .5, 64); noise(t + d, .05, a.forte ? .4 : .22, 950); if (a.forte) [0, 7].forEach(k => tone(semi(1046.5, n + k), t + d + .02, .34, 'sine', .12)); },
    fQuase: ({ tone, semi }, t) => [0, 5].forEach((n, i) => tone(semi(783.99, n), t + i * .09, .2, 'triangle', .22)),
    // a torre pronta: sobe e para antes de resolver. O resto da música está na próxima aventura
    fPronta: ({ tone, semi }, t) => [0, 4, 7, 11, 14].forEach((n, i) => tone(semi(392, n), t + i * .085, i === 4 ? 1.1 : .22, i === 4 ? 'sine' : 'triangle', .26 - i * .02)),
    fTelhado: ({ tone, noise }, t) => { tone(120, t, .24, 'triangle', 1, 42); tone(60, t, .26, 'sine', .7, 38); noise(t, .16, .6, 620); },
    fEstala: ({ tone, noise }, t) => { tone(1900, t, .02, 'square', .07); noise(t, .03, .16, 4200); },
    // acender é uma nota só, que fica no ar. O silêncio de antes faz o resto
    fAcende: ({ tone, sweep, semi }, t) => { sweep(t, .5, .22, 'bandpass', 260, 2400, .9); [0, 7, 12, 19].forEach((n, i) => tone(semi(196, n), t + .06 + i * .05, 1.5 - i * .2, 'triangle', .3 - i * .05)); },
    fFeixe: ({ tone, sweep }, t) => { sweep(t, 1.3, .2, 'bandpass', 300, 1500, 1.6); tone(98, t, 1.3, 'triangle', .28, 147); },
    fNevoa: ({ sweep }, t) => sweep(t, .8, .3, 'highpass', 900, 4200, .6),
    fPonte: ({ tone, semi }, t) => [0, 3, 7, 10, 14, 19].forEach((n, i) => tone(semi(293.66, n), t + i * .11, .7, i % 2 ? 'sine' : 'triangle', .24 - i * .02)),
    // o presente: a luz sobe do Farol até a ponte, e cada tábua que ela faz é uma nota, uma acima da outra
    fPulso: ({ tone, sweep, semi }, t) => { sweep(t, .36, .2, 'bandpass', 500, 3200, 1.3); [0, 7, 12].forEach((n, i) => tone(semi(392, n), t + i * .07, .5 - i * .08, 'triangle', .2)); },
    fDourada: ({ tone, noise, semi }, t, a) => { const n = [0, 2, 4, 7, 9, 12][(a.i || 0) % 6]; tone(semi(587.33, n), t, .2, 'triangle', .22); tone(semi(1174.66, n), t + .015, .26, 'sine', .13); tone(196, t, .07, 'triangle', .4, 92); noise(t, .03, .16, 1200); },
    fLeva: ({ tone, noise }, t, a) => { tone(420 - (a.i || 0) * 22, t, .16, 'triangle', .2, 190); noise(t + .02, .12, .16, 700); },
  };

  // K, o que o mapa empresta:
  //   J o jogo   leva(ms, f), dorme(ms) o relógio dele   vel a pressa   cam, vaiCam(y), quadroDe(lugar), limita(y)   eu o jogador   naTrilha(trecho, f), chega(v), pof(...)
  //   nos, reg, mundo, tela() { W, H }   som(nome, dados)   treme(força)   mexeu() pede um quadro novo   cinema(liga) esconde os botões
  //   letreiro(pequeno, grande) o nome no meio da tela   legenda(texto) a fala do Bob embaixo ('' tira)   le() põe o mapa como a partida está
  root.FarolCenas = function (K) {
    const J = K.J, LADO = 11;   // o bloco no ar
    // presente: a travessia grátis está esperando nesta ponte (as lanternas dela acendem)   pulso: de 0 a 1, por onde vai a luz que sai do Farol pra
    // fazer as tábuas   brasa: quanto cada tábua dourada ainda brilha
    // brilhos: os andares que estão fechando: [{ k: andar, f: 0 a 1, forte }]   pulo: { k, dy }, o que está desse andar pra cima se mexe um pixel no encaixe
    // batida: { k, f }, o clarão dele   lampejo: { x, y, f }, a estrela em cima do enfeite novo   mais, maisF: o número do lado da torre e a força dele
    // Como ela aparece agora. n: blocos de pé   luz, telhado, noite: de 0 a 1   fica: a névoa teimosa, de 1 a 0   vista: a ponte e a estrada dela estão no mapa
    // abre: a clareira que a luz faz na névoa, em volta da ponte   feixe: { a: ângulo, l: alcance, w: abertura, ouro: quanto ele doura }
    const E = { tem: false, n: 0, luz: 0, telhado: 1, noite: 0, fica: 1, vista: false, abre: 0, feixe: null, brilhos: [], pulo: null, batida: null, lampejo: null, mais: '', maisF: 0, tabuas: [], cede: [], aberto: false, gema: null, presente: false, pulso: null, brasa: [] };
    let D = null, F = null, chave = '', vidros = [], voam = [], boiam = [], vez = 0, cena = null, relogio = 0, emObra = null;   // cena: { tipo, desde, pulou, solta }

    const onde = () => K.reg.obra, topo = () => { const c = K.mundo.cruza['normal>ponte']; return c ? [R(c.ate[0]), R(c.ate[1])] : [121, 711]; }, alvo = () => { const [x, y] = topo(); return [x, y + 1]; }, lanterna = () => [onde().x, onde().y - A.lanterna(D.andares)],
      rumo = () => { const [lx, ly] = lanterna(), [x, y] = topo(); return { a: Math.atan2(y + 18 - ly, x - lx), l: Math.hypot(x - lx, y + 18 - ly) }; };   // da lanterna até o meio da ponte

    // Do jeito que está guardado. Chamado toda vez que o mapa se arruma
    function le() {
      const S = J.estado(); acaba(); E.tem = !!(K.reg.obra && J.obra); if (!E.tem) return; D = J.obra.desenho(); chave = '';
      const vista = D.acesa && (!S || M.existe(S, 'ponte')); Object.assign(E, { n: D.blocos.length, luz: D.acesa ? 1 : 0, telhado: 1, noite: 0, vista, fica: vista ? 0 : 1, abre: vista ? 1 : 0, feixe: null, tabuas: [], cede: [], aberto: !!S && 'ponte' in S.mapa.fez, gema: null, presente: vista && !!S && J.obra.presente() && !!M.ponte(S), pulso: null, brasa: [] });
    }
    // As sobras da obra: o brilho, o encaixe e o número. Se o mapa sai da tela no meio, o relógio dele para, e elas voltariam congeladas
    const varre = () => { clearTimeout(relogio); Object.assign(E, { brilhos: [], pulo: null, batida: null, lampejo: null, mais: '', maisF: 0 }); };
    // Uma cena que não espera ninguém foi interrompida (a pessoa seguiu caminho): o que faltava chegar já está no lugar
    function acaba() { varre(); if (!cena) return; const c = cena; cena = null; vez++; voam = []; E.gema = E.pulso = null; E.brasa = []; if (c.tipo === 'ponte') { E.noite = 0; E.feixe = null; } if (c.tipo === 'obra') { E.n = c.ate; E.telhado = 1; J.obra.chegaram(); } if (c.tipo === 'luz') { K.cinema(false); K.legenda(''); J.silencio(false); } if (c.fim) c.fim(); }

    // ==================== Desenhar ====================
    function torre() {
      const n = E.n, pronta = D.pronta && n >= D.blocos.length, arrumando = Object.fromEntries(E.brilhos.map(b => [b.k, Math.min(7, Math.floor(b.f * 8))])), k = [n, pronta, R(E.luz * 6), R(E.telhado * 26), D.blocos.length, D.broche, D.andares, JSON.stringify(arrumando)].join(); if (k === chave) return F.c; chave = k;
      F = F || folha(A.LARGO, A.ALTO); F.g.clearRect(0, 0, F.w, F.h); const antes = papel(F.g), d = { ...D, blocos: D.blocos.slice(0, n), pronta }; A.torre(xy, d, { luz: E.luz, telhado: E.telhado, arrumando }); papel(antes); vidros = A.vidros(d); return F.c;
    }
    // no chão, antes dos lugares e do jogador
    function chao(g, t) {
      if (!E.tem) return; const { x, y } = onde(), m = K.mundo.remendo;
      // a ponte sempre esteve lá: antes da luz, o que se vê é a sombra dela por trás da névoa. A estrada e o baú, só depois
      if (m) { if (E.vista) g.drawImage(m.c, m.x, m.y); for (const b of boiam) tabua(b.x, b.y, b.cor, b.f, g); const [px, py] = topo(); A.ponte(xy, px, py, E); }
      const c = torre(), X = x - A.MEIO, Y = y - A.CHAO; if (!E.pulo || !E.pulo.dy) g.drawImage(c, X, Y); else { const h = A.lugar(E.pulo.k * 8, D.andares).y + 4; g.drawImage(c, 0, h, A.LARGO, A.ALTO - h, X, Y + h, A.LARGO, A.ALTO - h); g.drawImage(c, 0, 0, A.LARGO, h, X, Y + E.pulo.dy, A.LARGO, h); }
      for (const b of E.brilhos) {   // o brilho que corre pelos oito blocos: o que ele já passou está arrumado
        const q = A.lugar(b.k * 8, D.andares), u = A.lugar(b.k * 8 + 7, D.andares), a = X + q.x, z = X + u.x + u.w, meio = leva1(a - 5, z + 5, b.f); for (const [w, f] of [[8, .28], [4, .6], [1.5, 1]]) { const de = Math.max(a, R(meio - w)), ate = Math.min(z, R(meio + w)); if (ate > de) { g.globalAlpha = f * (b.forte ? 1 : .8); xy(de, Y + q.y - (w > 5 ? 0 : 1), ate - de, w > 5 ? 4 : 6, '#fffbe0'); } } g.globalAlpha = 1;
      }
      if (E.batida) { const { k, f } = E.batida, q = A.lugar(k * 8, D.andares), u = A.lugar(k * 8 + 7, D.andares), dy = E.pulo ? E.pulo.dy : 0; g.globalAlpha = f; xy(X + q.x - 1, Y + q.y - 1 + dy, u.x + u.w - q.x + 2, 6, '#ffe9a6'); g.globalAlpha = 1; }   // o clarão do encaixe
    }
    // uma tábua que a correnteza está levando
    function tabua(x, y, cor, f, g) { g.globalAlpha = f; xy(x - 10, y, 20, 4, '#0f3f5e'); xy(x - 9, y, 18, 2, cor); xy(x - 9, y, 18, 1, claro(cor, .5)); xy(x - 12, y + 3, 5, 1, '#c7fff1'); xy(x + 8, y + 2, 4, 1, '#c7fff1'); g.globalAlpha = 1; }
    // A névoa que nunca sai do meio do segundo rio é a mesma do mapa, só que parada ali. Quando a luz encosta, ela vira montinhos e se desfaz (meio)
    const ilha = () => { if (!E.tem || !K.mundo.remendo || E.fica <= 0) return null; const [x, y] = alvo(); return { x, y: y - 3, rx: 41, ry: 38, f: E.fica }; };
    function meio(g, t) { if (E.tem && E.abre > 0 && E.fica > 0 && K.mundo.remendo) { const [x, y] = alvo(); g.globalAlpha = .55 + .4 * E.fica; A.nevoeiro(xy, x, y, t, E.fica); g.globalAlpha = 1; } }

    // Onde bate luz: a névoa do mapa e a noite não cobrem
    function formas() {
      const l = [], [x, y] = alvo(), bola = (a, b, rx, ry) => p => { p.moveTo(a + rx, b); p.ellipse(a, b, rx, ry, 0, 0, Math.PI * 2); }; if (E.abre > 0) l.push(bola(x, y - 4, 45 * E.abre, 36 * E.abre)); const [lx, ly] = E.luz > 0 ? lanterna() : [];
      if (E.noite > 0 && E.luz > .5) l.push(bola(lx, ly + 8, 34, 28));
      if (E.feixe) { const { a, l: longe, w = .165 } = E.feixe, c = (d, r) => [lx + Math.cos(a + d) * r, ly + Math.sin(a + d) * r]; l.push(p => { p.moveTo(...c(-1.4, 3)); p.lineTo(...c(-w, longe)); p.lineTo(...c(w, longe)); p.lineTo(...c(1.4, 3)); p.closePath(); }); }
      return l;
    }
    // tudo que a tela mostra, com folga dos lados (deitada, ela é bem mais larga que o caminho)
    const visto = () => { const { W, H } = K.tela(); return [-W, K.cam.y - 80, W * 3, H + 200]; };
    function recorta(g) { if (E.tem) for (const f of formas()) { g.beginPath(); g.rect(...visto()); f(g); g.clip('evenodd'); } }
    // A torre é mais alta que a névoa: onde ela está, a névoa não passa na frente
    function fura(N, dx) { if (!E.tem) return; const { x, y } = onde(), g = N.F.g; g.globalCompositeOperation = 'destination-out'; g.drawImage(torre(), x + dx - A.MEIO, y - A.CHAO - N.y0); g.globalCompositeOperation = 'source-over'; }
    // por cima da névoa: a noite, a luz e o que está no ar
    function frente(g, t) {
      if (!E.tem) return; const { x, y } = onde();
      if (E.noite > 0) { g.save(); recorta(g); g.globalAlpha = .56 * E.noite; xy(...visto(), '#081330'); g.restore(); g.globalAlpha = (E.feixe && E.feixe.ouro || .13) * E.noite; g.fillStyle = '#ffd98a'; g.beginPath(); for (const f of formas()) f(g); g.fill('nonzero'); g.globalAlpha = 1; }
      if (E.luz > .5) { const [lx, ly] = lanterna(), v = J.reduz ? 0 : Math.sin(t / 900); halo(lx, ly, 21 + v * 2, '#ffe39a' + hex(.24 + v * .05 + E.noite * .2)); halo(lx, ly, 9, '#fff8dc' + hex(.4)); for (const [a, b, c] of vidros) halo(x - A.MEIO + a, y - A.CHAO + b, 5, c + hex(.3 + E.noite * .4)); }
      if (E.presente || E.pulso || E.brasa.some(Boolean)) {
        const [px, py] = topo(); if (E.presente && !E.noite) { halo(px, py + 19, 34, '#ffe39a26'); halo(px, py + 19, 21, '#ffe39a30'); for (const s of [-13, 12]) halo(px + s, py + 27, 8, '#fff6cf50'); }
        if (E.pulso != null) { const { a, l } = rumo(); for (let i = 5; i >= 0; i--) { const p = Math.max(0, E.pulso - i * .035), [lx, ly] = lanterna(), x1 = lx + Math.cos(a) * l * p, y1 = ly + Math.sin(a) * l * p, s = 11 - i * 1.6; if (!i) halo(x1, y1, 17, '#ffe39a90'); g.globalAlpha = 1 - i * .16; xy(R(x1 - s / 2), R(y1 - s / 2), R(s), R(s), i > 1 ? A.OURO : '#fff6cf'); } g.globalAlpha = 1; }
        E.brasa.forEach((f, i) => { if (!f || !E.tabuas[i]) return; const q = A.vao(px, py, i), dy = R(E.cede[i] || 0); halo(q.x + 10, q.y + 1 + dy, 15, A.OURO + hex(.18 + f * .4)); g.globalAlpha = Math.max(0, f * 1.4 - .5); xy(q.x, q.y + dy, q.w, q.h, '#fffbe6'); g.globalAlpha = 1; });
      }
      for (const q of voam) if (q.f > 0 && q.f < 1) { const e = q.f * q.f * (3 - 2 * q.f), s = leva1(LADO * .75, 5, e), X = leva1(q.x0, q.x, e), Y = leva1(q.y0, q.y, e) - Math.sin(Math.PI * e) * q.alto; if (q.luz) { halo(X, Y, 11, '#ffe39a90'); xy(R(X - s / 2), R(Y - s / 2), R(s), R(s), A.OURO); xy(R(X - s / 4), R(Y - s / 4), Math.max(1, R(s / 2)), Math.max(1, R(s / 2)), '#fffbe6'); } else bloco(X - s / 2, Y - s / 2, s, s, q.cor); }
      if (E.lampejo) { const { x: a, y: b, f } = E.lampejo; T.estrela(R(a), R(b), '#fffbe0', f < .3 || f > .75 ? 1 : 3); }
      if (E.maisF > 0) { g.globalAlpha = entre(E.maisF * 2); A.numero(xy, x + 30, y - 52 - R((1 - E.maisF) * 6), E.mais); g.globalAlpha = 1; }
      if (E.gema) { const { id, x: a, y: b, s = 1 } = E.gema, q = J.arte(id); if (q) { halo(a, b, 17, '#fff3b0a0'); if (s >= 1) letras(R(a) - 8, R(b) - 8, q.linhas, q.cores); else xy(a - 4 * s, b - 4 * s, 8 * s, 8 * s, '#fff8dc'); } }
    }

    // ==================== A obra cresce ====================
    // Os blocos da aventura passada saem de quem jogou e se encaixam. Não segura ninguém: enquanto isso a aventura já pode começar.
    // Curta de propósito: no máximo 2 segundos, e a primeira vez um pouco mais devagar
    function constroi(espera = 0) {
      const p = E.tem && J.obra.pendente(); if (!p || p.ate <= p.de) return Promise.resolve(); acaba();
      D = J.obra.desenho(p.ate); chave = ''; const N = p.ate - p.de, primeira = !p.de, minha = ++vez, q = D.porAndar; E.n = p.de; E.telhado = D.pronta ? 0 : 1; E.mais = '+0';
      let solta; const fim = emObra = new Promise(ok => { solta = ok; }); cena = { tipo: 'obra', desde: performance.now(), ate: p.ate, fim: solta };
      if (J.reduz) { acaba(); if (!D.pronta) { const diz = (texto, ms, depois) => { E.mais = texto; E.maisF = texto ? 1 : 0; K.mexeu(); if (texto) relogio = setTimeout(depois, ms); }; diz('+' + N, 1500, () => diz(p.ate + '/' + D.andares * q, 2200, () => diz(''))); } return fim; }   // ninguém voa: a torre já cresceu, e o número conta quanto. Pronta, quem fala é a luz
      const cada = entre(1150 / N, 24, primeira ? 130 : 90), voo = primeira ? 460 : 340, hora = [], { x, y } = onde(); let t0 = espera, fechados = 0; for (let i = 0; i < N; i++) { hora[i] = t0; const fechou = (p.de + i + 1) % q === 0; t0 += cada + (fechou ? fechados++ ? 60 : 150 : 0); } const dura = hora[N - 1] + voo, andares = fechados; fechados = 0; let caiu = 0, tocou = -99;   // o primeiro andar respira; os seguintes emendam
      voam = hora.map((h, i) => { const l = A.lugar(p.de + i, D.andares), ch = D.blocos[p.de + i], c = '01234abcde'.indexOf(ch); return { h, f: 0, x: x - A.MEIO + l.x + l.w / 2, y: y - A.CHAO + l.y + 2, cor: A.JOGO[c % 5], c, alto: 30 + (i * 7) % 13 }; });
      (async () => {
        await K.leva(dura, z => {
          if (minha !== vez) return; const t = z * dura; for (const b of voam) { if (t >= b.h && b.x0 == null) { const e = K.eu, longe = !e.vis; b.x0 = longe ? 4 : e.x; b.y0 = longe ? 1090 : e.y - 16; } b.f = b.x0 == null ? 0 : (t - b.h) / voo; }
          while (caiu < N && t >= hora[caiu] + voo) {
            const b = voam[caiu++], n = p.de + caiu; E.n = n; E.mais = '+' + caiu; E.maisF = 1; K.pof(b.x, b.y, b.cor, 2, .5, 120); if (t - tocou > 38) { tocou = t; K.som('fBloco', { cor: b.c % 5, vidro: b.c > 4, oitava: Math.floor((n - 1) / q / 3) }); }
            if (n % q === 0) fecha(n / q - 1, fechados++, fechados === andares, D.pronta && n === D.blocos.length);
          }
        }); if (minha !== vez) return;
        if (D.pronta) { await K.leva(330, k => { E.telhado = Math.max(.02, k * k); }); if (minha !== vez) return; E.telhado = 1; K.som('fTelhado'); K.treme(2.4); J.vibra([30, 20, 40]); for (const s of [-1, 1]) K.pof(x + s * 11, lanterna()[1] - 6, '#efe6cf', 8, .9); }
        if (!D.pronta) E.mais = p.ate + '/' + D.andares * q;   // o "+14" vira "43/64": o que foi ganho e onde a obra está, no mesmo lugar
        K.leva(D.pronta ? 500 : 2100, k => { if (minha === vez) E.maisF = 1 - entre(k * 4 - 3); }); const c = cena; cena = null; voam = []; J.obra.chegaram(); K.calma(); if (c) c.fim();
      })(); return fim;
    }

    // Um andar fechou. A luz corre pelos oito blocos, eles se arrumam atrás dela, e a estrutura encaixa.
    // passo: quantos já fecharam nesta aventura. O primeiro ganha a cena inteira, os do meio passam depressa e sobem de tom, o último fecha a frase.
    // calma: é o último da obra. Ele só brilha: o que vem depois é a cena do telhado e da luz, e nada disputa com ela
    function fecha(k, passo, ultimo, calma) {
      const forte = (!passo || ultimo) && !calma, b = { k, f: 0, forte }, minha = vez, { x, y } = onde(), q = A.lugar(k * 8, D.andares), u = A.lugar(k * 8 + 7, D.andares), Y = y - A.CHAO + q.y; E.brilhos.push(b); K.som('fAndar', { passo, forte });
      K.leva(forte ? 250 : 140, f => { if (minha !== vez) return; b.f = f; if (f < 1) return; E.brilhos = E.brilhos.filter(o => o !== b); K.leva(130, z => { if (minha === vez) E.batida = z < 1 ? { k, f: (1 - z) * (forte ? .8 : .5) } : null; }); J.vibra(forte ? [7, 26, 13] : 8); if (calma) return;
        K.leva(120, z => { if (minha === vez) E.pulo = z >= 1 ? null : { k, dy: z < .5 ? 1 : z < .85 ? -1 : 0 }; });
        const cor = A.JOGO['01234abcde'.indexOf(A.arruma(D.blocos.slice(k * 8, k * 8 + 8))[3]) % 5]; for (const [s, X] of [[-1, x - A.MEIO + q.x], [1, x - A.MEIO + u.x + u.w]]) { K.pof(X + s * 2, Y + 2, cor, forte ? 3 : 1, .5, 150); if (forte) K.pof(X + s * 2, Y + 1, '#ffe39a', 2, .65, 110); }
        const e = A.lugarDoEnfeite(k, D.andares); if (e) K.leva(420, z => { if (minha === vez) E.lampejo = z < 1 ? { x: x - A.MEIO + e[0], y: y - A.CHAO + e[1], f: z } : null; });   // uma lamparina, um ninho, um sino: quem olhar, acha
      });
    }

    // ==================== A luz ====================
    // Uma vez na vida: o Vale escurece, a lanterna acende, o feixe procura e encontra a ponte. Um toque termina na hora. Só fica guardado que ela
    // foi vista no fim: se a página fechar no meio, ela começa de novo. deNovo: a pessoa pediu pra rever, nada muda no que está guardado
    const TR = { escurece: 700, pisca: 800, acende: 1120, letreiro: 1250, varre: 1650, para: 2950, abre: 3250, some: 3000, fora: 3850, fala: 3750, volta: 6250, fim: 7000 };
    async function revela(deNovo) {
      if (!E.tem) return; acaba(); K.vel = 1;   // quem apressou a caminhada não apressou esta cena
      const minha = ++vez, c0 = K.cam.y, { H } = K.tela(), [ax, ay] = alvo(); D = J.obra.desenho(1e9); chave = ''; E.n = D.blocos.length;
      const [lx, ly] = lanterna(), certo = Math.atan2(ay - ly, ax - lx), longe = Math.hypot(ax - lx, ay - ly), c1 = K.limita(H >= 352 ? (ay - 46 + onde().y + 12) / 2 - H / 2 : ay - H * .42), ponte = K.nos.ponte;   // cabem os dois na tela, ou a câmera vai até a ponte
      Object.assign(E, { luz: 0, noite: 0, vista: false, fica: 1, abre: 0, feixe: null, telhado: 1 }); if (ponte) ponte.oculto = true; K.cinema(true); J.silencio(true);
      const pronto = () => { Object.assign(E, { luz: 1, noite: 0, vista: true, fica: 0, abre: 1, feixe: null }); if (ponte) ponte.oculto = false; K.cinema(false); K.legenda(''); J.silencio(false); if (!deNovo) J.obra.acendeu(); K.vaiCam(c0, true); K.mexeu(); };
      const fala = 'Essa ponte... Achei que ela só existia em história.';
      if (J.reduz) {   // sem nada se mexendo: a cena já montada, até a pessoa tocar
        Object.assign(E, { luz: 1, noite: 1, vista: true, fica: 0, abre: 1, feixe: { a: certo, l: longe } }); if (ponte) ponte.oculto = false; K.vaiCam(c1, true); K.letreiro('Você construiu o', 'Farol do Vale'); K.legenda(fala); K.mexeu();
        await new Promise(ok => { cena = { tipo: 'luz', desde: performance.now(), solta: ok }; setTimeout(ok, 9000); }); cena = null; if (minha === vez) pronto(); return;
      }
      const eu = cena = { tipo: 'luz', desde: performance.now(), pulou: false }, feito = {}, uma = (nome, quando, t, f) => { if (t >= quando && !feito[nome]) { feito[nome] = 1; f(); } }, som = (n, a) => { if (!eu.pulou) K.som(n, a); };
      await K.leva(TR.fim, z => {
        if (minha !== vez) return; const t = z * TR.fim; E.noite = entra(t / TR.escurece) * (1 - entra((t - TR.volta) / 600));
        E.luz = t >= TR.acende ? 1 : (t > TR.pisca && t < TR.pisca + 80) || (t > TR.pisca + 170 && t < TR.pisca + 230) ? .8 : 0; uma('p1', TR.pisca, t, () => som('fEstala')); uma('p2', TR.pisca + 170, t, () => som('fEstala'));
        uma('acende', TR.acende, t, () => { som('fAcende'); if (!eu.pulou) { J.vibra([20, 60, 30]); K.pof(lx, ly, '#ffe39a', 14, 1.2, 40); } }); uma('nome', TR.letreiro, t, () => { if (!eu.pulou) K.letreiro('Você construiu o', 'Farol do Vale'); });
        uma('varre', TR.varre, t, () => { E.vista = true; som('fFeixe'); }); if (t >= TR.varre) { const q = entra((t - TR.varre) / (TR.para - TR.varre)), some = 1 - entra((t - TR.volta) / 500); E.feixe = some > .02 ? { a: leva1(certo - 1.5, certo, q), l: leva1(330, longe, entra((t - TR.para) / 250)) * some } : null; }
        E.abre = entra((t - TR.para) / (TR.abre - TR.para + 200)); E.fica = 1 - entra((t - TR.some) / (TR.fora - TR.some)); uma('some', TR.some, t, () => { som('fNevoa'); if (ponte) ponte.oculto = false; }); uma('ponte', TR.some + 380, t, () => { som('fPonte'); if (!eu.pulou) K.pof(ax, ay - 20, '#3fe0d0', 12, 1, 60); });
        uma('fala', TR.fala, t, () => { if (!eu.pulou) K.legenda(fala); }); K.cam.y = leva1(c0, c1, entra((t - TR.varre - 150) / (TR.para - TR.varre))) * 1; if (t > TR.volta) K.cam.y = leva1(c1, c0, entra((t - TR.volta) / (TR.fim - TR.volta))); K.cam.para = null;
      }); if (minha !== vez) return; cena = null; pronto();
    }

    // ==================== A travessia da ponte ====================
    // A partida já está paga e guardada quando isto começa: seis peças viram tábua, a pessoa passa, o baú abre, e a correnteza leva as seis.
    // As duas antigas ficam: é por isso que a ponte pede tábua nova em toda aventura. de: de onde a pessoa veio   qual: a relíquia
    // doFarol: é a travessia de presente, e quem faz as tábuas é a luz. Por um segundo o Vale escurece como na revelação, o feixe chega na ponte e
    // elas nascem douradas. O tempo da travessia é o mesmo
    const TV = { sai: 60, chega: 520, voa: 300, cada: 85, voo: 330, passa: 900, passou: 1560, para: 1780, sobe: 1840, pega: 2320, fim: 2600 }, ESPERA = 27;   // ESPERA: a quantos pixels da margem a pessoa para, pra não tapar a ponte enquanto as tábuas caem
    async function atravessa(de, qual, cores, c1, doFarol) {
      const k = de + '>ponte', c = K.mundo.cruza[k], v = K.nos.ponte, [tx, ty] = topo(), ordem = A.FALTAM.slice().reverse(), minha = ++vez, eu = K.eu, c0 = K.cam.y, para = c.ini - ESPERA / K.mundo.trilhas[k].length; let foot = -1, caiu = 0; Object.assign(E, { tabuas: [], cede: [], aberto: false, gema: null, pulso: null, brasa: [], noite: 0, feixe: null }); boiam = [];
      const lascas = ordem.map((i, n) => { const q = A.vao(tx, ty, i); return { i, h: TV.voa + n * TV.cada, f: 0, x: q.x + 10, y: q.y + 1, cor: doFarol ? A.OURO : cores[n % cores.length], alto: doFarol ? 6 : 24, luz: doFarol }; }); if (J.reduz) { E.aberto = true; E.presente = false; return; }
      cena = { tipo: 'ponte', desde: performance.now() }; const feito = {}, uma = (nome, quando, t, f) => { if (t >= quando && !feito[nome]) { feito[nome] = 1; f(); } }; voam = lascas; eu.no = null; eu.anda = true; K.som('mPulo'); if (doFarol) { K.som('fPulso'); J.vibra([8, 40, 14]); }
      await K.leva(TV.fim, z => {
        if (minha !== vez) return; const t = z * TV.fim, f = t < TV.passa ? leva1(0, para, entra((t - TV.sai) / (TV.chega - TV.sai))) : t < TV.passou ? leva1(para, c.fim, entre((t - TV.passa) / (TV.passou - TV.passa))) : leva1(c.fim, 1, entra((t - TV.passou) / (TV.para - TV.passou))), naPonte = f > c.ini && f < c.fim;
        if (t < TV.para) { K.naTrilha(k, f); K.pisa(k, f); eu.anda = !(t > TV.chega && t < TV.passa); const i = Math.floor(f * K.mundo.trilhas[k].length / 20); if (i !== foot) { foot = i; K.som('mPasso', { i, madeira: naPonte }); if (!naPonte) K.pof(eu.x, eu.y, '#e9c27a', 2, .4); } if (naPonte) { const j = Math.max(0, Math.min(7, Math.floor((eu.y - ty) / 4))); E.cede[j] = 1; } }
        E.cede = E.cede.map(a => a > .05 ? a * .82 : 0); if (doFarol) { const { a, l } = rumo(), q = entra(t / TV.voa); E.noite = .8 * Math.min(entra(t / 170), 1 - entra((t - TV.passa - 330) / 480)); E.feixe = E.noite > .02 ? { a, l: l * q + 24 * q, w: .105, ouro: .3 } : null; E.pulso = t < TV.voa + 40 ? q : null; if (t >= TV.voa) E.presente = false; E.brasa = E.brasa.map(f => Math.max(t < TV.para ? .12 : 0, f > .04 ? f * .93 : 0)); }
        for (const b of lascas) { if (t >= b.h && b.x0 == null) { b.x0 = doFarol ? tx - 6 + (b.i % 3) * 5 : eu.x; b.y0 = doFarol ? ty + 74 : eu.y - 16; } b.f = b.x0 == null ? 0 : (t - b.h) / TV.voo; }
        while (caiu < lascas.length && t >= lascas[caiu].h + TV.voo) { const b = lascas[caiu]; E.tabuas[b.i] = b.cor; E.cede[b.i] = 2; if (doFarol) { E.brasa[b.i] = 1; K.pof(b.x, b.y, '#ffe39a', 3, .6, 60); } K.som(doFarol ? 'fDourada' : 'mTabua', { i: caiu++ }); J.vibra(8); for (const s of [-11, 11]) K.pof(b.x + s, b.y + 3, doFarol ? '#ffe39a' : '#bdf7ff', 2, .5); }
        K.cam.y = leva1(c0, c1, entra((t - 300) / 1200)); K.cam.para = null;
        uma('para', TV.para, t, () => { K.chega(v); eu.cara = 'feliz'; K.leva(1500, q => { for (const b of boiam) b.anda(q); if (q === 1) boiam = []; }); lascas.forEach((b, n) => { const s = { x: b.x, y: b.y, cor: b.cor, f: 1, ini: n * .09 }; s.anda = q => { const w = entre((q - s.ini) / .5); if (w > 0 && E.tabuas[b.i]) { E.tabuas[b.i] = null; K.som('fLeva', { i: n }); } s.x = b.x - 58 * w * w - 6 * w; s.y = b.y + Math.sin(w * 9 + n) * 1.5 + w * 3; s.f = w <= 0 ? 0 : 1 - entra((w - .5) * 2); }; boiam.push(s); }); });
        uma('abre', TV.sobe, t, () => { E.aberto = true; K.som('mBau'); J.vibra([20, 30, 20]); K.pof(v.x, v.y - 14, '#ffc53d', 12, 1.1); });
        if (t >= TV.sobe && t < TV.fim) { const s = entra((t - TV.sobe) / 300), p = entra((t - TV.pega) / (TV.fim - TV.pega)); E.gema = { id: qual, x: leva1(v.x, eu.x, p), y: leva1(v.y - 14 - 22 * s, eu.y - 16, p), s: 1 - p * .9 }; }
      }); if (minha !== vez) return; cena = null; E.gema = E.pulso = E.feixe = null; E.brasa = []; E.noite = 0; voam = []; K.som('pick'); K.pof(eu.x, eu.y - 16, '#fff3b0', 10, 1);
    }

    // Um toque no meio de uma cena. Devolve true se ele foi gasto nela
    function pula() {
      if (!cena) return false; if (cena.tipo === 'luz') { if (performance.now() - cena.desde < 500) return true; if (cena.solta) cena.solta(); else { cena.pulou = true; K.vel = 90; } return true; }   // o dedo que começou a aventura não pula a surpresa
      if (cena.tipo === 'obra' && performance.now() - cena.desde > 250) K.vel = Math.max(K.vel, 6); return false;   // a obra não segura o toque: ele também vale pro botão que está embaixo
    }

    return { le, chao, ilha, meio, fura, recorta, frente, constroi, revela, atravessa, pula, acaba, espera: () => cena && cena.tipo === 'obra' ? emObra : Promise.resolve(), get vista() { return E.vista; }, get aberto() { return E.aberto; }, get tocando() { return cena ? cena.tipo : null; }, espia: () => ({ n: E.n, luz: E.luz, vista: E.vista, fica: +E.fica.toFixed(2), noite: +E.noite.toFixed(2), abre: +E.abre.toFixed(2), cena: cena && cena.tipo, voando: voam.length, brilhos: E.brilhos.length, mais: E.mais, numero: +E.maisF.toFixed(2), tabuas: E.tabuas.filter(Boolean).length, douradas: E.tabuas.filter(c => c === A.OURO).length, presente: E.presente, pulso: E.pulso != null, boiando: boiam.length, aberto: E.aberto, telhado: +E.telhado.toFixed(2) }) };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
