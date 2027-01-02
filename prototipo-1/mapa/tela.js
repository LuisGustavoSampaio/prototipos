// A tela do mapa: câmera, toques, painel, o personagem andando, a travessia e a cortina entre as telas.
// Pra onde dá pra ir está em mapa.js; como tudo é desenhado, em vale.js (paisagem) e cena.js (o resto). Aqui fica só a conversa com o jogador.
(function (root) {
  'use strict';
  const M = root.Mapa, A = root.Cena, T = root.Tinta, V = root.Vale, { entre, entra, mix, claro, folha, papel, letras, bloco, AMARELO, VERDE, LINHA } = T, leva1 = T.vai, R = Math.round, MEIO = V.MEIO;

  // A travessia, em milésimos, contados de quando o mapa aparece. É a vitória virando caminho:
  // os blocos da última jogada voam pro rio e viram tábuas, o jogador corre por cima e a névoa abre do outro lado.
  // Um toque na tela acelera tudo (nada é cortado). Quem já viu duas vezes vê mais depressa.
  // O portão: o chefe cai, os blocos da última jogada acendem os oito cristais do arco e as portas se abrem. Um toque acelera do mesmo jeito.
  const ABERTURA = { cai: 420, voa: 820, cada: 62, voo: 430, abre: 1830, porta: 620, fim: 2560 };
  const TRAVESSIA = { voa: 110, cada: 58, voo: 350, bandeira: 430, corre: 470, corrida: 1030, camera: 400, nevoa: 800, abre: 950, fim: 1590 }, PRESSA = 5, REPETIDA = 1.3;

  // J, o que o jogo empresta:
  //   estado() a partida de agora, ou null na tela inicial      guarda() salva a partida
  //   entrou(tela, id) abre o encontro, com a cortina fechada    abriu(tela) a cortina acabou de abrir
  //   balcao() a loja volta a subir, depois de espiar os caminhos fim() a comemoração do chefe terminou      opcoes() abre as opções
  //   dica(id, cara, texto, onde) uma fala do Bob; a promessa se cumpre quando ela fecha
  //   viagens() quantas travessias a pessoa já viu    viajou() mais uma
  //   obra: o que a pessoa já construiu (pendente, desenho, chegaram, acendeu, placa: veja farol/tela.js)    ponte() abre as três relíquias da ponte
  //   arte(id) o desenho de uma relíquia, em letras    silencio(liga) abaixa a música numa cena
  //   limpa() fecha o que ficou aberto da tela anterior
  //   liga() acorda o som    som(nome, dados)    vibra(ms)    num(v)    reduz (movimento reduzido)
  root.MapaTela = function (el, J) {
    el.innerHTML = '<canvas class="mmundo" aria-hidden="true"></canvas><div class="mnos"></div>' +
      '<div class="mtopo"><span class="coin" id="mapaMoedas" aria-label="Moedas">0</span><button type="button" class="mprog" data-m="chefe"></button><button type="button" class="gear" data-m="opcoes" aria-label="Opções">' + document.getElementById('optBtn').innerHTML + '</button></div>' +
      '<button type="button" class="mvai" data-m="eu" aria-label="Voltar pra onde estou" hidden></button><section class="mpainel" aria-live="polite"></section><div class="mlegenda" role="status" hidden></div>';
    const chefao = () => lista.find(v => v.no.tipo === 'chefe'), MUNDOS = { mina: root.Mina, cidade: root.CidadeMundo };   // sem `mundo` na região, é o Vale
    const $ = s => el.querySelector(s), tela = $('.mmundo'), ctx = tela.getContext('2d'), nosEl = $('.mnos'), P = $('.mpainel'), moedas = $('#mapaMoedas'), prog = $('.mprog'), aMim = $('.mvai');
    const som = (n, a) => J.som(n, a || {}), tabuleiro = document.getElementById('app'), nevoa = A.criaNevoa();

    let on = false, vez = 0, ocupado = false, tocando = false, espiando = false, reg = null, mundo = null, portal = null, sel = null, rota = null, altoPainel = 0;
    let U = 2, d = 1, W = 0, H = 0, cx = 0, dx = 0, alt = V.ALTO;   // U: quantos px da tela vale um pixel da arte
    let nos = {}, lista = [], pontes = {}, andados = [], po = [], raf = 0, ultimo = 0, conta = 0, suja = true, tremor = 0, sopra = false, clarao = 0;
    const cam = { y: 0, para: null, v: 0, solta: false };       // para: aonde ela vai sozinha. v: embalo do dedo. solta: quem manda é o jogador
    const eu = { x: 0, y: 0, no: null, vis: true, seta: false, anda: false, lado: 0, salto: 0, estica: 0, cara: '' };
    // Marcos: coisas do mapa que se tocam mas não são parada nenhuma. A obra da pessoa e a névoa que não sai do meio do segundo rio
    let marcos = {}, cena = null;
    let vitrine = null; const partida = () => J.estado() || (vitrine = vitrine || M.comeca(M.nucleo.newRun({ seed: 1, colorsOn: true })));

    // ==================== Tempo ====================
    // O mapa tem um relógio só dele: um toque durante uma animação faz ele correr, e tudo acelera junto
    let tempo = 0, vel = 1, fila = [];
    const leva = (ms, f) => { if (J.reduz || !on) { f(1); return Promise.resolve(); } return new Promise(ok => fila.push({ t0: tempo, ms, f, ok })); };
    const dorme = ms => leva(ms, () => {});
    const apressa = () => { vel = PRESSA; };

    // ==================== Tamanho ====================
    // Cada pixel da arte ocupa um número inteiro de pixels do aparelho. Vale a maior escala em que cabem o caminho inteiro na largura
    // (190) e, em cima do painel, o trecho entre as duas rotas e a fase vencida (285). Numa tela baixa demais ela para de encolher, e a câmera anda mais
    function escala() {
      const vw = el.clientWidth || innerWidth, vh = el.clientHeight || innerHeight; d = root.devicePixelRatio || 1; let k = Math.max(1, Math.ceil(d * vw / 224) + 2); while (k > 1 && (vw * d / k < 190 || (vh - 130) * d / k < 285)) k--;
      U = Math.max(k, Math.min(Math.ceil(1.33 * d), Math.floor(vw * d / 160))) / d; W = Math.ceil(vw / U) + 2; H = Math.ceil(vh / U); cx = W >> 1; dx = R((vw / 2 - cx * U) * d) / d;
    }
    function mede() {
      if (!el.clientWidth) return; const r = M.regiao(partida()), antes = [U, W, H, dx].join(); escala();
      const outra = reg !== r; if (outra) { reg = r; mundo = null; monta(); } const S0 = partida(), extras = Object.keys(reg.nos).filter(id => reg.nos[id].pede === 'cidade' && M.existe(S0, id)).join();
      if (!mundo || mundo.w < W + 6 || mundo.extras !== extras) { mundo = doEstaleiro(reg, extras) || (MUNDOS[reg.mundo] || V).cria(reg, W, id => M.existe(S0, id)); mundo.extras = extras; nevoa.mundo(mundo); }
      if (!outra && antes === [U, W, H, dx].join() && tela.width === W) return;
      tela.width = W; tela.height = H + 1; ctx.imageSmoothingEnabled = false; tela.style.width = W * U + 'px'; tela.style.height = (H + 1) * U + 'px'; tela.style.left = dx + 'px'; alt = mundo.alto;
      for (const v of lista) { const L = A.lugar(v.no.tipo), s = v.b.style; s.left = dx + (cx + v.x - MEIO - L.largo / 2 - 2) * U + 'px'; s.top = (v.y - L.alto - 2) * U + 'px'; s.width = (L.largo + 4) * U + 'px'; s.height = (L.alto + 16 + (L.baixo || 0)) * U + 'px'; }
      for (const id in marcos) { const m = marcos[id], s = m.b.style; s.left = dx + (cx + m.x - MEIO - m.largo / 2) * U + 'px'; s.top = (m.y - m.alto) * U + 'px'; s.width = m.largo * U + 'px'; s.height = m.alto * U + 'px'; }
      suja = true;
    }
    const naTela = (x, y) => ({ x: dx + (cx + x - MEIO) * U, y: (y - cam.y) * U });
    // ---------- O estaleiro ----------
    // Desenhar um mundo inteiro leva de meio segundo a alguns segundos num celular simples. Com o menu na frente ele vai sendo montado aos pedacinhos, e quando a
    // pessoa aperta Jogar já está pronto. Se ela for mais rápida que ele, o que faltar sai na hora
    let obraDoMundo = null; const extrasDe = (R, S0) => Object.keys(R.nos).filter(id => R.nos[id].pede === 'cidade' && M.existe(S0, id)).join();
    const passa = O => { const antes = T.papel(O.folha); const q = O.passos.next(); O.folha = T.papel(antes); if (q.done) O.mundo = q.value; };   // entre um passo e outro, o papel volta pra quem estava desenhando
    // ms: quanto dá pra gastar agora. Devolve true quando não há mais nada a fazer
    function adianta(ms) {
      const S0 = partida(), R = M.regiao(S0), X = extrasDe(R, S0), Mu = MUNDOS[R.mundo] || V; if (!on) escala(); if (mundo && reg === R && mundo.w >= W + 6 && mundo.extras === X) return true;
      let O = obraDoMundo; if (!O || O.reg !== R || O.W < W || O.extras !== X) O = obraDoMundo = { reg: R, W, extras: X, folha: null, mundo: null, passos: Mu.passos ? Mu.passos(R, W, id => M.existe(S0, id)) : (function* () { return Mu.cria(R, W, id => M.existe(S0, id)); })() }; const t = performance.now(); while (!O.mundo && performance.now() - t < ms) passa(O); return !!O.mundo;
    }
    function doEstaleiro(R, X) { const O = obraDoMundo; if (!O || O.reg !== R || O.W < W || O.extras !== X) return null; obraDoMundo = null; while (!O.mundo) passa(O); return O.mundo; }

    // ==================== Lugares ====================
    function monta() {
      nosEl.innerHTML = ''; nos = {};
      for (const id in reg.nos) { const no = reg.nos[id]; if (no.tipo === 'inicio') continue; const b = document.createElement('button'); b.type = 'button'; b.className = 'mno'; b.dataset.no = id; nosEl.appendChild(b); nos[id] = { id, no, b, x: no.x, y: no.y, cor: no.cor || M.TIPOS[no.tipo].cor || AMARELO }; }
      lista = Object.values(nos).sort((a, b) => a.y - b.y); marcos = {};
      const marco = (id, x, y, largo, alto) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mno'; b.dataset.no = id; nosEl.appendChild(b); marcos[id] = { id, b, x, y, largo, alto, cor: AMARELO }; };
      if (reg.obra) { marco('obra', reg.obra.x, reg.obra.y + 6, 46, 62); const p = reg.nos.ponte; if (p) marco('nevoa', p.x, p.y + 44, 58, 62); }
    }
    const podeIr = id => { const S = J.estado(); return !!S && !espiando && (M.livres(S).includes(id) || (id === M.aqui(S) && M.lojaAberta(S))); };
    const pe = id => { const v = nos[id], [a, b] = A.lugar(v.no.tipo).pe; return [v.x + a, v.y + b]; };
    // no começo da aventura o jogador já espera na primeira parada
    const ondeEstou = S => { const a = M.aqui(S); return nos[a] ? a : reg.nos[a].vai[0]; };
    const frenteDe = (S, id = M.aqui(S)) => S.status === 'victory' ? -90 : reg.nos[id].ve[id in S.mapa.fez ? 1 : 0];

    // Põe tudo na tela do jeito que a partida está agora
    function le() {
      cena.le(); const S = partida(), aqui = M.aqui(S), estou = ondeEstou(S), frente = M.adiante(S, aqui), t = S.mapa.trilha, livres = M.livres(S), viva = !!J.estado();
      for (const v of lista) {
        const e = M.estado(S, v.id), foi = v.id in S.mapa.fez, fase = M.tipo(S, v.id).tela === 'fase';
        Object.assign(v, { visual: e, modo: v.no.pede && !viva ? 'vivo' : e === 'perdido' ? 'perdido' : foi && (fase || M.TIPOS[v.no.tipo].gratis || v.no.pede) ? 'feito' : 'vivo', oculto: v.no.pede === 'luz' ? !cena.vista : !!v.no.pede && !M.existe(S, v.id), comigo: fase && v.id === estou, bandeira: 1, foco: false, seta: viva && !espiando && livres.includes(v.id) && v.id !== estou, cara: '', pula: 0, treme: 0, acordado: true, parado: J.reduz });
        if (v.no.tipo === 'chefe') { v.chefe = viva ? M.ficha(S, v.id).chefe : 'ninguem'; v.cor = (A.CHEFES[v.chefe] || A.CHEFES.ninguem).cor; v.vencido = foi; v.aoLado = v.no.vai.length > 0; }   // com um portão atrás, a bandeira fica do lado da passagem
        if (M.TIPOS[v.no.tipo].tela === 'fase') { const F = v.no.predio ? M.espia(S, v.id) : null; v.maquete = F && F.predio ? { casas: F.board, pid: F.pid, cristal: F.cristal, torta: F.predio === 'instavel' } : null; }
        if (v.no.tipo === 'subida') { const l = (S.mapa.pontes || {})['guardiao>subida']; v.escada = { cores: l ? l[0].map(c => T.CORES[c] || AMARELO) : [AMARELO], feitos: l && viva ? 8 : 0 }; }
        if (v.no.tipo === 'portao') v.portao = arco(M.aqui(S) === 'chefe' && viva && S.mapa.fez.chefe != null ? S.mapa.pontes : null);
        v.b.disabled = !viva; v.b.hidden = v.oculto || (M.TIPOS[v.no.tipo].tela === 'portao' && !livres.includes(v.id)); v.b.setAttribute('aria-label', rotulo(S, v, e, estou));   // com o chefe de pé na frente, quem responde ao toque é ele
      }
      if (marcos.obra) { const p = J.obra.placa(); marcos.obra.b.disabled = !viva; marcos.obra.b.setAttribute('aria-label', p.nome + '. ' + p.texto.replace(/<[^>]*>/g, '')); } if (marcos.nevoa) { marcos.nevoa.b.disabled = !viva; marcos.nevoa.b.hidden = cena.vista; marcos.nevoa.b.setAttribute('aria-label', 'Névoa parada'); }
      // O Bob está sempre na loja que vem a seguir. Ninguém sabe como ele chega antes
      const lojas = lista.filter(v => v.no.tipo === 'loja'), bob = lojas.find(v => v.id === aqui) || lojas.filter(v => frente.has(v.id)).pop() || lojas.find(v => v.id in S.mapa.fez); if (bob) bob.cara = 'normal';
      pontes = {}; for (const k of reg.constroi || []) if (mundo.cruza[k]) { const l = A.tabuas(mundo.cruza[k], (S.mapa.pontes || {})[k] || [[0, 1, 2, 3, 4, 0, 1, 2]]); pontes[k] = { c: mundo.cruza[k], l, n: l[l.length - 1].i + 1, prontas: (S.mapa.pontes || {})[k] ? 99 : 0, afunda: [], brilho: 0 }; }
      andados = (nos[aqui] ? t : [...t, estou]).slice(1).map((id, i) => [t[i] + '>' + id, 1]);
      const [x, y] = pe(estou); Object.assign(eu, { no: estou, x, y, vis: true, anda: false, lado: 0, salto: 0, estica: 0, cara: '', seta: viva && aqui !== estou });
      portal = arco((S.mapa.antes[S.mapa.antes.length - 1] || {}).pontes);   // o portão por onde se entrou nesta região, com as cores daquela jogada
      nevoa.frente = frenteDe(S); nevoa.sopro = 0; nevoa.feito = -1e9; sopra = false; moedas.textContent = J.num(S.coins); po = []; tremor = 0; passos(S); suja = true;
    }
    // O arco com as cores da última limpeza: um cristal por bloco. Sem ela, apagado e fechado
    function arco(pontes) { const l = pontes && pontes['chefe>portao']; return l ? { cores: Array.from({ length: 8 }, (_, i) => T.CORES[l[0][i % l[0].length]] || AMARELO), acesos: 8, abre: 1, brilho: 0 } : { cores: [AMARELO], acesos: 0, abre: 0, brilho: 0 }; }
    function rotulo(S, v, e, estou) {
      const F = M.ficha(S, v.id), onde = v.id === estou ? 'você está aqui' : { aqui: 'você está aqui', feito: 'concluído', livre: 'dá pra ir agora', longe: 'mais à frente', perdido: 'caminho abandonado' }[e];
      return F.nome + ', ' + onde + (F.meta && e !== 'feito' ? '. Meta ' + F.meta + ', ' + F.pecas + ' peças' + (F.tipo === 'chefe' ? '' : F.id === 'salao' || F.id === 'distrito' ? '. ' + F.aviso : ', ' + (F.premio + F.extra) + ' moedas') : '') + (F.tipo === 'ponte' && S.presente && (e === 'livre' || e === 'longe') ? '. Primeira travessia grátis' : '');
    }
    // Quanto falta pro chefe, no alto da tela: um bloco por fase e a caveira no fim. Tocar nele leva a câmera até o chefe
    function passos(S) {
      const l = M.passos(S), falta = M.faltam(S), prox = l.findIndex(p => !p.foi); prog.hidden = !J.estado();
      prog.innerHTML = l.map((p, i) => p.chefe ? '' : '<i class="' + (p.foi ? 'foi' : i === prox ? 'agoraVai' : '') + '"></i>').join('') + '<span class="cav' + (l[prox] && l[prox].chefe ? ' agoraVai' : '') + '"></span>';
      prog.setAttribute('aria-label', (falta ? (falta > 1 ? 'Faltam ' + falta + ' fases' : 'Falta 1 fase') + ' até o chefe' : 'O chefe é a próxima fase') + '. Ver o chefe');
      const Q = A.CHEFES[(chefao() || {}).chefe] || A.CHEFES.ninguem, F = folha(11, 9), antes = papel(F.g); letras(0, 0, ['.kkkkkkkkk.', 'kwwwwwwwwwk', 'kwwwwwwwwwk', 'kwkkwwwkkwk', 'kweewwweewk', 'kwwwwkwwwwk', '.kwwwwwwwk.', '.kwkwkwkwk.', '.kkkkkkkkk.'], { k: LINHA, w: Q.cor, e: Q.olho }); papel(antes); A.usa(ctx); prog.querySelector('.cav').appendChild(F.c);
    }

    // ==================== Câmera ====================
    const limita = y => entre(y, 0, Math.max(0, alt - H + altoPainel / U));
    // O enquadramento de cada parada: de onde eu vim até pra onde posso ir, tudo em cima do painel
    function quadroDe(id, painel = altoPainel) { const N = reg.nos[id], [a, b] = N.depois && id in partida().mapa.fez ? N.depois : N.quadro, livre = H - painel / U, m = entre((livre - (b - a)) * .6, 12, 46); return entre(a - m, 0, Math.max(0, alt - H + painel / U)); }
    const repouso = () => quadroDe(M.aqui(partida()));
    function foco() {
      if (!sel || sel === 'rotas' || sel === eu.no) return cam.solta && !altoPainel ? limita(cam.y) : repouso();
      if (marcos[sel]) { const m = marcos[sel], pe = H - altoPainel / U - 10; let lo = m.y + 8 - pe, hi = m.y - m.alto - 40; if (lo > hi) hi = lo; return limita(entre(cam.para === null ? cam.y : cam.para, lo, hi)); }
      const v = nos[sel], L = A.lugar(v.no.tipo), pe = H - altoPainel / U - 8, cima = v.y - L.alto - 46, baixo = v.y + (v.no.tipo === 'chefe' ? 46 : 26); let lo = baixo - pe, hi = cima; if (lo > hi) hi = lo; return limita(entre(cam.para === null ? cam.y : cam.para, lo, hi));
    }
    const vaiCam = (y, ja) => { if (ja || J.reduz) { cam.y = y; cam.para = null; suja = true; } else cam.para = y; };

    // ==================== Quadro a quadro ====================
    function quadro(t) {
      raf = 0; if (!on) return; if (J.parado && J.parado()) { ultimo = 0; raf = setTimeout(() => { raf = requestAnimationFrame(quadro); }, 250); return; } raf = requestAnimationFrame(quadro);   // com o menu por cima, o mapa espera sem gastar nada
      const calmo = !fila.length && !po.length && !dedo && cam.para === null && Math.abs(cam.v) < 2 && tremor < .3;
      if (calmo && (J.reduz ? !suja : ++conta % (J.coberto() ? 6 : 2))) return;   // tudo parado: metade dos quadros basta (atrás de uma janela, bem menos; com movimento reduzido, nenhum)
      const dt = entre((t - (ultimo || t)) / 1000, .001, .1); ultimo = t; suja = false; tempo += dt * 1000 * vel;
      for (const w of fila.slice()) { const k = entre((tempo - w.t0) / w.ms); w.f(k); if (k >= 1) { fila = fila.filter(o => o !== w); w.ok(); } }
      for (const k in pontes) { const f = pontes[k].afunda; for (let i = 0; i < f.length; i++) if (f[i]) f[i] = Math.abs(f[i]) < .2 ? 0 : f[i] * Math.exp(-dt * vel * 13); }
      po = po.filter(p => { p.t += dt * vel; if (p.t >= p.vida) return false; p.vy += p.g * dt * vel; p.x += p.vx * dt * vel; p.y += p.vy * dt * vel; return true; });
      tremor = tremor < .3 ? 0 : tremor * Math.exp(-dt * 9);
      if (!dedo || !dedo.andou) {
        if (cam.para !== null) { cam.y += (cam.para - cam.y) * (1 - Math.exp(-dt * 8.5)); if (Math.abs(cam.para - cam.y) < .25) { cam.y = cam.para; cam.para = null; } }
        else if (!filme && (cam.v || cam.y !== limita(cam.y))) { cam.y += cam.v * dt; cam.v *= Math.exp(-dt * 4.5); const l = limita(cam.y); if (l !== cam.y) { cam.v *= .7; cam.y += (l - cam.y) * (1 - Math.exp(-dt * 14)); if (Math.abs(l - cam.y) < .3) cam.y = l; } if (Math.abs(cam.v) < 2) cam.v = 0; }
      }
      personagem(t); desenha(t);
    }
    let espiao = null;   // onde estão os olhos do chefe na tela, pra dar pra tocar neles
    function desenha(t) {
      if (!mundo || tela.width !== W) return; const S = J.estado(), px = v => R(v * U * d) / d, treme = tremor > .3 ? R((Math.random() * 2 - 1) * tremor) : 0, y0 = Math.floor(cam.y), ch = chefao();
      tela.style.transform = 'translate3d(0,' + -px(cam.y - y0) + 'px,0)'; nosEl.style.transform = 'translate3d(0,' + px(-cam.y) + 'px,0)';
      // enquanto o chefe está fora da tela, os olhos dele aparecem na névoa: do lado do caminho no começo, entre as duas rotas mais adiante
      const yE = 38, longe = entre((cam.y - 150) / 70) * entre(nevoa.em(y0 + yE) * 1.6 - .25), xE = R(50 * entre((cam.y - 300) / 70)); espiao = longe > .3 && S ? naTela(MEIO + xE, cam.y + yE) : null;
      if (nos.ponte) nos.ponte.aberto = cena.aberto; const trecho = rota && !tocando ? M.aqui(partida()) + '>' + rota : null;
      A.pinta({ ctx, W, H: H + 1, cam: y0 + treme, cx, M: mundo, farol: reg.obra ? cena : null, nos: lista.filter(v => !v.oculto), pontes: Object.values(pontes), andados, aceso: mundo.trilhas[trecho] ? trecho : null, eu, sel: rota || sel, po, N: nevoa, sopra, espreita: ch && ch.vencido ? 0 : longe, espiaX: xE, espiaY: yE, chefe: ch && ch.chefe, porta: portal, clarao, reduz: J.reduz }, t);
      const longeDeMim = eu.y - 6 > cam.y + H - altoPainel / U || eu.y - 30 < cam.y; if (aMim.hidden === (!!S && !ocupado && longeDeMim)) aMim.hidden = !aMim.hidden;
    }

    // O personagem olha pra onde você escolheu e, sem nada pra fazer, dá um pulinho
    let tedio = 0;
    function personagem(t) {
      if (!eu.no || eu.anda) return; const alvo = nos[rota || sel]; if (!tocando) eu.lado = alvo && alvo.id !== eu.no ? entre(R((alvo.x - eu.x) / 26), -1, 1) : 0; for (const v of lista) if (v.no.tipo === 'chefe') v.olha = [eu.x, eu.y];
      if (J.reduz || tocando || ocupado) return; if (t > tedio) { if (tedio && Math.random() < .5) pulinho(6, 280); tedio = t + 2600 + Math.random() * 3000; }
    }
    const pulinho = (h, ms) => leva(ms, k => { eu.salto = h * 4 * k * (1 - k); eu.estica = k < .12 || k > .9 ? -3 : k < .5 ? 2 : 0; if (k === 1) eu.salto = eu.estica = 0; });
    // Pó: quadradinhos da arte. forca espalha, g é o peso
    function pof(x, y, cor, n, forca = 1, g = 190) { if (J.reduz) return; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (14 + Math.random() * 46) * forca; po.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 26 * forca, g, c: Math.random() < .2 ? '#ffffff' : cor, s: Math.random() < .35 ? 3 : 2, vida: .28 + Math.random() * .4, t: 0 }); } }
    function latido(v) { som('bark'); v.cara = 'feliz'; leva(320, k => { v.pula = 6 * 4 * k * (1 - k); if (k === 1) v.pula = 0; }).then(() => setTimeout(() => { if (v.cara) v.cara = 'normal'; suja = true; }, 900)); }
    // a névoa recua até uma altura, e os montinhos se abrem pros lados. Ninguém precisa esperar
    function abreNevoa(ate, ms = 950) { const de = nevoa.frente, s0 = nevoa.sopro; if (J.reduz || !on) { nevoa.frente = ate; nevoa.feito = -1e9; suja = true; return; } sopra = true; leva(ms, k => { nevoa.frente = leva1(de, ate, entra(k)); nevoa.sopro = s0 + 34 * entra(k); }).then(() => { sopra = false; }); }

    // ==================== Painel ====================
    // Um lugar, ou as duas rotas lado a lado. Tocar só mostra: quem confirma é sempre o botão
    function abre(id, o = {}) {
      const S = J.estado(); if (!S || ocupado && !o.cedo) return; if (M.rotas(S).includes(id)) { rota = id; id = 'rotas'; } else rota = null;
      const igual = sel === id && P.classList.contains('on'); sel = id; suja = true; for (const v of lista) v.foco = v.id === rota;
      P.innerHTML = painel(S, id); P.style.setProperty('--mc', id === 'rotas' ? (rota ? nos[rota].cor : AMARELO) : (nos[id] || marcos[id]).cor);
      if (!igual) { P.classList.remove('renova'); if (P.classList.contains('on')) { void P.offsetWidth; P.classList.add('renova'); } }
      P.classList.add('on'); el.classList.add('compainel'); altoPainel = P.offsetHeight; el.style.setProperty('--mp', altoPainel + 'px'); if (!o.parada) { cam.solta = false; vaiCam(foco()); }
      if (o.sozinho && !igual) som('mAbre'); falas();
    }
    // O Bob espia por cima do painel e diz uma coisa só. Não escurece nem segura ninguém: o botão já está ali embaixo. Some quando a pessoa segue
    let bobAli = ''; function falas() {
      const S = J.estado(), n = S && on && !espiando && !S.mapa.r && principal() ? S.mapa.trilha.length : 0, [id, cara, texto] = n === 1 ? ['mapa', 'feliz', 'Vença a fase pra atravessar o rio!'] : n === 2 ? ['caveira', 'lambendo', 'Aquela caveira lá em cima é o chefe. Já falta menos!'] : [], vale = id && J.fala(id) ? id : ''; if (vale === bobAli) return; const velho = $('.mbob'); if (velho) velho.remove(); bobAli = vale; if (!vale) return;
      const e = document.createElement('div'); e.className = 'mbob'; e.setAttribute('role', 'status'); e.innerHTML = J.bob(cara) + '<p>' + texto + '</p>'; P.before(e); som('bark');
    }
    function recolhe() { sel = rota = null; altoPainel = 0; suja = true; P.classList.remove('on', 'renova'); el.classList.remove('compainel'); el.style.setProperty('--mp', '0px'); for (const v of lista) v.foco = false; if (bobAli) { bobAli = ''; const e = $('.mbob'); if (e) e.remove(); } }
    // o próximo passo está sempre no painel: a loja onde cheguei, a escolha entre as rotas ou a única parada que vem a seguir
    function oferece(o) { const S = J.estado(); if (!on || !S || ocupado) return; const l = M.livres(S); abre(espiando || l.length > 1 ? 'rotas' : M.naPorta(S) ? M.aqui(S) : l[0] || M.aqui(S), { sozinho: true, ...o }); }
    const principal = () => { const S = J.estado(), l = M.livres(S); return espiando || l.length > 1 ? sel === 'rotas' : sel === (M.naPorta(S) ? M.aqui(S) : l[0]); };

    const moeda = v => '<span class="coin">' + J.num(v) + '</span>', botao = (m, texto, cls = 'main') => '<button type="button" class="' + cls + '" data-m="' + m + '">' + texto + '</button>';
    function painel(S, id) {
      if (id === 'rotas') return painelRotas(S); if (marcos[id]) return painelMarco(S, id); if (nos[id].no.tipo === 'ponte') return painelPonte(S, id);
      const F = M.ficha(S, id), vou = podeIr(id), foi = id in S.mapa.fez, perdido = F.estado === 'perdido', porta = M.naPorta(S) && id === M.aqui(S);
      const aviso = perdido ? 'Esse caminho ficou pra trás.' : foi && F.tela === 'fase' ? 'Vencida com <b>' + J.num(F.fez || 0) + ' pontos</b>.' : foi ? (vou ? 'Continua aberta até você seguir caminho.' : 'Você já passou por aqui.') : F.aviso;
      const nums = F.tela === 'fase' && !foi && !perdido ? '<div class="tnum"><div><small>Meta</small><b>' + J.num(F.meta) + '</b></div><div><small>Peças</small><b>' + F.pecas + (F.bonusChefe ? ' ★' : '') + '</b></div>' + (F.final || id === 'salao' || id === 'distrito' ? '' : '<div><small>' + (id === 'quartzo' || id === 'aqueduto' ? 'Fixo' : 'Prêmio') + '</small>' + moeda(F.premio + F.extra) + '</div>') + '</div>' : '';
      const acao = vou ? (porta && M.rotas(S).length ? botao('rotas', 'Ver caminhos', 'leve') : '') + botao('vai', foi ? 'Voltar pra loja' : F.botao) : botao('volta', 'Voltar', 'leve');
      if (F.tela !== 'fase' && !perdido) return '<div class="mpr"><div><b>' + F.nome + '</b><small>' + aviso + '</small></div></div><div class="mpl so">' + acao + '</div>';
      const mini = miniDe(id); if (mini && !foi && !perdido) return '<div class="mpt comMini">' + mini + '<div><b>' + F.nome + '</b>' + (F.guarda ? '<small>' + GUARDA[F.guarda] + '</small>' : '') + perigo(F.perigo) + '</div></div>' + (F.tipo === 'chefe' || ['distrito', 'quartzo', 'aqueduto'].includes(id) ? '<p>' + aviso + '</p>' : '') + '<div class="mpl' + (nums ? '' : ' so') + '">' + nums + acao + '</div>';
      return '<div class="mpt"><b>' + F.nome + '</b>' + (F.perigo && !foi && !perdido ? '<span class="perigo p' + F.perigo + '" role="img" aria-label="Dificuldade ' + F.perigo + ' de 4">' + [1, 2, 3, 4].map(i => '<i' + (i <= F.perigo ? ' class="on"' : '') + '></i>').join('') + '</span>' : '') + '</div>' + (aviso ? '<p>' + aviso + '</p>' : '') + '<div class="mpl' + (nums ? '' : ' so') + '">' + nums + acao + '</div>';
    }
    const GUARDA = { forja: 'Depois dela, a Forja', bau: 'Depois dela, o Baú' }, miniDe = id => { const v = nos[id]; return v && v.maquete ? root.CidadeArte.mini(v.maquete.casas, v.maquete.pid, el.clientHeight < 600 ? 1 : 1.5, { torta: v.maquete.torta, cristal: v.maquete.cristal }) : ''; };
    // A Casa Torta e a Fragilidade foram feitas uma pra outra: quem tem a relíquia vê o desenho dela preso no cartão da casa. Nenhuma palavra a mais
    const ligaDe = (S, id) => S.torta && M.predioDe(S, id) === 'instavel' && M.nucleo.hasRelic(S, 'fragil') ? '<i class="liga" role="img" aria-label="Combina com a sua Fragilidade">' + (a => a ? root.CidadeArte.pinta(a.linhas, a.cores, 1) : '')(J.arte('fragil')) + '</i>' : '';
    const perigo = n => n ? '<span class="perigo p' + n + '" role="img" aria-label="Dificuldade ' + n + ' de 4">' + [1, 2, 3, 4].map(i => '<i' + (i <= n ? ' class="on"' : '') + '></i>').join('') + '</span>' : '';
    const cartaz = (nome, texto, botoes) => '<div class="mpr"><div><b>' + nome + '</b><small>' + texto + '</small></div></div><div class="mpl so' + (botoes.split('<button').length > 3 ? ' tres' : '') + '">' + botoes + '</div>';
    // A obra da pessoa conta quanto já foi. Pronta, ela leva até a ponte e deixa rever a luz. A névoa só faz a pergunta
    function painelMarco(S, id) {
      if (id === 'nevoa') return cartaz('Névoa parada', 'Ela nunca sai daqui. Tem algo ali atrás.', botao('volta', 'Voltar', 'leve'));
      const p = J.obra.placa(); return cartaz(p.nome, p.texto, botao('volta', 'Voltar', 'leve') + (cena.vista ? botao('rever', 'Rever a luz', 'leve') + (M.ponte(S) ? botao('veponte', 'Ver a ponte') : '') : ''));
    }
    // Olhar as três relíquias é de graça e vale em qualquer hora, desde o começo da aventura. Quem confirma é a tela que abre
    function painelPonte(S, id) {
      const p = M.ponte(S), nome = M.nome(S, id); if (!p) return cartaz(nome, id in S.mapa.fez ? 'A correnteza levou as suas. Só as duas tábuas antigas ficam.' : 'Esse caminho ficou pra trás.', botao('volta', 'Voltar', 'leve'));
      return cartaz(nome, p.presente ? 'Leve <b>1 de 3 relíquias</b>. A primeira travessia é grátis!' : p.custo ? 'Leve <b>1 de 3 relíquias</b> por ' + p.custo + ' peças.' : 'Leve <b>1 de 3 relíquias</b>, de graça.', botao('volta', 'Voltar', 'leve') + botao('olha', 'Ver as três'));
    }
    // As duas rotas de uma vez, com o que muda entre elas. Na porta da loja (ou de dentro dela) é só consulta
    function painelRotas(S) {
      const l = M.rotas(S).map(id => M.ficha(S, id)), escolhe = !espiando && M.livres(S).length > 1, mesma = l.every(F => F.meta === l[0].meta);
      if (l.every(F => M.TIPOS[F.tipo].gratis)) return '<div class="mpr"><div><b>Escolha a rota</b><small>Um prêmio grátis. A outra se fecha.</small></div>' + (rota ? botao('vai', 'Seguir') : '') + '</div><div class="rotas">' +
        l.map(F => '<button type="button" class="rota ' + F.tipo + '" data-m="rota" data-id="' + F.id + '" aria-pressed="' + (rota === F.id) + '"><b>' + F.nome + '</b><small>' + F.aviso + '</small></button>').join('') + '</div>';
      if (l.every(F => F.tipo === 'predio')) return '<div class="mpr"><div><b>Qual você derruba?</b><small>Meta de ' + J.num(l[0].meta) + ' nas duas. A outra fica de pé</small></div>' + (rota ? botao('vai', 'Entrar') : '') + '</div><div class="rotas">' +
        l.map(F => '<button type="button" class="rota predio" data-m="rota" data-id="' + F.id + '" aria-pressed="' + (rota === F.id) + '">' + miniDe(F.id) + ligaDe(S, F.id) + '<b>' + M.curto(S, F.id) + '</b><small class="' + F.guarda + '">' + (F.guarda === 'forja' ? 'Guarda a Forja' : 'Guarda o Baú') + '</small></button>').join('') + '</div>';
      const pt = M.ponte(S); if (l.some(F => F.tipo === 'ponte')) return '<div class="mpr"><div><b>Escolha a rota</b><small' + (pt.presente ? ' class="presente"><i class="luzinha"></i>Primeira travessia grátis. <span>Depois, ' + pt.preco + ' peças.</span>' : '>' + (pt.custo ? 'A ponte leva ' + pt.custo + ' peças da próxima fase' : 'A ponte está de graça')) + '</small></div>' + (rota ? botao('vai', rota === pt.id ? 'Ver' : 'Seguir') : '') + '</div><div class="rotas">' +
        l.map(F => '<button type="button" class="rota ' + F.tipo + (F.id === pt.id && pt.presente ? ' presente' : '') + '" data-m="rota" data-id="' + F.id + '" aria-pressed="' + (rota === F.id) + '"><b>' + (F.id === pt.id ? M.curto(S, F.id) : F.nome) + '</b>' + (F.id === pt.id ? '<small>1 de 3 relíquias</small>' : '<span>Você tem' + moeda(S.coins) + '</span>') + '</button>').join('') + '</div>';
      const deve = l.some(F => F.deve); return '<div class="mpr"><div><b>' + (escolhe ? 'Escolha a rota' : 'Depois da loja') + '</b><small>' + (deve ? 'Já sem as ' + l.find(F => F.deve).deve + ' peças da ponte' : mesma ? 'Meta de ' + J.num(l[0].meta) + ' nas duas' : 'Metas diferentes') + '</small></div>' +
        (espiando ? botao('balcao', 'Voltar pra loja') : !escolhe ? botao('porta', 'Voltar') : rota ? botao('vai', 'Seguir') : '') + '</div><div class="rotas">' +
        l.map(F => '<button type="button" class="rota ' + F.tipo + '" data-m="rota" data-id="' + F.id + '" aria-pressed="' + (rota === F.id) + '"><b>' + M.curto(S, F.id) + '</b><span><em' + (F.menos || F.deve ? ' class="ruim"' : '') + '>' + F.pecas + ' peças</em>' + moeda(F.premio + F.extra) + '</span></button>').join('') + '</div>';
    }

    // ==================== Andar ====================
    // onde o jogador está numa fração da trilha. Nas pontas ele sai de uma parada e entra na outra
    function naTrilha(k, f) {
      const [de, para] = k.split('>'), pts = mundo.trilhas[k], n = pts.length - 1, p = pts[entre(R(n * f), 0, n)], q = pts[entre(R(n * (f + .035)), 0, n)], a = nos[de] ? pe(de) : [reg.nos[de].x, reg.nos[de].y], b = pe(para), c = mundo.cruza[k], z = pts[n];
      eu.x = p[0] + (b[0] - z[0]) * entra((f - .77) / .23); eu.y = p[1] + (a[1] - pts[0][1]) * (1 - entra(f / .16)) + (b[1] - z[1]) * entra((f - .84) / .16) - (c && f > c.ini && f < c.fim ? 2 : 0); eu.lado = f > 0 && f < 1 ? Math.sign(R(q[0] - p[0])) : 0;
    }
    async function vai(id) {
      const S = J.estado(); if (!S || ocupado || !podeIr(id)) return; if (M.tipo(S, id).tela === 'ponte') return J.ponte();   // quem confirma é a tela das relíquias
      if (bobAli) J.ouviu(bobAli); cena.acaba(); const v = nos[id], de = M.aqui(S), k = de + '>' + id, minha = ++vez;
      ocupado = tocando = true; vel = 1; J.liga(); J.preparaMusica?.(id); recolhe(); cam.solta = false; eu.cara = ''; eu.seta = false; for (const o of lista) o.seta = false;
      if (eu.no === id) await pulinho(10, 210);
      else {
        abandona(S, id); const n = mundo.trilhas[k].length, ms = entre(n * 5.6, 640, 900), c0 = cam.y, c1 = quadroDe(id, 0); let foot = -1; if (nos[de]) nos[de].comigo = false; andados.push([k, 0]); eu.no = null; eu.anda = true; abreNevoa(reg.nos[id].ve[0], ms); som('mPulo');
        await leva(ms, q => { const f = entra(q), i = Math.floor(f * n / 24); naTrilha(k, f); andados[andados.length - 1][1] = f; cam.y = leva1(c0, c1, f); cam.para = null; if (i !== foot && q < 1) { foot = i; som('mPasso', { i }); pof(eu.x, eu.y, '#e9c27a', 2, .4); } }); if (minha !== vez) return; eu.anda = false;
      }
      if (minha !== vez) return; chega(v); await dorme(150); if (minha !== vez) return;
      // a escolha vale a partir daqui, e já fica guardada antes de a tela trocar
      const t = M.entra(S, id); J.guarda(); if (!t) { ocupado = tocando = false; le(); oferece(); return; }
      J.sincronizaMusica?.();
      const c = naTela(v.x, v.y - 10); if (t === 'portao') { J.entrou(t, id); let toca; await cortina(c.x, c.y, v.cor, () => { toca = mostra({ novo: true }); }); return toca(); }
      await cortina(c.x, c.y, v.cor, () => { some(); J.entrou(t, id); }); J.abriu(t, id);
    }
    function chega(v) {
      const [x, y] = pe(v.id); Object.assign(eu, { no: v.id, x, y, anda: false, lado: 0, salto: 0 }); if (M.TIPOS[v.no.tipo].tela === 'fase') v.comigo = true; tremor = J.reduz ? 0 : 1.6; suja = true;
      for (const s of [-1, 1]) pof(x + s * 9, y, s < 0 ? AMARELO : v.cor, 6, .8); som('mEncaixe'); J.vibra([16, 24, 30]); leva(200, k => { eu.estica = k < .45 ? -5 : k < .8 ? 2 : 0; });
    }
    const coresDaPonte = () => { const S = J.estado(); return Array.from({ length: 6 }, (_, i) => T.CORES[(S.seed + i * 3 + (i >> 1)) % S.numColors]); };
    // A pessoa escolheu a relíquia e pagou: a partida já está do outro lado, e guardada. Falta só ver
    async function atravessa(de, qual) {
      const S = J.estado(), minha = ++vez, cores = coresDaPonte(), doFarol = !!(S.mapa.premios.ponte || {}).presente; cena.acaba(); ocupado = tocando = true; vel = 1; recolhe(); cam.solta = false; eu.cara = ''; eu.seta = false; for (const o of lista) o.seta = false;
      if (nos[de]) nos[de].comigo = false; abandona(S, 'ponte'); andados.push([de + '>ponte', 0]); P.innerHTML = painelRotas(S); if (!J.reduz) abreNevoa(frenteDe(S), 1500);
      await cena.atravessa(de, qual, cores, quadroDe('ponte', P.offsetHeight), doFarol); if (minha !== vez) return; ocupado = tocando = false; vel = 1; const ali = [eu.x, eu.y]; le(); if (!J.reduz) [eu.x, eu.y] = ali; oferece(); await conselho(S);
    }
    // Quem não foi escolhido perde a cor. Vale pra tudo que só se alcançava por lá
    function abandona(S, id) { const vivos = M.adiante(S, id).add(id), l = lista.filter(v => (v.visual === 'livre' || v.visual === 'longe') && !vivos.has(v.id)); for (const v of l) { Object.assign(v, { visual: 'perdido', modo: 'perdido', seta: false, foco: false }); pof(v.x, v.y - 10, '#708091', 14, .9); } if (l.length) som('mRui'); }

    // ==================== Chegadas e conclusões ====================
    // Mostra o mapa. o.novo: aventura nova. o.concluiu: o lugar que acabou de ser vencido. o.venceu: o chefe caiu. o.espia: só pra olhar, com a loja aberta.
    // Se tem uma travessia que ninguém viu ainda, é ela que toca: na hora da vitória ou, se o jogo foi fechado no placar, quando ele voltar.
    // Devolve a função que toca a animação: com a cortina, ela só começa quando dá pra ver
    function mostra(o = {}) {
      J.limpa(); cena.acaba(); const S = J.estado(), minha = ++vez, chave = S && S.mapa.travessia; el.hidden = false; on = tabuleiro.inert = true; vel = 1; ocupado = tocando = false; espiando = !!o.espia; dedo = null; filme = null; fila = [];
      recolhe(); el.classList.toggle('vitrine', !S); mede(); le(); cam.solta = false; cam.v = 0;
      const abriu = S && S.mapa.abre; if (chave || abriu) { S.mapa.travessia = null; S.mapa.abre = false; J.guarda(); }   // a partir daqui a cena já foi vista: recarregar no meio mostra a ponte pronta, ou o portão aberto
      const anima = !J.reduz && S; let toca = null; cedo = querIr = false;
      if (anima && o.novo) toca = estreia(minha); else if (anima && chave) toca = travessia(chave, minha, o); else if (anima && abriu) toca = reg.id === 'mina' ? sobeEscada(minha, o) : abertura(minha, o); else if (anima && o.concluiu) toca = conclusao(o.concluiu); else if (S && o.venceu) toca = (chefao() || {}).chefe === 'carregador' ? descanso(minha) : queda(minha);
      if (S && !filme && !o.novo && !o.venceu) { oferece({ parada: true, sozinho: false }); vaiCam(repouso(), true); if (chave) brilha(pontes[chave]); } else if (!S) vaiCam(repouso(), true);
      A.usa(ctx); desenha(performance.now()); ultimo = 0; if (!raf) raf = requestAnimationFrame(quadro);
      return async () => {
        const p = chegando(); if (toca) { tocando = true; await toca(); if (minha !== vez) return; tocando = ocupado = cedo = false; vel = 1; eu.cara = ''; suja = true; if (querIr) { querIr = false; if (sel) return vai(sel); } }
        else if (p) { if (!p.luz) cena.constroi(150); else { recolhe(); ocupado = tocando = true; await cena.constroi(150); if (minha !== vez) return; await cena.revela(); if (minha !== vez) return; ocupado = tocando = false; vel = 1; le(); } }   // a página fechou no meio da cena: ela volta
        if (S && !o.venceu && !o.espia) { if (!sel) oferece(); await conselho(S); if (minha !== vez) return; if (p) await daObra(p, minha); else await doPresente(S); }
      };
    }
    // No começo de uma aventura, o que a passada construiu ainda está pra chegar. null = nada, ou não é a hora
    function chegando() { const S = J.estado(), p = S && reg.obra && S.mapa.trilha.length === 1 && !S.mapa.r && !S.obra ? J.obra.pendente() : null; return p && (p.ate > p.de || p.luz) ? p : null; }
    // Depois da cena, o Bob explica o que acabou de acontecer. Uma vez só, e só se a pessoa ainda está parada ali
    async function daObra(p, minha) {
      await cena.espera(); if (minha !== vez || ocupado || J.coberto()) return;
      if (p.luz) await doPresente(J.estado()); else await J.dica('obra', 'feliz', 'Olha só! As linhas que você limpou viraram parede. Cada aventura ergue mais um pouco, até quando a gente perde!', 'bottom');
    }
    // Uma travessia grátis guardada é notícia, uma vez. Usada, a mesma hora serve pra lembrar que dá pra espiar a ponte daqui
    async function doPresente(S) {
      const pt = M.ponte(S); if (!pt || pt.pode || ocupado || J.coberto()) return; if (pt.presente) return J.dica('presente', 'feliz', 'Você ergueu o Farol! A primeira travessia da ponte é <b>por conta dele</b>.', 'bottom');
      if (S.mapa.trilha.length === 1) await J.dica('luz', 'feliz', 'Toque no Farol quando quiser: a luz mostra as três relíquias da ponte.', 'bottom');
    }
    function some() { cena.acaba(); vez++; on = tabuleiro.inert = false; el.hidden = true; fila = []; po = []; filme = null; dedo = null; ocupado = tocando = espiando = false; recolhe(); }
    async function conselho(S) { if (S.mapa.trilha.length === 1 && !S.mapa.r) return; if (M.livres(S).includes('ponte') && M.ponte(S).custo) await J.dica('ponte', 'lambendo', 'A ponte dá uma relíquia, mas leva ' + M.ponte(S).custo + ' peças da próxima fase. Olhar as três é de graça!', 'bottom'); else if (M.livres(S).length > 1 && M.lugar(S, M.livres(S)[0]).tipo === 'predio') await J.dica('predios', 'lambendo', 'Duas construções, e só dá pra derrubar uma. Olha bem onde cada uma tem buraco, e o que você tem na mochila!', 'bottom'); else if (M.livres(S).length > 1 && M.TIPOS[M.lugar(S, M.livres(S)[0]).tipo].gratis) await J.dica('premios', 'lambendo', 'Só dá pra levar um! A Forja fortalece o que você já faz. O Baú traz uma relíquia nova.', 'bottom'); else if (M.livres(S).length > 1) await J.dica('bifurca', 'lambendo', 'Dois caminhos, e só dá pra ir por um. O de elite paga mais, mas tem menos peças!', 'bottom'); }

    // Aventura nova: a câmera desce do chefe até a primeira parada, e o jogador chega andando pela estrada
    let cedo = false, querIr = false;   // cedo: o painel já responde, com ele ainda chegando   querIr: a pessoa apertou Jogar nessa hora
    function estreia(minha) {
      const p = chegando(), S = J.estado(), curta = J.viagens() > 1 || S.mapa.r > 0, k = 'inicio>' + reg.nos.inicio.vai[0], logo = !(p && p.luz) && podeIr(eu.no) ? eu.no : null, c1 = logo ? (P.innerHTML = painel(S, logo), quadroDe(logo, P.offsetHeight)) : repouso(), convida = () => { if (logo && minha === vez) { cedo = true; abre(logo, { cedo: true, parada: true, sozinho: true }); } }, ch = chefao(), id = eu.no; if (S.mapa.r) titulo(); ocupado = true; ch.acordado = false; nos[id].comigo = false; eu.seta = false; eu.no = null; eu.vis = false; andados = [];
      vaiCam(curta ? c1 : 0, true);
      return async () => {
        if (!curta) { await dorme(200); if (minha !== vez) return; ch.acordado = true; ch.treme = 1; som('mRonco'); J.vibra([30, 40, 50]); await dorme(420); ch.treme = 0; if (minha !== vez) return; leva(1150, q => { cam.y = leva1(0, c1, entra(q)); }); await dorme(260); if (minha !== vez) return; convida(); await dorme(360); } else convida();
        ch.acordado = true; if (minha !== vez) return; eu.vis = eu.anda = true; const obra = p && cena.constroi(curta ? 60 : 520), n = mundo.trilhas[k].length,   // os blocos da aventura passada chegam junto com ele
          [x0, y0] = mundo.trilhas[k][0]; let foot = -1; if (!mundo.frente) { pof(x0, y0 - 8, '#46b56a', 22, 1.3); pof(x0, y0 - 14, '#1a8c69', 12, 1); }   // numa tela larga dá pra ver: ele sai do meio da mata
        await leva(760, q => { const f = q * (2 - q), i = Math.floor(f * n / 22); naTrilha(k, f); andados = [[k, f]]; if (i !== foot && q < 1) { foot = i; som('mPasso', { i }); pof(eu.x, eu.y, '#e9c27a', 2, .4); } }); if (minha !== vez) return;
        andados = [[k, 1]]; chega(nos[id]); eu.seta = true; await dorme(180);
        if (p && p.luz) { eu.seta = false; await obra; if (minha !== vez) return; eu.cara = 'susto'; await cena.revela(); if (minha !== vez) return; le(); }
      };
    }

    // O nome da região, uma vez, por cima do mapa. Some sozinho e não segura ninguém
    const titulo = () => letreiro('Região ' + (M.REGIOES.indexOf(reg) + 1), reg.nome);
    function letreiro(pequeno, grande) { const e = document.createElement('div'); e.className = 'mtitulo'; e.setAttribute('role', 'status'); e.innerHTML = '<small>' + pequeno + '</small><b>' + grande + '</b>'; el.appendChild(e); setTimeout(() => e.remove(), 2600); }

    // ---------- O portão ----------
    function abertura(minha, o) {
      const S = J.estado(), v = chefao(), p = nos.portao, l = S.mapa.pontes['chefe>portao'], TR = ABERTURA, G = p.portao, PEDRAS = A.cristalDoArco; Object.assign(v, { vencido: false, comigo: true, bandeira: 0 }); Object.assign(G, { acesos: 0, abre: 0 }); p.seta = false; eu.cara = 'susto';
      P.innerHTML = painel(S, 'portao'); const c1 = quadroDe('chefe', P.offsetHeight); ocupado = true; vel = J.viagens() > 3 ? REPETIDA : 1; vaiCam(c1, true); nevoa.frente = -90;
      const blocos = l.flatMap((f, j) => f.map((cor, i) => ({ i, f: j, cor: T.CORES[cor] || AMARELO, x: MEIO, w: 9, h: 9 }))), voam = partidaDosBlocos(blocos, o.blocos), F = filme = { t: 0, voam, fim: false };
      // os blocos esperam o chefe cair; depois cada um sobe até a sua pedra do arco
      F.pinta = g => { let sobrou = false; const antes = papel(g); for (const q of voam) { const f = (F.t - TR.voa - q.i * TR.cada - q.f * 40) / TR.voo; if (f >= 1) continue; sobrou = true; const e = entre(f), m = e * e * (3 - 2 * e), [a, b] = PEDRAS(q.i % 8), s = leva1(q.s, 6, m), X = leva1(q.X, cx + p.x + a - MEIO - 3, m), Y = leva1(q.Y, p.y + b - 3 - Math.floor(cam.y), m) - Math.sin(Math.PI * m) * 18 - (e ? 0 : 1.5 * Math.sin(F.t / 170 + q.i)); bloco(X, Y, s, s, q.cor); } papel(antes); return sobrou; };
      if (!o.blocos) veu(g => F.pinta(g) && !F.fim).solta();
      return async () => {
        const feito = {}, uma = (nome, quando, f) => { if (F.t >= quando && !feito[nome]) { feito[nome] = 1; f(); } }, n = Math.min(8, l[0].length);
        await leva(TR.fim, z => {
          const t = F.t = z * TR.fim; if (t < TR.cai) { v.treme = t > 60 ? 1 + t / 210 : 0; tremor = Math.max(tremor, t > 60 ? 1.2 : 0); } uma('ronca', 60, () => { som('mRonco', { alto: 1 }); J.vibra([40, 30, 60]); });
          uma('cai', TR.cai, () => { desfaz(v); }); if (feito.cai) v.bandeira = entre((t - TR.cai - 120) / 420);
          for (let i = 0; i < 8; i++) uma('c' + i, TR.voa + TR.voo + Math.min(i, n - 1) * TR.cada + (i >= n ? 60 : 0), () => { G.acesos = i + 1; som('mAcende', { i }); J.vibra(7); const [a, b] = PEDRAS(i); pof(p.x + a, p.y + b, G.cores[i], 5, .7); });
          uma('abre', TR.abre, () => { som('mPonte'); som('mRonco'); J.vibra([30, 20, 50]); tremor = 2.2; leva(420, k => { G.brilho = k < 1 ? 1 - k : 0; }); for (const s of [-1, 1]) pof(p.x + s * 20, p.y - 2, '#8f7fb0', 10, .9, 120); eu.cara = 'feliz'; }); G.abre = entra((t - TR.abre) / TR.porta);
        });
        F.fim = true; filme = null; if (minha !== vez) return; Object.assign(G, { acesos: 8, abre: 1, brilho: 0 }); p.seta = v.vencido = true; v.bandeira = 1; cam.y = c1; pulinho(11, 300); som('mFeito');
      };
    }

    // ---------- A escada pra Cidade ----------
    // O Guardião cai do jeito dele, e os blocos da última jogada sobem um por cima do outro, até sumir na luz. Um toque acelera
    function sobeEscada(minha, o) {
      const S = J.estado(), v = chefao(), p = nos.subida, E = p.escada, l = S.mapa.pontes['guardiao>subida'], duas = M.nucleo.duasMetas(S), arma = duas && S.venceuPor !== 'pontos'; Object.assign(v, { vencido: false, comigo: true, bandeira: 0, joias: duas ? S.armadura - S.quebrados : undefined, rachas: 0, nu: false }); E.feitos = 0; p.seta = false; eu.cara = 'susto';
      P.innerHTML = painel(S, 'subida'); const c1 = quadroDe('guardiao', P.offsetHeight); ocupado = true; vel = J.viagens() > 3 ? REPETIDA : 1; vaiCam(c1, true); nevoa.frente = -90;
      const voam = partidaDosBlocos(Array.from({ length: 8 }, (_, i) => ({ i, f: 0, cor: T.CORES[l[0][i % l[0].length]] || AMARELO, x: MEIO, w: 9, h: 9 })), o.blocos), F = filme = { t: 0, voam, fim: false }, TR = { voa: 60, cada: 120, voo: 430 };
      F.pinta = g => { let sobrou = false; const antes = papel(g); for (const q of voam) { const f = (F.t - TR.voa - q.i * TR.cada) / TR.voo; if (f >= 1) continue; sobrou = true; const e = entre(f), m = e * e * (3 - 2 * e), [a, b] = A.degrau(q.i), w = leva1(q.s, 22, m), h = leva1(q.s, 6, m); bloco(leva1(q.X, cx + p.x + a - MEIO - 11, m), leva1(q.Y, p.y + b - Math.floor(cam.y), m) - Math.sin(Math.PI * m) * 16 - (e ? 0 : 1.5 * Math.sin(performance.now() / 170 + q.i)), w, h, q.cor); } papel(antes); return sobrou; };
      if (!o.blocos) veu(g => F.pinta(g) && !F.fim).solta();
      return async () => {
        if (arma) { await rompe(v, minha); if (minha !== vez) return; } else { await dorme(160); v.treme = 1.4; tremor = 1.4; som('mRonco', { alto: 1 }); J.vibra([40, 30, 60]); await dorme(320); if (minha !== vez) return; }
        desfaz(v); leva(420, k => { v.bandeira = k; }); await dorme(260); if (minha !== vez) return; const fim = TR.voa + 7 * TR.cada + TR.voo;
        await leva(fim, z => { F.t = z * fim; for (let i = E.feitos; i < 8 && F.t >= TR.voa + i * TR.cada + TR.voo; i++) { E.feitos = i + 1; som('mTabua', { i, n: 8 }); J.vibra(7); const [a, b] = A.degrau(i); pof(p.x + a, p.y + b, E.cores[i % E.cores.length], 5, .7); } });
        F.fim = true; filme = null; if (minha !== vez) return; E.feitos = 8; p.seta = v.vencido = true; v.bandeira = 1; eu.cara = 'feliz'; pulinho(11, 300); som('mPonte'); await dorme(260);
      };
    }
    // ---------- O descanso do Carregador ----------
    // Ele não cai: senta. A cidade desce dos ombros dele e encosta no chão, e as nuvens embaixo se abrem. Um toque acelera
    function descanso(minha) {
      const v = chefao(); ocupado = true; Object.assign(v, { vencido: false, comigo: true, pouso: 0, bandeira: 0 }); eu.cara = 'susto'; vaiCam(repouso(), true);
      return async () => {
        await dorme(260); v.treme = .8; som('mRonco'); J.vibra([20, 30, 20]); await dorme(420); v.treme = 0; if (minha !== vez) return; som('cdSuspiro'); eu.cara = 'feliz'; let bateu = false;
        await leva(1700, k => { v.pouso = k; if (k > .78 && !bateu) { bateu = true; som('cdPousa'); J.vibra([50, 30, 90]); tremor = J.reduz ? 0 : 4; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) pof(v.x + s * (26 + i * 14), v.y + 12, i % 2 ? '#fff0d4' : '#ffd9a0', 9, 1.1, 90); } }); if (minha !== vez) return;
        v.vencido = true; v.pouso = 1; letreiro('O Carregador descansa', 'A cidade pousou'); for (let i = 0; i < 4; i++) { pulinho(9, 260); som('mAcende', { i: i * 2 }); pof(v.x - 40 + i * 27, v.y - 26, T.CORES[i], 9, 1.2, 120); await dorme(270); if (minha !== vez) return; } await dorme(780); if (minha !== vez) return; J.fim();
      };
    }

    // ---------- A travessia ----------
    let filme = null;   // { t: quanto já passou, ... } enquanto ela toca
    // de onde sai cada bloco: do placar, se ele estava aberto; senão, do ar, em cima do jogador
    function partidaDosBlocos(l, blocos) {
      const s = 11, n = l[l.length - 1].i + 1; return l.map(q => { const b = blocos && blocos.find(z => z.i === q.i && z.f === q.f); if (b) return { ...q, X: (b.x - dx) / U, Y: b.y / U, s: b.s / U }; const m = Math.max(1, ...l.map(z => z.f)) + 1; return { ...q, X: W / 2 + (q.i - n / 2) * (s + 1), Y: H * .34 + (q.f - m) * (s + 1), s }; });
    }
    function travessia(k, minha, o) {
      const [de, para] = k.split('>'), Po = pontes[k], c = Po.c, a = nos[de], b = nos[para], n = Po.n, TR = TRAVESSIA, S = J.estado(), base0 = J.viagens() > 1 ? REPETIDA : 1, pts = mundo.trilhas[k].length;
      // antes da vitória: o vão no rio, a névoa do outro lado, o jogador na fase que acabou de vencer. O painel já é medido, pra a câmera parar no lugar certo de primeira
      P.innerHTML = painel(S, para); const c0 = quadroDe(de, 0), c1 = quadroDe(para, P.offsetHeight); ocupado = true; vel = base0;
      Po.prontas = 0; Object.assign(a, { modo: 'vivo', comigo: true }); andados = andados.filter(q => q[0] !== k); const trilho = [k, 0]; Object.assign(eu, { no: null, cara: 'feliz' }); [eu.x, eu.y] = pe(de); nevoa.frente = reg.nos[de].ve[1]; vaiCam(c0, true); J.viajou();
      const voam = partidaDosBlocos(Po.l, o.blocos), F = filme = { t: 0, voam, cam: c0, fim: false };
      // cada bloco sobe, passa por cima e cai no lugar dele já no formato de tábua. Devolve false quando todos caíram
      F.pinta = g => { let sobrou = false; const antes = papel(g); for (const q of voam) { const f = (F.t - TR.voa - q.i * TR.cada) / TR.voo; if (f >= 1) continue; sobrou = true; const e = entre(f), m = e * e * (3 - 2 * e), X1 = cx + q.x - MEIO, Y1 = q.y - Math.floor(cam.y), sobe = (o.blocos ? 1 : Math.min(1, F.t / 120)) * 3 * (1 - e), w = leva1(q.s, q.w, Math.max(0, m * 1.5 - .5)), h = leva1(q.s, q.h, Math.max(0, m * 1.5 - .5)); bloco(leva1(q.X, X1, m), leva1(q.Y, Y1, m) - Math.sin(Math.PI * m) * 26 - sobe, w, h, q.cor); } papel(antes); return sobrou; };
      if (!o.blocos) veu(g => F.pinta(g) && !F.fim).solta();
      return async () => {
        const feito = {}, uma = (nome, quando, f) => { if (F.t >= quando && !feito[nome]) { feito[nome] = 1; f(); } }; let foot = -1; som('mPulo', { alto: 1 });
        await leva(TR.fim, z => {
          const t = F.t = z * TR.fim, caiu = entre(Math.floor((t - TR.voa - TR.voo) / TR.cada) + 1, 0, n), q = entre((t - TR.corre) / TR.corrida), f = entra(q);
          while (Po.prontas < caiu) { const i = Po.prontas++, l = Po.l.filter(z => z.i === i), x = l[0].x, w = l[l.length - 1].x + l[l.length - 1].w - x; Po.afunda[i] = 3.5; if (i) Po.afunda[i - 1] += 1; som('mTabua', { i, n }); J.vibra(8); for (const s of [-2, w + 1]) pof(x + s, l[0].y + 5, '#bdf7ff', 2, .55); }
          uma('ponte', TR.voa + TR.voo + (n - 1) * TR.cada + 40, () => { som('mPonte'); leva(420, k => { Po.brilho = k < 1 ? 1 - k : 0; }); }); uma('nevoa', TR.nevoa, () => abreNevoa(reg.nos[para].ve[0], TR.abre));
          uma('sai', TR.corre, () => { a.comigo = false; a.modo = 'feito'; a.bandeira = 0; eu.anda = true; eu.cara = ''; andados.push(trilho); }); if (a.modo === 'feito') a.bandeira = entre((t - TR.bandeira - 60) / 300);
          if (q <= 0) { eu.salto = Math.sin(Math.PI * entre(t / 380)) * 13; } else if (q < 1) {
            eu.salto = 0; naTrilha(k, f); trilho[1] = f; const i = Math.floor(f * pts / 23), naPonte = f > c.ini && f < c.fim; if (naPonte) { const j = Math.min(n - 1, Math.floor((f - c.ini) / (c.fim - c.ini) * n)); Po.afunda[j] = Math.max(Po.afunda[j] || 0, 1.4); }
            if (i !== foot) { foot = i; som('mPasso', { i, madeira: naPonte }); if (!naPonte) pof(eu.x, eu.y, '#e9c27a', 2, .4); }
          }
          cam.y = leva1(c0, c1, entra((t - TR.camera) / (TR.corre + TR.corrida - TR.camera))); uma('chega', TR.corre + TR.corrida, () => { trilho[1] = 1; eu.cara = 'feliz'; chega(b); latido(b); });
        });
        F.fim = true; filme = null; if (minha !== vez) return; Po.prontas = 99; a.bandeira = 1; cam.y = c1;
      };
    }
    // com movimento reduzido ninguém voa nem anda: a ponte nova só acende uma vez, pra dar pra notar o que mudou
    function brilha(Po) { let i = 0; const passo = () => { Po.clarao = i > 8 ? 0 : 1 - i / 9; suja = true; if (i++ <= 8) setTimeout(passo, 110); }; passo(); }

    // Encontro vencido (ou loja visitada): a névoa recua e mostra o que vem depois
    function conclusao(id) { const v = nos[id], S = J.estado(), no = reg.nos[id]; if (!v) return null; nevoa.frente = no.ve[0]; eu.cara = 'feliz'; const loja = v.no.tipo === 'loja'; return async () => { abreNevoa(no.ve[1]); som(loja ? 'mLiga' : 'mFeito'); if (!loja) { J.vibra([12, 20, 24]); pof(eu.x, eu.y - 20, VERDE, 14, 1.2); if (v.no.tipo === 'elite') pof(v.x + 20, v.y, AMARELO, 12, 1.1); } pulinho(loja ? 6 : 11, 300); await dorme(loja ? 160 : 340); }; }
    // O chefe caiu: treme, racha e se desfaz em blocos. A bandeira sobe no lugar dele
    function desfaz(v) {
      v.vencido = true; v.treme = 0; tremor = J.reduz ? 0 : 5; som('mQueda'); J.vibra([60, 40, 90]);
      if (!J.reduz) for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) for (let k = 0; k < 2; k++) po.push({ x: v.x + (i - 3) * 9, y: v.y - 50 + j * 9, vx: (i - 3) * 15 + (Math.random() - .5) * 70, vy: -60 - Math.random() * 100, g: 260, c: k ? v.cor : claro(v.cor, .4), s: k ? 5 : 3, vida: .8 + Math.random() * .7, t: 0 });
    }
    // O Guardião vencido pela armadura: ela racha inteira, estoura pra todos os lados e a caveira fica um instante no ar, sem nada, antes de cair
    async function rompe(v, minha) {
      await dorme(240); v.treme = 1.5; tremor = 1.6; som('mRonco', { alto: 1 }); J.vibra([30, 20, 40]); await leva(400, k => { v.rachas = k; }); if (minha !== vez) return;
      v.nu = true; v.treme = 0; tremor = J.reduz ? 0 : 8; som('mArmadura'); J.vibra([80, 30, 120]); if (!J.reduz) leva(170, k => { clarao = .5 * (1 - k); });
      if (!J.reduz) { for (const [a, b] of A.pecasDaArmadura()) { const f = Math.atan2(b + 24, a || .1), q = 90 + Math.random() * 90; po.push({ x: v.x + a, y: v.y + b, vx: Math.cos(f) * q, vy: Math.sin(f) * q - 70, g: 330, c: Math.random() < .4 ? '#5f7fb8' : '#4d6aa3', s: 7, vida: .75 + Math.random() * .5, t: 0 }); } for (let i = 0; i < 46; i++) { const f = Math.random() * 7, q = 60 + Math.random() * 190; po.push({ x: v.x + (Math.random() - .5) * 60, y: v.y - 22, vx: Math.cos(f) * q, vy: Math.sin(f) * q - 60, g: 260, c: ['#3fe0d0', '#eafffb', '#0f6d84'][i % 3], s: i % 4 ? 3 : 4, vida: .6 + Math.random() * .6, t: 0 }); } }
      await dorme(300);
    }
    function queda(minha) {
      const v = chefao(), S = J.estado(), duas = M.nucleo.duasMetas(S), arma = duas && S.venceuPor !== 'pontos'; ocupado = true; Object.assign(v, { vencido: false, comigo: true, bandeira: 0, joias: duas ? S.armadura - S.quebrados : undefined, rachas: 0, nu: false }); eu.cara = 'susto'; vaiCam(repouso(), true);
      return async () => {
        if (arma) { await rompe(v, minha); if (minha !== vez) return; } else {
        await dorme(320); v.treme = 1; som('mRonco'); await dorme(420); v.treme = 2.6; tremor = 2; som('mRonco', { alto: 1 }); J.vibra([40, 30, 60]); await dorme(420); if (minha !== vez) return; }
        desfaz(v); eu.cara = 'feliz'; pulinho(13, 340); await dorme(260); if (minha !== vez) return; som('mFeito'); await leva(460, k => { v.bandeira = k; }); if (minha !== vez) return; for (let i = 0; i < 4; i++) { pulinho(9, 260); som('mAcende', { i: i * 2 }); await dorme(270); if (minha !== vez) return; } await dorme(300); if (minha !== vez) return; J.fim();
      };
    }

    // ==================== Cortina ====================
    // um papel por cima de tudo, na mesma grade de pixels do mapa. pinta devolve false quando acabou
    function veu(pinta) {
      const c = document.createElement('canvas'), g = c.getContext('2d'); let fim = false; c.className = 'mcortina'; c.width = W; c.height = H + 1; c.style.cssText = 'width:' + W * U + 'px;height:' + (H + 1) * U + 'px;left:' + dx + 'px'; document.body.appendChild(c);
      const acaba = () => { fim = true; c.remove(); }; acaba.solta = () => { c.style.pointerEvents = 'none'; }; const anda = t => { if (fim) return; g.clearRect(0, 0, W, H + 1); if (pinta(g, t) === false) return acaba(); requestAnimationFrame(anda); }; requestAnimationFrame(anda); return acaba;
    }
    // Os blocos fecham a tela a partir de onde você está, a tela troca por trás e eles abrem de novo. cores: uma cor, ou as da última jogada.
    // sobre(g, abrindo): o que passa por cima deles. relogio: de onde tirar o tempo da abertura. solta: o dedo já alcança a tela de trás assim que ela aparece. A promessa se cumpre assim que dá pra ver o que tem atrás
    function cortina(X, Y, cores, troca, o = {}) {
      if (J.reduz) { troca(); return Promise.resolve(); } escala();
      const L = 13, x0 = (X - dx) / U, y0 = Y / U, cs = [], longe = Math.hypot(Math.max(x0, W - x0), Math.max(y0, H - y0)), viva = Array.isArray(cores), espalha = viva ? 110 : 160, cresce = viva ? 95 : 125, dura = espalha + cresce;
      for (let j = 0; j * L < H + 1; j++) for (let i = 0; i * L < W; i++) { const h = (i * 31 + j * 17 + i * j * 7) % 13; cs.push({ x: i * L, y: j * L, a: Math.hypot(i * L + 6 - x0, j * L + 6 - y0) / longe * espalha, cor: viva ? mix(cores[(i + j * 3) % cores.length], '#0f2427', [.62, .78, .7, .84][h % 4]) : h === 0 ? mix(cores, '#0f2427', .3) : h === 5 ? mix(cores, '#0f2427', .62) : (i + j) & 1 ? '#12292d' : '#0f2427' }); }
      const ladrilhos = (g, t, abre) => { for (const q of cs) { const k = entre((t - q.a) / cresce), s = R(L * (abre ? 1 - k * k : 1 - (1 - k) * (1 - k))); if (s < 1) continue; const x = q.x + (L - s >> 1), y = q.y + (L - s >> 1) + (abre ? R(k * k * L * .7) : 0); g.fillStyle = q.cor; g.fillRect(x, y, s, s); if (s > 4) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x, y, s, 1); g.fillRect(x, y, 1, s); g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(x, y + s - 1, s, 1); g.fillRect(x + s - 1, y, 1, s); } } };
      som('mCortina');
      return new Promise(ok => {
        let t0 = 0, abre = false; const vira = () => { if (abre) return; abre = true; troca(); t0 = 0; som('mCortina', { abre: 1 }); if (o.relogio) { acaba.solta(); ok(); } };   // na travessia o dedo já alcança o mapa: dá pra acelerar
        const acaba = veu((g, t) => { if (!t0) t0 = t; let q = abre && o.relogio ? o.relogio() : t - t0; ladrilhos(g, q, abre); const mais = o.sobre && o.sobre(g, abre); if (!abre) { if (q > dura) vira(); } else { if (q > 90) { ok(); if (o.solta) acaba.solta(); } if (q > dura && !mais) return false; } });
        setTimeout(() => { vira(); ok(); if (!o.relogio) acaba(); }, 1500);   // garantia: se a aba sair da frente no meio, a tela troca mesmo assim
      });
    }
    // Volta pro mapa vindo de outra tela. antes: o que esconder por trás da cortina. o.blocos: [{ i, f, x, y, s, cor }], os blocos da última jogada,
    // no lugar da tela em que eles estão. Eles atravessam a cortina e viram a ponte
    let trocando = false;
    async function volta(o, antes) {
      J.sincronizaMusica?.();
      let toca; trocando = true; const S = J.estado(), viva = o.blocos && o.blocos.length && (S.mapa.travessia || S.mapa.abre), t = performance.now();
      const pega = (g, abrindo) => { if (abrindo) return filme ? filme.pinta(g) : false; const e = entre((performance.now() - t) / 160), an = papel(g); for (const b of o.blocos) { const s = b.s / U; bloco((b.x - dx) / U, b.y / U - 3 * entra(e), s, s, b.cor); } papel(an); return true; };
      await cortina(o.x || innerWidth / 2, o.y || innerHeight * .6, viva ? o.blocos.map(b => b.cor) : o.cor || VERDE, () => { trocando = false; antes(); toca = mostra(o); J.sincronizaMusica?.(); }, viva ? { sobre: pega, relogio: () => filme ? filme.t : 1e4 } : {}); if (toca) toca();
    }

    // ==================== Dedo e teclado ====================
    // Os botões respondem ao soltar o dedo, sem esperar o clique: em dois toques rápidos o navegador acha que é zoom e engole o
    // segundo clique. O clique continua valendo pro teclado e pros leitores de tela
    let dedo = null, aperto = null, cala = 0;
    // Com movimento reduzido a tela troca na hora, sem cortina: o clique que o navegador entrega depois do toque cairia no botão que
    // apareceu embaixo do dedo (a Mochila mora onde estava o Jogar)
    document.addEventListener('click', e => { if (e.detail && performance.now() < cala && !el.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);
    el.addEventListener('pointerdown', e => {
      const bt = e.target.closest('button'); if (cena.pula()) { aperto = null; return; } if (tocando && !J.reduz) { if (!filme || filme.t > 150) apressa(); if (ocupado && !(cedo && bt && bt.dataset.m === 'vai')) { aperto = null; return; } }   // no meio de uma animação, qualquer toque só acelera (menos o segundo toque de quem apertou duas vezes o botão)
      if (bt && !bt.dataset.no) { aperto = { id: e.pointerId, b: bt }; return; } if (e.target.closest('.mpainel') || dedo) return;
      J.liga(); const b = e.target.closest('.mno'); dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, cam: cam.y, no: b && b.dataset.no, uy: e.clientY, ut: e.timeStamp, v: 0 }; cam.v = 0;
    });
    el.addEventListener('pointermove', e => {
      if (!dedo || dedo.id !== e.pointerId || ocupado) return;
      const x = e.clientX - dedo.x, y = e.clientY - dedo.y; if (!dedo.andou) { if (Math.hypot(x, y) < 9) return; dedo.andou = true; dedo.y = e.clientY; dedo.cam = cam.y; cam.para = null; try { el.setPointerCapture(e.pointerId); } catch (err) {} return; }
      const q = dedo.cam - y / U, l = limita(q); cam.y = l + (q - l) * .32; cam.solta = true;   // passou do fim: resiste, como um elástico
      const dt = Math.max(1, e.timeStamp - dedo.ut); dedo.v = dedo.v * .6 + (dedo.uy - e.clientY) / U / dt * 1000 * .4; dedo.uy = e.clientY; dedo.ut = e.timeStamp;
    });
    const solta = e => {
      if (aperto && aperto.id === e.pointerId) { const b = aperto.b, em = document.elementFromPoint(e.clientX, e.clientY); aperto = null; if (e.type === 'pointerup' && em && b.contains(em)) { cala = performance.now() + 350; aciona(b); } return; }
      if (!dedo || dedo.id !== e.pointerId) return; const q = dedo; dedo = null;
      if (q.andou) { cam.v = e.timeStamp - q.ut < 80 ? entre(q.v, -900, 900) : 0; return; } if (e.type !== 'pointerup' || ocupado || !J.estado()) return;
      if (q.no) return toque(q.no); if (espiao && Math.hypot(e.clientX - espiao.x, e.clientY - espiao.y) < 34) return toque(chefao().id);
      if (!principal()) { som('mFecha'); oferece({ sozinho: false }); }   // tocou no vazio: o painel volta pro próximo passo
    };
    // (sem ouvir lostpointercapture: ao arrastar a partir de um lugar, o toque troca de dono e ele dispararia no meio)
    el.addEventListener('pointerup', solta); el.addEventListener('pointercancel', solta);
    // só o clique do teclado e o dos leitores de tela (detail 0). O do dedo já foi atendido, e um que chega sozinho é o toque que
    // fechou uma dica do Bob e atravessou até o mapa
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !e.detail) aciona(b); });
    el.addEventListener('wheel', e => { if (!on || ocupado || !J.estado()) return; cam.para = null; cam.solta = true; cam.y = limita(cam.y + e.deltaY / U * .8); suja = true; }, { passive: true });
    function toque(id) {
      if (marcos[id]) { if (ocupado) return; som('mToque', { n: id === 'obra' ? 7 : -5 }); J.vibra(8); return abre(id); }
      const v = nos[id]; if (!v || ocupado) return; if (id === eu.no && !podeIr(id) && M.estado(J.estado(), id) !== 'aqui') return pulinho(10, 300);
      som('mToque', { n: v.no.tipo === 'elite' ? -3 : v.no.tipo === 'chefe' ? -7 : v.no.tipo === 'loja' ? 5 : 2 }); J.vibra(8); if (v.cara) latido(v); if (v.no.tipo === 'chefe' && !v.vencido) { v.treme = 1; som('mRonco'); setTimeout(() => { v.treme = 0; }, 260); } abre(id);
    }
    // O que cada botão faz. Um por linha, de propósito: numa corrente de "else if", um comentário no meio da linha já desligou três deles.
    // testes/navegador.js toca em todos
    const aoPasso = () => { som('mFecha'); oferece({ sozinho: false }); };   // o painel volta pro próximo passo
    const ACOES = {
      vai() { if (sel) { som('pick'); vai(sel === 'rotas' ? rota : sel); } },
      rota(b) { const id = b.dataset.id; toque(id); if (nos[id].no.tipo === 'ponte' && podeIr(id)) J.ponte(); },   // na ponte, tocar já mostra as três
      rotas() { som('mAbre'); abre('rotas'); },
      porta: aoPasso,
      volta: aoPasso,
      eu() { cam.solta = false; aoPasso(); },
      balcao() { som('mFecha'); J.balcao(); },
      chefe() { toque(chefao().id); },
      olha() { som('mAbre'); J.ponte(); },
      veponte() { som('mAbre'); cam.solta = false; abre('ponte'); },
      rever() { rever(); },
      opcoes() { if (!ocupado) J.opcoes(); },
    };
    function aciona(b) { J.liga(); if (b.dataset.no) return toque(b.dataset.no); if (cedo && ocupado && b.dataset.m === 'vai') { if (!querIr) som('pick'); querIr = true; return apressa(); } const f = ACOES[b.dataset.m]; if (f && (!ocupado || b.dataset.m === 'opcoes')) f(b); }
    // A luz de novo, quando a pessoa quiser. Não muda nada do que está guardado
    async function rever() { const minha = ++vez; recolhe(); ocupado = tocando = true; vel = 1; await cena.revela(true); if (minha !== vez) return; ocupado = tocando = false; vel = 1; oferece({ sozinho: false }); }
    // Teclado: setas escolhem a rota, Enter vai, Esc volta
    document.addEventListener('keydown', e => {
      if (!on || !J.estado() || J.coberto()) return; if ((e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') && cena.pula()) return e.preventDefault(); if (tocando) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') apressa(); if (ocupado) return; } const l = M.rotas(J.estado()).slice().sort((a, b) => nos[a].x - nos[b].x);
      if (e.key === 'Escape') { if (!principal()) { som('mFecha'); oferece({ sozinho: false }); } }
      else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && l.length && sel === 'rotas') { e.preventDefault(); toque(e.key === 'ArrowLeft' ? l[0] : l[l.length - 1]); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); cam.para = null; cam.solta = true; cam.y = limita(cam.y + (e.key === 'ArrowUp' ? -34 : 34)); suja = true; }
      else if ((e.key === 'Enter' || e.key === ' ') && sel && !(document.activeElement && document.activeElement.closest('button'))) { const id = sel === 'rotas' ? rota : sel; if (id && podeIr(id)) { e.preventDefault(); vai(id); } }
    });
    let rt = 0; addEventListener('resize', () => { escala(); if (!on) return; clearTimeout(rt); rt = setTimeout(() => { if (!on) return; mede(); if (sel) altoPainel = P.offsetHeight; if (!ocupado) vaiCam(foco(), true); desenha(performance.now()); }, 90); });

    { const F = folha(11, 9), antes = papel(F.g); letras(0, 0, ['.kkkkkkkkk.', '.kllllllyk.', '.klyyyyyyk.', '.klykyykyk.', '.klykyykyk.', '.klyyyyyyk.', '.klyyyyyyk.', '.krrrrrrrk.', '.kkkkkkkkk.'], { k: LINHA, l: '#fff1b8', y: AMARELO, r: '#ff4f32' }); papel(antes); aMim.append(F.c); }
    // O que o mapa empresta pra obra (farol/cenas.js)
    { const L = $('.mlegenda'); cena = root.FarolCenas({ J, cam, eu, leva, dorme, som, pof, chega, naTrilha, quadroDe, limita, vaiCam, letreiro, get nos() { return nos; }, get reg() { return reg; }, get mundo() { return mundo; }, tela: () => ({ W, H }), get vel() { return vel; }, set vel(v) { vel = v; }, calma() { if (!tocando) vel = 1; }, treme(f) { if (!J.reduz) tremor = Math.max(tremor, f); }, mexeu() { suja = true; },
      pisa(k, f) { const l = andados[andados.length - 1]; if (l && l[0] === k) l[1] = f; }, cinema(liga) { el.classList.toggle('cinema', liga); }, legenda(texto) { L.hidden = !texto; if (texto) L.innerHTML = J.bob('feliz') + '<span>' + texto + '</span>'; } }); }
    escala();

    return { atravessa, cores: coresDaPonte, foca() { const b = P.querySelector('.rota.ponte,button.main'); if (b) b.focus({ preventScroll: true }); }, mostra, some, volta, cortina, adianta, get on() { return on; }, get trocando() { return trocando; }, get pixel() { return U; }, espia: () => ({ on, U, W, H, cam: +cam.y.toFixed(1), sel: sel === 'rotas' && rota ? rota : sel, painel: altoPainel, ocupado, tocando, espiando, filme: filme ? R(filme.t) : null, nevoa: R(nevoa.frente), aqui: eu.no, eu: [R(eu.x), R(eu.y)], obra: cena.espia(), dedo: !!dedo, pontes: Object.fromEntries(Object.entries(pontes).map(([k, p]) => [k, Math.min(p.n, p.prontas)])), visuais: Object.fromEntries(lista.map(v => [v.id, v.visual])) }) };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
