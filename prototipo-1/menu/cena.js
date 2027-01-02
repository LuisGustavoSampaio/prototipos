// O menu das peças: o nome do jogo montado com as peças do tabuleiro e, embaixo dele, uma mesa que está sempre a um encaixe de distância.
//
// A mesa é o jogo de verdade (mesa.js): falta uma peça, a sombra mostra onde ela entra, e a pessoa arrasta ou só toca. Quem aperta Jogar também faz o encaixe:
// a linha fecha, e a cortina sai dela. Nada aqui cai sozinho do alto, porque no jogo nada cai do alto.
//
// O que a pessoa já conquistou fica marcado aqui, sem número nem barra: os materiais entram nas letras, a torre dela aparece ao fundo com os blocos que ela
// pôs, a luz do Farol passa pelo nome e, depois do Carregador, umas casinhas pousam do lado de cima. Quem está começando não vê nada disso.
//
// Bateria: com tudo parado ela desenha umas 14 vezes por segundo, e depois de um tempo sem ninguém tocar, nenhuma. Os desenhos andam de pixel em pixel, então
// não se perde nada.
(function (root) {
  'use strict';
  const T = root.Tinta, Arte = root.MenuArte, Mesa = root.MenuMesa, { R, entre, entra, vai, mix, claro, escuro, folha, papel, xy, ponto, dado, CORES } = T, sen = Math.sin, abs = Math.abs, K = '#061113', FUNDO = '#161a3a', N = Mesa.N, VE = 5;   // VE: quantas fileiras da mesa aparecem

  // ==================== Mexa aqui ====================
  const AUTO = [9000, 22000];   // depois da primeira demonstração, quanto esperar pra cada outra. Acabou a lista, a mesa descansa até alguém tocar
  const DORME = 75000;          // sem ninguém tocar por este tempo, a tela para de se redesenhar
  const DURA = { arruma: 330, encaixa: 80, limpa: 220, respira: 640 };

  // ==================== O bloco, em qualquer tamanho e material ====================
  // material: '' | 'areia' | 'espelho' | 'semente' | 'cristal' | 'casa'
  const blocos = new Map();
  function bloco(cor, s, mat) {
    const k = cor + s + mat; if (blocos.has(k)) return blocos.get(k); const TX = root.CaixaArte, F = folha(s, s), a = papel(F.g), g = F.g; xy(0, 0, s, s, K); const n = s - 1, c = mat === 'cristal' ? '#22bdbf' : cor; xy(0, 0, n, n, c); xy(0, 0, n, 1, claro(c, .5)); xy(0, 0, 1, n, claro(c, .42)); xy(0, n - 1, n, 1, escuro(c, .34)); xy(n - 1, 0, 1, n, escuro(c, .34)); if (n > 6) { xy(1, n - 2, n - 2, 1, escuro(c, .13)); xy(n - 2, 1, 1, n - 2, escuro(c, .13)); xy(2, 2, 2, 1, claro(c, .8)); }
    if(s>=13 && !mat) {
      xy(1,1,n-2,1,claro(c,.3));xy(1,1,1,n-2,claro(c,.22));xy(2,2,3,1,claro(c,.78));
      xy(2,3,1,1,claro(c,.6));xy(2,n-3,n-4,1,escuro(c,.1));xy(1,n-2,n-2,1,escuro(c,.23));
    }
    if (mat === 'areia') for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const ch = TX.DESENHOS.areia[(y + 1) % 11][(x + 2) % 11]; if (TX.COR[ch]) xy(x, y, 1, 1, TX.COR[ch]); }
    else if (mat === 'espelho') { g.globalAlpha = .8; for (let i = 0; i < n; i++) { const x = n - 2 - i; if (x > 0 && i > 0 && i < n - 1) xy(x, i, Math.min(2, n - 1 - x), 1, '#ffffff'); } g.globalAlpha = 1; xy(0, 0, n, 1, '#e4f6ff'); xy(0, 0, 1, n, '#e4f6ff'); }
    else if (mat === 'semente') { const m = n >> 1; xy(m, 1, 1, n - 1, '#3f9b2a'); xy(m - 2, Math.max(1, m - 1), 2, 2, '#7ddc3c'); xy(m + 1, m + 1, 2, 2, '#7ddc3c'); }
    else if (mat === 'cristal') { const m = n >> 1; xy(m, 1, n - m - 1, n - 2, '#0f8d9c'); xy(1, 1, 1, n - 3, '#eafffb'); xy(2, 1, 1, m, '#7df3e4'); ponto(m - 1, 2, '#ffffff'); }
    else if (mat === 'casa' && n > 5) { const w = Math.max(2, R(n * .34)), x = (n - w) >> 1, y = R(n * .32); xy(x - 1, y - 1, w + 2, w + 3, '#3a2340'); xy(x, y, w, w + 1, '#ffe08a'); xy(x, y, 1, 1, '#fffbe0'); } papel(a); blocos.set(k, F); return F;
  }
  const broto = s => Arte.deLinhas(s > 6 ? ['.kkk...kkk.', 'kygGk.kygGk', 'kgggGkGgggk', '.kkGGkGGkk.', '...kkGkk...'] : ['kk.kk', 'kgkgk', '.kGk.'], { k: '#08240f', g: '#7ddc3c', G: '#3f9b2a', y: '#e8ffb0' }, 'broto' + (s > 6 ? 1 : 0));
  const gema = () => Arte.deLinhas(['..kkk..', '.kwcck.', 'kwccbbk', 'kccbbbk', '.kcbbk.', '..kbk..', '...k...'], { k: '#052a33', w: '#ffffff', c: '#7df3e4', b: '#22bdbf' }, 'gema');

  const Cena = root.MenuCena = fabrica; Cena.bloco = bloco;   // o bloco também serve pros quadrinhos do Como jogar

  // J, o que quem abre empresta:
  //   palco, tela: onde ela mora e o canvas dela   ui(): onde estão os botões, em pixels da tela a partir do canto do palco
  //   quem(): o que a pessoa já conquistou: { materiais, minas, cidade, carregador, praca, torre: o desenho do Farol ou null, luz: ele está aceso, ponte: falta a cena da ponte }
  //   reduz(): movimento reduzido   flutua(): as peças flutuam?   ensina(): mostrar a patinha   de(): por que jogada começar
  //   som(nome, dados)   nota(força): a nota da música neste instante   vibra(ms)   encaixou(): a pessoa fez um encaixe   viuPonte()
  function fabrica(J) {
    const el = J.palco, tela = J.tela, g0 = tela.getContext('2d', { alpha: false }), P = { W: 195, H: 422, p: 2, t: 0, seguro: { topo: 0, pe: 0 }, ui: null };
    let W = 195, H = 422, G = {}, C = {}, Q = {}, D = dado(23), M = null, vivo = false, coberto = false, raf = 0, lento = 0, antes = 0, ativo = 0, mexeu = 0, custo = 0, quadros = 0, abrindo = '', entrou = 0, saindo = 0, onda = [-9999, 0], brilho = 0, auto = Infinity, autos = 0, roteiro = [], vez = 0, dedo = null, po = [], pulo = {}, seco = 0, fimCarinho = 0, filme = null, facho = 0;
    const agora = () => performance.now(), calmo = () => J.reduz(), T0 = () => abrindo ? P.t - entrou : 99999;

    // ==================== O nome, em peças ====================
    const fundura = u => Math.max(2, R(u * .66)), materiais = () => [...Q.materiais, Q.minas && 'cristal', Q.cidade && 'casa'].filter(Boolean);
    // Uma peça do letreiro é inteiriça, como a que está no dedo: a emenda só aparece entre uma peça e outra. Embaixo dela vem a lateral, que dá o volume
    function inteira(p) {
      const u = p.q.u, f = fundura(u), x0 = Math.min(...p.casas.map(c => c.x)), y0 = Math.min(...p.casas.map(c => c.y)), w = Math.max(...p.casas.map(c => c.x)) - x0 + 1, h = Math.max(...p.casas.map(c => c.y)) - y0 + 1, F = folha(w * u + 2, h * u + f + 3), a = papel(F.g), tem = new Set(p.casas.map(c => (c.x - x0) + ',' + (c.y - y0))), ha = (x, y) => tem.has(x + ',' + y), cs = p.casas.map(c => [c.x - x0, c.y - y0]), cor = p.mat === 'cristal' ? '#2cc4c4' : p.cor;
      const S0 = folha(F.w, F.h), b = papel(S0.g); for (const [x, y] of cs) xy(x * u, y * u, u + 2, u + f + 2, K); papel(b); for (const [x, y] of cs) if (!ha(x, y + 1)) { xy(x * u + 1, (y + 1) * u + 1, u, f, escuro(cor, .46)); xy(x * u + 1, (y + 1) * u + f, u, 1, escuro(cor, .62)); }
      for (const [x, y] of cs) { const X = x * u + 1, Y = y * u + 1; xy(X, Y, u, u, cor); if (!ha(x, y - 1)) xy(X, Y, u, 1, claro(cor, .55)); if (!ha(x - 1, y)) xy(X, Y, 1, u, claro(cor, .42)); if (!ha(x, y + 1)) xy(X, Y + u - 1, u, 1, escuro(cor, .24)); if (!ha(x + 1, y)) xy(X + u - 1, Y + (ha(x, y - 1) ? 0 : 1), 1, u - (ha(x, y - 1) ? 0 : 1), escuro(cor, .24)); if (u > 4) { xy(X + 1, Y + 1, Math.max(1, u >> 2), 1, claro(cor, .8)); if (ha(x + 1, y)) xy(X + u - 1, Y + 1, 1, u - 2, escuro(cor, .13)); if (ha(x, y + 1)) xy(X + 1, Y + u - 1, u - 2, 1, escuro(cor, .13)); }
        if (p.mat && p.mat !== 'cristal') { const Z = bloco(cor, u + 1, p.mat); F.g.drawImage(Z.c, 1, 1, u - 1, u - 1, X + 1, Y + 1, u - 1, u - 1); } else if (p.mat) { xy(X + (u >> 1), Y + 1, u - (u >> 1) - 1, u - 2, '#128a99'); xy(X + 1, Y + 1, 1, u - 2, '#eafffb'); ponto(X + 2, Y + 2, '#ffffff'); } }
      if(!p.q.peq && u>=5){
        // As faces de fora engrossam um pixel. As divisões internas ainda mostram o encaixe.
        for(const [x,y] of cs){
          const X=x*u+1,Y=y*u+1;
          if(!ha(x-1,y)){xy(X-1,Y,1,u,claro(cor,.45));xy(X,Y+1,1,u-1,claro(cor,.18));}
          if(!ha(x+1,y))xy(X+u,Y,1,u,escuro(cor,.32));
          if(!ha(x,y-1))xy(X,Y-1,u,1,claro(cor,.62));
          if(!ha(x,y+1))xy(X,Y+u,u,1,escuro(cor,.22));
        }
      }
      papel(a); return { F, S: S0, x: x0 * u - 1, y: y0 * u - 1 };
    }
    function letreiro() {
      const l = [], S = dado(14), mats = materiais(), larg = W - 26, espaco = G.base - P.seguro.topo, linhas = root.Nome.linhas.map(q => ({ M: root.Letras.monta(q.texto), peq: q.pequena })), maxU = linhas.length > 2 ? 8 : 11;
      for (const q of linhas) q.u = q.peq ? 0 : entre(Math.floor(larg / q.M.w), 3, maxU); const menor = Math.min(...linhas.filter(q => !q.peq).map(q => q.u), maxU); for (const q of linhas) if (q.peq) q.u = entre(Math.min(R(menor * .445), Math.floor(larg * .74 / q.M.w)), 2, 4); else q.u = Math.min(q.u, menor + 1);
      const alt = q => (7 + q.M.topo) * q.u + fundura(q.u), vao = 6, soma = () => linhas.reduce((a, q) => a + alt(q) + vao, 0); const limite = P.ui.praca ? Math.min(espaco * .483, G.base - P.ui.canto.pe - 94) : espaco * .483; while (soma() > limite) { const maior = Math.max(...linhas.filter(z => !z.peq).map(z => z.u)), q = linhas.find(q => !q.peq && q.u > 3 && q.u >= maior); if (!q) break; q.u--; }
      let y = P.seguro.topo + R(Math.max(20, (espaco - soma()) * .175)); { const q = linhas[0]; if (R((W + q.M.w * q.u) / 2) > P.ui.canto.x - 5 || (P.ui.praca && R((W - q.M.w * q.u) / 2) < P.ui.praca + 5)) y = Math.max(y, P.ui.canto.pe + (P.ui.praca ? 7 : 3)); } G.yNome = y; G.linhas = linhas; let n = 0;
      linhas.forEach((q, i) => {
        q.x = R((W - q.M.w * q.u) / 2); q.y = y + q.M.topo * q.u; y += alt(q) + vao; const cores = []; q.M.letras.forEach((_, z) => { let c = [0, 1, 2, 3, 0, 2, 1, 3][(z + i * 3) % 8]; const doC = q.M.cedilha && q.M.cedilha.l === z; if (doC && c === 1) c = 2; while (z && cores[z - 1] === c) c = (c + 1) % 4; if (doC && c === 1) c = 3; cores.push(c); });
        for (const p of root.Letras.emPecas(q.M)) {
          const casas = p.map(j => q.M.casas[j]), letra = casas[0].l, L = q.M.letras[letra], mx = casas.reduce((a, c) => a + c.x + .5, 0) / casas.length - (L.x + L.w / 2), my = casas.reduce((a, c) => a + c.y + .5, 0) / casas.length - 3.5, m = !q.peq && mats.length && S() < .13 + mats.length * .05 ? mats[n % mats.length] : '', lado = abs(mx) * 1.5 > abs(my) ? [Math.sign(mx) || 1, 0] : [0, Math.sign(my) || 1], longe = 20 + S() * 22;
          // cada peça desliza do lado de fora da letra até o lugar dela, como quem encaixa. Da esquerda pra direita
          l.push({ casas, q, letra, cor: q.peq ? '#fff1cd' : ['#ff6353','#ffbd32','#27dc9d','#46b8ff'][cores[letra]], mat: m, n: n++, t: 10 + i * 52 + letra * 30 + S() * 64, dx: lado[0] * longe, dy: lado[1] * longe, yy: 0, som: 0 });
        }
      });
      for (const p of l) p.F = inteira(p); G.pecas = l; G.fimMonta = Math.max(...l.map(p => p.t)) + 210; G.fimNome = y; const q = linhas.find(q => q.M.cedilha) || linhas[linhas.length - 1], ced = q.M.cedilha, ult = q.M.letras[q.M.letras.length - 1]; G.heroi = ced ? { x: R(q.x + ced.x * q.u + q.u / 2), y: q.y + 7 * q.u + 11, ced: true } : { x: R(q.x + (ult.x + ult.w / 2) * q.u), y: q.y + 1, ced: false }; if (ced) G.fimNome = Math.max(G.fimNome, G.heroi.y + 2);
    }
    // Depois do Carregador, a cidade pousou: umas casinhas dos dois lados da palavra pequena, em cima das letras de baixo, onde já não havia nada
    function casinhas() {
      C.casas = []; if (!Q.carregador || !root.CidadeMundo) return; const i = G.linhas.findIndex((q, i) => i && !q.peq && G.linhas[i - 1].peq); if (i < 1) return; const q = G.linhas[i], cima = G.linhas[i - 1], S = dado(6), vao = q.y - (i > 1 ? G.linhas[i - 2].y + 7 * G.linhas[i - 2].u + fundura(G.linhas[i - 2].u) : P.seguro.topo), livre = Math.min(cima.x, W - cima.x - cima.M.w * cima.u); if (vao < 26 || livre < 22) return;
      const letra = (n, k) => { const L = q.M.letras[n]; return R(q.x + (L.x + L.w * k) * q.u); }, ult = q.M.letras.length - 1, l = [[letra(0, .5), 13, vao > 40 ? 2 : 1, 0], [letra(ult, .62), 13, 1, 2]]; if (letra(1, .5) < cima.x - 8) l.splice(1, 0, [letra(1, .5), 11, 1, 1]);
      for (const [x, w, n, cor] of l) { const F = folha(30, 44), a = papel(F.g); root.CidadeMundo.casa(15, 42, w, n, S, { cor, chamine: 1 }); papel(a); C.casas.push({ F, x: x - 15, y: q.y - 42, p: G.pecas.filter(p => p.q === q).find(p => p.casas.some(c => c.y === 0 && abs(q.x + (c.x + .5) * q.u - x) < q.u)) }); }
    }

    // ==================== O fundo ====================
    // Fundo permanente do vale. Na troca de tamanho a linha do lago acompanha a mesa.
    function chao() {
      const margem = Math.max(0, Math.ceil((root.innerWidth / P.p - W) / 2));
      C.vale = root.ValeMenu(W, H, G, !!(Q.torre && Q.torre.blocos.length), margem, Q.praca);
      C.fundo = C.vale.fundo;
      el.parentElement.querySelector('.mpanorama')?.remove();
      if (margem) {
        // A arte das laterais é estática. O jogo continua animando só a tela central.
        const pano = C.fundo.c;
        pano.className = 'mpanorama';
        pano.setAttribute('aria-hidden','true');
        pano.style.width = pano.width*P.p + 'px';
        pano.style.height = H*P.p + 'px';
        pano.style.left = (el.offsetLeft - margem*P.p) + 'px';
        el.before(pano);
        C.fundo = folha(W,H);
        C.fundo.g.drawImage(pano,-margem,0);
      }
    }
    // A torre que a pessoa ergueu, longe, atrás da mesa: os blocos são os dela. Sem nenhum bloco não há torre nenhuma, e nada conta que vai haver
    function torre() {
      C.torre = null; const V = Q.torre; if (!V || !V.blocos.length) return; const FA = root.FarolArte, F = folha(FA.LARGO, FA.ALTO), a = papel(F.g); FA.torre(xy, V, { luz: Q.luz ? 1 : 0, telhado: V.pronta ? 1 : 0 }); papel(a); const m = folha(27, 53); m.g.imageSmoothingEnabled = false; m.g.drawImage(F.c, 0, 0, FA.LARGO, FA.ALTO, 0, 0, 27, 53); Arte.tinge(m, FUNDO, Q.luz ? .09 : .21);
      // ela fica no vão entre o nome e a mesa, em cima de um morro que entra pelo canto. Em tela baixa o vão é curto, e ela desce pra trás da mesa
      const x = W - 24, pe = Math.max(G.fimNome + 44, C.vale.agua - 4); C.torre = { F: m, x: x - 14, y: pe - 49, pe, meio: x, luz: Q.luz ? [x, pe - 49 + R((FA.CHAO - FA.lanterna(8)) / 2)] : null };
      const M0 = C.morro = folha(W, 40), b = papel(M0.g), cume = i => 3 + 15 * Math.pow(Math.max(0, (x - 8 - i)) / 74, 1.7) + 7 * Math.pow(Math.max(0, i - x - 9) / 26, 1.5) + .8 * sen(i * .31); for (let i = x - 92; i < W; i++) { const y0 = R(cume(i)); if (y0 > 30) continue; for (let y = y0; y < 40; y++) { const k = (y - y0) / (24 - y0 * .5); if (Arte.BAYER[(y & 3) * 4 + (i & 3)] > 1 - k * .95) continue; ponto(i, y, y === y0 ? '#2b5a55' : y < y0 + 3 ? '#1d4245' : '#16343a'); } } papel(b);
    }

    // ==================== A mesa ====================
    // fase: arruma (os blocos aparecem) > espera (falta a peça) > leva (ela vai até a sombra) ou segura (está no dedo) > encaixa > age (o material) > limpa > cai > respira
    const X = c => G.mx + c * G.ms, Y = r => G.base - (N - r) * G.ms, poe = (fase, o) => { M.fase = fase; M.t0 = P.t; Object.assign(M, o); };
    function novaMesa(pronta) {
      const [id, virada] = roteiro[vez % roteiro.length], V = Mesa.joga(id, { virada, cristal: Q.minas, casa: Q.cidade, livre: C.torre ? (C.torre.x - G.mx) / G.ms : N }), tx = {}; for (const k of V.antes.casa) tx[k] = 'casa';
      M = { V, b: V.antes.b.slice(), tx, cristal: V.antes.cristal, velha: M ? { b: M.b, tx: M.tx } : null, pede: 0, dela: false, v: 1, px: V.peca.de, py: V.peca.espera, fase: '', t0: P.t }; poe(pronta ? 'espera' : 'arruma');
    }
    const parada = () => !M || M.fase === 'espera' || M.fase === '';
    // A peça vai sozinha até a sombra. dela: foi a pessoa que pediu
    function leva(dela, dura) {
      if (!M) return; if (dela) { autos = Math.max(autos, 1); auto = Infinity; } if (calmo()) return dela ? encaixaSeco() : undefined;
      if (!['espera', 'volta', 'segura'].includes(M.fase)) { if (dela) { M.pede = 1; M.v = 2.6; } return; }   // no meio de uma jogada, ela acelera e a próxima já fica pedida
      const pata = !dela && J.ensina(); poe('leva', { dela, de: [M.px, M.py], pata, dura: dura || (dela ? 170 : pata ? 1000 : 620), v: 1 }); auto = Infinity; if (dela && !dura) J.som('pick'); acorda();
    }
    const PESO = [0, 0, 1, 1, 2, 3, 4], peso = n => PESO[Math.min(6, n)];
    function pousa() {
      const { peca } = M.V; M.px = peca.c; M.py = peca.r; for (const k of peca.encaixe) { M.b[k] = peca.cor; M.tx[k] = peca.m; } poe('encaixa'); for (const k of peca.encaixe) if (!peca.encaixe.includes(k + N)) faisca(X(k % N) + G.ms / 2, Y((k / N) | 0) + G.ms, CORES[peca.cor], 1);
      if (M.dela) { J.som('place', { w: peso(peca.encaixe.length) }); J.nota(1); J.vibra(peca.encaixe.length > 3 ? 14 : 9); J.encaixou(); }
    }
    function age() {
      const { peca, ev, copia, brotou } = M.V; if (peca.m === 'areia') { for (const a of ev.areia) { M.b[a.de] = -1; delete M.tx[a.de]; } M.graos = new Map(); ev.areia.forEach((a, i) => { M.b[a.k] = peca.cor; M.tx[a.k] = 'areia'; M.graos.set(a.k, { d: a.d, t: i * 26, ms: 60 + 70 * Math.sqrt(a.d) }); }); const dura = Math.max(...[...M.graos.values()].map(q => q.t + q.ms)) + 50; if (M.dela) J.som('cAreia', { d: dura / 1000 }); return poe('age', { dura }); }
      if (copia.length) { for (const k of copia) M.b[k] = peca.cor; if (M.dela) { J.som('cEspelho'); setTimeout(() => J.som('cReflexo'), 110); } return poe('age', { dura: 280, some: new Set(copia) }); }
      if (brotou.length) { for (const k of brotou) { M.b[k] = peca.cor; M.tx[k] = 'semente'; } if (M.dela) J.som('cPlanta'); return poe('age', { dura: 260, nasce: new Set(brotou) }); } etapa(0);
    }
    function etapa(i) {
      const st = M.V.ev.steps[i]; if (filme && filme.fase === 'linha') return aPonte(); if (!st) return poe('respira', { limpa: null }); poe('limpa', { i, st, limpa: new Set(st.cleared) }); pulo.heroi = P.t; pulo.alto = M.dela ? 12 : 7; onda = [P.t, M.dela ? 2.6 : 1.2]; for (const k of st.cleared) if (k !== M.cristal) faisca(X(k % N) + G.ms / 2, Y((k / N) | 0) + G.ms / 2, CORES[M.b[k]] || '#fff', M.dela ? 3 : 2);
      if (st.cristal >= 0) { for (let q = 0; q < 10; q++) faisca(X(st.cristal % N) + G.ms / 2, Y((st.cristal / N) | 0) + G.ms / 2, q % 2 ? '#7df3e4' : '#eafffb', 1); if (M.dela) J.som('meCristal', { n: 3 }); }
      if (M.dela) { J.som('crunch', { n: st.rows.length }); J.som('meLinha', { n: i + 1 }); if (st.rows.length > 2 || i) J.som('boom'); J.vibra(i ? [14, 24, 26] : [10, 20, 16]); }
    }
    function cai() {
      const st = M.st, tx = {}, saiu = new Set(); for (const k of st.cleared) { delete M.tx[k]; if (k === M.cristal) M.cristal = -1; } const queda = new Map(st.falls.map(f => [f.to, f.d])); for (const [to, d] of queda) { const de = to - d * N; saiu.add(de); if (M.tx[de]) tx[to] = M.tx[de]; } for (const k in M.tx) if (!saiu.has(+k)) tx[k] = tx[k] || M.tx[k];
      Object.assign(M, { b: [...st.after], tx, limpa: null }); if (!queda.size) return etapa(M.i + 1); poe('cai', { queda, dura: 70 + 85 * Math.sqrt(Math.max(...queda.values())) });
    }
    function proxima() {
      vez++; const pede = M.pede; novaMesa(); if (pede) { M.pede = 1; M.v = 2; } if (!isFinite(auto)) { auto = autos < AUTO.length ? P.t + AUTO[autos] : Infinity; autos++; }
    }
    function mexeMesa(t, dt) {
      if (!M) return; const q = (t - M.t0) * M.v; switch (M.fase) {
        case 'arruma': if (q >= DURA.arruma) { poe('espera'); if (M.pede) { M.pede = 0; leva(true); } } break;
        case 'espera': if (t > auto) leva(false); break;
        case 'leva': if (q >= M.dura) pousa(); break;
        case 'segura': segue(dt); break;
        case 'volta': if (q >= 190) { M.px = M.V.peca.de; M.py = M.V.peca.espera; poe('espera'); } break;
        case 'encaixa': if (q >= DURA.encaixa) age(); break;
        case 'age': if (q >= M.dura) { M.graos = M.some = M.nasce = null; etapa(0); } break;
        case 'limpa': if (q >= DURA.limpa) cai(); break;
        case 'cai': if (q >= M.dura) { M.queda = null; if (M.dela) { J.som('fall'); J.vibra(8); } etapa(M.i + 1); } break;
        case 'respira': if (q >= DURA.respira) proxima(); break;
      }
    }
    // Movimento reduzido: nada desliza. A peça aparece no lugar com a linha acesa, a linha some, e a mesa seguinte já está posta
    function encaixaSeco() {
      clearTimeout(seco); if (M.fase === 'seco') return depoisDoSeco(true); const { peca, ev } = M.V, st = ev.steps[0]; M.dela = true; M.b = [...st.before]; M.tx = {}; for (const k of peca.encaixe) M.tx[k] = peca.m === 'areia' ? '' : peca.m; if (peca.m === 'areia') for (const a of ev.areia) M.tx[a.k] = 'areia'; poe('seco', { limpa: new Set(st.cleared) });
      J.som('place', { w: peso(peca.encaixe.length) }); J.nota(1); J.som('crunch', { n: st.rows.length }); J.som('meLinha', { n: 1 }); J.vibra([10, 20, 16]); J.encaixou(); pinta(); seco = setTimeout(() => depoisDoSeco(false), 380);
    }
    function depoisDoSeco(outra) { vez++; M = null; novaMesa(true); pinta(); if (outra) encaixaSeco(); }

    // ---------- A peça no dedo ----------
    const noDedo = () => { const alca = dedo.toque ? 1.15 * G.ms : 0; return [(dedo.x - dedo.gx - G.mx) / G.ms, (dedo.y - dedo.gy - alca - Y(0)) / G.ms]; };
    function segue(dt) {
      if (!dedo) return; const { peca } = M.V, [x, y] = noDedo(), perto = dedo.andou > 3 && Math.hypot(x - peca.c, y - peca.r) < 1.3; if (perto !== M.ima) { M.ima = perto; if (perto) { J.som('tick'); J.vibra(6); } } const ax = perto ? peca.c : x, ay = perto ? peca.r - .12 : dedo.andou > 3 ? y : M.py0 - .35, f = calmo() ? 1 : Math.min(1, (dt || 16) / 36); M.px += (ax - M.px) * f; M.py += (ay - M.py) * f;
    }
    function larga(cancelou) {
      const d = dedo; dedo = null; if (!d || !M || M.fase !== 'segura') return; if (!cancelou && d.andou <= 3) return leva(true); if (!cancelou && M.ima) { J.vibra(6); return calmo() ? encaixaSeco() : leva(true, 60); }
      if (calmo()) { M.px = M.V.peca.de; M.py = M.V.peca.espera; poe('espera'); return pinta(); } J.som('back'); poe('volta', { de: [M.px, M.py] }); acorda();
    }

    // ==================== A linha vira ponte ====================
    // Só passa uma vez: na primeira volta ao menu depois que o Farol acendeu no mapa. A linha que fecha não some, ela acende, e o herói atravessa até a torre
    function aPonte() { filme = { fase: 'ponte', t0: P.t, linha: Math.max(...M.V.ev.steps[0].rows), passo: -1, viu: 0 }; poe('ponte', { limpa: null }); acorda(4000); }
    function mexePonte(t) {
      const q = t - filme.t0, n = entre(Math.floor((q - 380) / 120), -1, N - 1); while (filme.passo < n) { filme.passo++; J.som('mePonte', { i: filme.passo }); } if (q > 1500 && !filme.luz) { filme.luz = t; J.som('meFarol'); J.vibra([20, 40, 30]); if (C.torre && C.torre.luz) for (let i = 0; i < 14; i++) faisca(C.torre.luz[0], C.torre.luz[1], i % 2 ? '#fff6c0' : '#ffd98a', 1); }
      if (q > 1200 && !filme.viu) { filme.viu = 1; J.viuPonte(); } if (q > 2900) acabaPonte();
    }
    function acabaPonte() { if (!filme) return; if (!filme.viu) J.viuPonte(); const eraPonte = filme.fase === 'ponte'; filme = null; if (eraPonte && M) { M.dela = false; etapa(0); } }
    // onde o herói está durante a travessia: [x, y do pé, cara]
    function heroiNaPonte(t) {
      const q = t - filme.t0, h = G.heroi, y1 = Y(filme.linha) + 1, xa = X(0) + G.ms / 2, xb = X(N - 1) + G.ms / 2, salta = (x0, y0, x1, y1, k, alto) => [vai(x0, x1, k), vai(y0, y1, k) - sen(k * Math.PI) * alto]; if (q < 380) return [...salta(h.x, h.y, xa, y1, q / 380, 22), 'feliz']; if (q < 1440) { const k = (q - 380) / 1060; return [vai(xa, xb, k), y1 - abs(sen(k * Math.PI * 7)) * 3, '']; } if (q < 2350) return [xb, y1 - (q < 1700 ? sen((q - 1440) / 260 * Math.PI) * 9 : 0), q < 2100 ? 'feliz' : 'pisca']; const k = entre((q - 2350) / 500); return [...salta(xb, y1, h.x, h.y, k, 30), 'feliz'];
    }

    // ==================== Pintar ====================
    function faisca(x, y, c, n) { if (calmo()) return; for (let i = 0; i < n; i++) po.push({ x, y, vx: (D() - .5) * 80, vy: -24 - D() * 64, c: D() < .2 ? '#ffffff' : c, t: 320 + D() * 260, s: D() < .35 ? 2 : 1 }); }
    function pinta(t = P.t, dt = 0) {
      const g = g0, s = dt / 1000, quieto = calmo(); papel(g); g.drawImage(C.fundo.c, 0, 0);
      if (C.torre) { const V = C.torre; g.drawImage(C.morro.c, 0, V.pe - 5); g.drawImage(V.F.c, V.x, V.y); }
      if (C.torre && C.torre.luz) feixe(g, t, quieto); else facho = null;
      C.vale.anim(g, t, quieto);
      mesa(g, t); nome(g, t, quieto); solta(g, t); for (let i = po.length - 1; i >= 0; i--) { const q = po[i]; q.vy += 190 * s; q.x += q.vx * s; q.y += q.vy * s; q.t -= dt; if (q.t <= 0) po.splice(i, 1); else xy(q.x, q.y, q.s, q.s, q.c); }
    }
    // a luz do Farol sai da torre e passa devagar pelo nome
    function feixe(g, t, quieto) {
      const [x, y] = C.torre.luz, a0 = Math.atan2((G.yNome + G.fimNome) / 2 - y, W * .4 - x), forte = filme && filme.luz ? entre(1 - (t - filme.luz) / 1400) : 0, a = a0 + (quieto ? 0 : .5 * sen(t / 2700)) + (forte ? sen((t - filme.luz) / 220) * .3 * forte : 0); facho = a; g.fillStyle = '#ffd98a'; for (const [w, al] of [[.17, .045], [.1, .055], [.045, .07]]) { g.globalAlpha = al * (1 + forte * 2.4); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - w) * 360, y + sen(a - w) * 360); g.lineTo(x + Math.cos(a + w) * 360, y + sen(a + w) * 360); g.fill(); } g.globalAlpha = 1; T.halo(x, y, 9 + R(forte * 8), '#ffe9a8bb');
    }
    function mesa(g, t) {
      const { mx, my, ms } = G;
      const h = ms * VE, w = ms * N, cor = '#0c1329';
      // Encaixes claros em relevo, uma borda de madeira e rebites de latão.
      xy(mx-4,my-3,w+7,h+8,cor);xy(mx-3,my-4,w+5,h+10,cor);
      xy(mx-3,my-2,w+5,h+5,'#855047');xy(mx-2,my-3,w+3,h+6,'#d88b50');
      xy(mx-2,my-3,w+3,1,'#ffcd7d');xy(mx-3,my-2,1,h+4,'#ffc77f');
      xy(mx-2,my+h+2,w+3,1,'#a35842');xy(mx-1,my+h+3,w+1,1,'#65364a');
      xy(mx-1,my-1,w+1,h+1,'#09182a');
      for(const x of [mx-3,mx+w])for(const y of [my-3,my+h]){
        xy(x-1,y-1,4,4,'#442b35');xy(x,y,2,2,'#ffe085');xy(x,y,1,1,'#fff9cb');
      }
      for(let y=0;y<VE;y++) for(let x=0;x<N;x++){
        const X=mx+x*ms,Y=my+y*ms;
        xy(X,Y,ms-1,ms-1,(x+y)&1?'#1a3650':'#1c3c55');
        xy(X,Y,ms-1,1,'#122941');xy(X,Y,1,ms-1,'#142b42');
        xy(X+1,Y+ms-2,ms-2,1,'#25475d');
      }
      if (!M) return;
      const q = (t - M.t0) * M.v, f = M.fase, V = M.V, pousou = f === 'encaixa' && q < 90 ? 1 : 0, quase = f === 'segura' ? M.ima : f === 'leva' && q > M.dura * .72, acesas = quase ? new Set(V.ev.steps[0].rows) : null; let espera = f === 'arruma' ? entre((q - 200) / 130) : ['espera', 'segura', 'leva', 'volta'].includes(f) ? 1 : 0;
      // o que sobrou da jogada passada encolhe, enquanto a próxima se arruma
      if (f === 'arruma' && M.velha) M.velha.b.forEach((c, k) => { if (c < 0 || M.b[k] === c) return; const e = 1 - entre(q / 130); if (e > 0) meio(g, bloco(CORES[c], ms, M.velha.tx[k] || ''), k, e); });
      M.b.forEach((c, k) => {
        if (c < 0 || k < (N - VE) * N) return; const col = k % N, lin = (k / N) | 0, B = bloco(CORES[c], ms, M.tx[k] || ''); let y = Y(lin); if (f === 'arruma' && !(M.velha && M.velha.b[k] === c)) { const e = entre((q - col * 15 - (N - 1 - lin) * 26) / 110); if (e < 1) { if (e > 0) meio(g, B, k, .4 + .6 * e); return; } }
        if (f === 'ponte') return ponteiro(g, t, k, col, lin, B); if (M.some && M.some.has(k)) { if (q < 110) return; if (q < 200) return xy(X(col), y, ms - 1, ms - 1, '#e4f6ff'); } if (M.nasce && M.nasce.has(k)) { const e = entre((q - 60) / 130); if (e <= 0) return; const h = R(ms * e); g.drawImage(B.c, 0, 0, ms, h, X(col), y + ms - h, ms, h); return; }
        if (M.graos && M.graos.has(k)) { const a = M.graos.get(k), z = entre((q - a.t) / a.ms); y -= R(a.d * ms * (1 - z * z)); } if (M.queda && M.queda.has(k)) { const d = M.queda.get(k), z = entre(q / M.dura); y -= R(d * ms * (1 - z * z)); }
        if (M.limpa && M.limpa.has(k)) { if (f === 'seco') { g.drawImage(B.c, X(col), y); g.globalAlpha = .62; xy(X(col), y, ms - 1, ms - 1, '#fffbe6'); g.globalAlpha = 1; return; } const e = q / DURA.limpa * 8 - abs(col - 3.5) * .8; if (e > 3.2) return; if (e > .4) return xy(X(col), y, ms - 1, ms - 1, '#fffbe6'); }
        if (pousou && V.peca.encaixe.includes(k)) y += 1; g.drawImage(B.c, X(col), y); if (acesas && acesas.has(lin)) { g.globalAlpha = .26; xy(X(col), y, ms - 1, ms - 1, '#ffffff'); g.globalAlpha = 1; }
        if (k === M.cristal) { const Z = gema(); g.drawImage(Z.c, X(col) + ((ms - 1 - Z.w) >> 1), y + ((ms - 1 - Z.h) >> 1)); }
        if (M.tx[k] === 'semente' && (M.b[k - N] < 0 || M.nasce && M.nasce.has(k - N) && q < 60)) { const Z = broto(9); g.drawImage(Z.c, X(col) + ((ms - Z.w) >> 1), y - Z.h + 1); }
      });
      // a sombra: onde os blocos param de verdade. A cópia do Espelho e o que a Semente vai crescer aparecem mais fracos
      if (espera && !calmo() || calmo() && f === 'espera') { const c = CORES[V.peca.cor], pulsa = calmo() ? .5 : .5 + .5 * sen(t / 430), depois = new Set([...V.copia, ...V.brotou]); for (const k of V.sombra) { const x = X(k % N), y = Y((k / N) | 0), fraca = depois.has(k) ? .55 : 1; g.globalAlpha = espera * fraca * (quase ? .5 : .16 + .1 * pulsa); xy(x, y, ms - 1, ms - 1, c); g.globalAlpha = espera * fraca * (quase ? 1 : .55 + .35 * pulsa); xy(x, y, ms - 1, 1, c); xy(x, y + ms - 2, ms - 1, 1, c); xy(x, y, 1, ms - 1, c); xy(x + ms - 2, y, 1, ms - 1, c); } g.globalAlpha = 1; }
    }
    const meio = (g, B, k, e) => { const s = Math.max(1, R(G.ms * e)), o = (G.ms - s) >> 1; g.drawImage(B.c, X(k % N) + o, Y((k / N) | 0) + o, s, s); };
    // a linha virando ponte: a de cima some, e a do chão acende tábua por tábua
    function ponteiro(g, t, k, col, lin, B) { const q = t - filme.t0, ms = G.ms; if (lin !== filme.linha) { if (q < 200) { g.globalAlpha = 1 - q / 200; g.drawImage(B.c, X(col), Y(lin)); g.globalAlpha = 1; } return; } g.drawImage(B.c, X(col), Y(lin)); if (col <= filme.passo) { const p = .5 + .5 * sen(t / 260 + col); g.globalAlpha = .7 + .14 * p; xy(X(col), Y(lin), ms - 1, ms - 1, '#3fe6d8'); g.globalAlpha = 1; xy(X(col), Y(lin), ms - 1, 2, '#eafffb'); xy(X(col), Y(lin) + ms - 2, ms - 1, 1, '#8ff5ea'); } }
    // A peça que falta, por cima de tudo: esperando, no dedo ou a caminho
    function solta(g, t) {
      if (!M || !['arruma', 'espera', 'segura', 'leva', 'volta'].includes(M.fase)) return; const { peca } = M.V, q = (t - M.t0) * M.v, ms = G.ms, f = M.fase; let x = M.px, y = M.py, a = 1, pata = null;
      if (f === 'arruma') { const e = entre((q - 190) / 140); if (e <= 0) return; a = e; y -= (1 - entra(e)) * .5; } else if (f === 'espera') { if (!calmo() && J.flutua()) y += .09 * sen(t / 540); }
      else if (f === 'leva') { let k = q / M.dura; if (M.pata) { const chega = entre(k / .28), sai = entre((k - .93) / .07); k = entre((k - .34) / .58); pata = [1 - entra(chega), sai]; if (chega > .9 && k <= 0) y -= .18; } const e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k); x = vai(M.de[0], peca.c, e); y = vai(M.de[1], peca.r, e) - sen(e * Math.PI) * (M.dela ? .12 : .4) - (M.pata && k > 0 && k < 1 ? .1 : 0); M.px = x; M.py = y; }
      else if (f === 'volta') { const k = entre(q / 190), e = 1 - (1 - k) * (1 - k); x = vai(M.de[0], peca.de, e); y = vai(M.de[1], peca.espera, e); M.px = x; M.py = y; }
      const px = R(G.mx + x * ms), py = R(Y(0) + y * ms), alto = f === 'segura' || f === 'leva' ? 4 : 3; if (a < 1) g.globalAlpha = a; g.fillStyle = 'rgba(3,10,12,.56)'; for (const [r, c] of peca.casas) g.fillRect(px + c * ms + 1, py + r * ms + alto, ms, ms); for (const [r,c] of peca.casas) xy(px+c*ms-1,py+r*ms-1,ms+1,ms+2,'#0b1929');
      const B = bloco(CORES[peca.cor], ms, peca.m); for (const [r, c] of peca.casas) g.drawImage(B.c, px + c * ms, py + r * ms); if (peca.m === 'semente') { const [r, c] = peca.casas[0], Z = broto(9); g.drawImage(Z.c, px + c * ms + ((ms - Z.w) >> 1), py + r * ms - Z.h + 1); } g.globalAlpha = 1;
      if (pata) { const Z = Arte.pata(), X0 = px + R(peca.w * ms * .5) - 6, Y0 = py + R(peca.h * ms * .6); g.globalAlpha = 1 - pata[1]; g.drawImage(Z.c, X0 + R(pata[0] * 34), Y0 + R(pata[0] * 30)); g.globalAlpha = 1; }
    }
    function nome(g, t, quieto) {
      const q0 = T0(), ond = t - onda[0]; if (!quieto && q0 > 4000 && t - brilho > 9000) brilho = t; const br = (t - brilho) / 900, dura = abrindo === 'curta' ? 150 : 200;
      const em = p => { const curta = abrindo === 'curta', ini = curta ? p.letra * 14 : p.t, k = abrindo ? (q0 - ini) / dura : 1; if (k <= 0) return null; let x = 0, y = 0; if (k < 1) { const e = 1 - Math.pow(1 - k, 3), f = curta ? .3 : 1; x = R(p.dx * f * (1 - e)); y = R(p.dy * f * (1 - e)); } else if (!p.som && abrindo) p.som = 1;
        const j = pulo['p' + p.n] ? (t - pulo['p' + p.n]) / 460 : 2; if (j < 1) { y -= sen(j * Math.PI) * (p.q.u + 3); x += (p.lado || 1) * R(sen(j * Math.PI * 3) * 1.4); } const c0 = p.casas[0], fase = ond - (Math.hypot(p.q.x + c0.x * p.q.u - W / 2, p.q.y - G.base) * 1.9 - 90); if (ond < 1300 && fase > 0 && fase < 240 && !quieto) y -= sen(fase / 240 * Math.PI) * onda[1]; p.yy = R(y); return [x, p.yy, Math.min(1, k * 2.5)]; };
      const l = G.pecas.map(p => [p, em(p)]).filter(q => q[1]);
      // Uma sombra única costura as letras contra o céu claro.
      for (const [p, [x, y, a]] of l) {
        const X = p.q.x + p.F.x + x, Y = p.q.y + p.F.y + y;
        g.globalAlpha = a * .54; g.drawImage(p.F.S.c, X, Y + 2);
        g.globalAlpha = a;
        for (const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]) g.drawImage(p.F.S.c,X+dx,Y+dy);
      }
      g.globalAlpha = 1;
      const pequena = G.linhas.find(q => q.peq);
      if (pequena && pequena.x > 26 && (!abrindo || q0 > 340)) {
        const y = pequena.y + R(3.5 * pequena.u), esp = R(Math.min(Q.carregador ? 14 : 25, (pequena.x - 10) * .44));
        for (const sinal of [-1, 1]) {
          if (Q.carregador && sinal < 0) continue;
          const x = sinal < 0 ? pequena.x - 10 : pequena.x + pequena.M.w * pequena.u + 9;
          const inicio=sinal<0?x-esp:x+6;
          xy(inicio,y,esp-5,1,'#ffdb81'); xy(inicio,y+1,esp-5,1,'#9f625f');
          for(let d=-3;d<=3;d++)xy(x-3+abs(d),y+d,7-2*abs(d),1, d<1?'#ffebad':'#f7a858');
          xy(x-1,y-1,3,2,'#fffce5');
        }
      }
      for (const [p, [x, y, a]] of l) { g.globalAlpha = a; g.drawImage(p.F.S.c, p.q.x + p.F.x + x, p.q.y + p.F.y + y); } g.globalAlpha = 1;
      for (const c of C.casas) if (!abrindo || q0 > G.fimMonta) g.drawImage(c.F.c, c.x, c.y + (c.p ? c.p.yy : 0));
      for (const [p, [x, y, a]] of l) {
        const { q } = p, u = q.u, X0 = q.x + p.F.x + x, Y0 = q.y + p.F.y + y; g.globalAlpha = a; g.drawImage(p.F.F.c, X0, Y0); g.globalAlpha = 1; if (br > 0 && br < 1) for (const c of p.casas) { const X1 = q.x + c.x * u + x, Y1 = q.y + c.y * u + y, f = 1 - abs((X1 + Y1 * .6) - (-20 + br * (W + G.fimNome * .6 + 60))) / 13; if (f > 0) { g.globalAlpha = R(f * 3) / 3 * .5; xy(X1, Y1, u, u, '#ffffff'); g.globalAlpha = 1; } }
        if (facho != null && !q.peq) { const c = p.casas[p.casas.length >> 1], [lx, ly] = C.torre.luz, d = abs(Math.atan2(q.y + (c.y + .5) * u - ly, q.x + (c.x + .5) * u - lx) - facho), f = 1 - Math.min(d, Math.PI * 2 - d) / .15; if (f > 0) { g.globalAlpha = R(f * 3) / 3 * .24; for (const c of p.casas) xy(q.x + c.x * u + x, q.y + c.y * u + y, u, u, '#ffe9a8'); g.globalAlpha = 1; } }
        if (p.mat === 'semente' && a >= 1) { const c = p.casas.reduce((a, b) => b.y < a.y ? b : a); if (!q.M.casas.some(d => d.x === c.x && d.y === c.y - 1)) { const Z = broto(u); g.drawImage(Z.c, q.x + c.x * u + ((u - Z.w) >> 1) + x, q.y + c.y * u + y - Z.h + 1); } }
      }
      heroi(g, t, q0, quieto);
    }
    // O herói é a cedilha. Na abertura ele salta do botão Jogar até lá, e quando a pessoa joga ele salta de volta
    function heroi(g, t, q0, quieto) {
      const h = G.heroi, poeEm = (x, y, m) => g.drawImage(Arte.heroi(m).c, R(x) - 5, R(y) - 10), porta = [P.ui.jogar.x + P.ui.jogar.w / 2, P.ui.jogar.y + 4]; if (saindo) { const k = Math.min(1, (agora() - saindo) / 250); return poeEm(vai(h.x, porta[0], k), vai(h.y, porta[1], k * k) - sen(k * Math.PI) * 20, 'feliz'); } if (filme && filme.fase === 'ponte') { const [x, y, m] = heroiNaPonte(t); return poeEm(x, y, m); }
      if (abrindo === 'inteira') { const k = (q0 - G.fimMonta + 160) / 430; if (k <= 0) return; if (k < 1) return poeEm(vai(porta[0], h.x, k), vai(porta[1], h.y, 1 - (1 - k) * (1 - k)) - sen(k * Math.PI) * 16, 'feliz'); }
      const j = pulo.heroi ? (t - pulo.heroi) / 460 : 2; poeEm(h.x, h.y - (j < 1 && !quieto ? sen(j * Math.PI) * (pulo.alto || 12) : 0), j < 1 ? 'feliz' : !quieto && t % 4300 > 4160 ? 'pisca' : '');
    }

    // ==================== O relógio ====================
    const agitada = () => abrindo && T0() < G.fimMonta + 700 || !parada() || po.length || dedo || saindo || filme && filme.fase === 'ponte' || P.t - (pulo.ultimo || -9999) < 700 || P.t - onda[0] < 1300;
    function acorda(ms = 700) { ativo = Math.max(ativo, agora() + ms); mexeu = agora(); if (!vivo) return; if (calmo()) return void (raf || (raf = requestAnimationFrame(() => { raf = 0; if (M && M.fase === 'segura') { segue(16); } pinta(); }))); if (lento) { clearTimeout(lento); lento = 0; } if (!raf) { antes = 0; raf = requestAnimationFrame(quadro); } }
    function quadro(t) {
      raf = 0; if (!vivo || coberto || document.hidden) return; const dt = antes ? Math.max(0, Math.min(100, t - antes)) : 16; antes = t;
      if (calmo()) return pinta(); P.t += dt; const a = agora(); if (filme && filme.fase === 'ponte') mexePonte(P.t); else mexeMesa(P.t, dt); pinta(P.t, dt); quadros++; custo = custo * .92 + (agora() - a) * .08;
      const corre = agitada() || agora() < ativo; if (corre) { if (custo > 11) lento = setTimeout(() => { lento = 0; if (!raf) raf = requestAnimationFrame(quadro); }, 12); else raf = requestAnimationFrame(quadro); }   // num aparelho que não dá conta, menos quadros: o toque continua na frente
      else if (agora() - mexeu < DORME) lento = setTimeout(() => { lento = 0; if (!raf) raf = requestAnimationFrame(quadro); }, 66);
    }
    document.addEventListener('visibilitychange', () => { if (vivo && !document.hidden) acorda(); });

    // ==================== Medir ====================
    function mede() {
      const r = el.getBoundingClientRect(), d = Math.max(1, Math.min(4, root.devicePixelRatio || 1)); P.p = Math.max(1.5, Math.floor(r.width / 192 * d) / d); W = P.W = Math.ceil(r.width / P.p); H = P.H = Math.ceil(r.height / P.p); el.style.setProperty('--p', P.p + 'px'); if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; } tela.style.width = W * P.p + 'px'; tela.style.height = H * P.p + 'px'; g0.imageSmoothingEnabled = false;
      const u = J.ui(), a = v => R(v / P.p); P.seguro = { topo: a(u.seguro.topo), pe: a(u.seguro.pe) }; P.ui = { praca: u.praca ? a(u.praca.x + u.praca.w) : 0, canto: { x: a(u.canto.x), pe: a(u.canto.pe) }, jogar: { x: a(u.jogar.x), y: a(u.jogar.y), w: a(u.jogar.w), h: a(u.jogar.h) } };
    }
    function monta() {
      mede(); if (W < 40 || H < 40) return false; Q = J.quem(); D = dado(23); C = {}; G = { base: P.ui.jogar.y - 9 }; letreiro(); G.ms = Math.max(9, Math.min(Math.floor((P.ui.jogar.w - 13) / N), Math.round(G.base * .050), Q.praca ? Math.floor((G.base - G.fimNome - 40) / VE) : Infinity)); G.mx = P.ui.jogar.x + Math.ceil((P.ui.jogar.w - N * G.ms + 1) / 2); G.my = G.base - VE * G.ms; G.fileiras = (G.base - G.fimNome) / G.ms; roteiro = Mesa.roteiro({ materiais: Q.materiais }, Math.max(4.5, G.fileiras)); chao(); torre(); casinhas(); return true;
    }

    // ==================== O dedo ====================
    const onde = e => { const r = tela.getBoundingClientRect(); return [(e.clientX - r.left) / P.p, (e.clientY - r.top) / P.p]; }, naLetra = (x, y) => G.pecas.find(p => p.casas.some(c => x >= p.q.x + c.x * p.q.u - 1 && x < p.q.x + (c.x + 1) * p.q.u + 1 && y >= p.q.y + c.y * p.q.u - 1 && y < p.q.y + (c.y + 1) * p.q.u + 1));
    function naPeca(x, y) { if (!M || M.fase !== 'espera') return false; const { peca } = M.V, a = G.mx + M.px * G.ms, b = Y(0) + M.py * G.ms, folga = Math.max(5, 22 / P.p - G.ms / 2); return x > a - folga && x < a + peca.w * G.ms + folga && y > b - folga && y < b + peca.h * G.ms + folga; }
    // Uma letra responde como o material dela responderia
    function cutuca(p, x) {
      const t = P.t, m = p.mat; if (m === 'areia') { J.som('cGrao', { i: p.n % 8 }); for (const c of p.casas) faisca(p.q.x + c.x * p.q.u + 3, p.q.y + (c.y + 1) * p.q.u, '#ffd98a', 4); } else if (m === 'espelho') { J.som('cReflexo'); const alvo = W - (p.q.x + p.casas[0].x * p.q.u), par = G.pecas.filter(o => o.q === p.q && o !== p).sort((a, b) => abs(alvo - a.q.x - a.casas[0].x * a.q.u) - abs(alvo - b.q.x - b.casas[0].x * b.q.u))[0]; if (par) pulo['p' + par.n] = t; } else if (m === 'semente') J.som('cBroto', { n: 1 });
      else if (m === 'cristal') { J.som('meCristal', { n: p.n % 8 }); setTimeout(() => { if (!vivo) return; pulo['p' + p.n] = pulo.ultimo = P.t; J.som('meCristal', { n: p.n % 8 }); acorda(); }, 420); } else if (m === 'casa') J.som('meJanela'); else J.som('place', { w: peso(p.casas.length) }); pulo['p' + p.n] = pulo.ultimo = t; p.lado = x < W / 2 ? -1 : 1; J.nota(.8); J.vibra(8);
    }
    tela.addEventListener('pointerdown', e => {
      if (!vivo || coberto || saindo || dedo || e.button > 0) return; const [x, y] = onde(e); acorda(1200); J.tocou(); if (filme && filme.fase === 'ponte') { if (P.t - filme.t0 > 500) acabaPonte(); return; }   // durante a travessia, um toque pula pro fim. Antes dela, tudo responde como sempre: quem fecha a linha pode ser a própria pessoa
      if (Math.hypot(x - G.heroi.x, y - G.heroi.y + 5) < Math.max(10, 20 / P.p)) { pulo.heroi = pulo.ultimo = P.t; pulo.alto = 12; J.som('mePulo', { n: 5 }); J.vibra(8); return; }
      if (naPeca(x, y)) { const [a, b] = [G.mx + M.px * G.ms, Y(0) + M.py * G.ms]; dedo = { id: e.pointerId, x, y, x0: x, y0: y, gx: x - a, gy: y - b, andou: 0, toque: e.pointerType !== 'mouse' }; try { tela.setPointerCapture(e.pointerId); } catch (x) {} autos = Math.max(autos, 1); auto = Infinity; poe('segura', { ima: false, py0: M.py, v: 1 }); J.som('pick'); J.vibra(6); return acorda(); }
      if (C.vale.naPraca(x, y) && J.abrePraca) return J.abrePraca();
      if (C.vale.carinho(x, y, P.t)) {
        J.som('mePulo', { n: 5 }); J.vibra(8);
        if (calmo()) {
          clearTimeout(fimCarinho);
          fimCarinho = setTimeout(() => { C.vale.fimCarinho(); if (vivo && !coberto) acorda(); }, 1000);
        }
        return;
      }
      const p = naLetra(x, y); if (p) return cutuca(p, x); if (y > G.fimNome && y < G.base && x > G.mx - 10 && x < G.mx + N * G.ms + 10) return leva(true);
      if (!calmo()) { faisca(x, y, '#ffdf7b', 5); pulo.ultimo = P.t; }
    });
    tela.addEventListener('pointermove', e => { if (!dedo || e.pointerId !== dedo.id) return; [dedo.x, dedo.y] = onde(e); dedo.andou = Math.max(dedo.andou, Math.hypot(dedo.x - dedo.x0, dedo.y - dedo.y0)); acorda(); });
    tela.addEventListener('pointerup', e => { if (dedo && e.pointerId === dedo.id) { [dedo.x, dedo.y] = onde(e); if (M && M.fase === 'segura') segue(1000); larga(false); } }); for (const n of ['pointercancel', 'lostpointercapture']) tela.addEventListener(n, e => { if (dedo && e.pointerId === dedo.id) larga(true); });

    // ==================== Abrir, fechar, jogar ====================
    // como: 'inteira' monta o nome peça por peça, 'curta' só dá um empurrãozinho, '' já aparece pronto. Os botões funcionam desde o primeiro instante
    function abre(como) {
      vivo = true; coberto = false; saindo = 0; dedo = null; po = []; pulo = {}; filme = null; onda = [-9999, 0]; clearTimeout(seco); M = null; if (!monta()) { vivo = false; return; } vez = J.de(); P.t += 1000; brilho = P.t - (como === 'inteira' ? 0 : 5000); abrindo = calmo() ? '' : como; entrou = P.t; autos = 0; if (Q.ponte && !calmo() && C.torre && C.torre.luz) { vez = 0; filme = { fase: 'linha', t0: P.t }; }
      novaMesa(calmo()); if (!calmo()) M.t0 = P.t + (como === 'inteira' ? 310 : 90); auto = calmo() ? Infinity : P.t + (como === 'inteira' ? 3500 : filme ? 1100 : 2400); if (calmo()) pinta(); acorda(1500);
    }
    function fecha() { clearTimeout(fimCarinho); vivo = false; cancelAnimationFrame(raf); clearTimeout(lento); clearTimeout(seco); raf = lento = 0; dedo = null; }
    function redesenha() { if (!vivo) return; const v = M && M.V; if (!monta()) return; if (abrindo && T0() > 200) abrindo = ''; if (v && !roteiro.some(([id]) => id === v.id)) { M = null; novaMesa(true); } else if (M && calmo() && M.fase !== 'espera') { M = null; novaMesa(true); } dedo = null; if (M && M.fase === 'segura') poe('espera'); pinta(); acorda(); }
    // Jogar é o encaixe: a peça entra, a linha acende e o herói pula pro botão. Quem chamou já pode fechar a cortina quando a promessa se cumpre
    function joga() { if (!vivo || calmo()) return Promise.resolve(); saindo = agora(); filme = null; if (M && ['espera', 'arruma', 'volta', 'segura', 'leva'].includes(M.fase)) { M.pede = 0; if (M.fase === 'arruma') { M.px = M.V.peca.de; M.py = M.V.peca.espera; } poe('leva', { dela: true, de: [M.px, M.py], pata: false, dura: 90, v: 1 }); } acorda(1200); return new Promise(ok => setTimeout(ok, 170)); }

    return { abre, fecha, joga, redesenha, acorda, cobre(v) { coberto = v; if (!v) { antes = 0; acorda(); } }, get viva() { return vivo; }, ocupada: () => !!(vivo && !coberto && !calmo() && (agitada() || agora() < ativo)),
      espia: () => ({ fase: M && M.fase, id: M && M.V.id, material: M ? M.V.peca.m : '', virada: M && M.V.virada, casas: M ? M.b.filter(v => v >= 0).length : 0, roteiro: roteiro.map(r => r[0]), vez, autos, quadros, custo, abrindo: abrindo && T0() < G.fimMonta + 500 ? abrindo : '', filme: filme && filme.fase, torre: C.torre ? Q.torre.blocos.length : 0, luz: !!(C.torre && C.torre.luz), praca: !!Q.praca, casinhas: (C.casas || []).length, letras: [...new Set((G.pecas || []).map(p => p.mat).filter(Boolean))].sort(), correndo: !!raf, dormindo: !raf && !lento, W, H, p: P.p,
        nome: !G.pecas ? null : { x: Math.min(...G.pecas.map(p => p.q.x + p.F.x)) * P.p, y: G.yNome * P.p, x2: Math.max(...G.pecas.map(p => p.q.x + p.F.x + p.F.F.w)) * P.p, y2: G.fimNome * P.p }, mesa: !G.ms ? null : { x: G.mx * P.p, y: G.my * P.p, w: N * G.ms * P.p, casa: G.ms * P.p }, peca: M ? { x: (G.mx + (M.px + M.V.peca.w / 2) * G.ms) * P.p, y: (Y(0) + (M.py + M.V.peca.h / 2) * G.ms) * P.p, topo: (Y(0) + M.py * G.ms) * P.p } : null, alvo: M ? { x: (G.mx + (M.V.peca.c + M.V.peca.w / 2) * G.ms) * P.p, y: (Y(0) + (M.V.peca.r + M.V.peca.h / 2) * G.ms) * P.p } : null, heroi: G.heroi && { x: G.heroi.x * P.p, y: (G.heroi.y - 5) * P.p } }) };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
