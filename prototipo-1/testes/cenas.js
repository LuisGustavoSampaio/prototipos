// Tabuleiros prontos pros testes da Caixa de Peças: um efeito ou uma combinação em uma ou duas jogadas. Não vão pro jogo: só os testes carregam.
//
// Cada cena: { id, nome, diz: o que fazer, jogadas: [[peça da mão, linha, coluna]] que mostram o efeito, e: o que tem que acontecer, monta: a partida }
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, M = node ? require('../mapa/mapa.js') : root.Mapa, C = M.nucleo, K = node ? require('../caixa/caixa.js') : root.Caixa, Mat = C.Mat;
  const CAMINHO = { primeira: ['inicio'], normal: ['inicio', 'primeira', 'loja1'], normal2: ['inicio', 'primeira', 'loja1', 'normal', 'loja2'], chefe: ['inicio', 'primeira', 'loja1', 'normal', 'loja2', 'normal2', 'loja3', 'quarta', 'loja4'], galeria: ['inicio'], guardiao: ['inicio', 'galeria', 'forja', 'camara', 'loja5'] }, NA_MINA = { galeria: 1, guardiao: 1 }, LINHA = [[0, 1, 2, 3, 0, 1, 2, 3]];

  // Peças especiais já na Caixa, sorteadas com a semente da aventura. quantas: { areia: 2 }
  function poe(S, quantas = {}) { const K1 = S.caixa, D = C.aParte({ seed: S.seed, level: 60, phase: 7 }, 6); for (const m of K.ORDEM) for (let q = quantas[m] || 0; q > 0; q--) { const l = K.livres(K1, m); if (!l.length) break; const k = l[Math.floor(C.rand(D) * l.length)]; K1.pecas[k] = { s: K1.pecas[k].s, m, onde: 'teste' }; } return S; }

  // O tabuleiro é desenhado encostado embaixo: a mesma letra é a mesma peça, ponto é vazio. A cor sai de `cores`, ou da ordem das letras.
  // o: { onde, mao: [[forma, cor, material]], relics, itens, niveis, caixa: { areia: 2 } já na Caixa, meta, pecas, combo, coins, chefe, cristal: [linha, coluna], modo, plantas: { letra: quantas vezes ainda cresce }, areia: 'letras que são grãos', pilha: [formas da próxima mão, na ordem] }
  function mesa(desenho, o) {
    const onde = o.onde || 'primeira', S = M.comeca(C.newRun({ seed: o.seed || 39, colorsOn: true, numColors: 4 })); K.comeca(S, { id: 'cena' }); poe(S, o.caixa);
    if (o.chefe) S.bosses = S.bosses.map(() => o.chefe); if (NA_MINA[onde]) { S.mapa.antes = [{ r: 0, trilha: [...CAMINHO.chefe, 'chefe', 'portao'], fez: {}, pontes: { 'primeira>loja1': LINHA, 'chefe>portao': LINHA }, premios: {} }]; S.mapa.r = 1; }
    S.relics = (o.relics || []).map(id => ({ id, x: id === 'domino' ? o.domino || 0 : 0 })); S.mapa.trilha = CAMINHO[onde].slice(); for (const id of S.mapa.trilha.slice(1)) S.mapa.fez[id] = 0; if (S.mapa.trilha.includes('loja1')) S.mapa.pontes = { 'primeira>loja1': LINHA }; S.status = 'shop'; M.entra(S, onde);
    const n = S.n, pid = {}, ordem = 'abcdefghijklmnopqrstuvwxyz'; let id = 100; if (desenho) {
      S.board.fill(-1); S.pid.fill(0); S.mat.fill(0);
      Array.from({ length: n - desenho.length }, () => '.'.repeat(n)).concat(desenho).forEach((l, r) => [...l].forEach((ch, c) => { if (ch === '.') return; pid[ch] = pid[ch] || ++id; const k = r * n + c; S.board[k] = o.cores && ch in o.cores ? o.cores[ch] : ordem.indexOf(ch.toLowerCase()) % 4; S.pid[k] = pid[ch]; }));
      for (const ch of o.areia || '') S.pid.forEach((v, k) => { if (v === pid[ch]) { S.mat[k] = Mat.AREIA; S.pid[k] = 300 + k; } });
      for (const ch in o.plantas || {}) { const ks = S.pid.map((v, k) => v === pid[ch] ? k : -1).filter(k => k >= 0); ks.forEach((k, i) => { S.mat[k] = i ? Mat.CAULE : Mat.FLOR + o.plantas[ch]; }); }
    }
    S.nextPid = 500; for (const k in o.niveis || {}) S.levels[k] = o.niveis[k]; S.items = (o.itens || []).slice(); S.uses = S.items.map(() => 3); S.bloco = C.hasRelic(S, 'recicla') ? (o.bloco == null ? 1 : o.bloco) : 0; if (o.coins != null) S.coins = o.coins; if (o.combo) { S.combo = o.combo; S.since = 0; } if (o.meta) S.target = o.meta; if (o.pecas != null) { S.left = o.pecas - 3; S.piecesTotal = o.pecas; }
    if (o.cristal) { S.cristal = o.cristal[0] * n + o.cristal[1]; if (!S.armadura) S.armadura = 1; }
    if (o.mao) { S.hand = [0, 1, 2].map(i => { const p = o.mao[i]; if (!p) return null; const [s, c, m] = p; let k = m ? S.caixa.pecas.findIndex((q, j) => q.s === s && q.m === m && !S.hand.usou) : -1; if (k < 0) { k = S.caixa.pecas.findIndex(q => q.s === s && !q.m); if (k < 0) k = S.caixa.pecas.findIndex(q => q.s === s); if (m) S.caixa.pecas[k] = { s, m, onde: 'primeira' }; } S.pile = S.pile.filter(q => q !== k); return { s, c, k, ...(S.caixa.pecas[k].m ? { m: S.caixa.pecas[k].m } : {}) }; }); }
    if (o.pilha) { const vem = []; for (const s of o.pilha) vem.push(S.caixa.pecas.findIndex((p, k) => p.s === s && !p.m && !vem.includes(k))); S.pile = [...S.pile.filter(k => !vem.includes(k)), ...vem.reverse()]; }
    return S;
  }
  // já passou por estas escolhas da B: [[lugar, o que viu, o que pegou, formas]]
  function jaEscolheu(S, l) { for (const [onde, viu, m, formas] of l) { const ks = formas.map(s => S.caixa.pecas.findIndex(p => p.s === s && !p.m)); ks.forEach(k => { S.caixa.pecas[k] = { s: S.caixa.pecas[k].s, m, onde }; }); S.caixa.feitas.push({ onde, viu, m, ks, laco: null }); } return S; }

  const VERM = 0, AMAR = 1, VERD = 2, AZUL = 3;
  const CENAS = [
    // ---------- Um material por vez ----------
    { id: 'areia', grupo: 'Um material', nome: 'Areia tapa buracos', diz: 'Solte a barra de areia em cima dos quatro buracos.', jogadas: [[0, 1, 2]], e: ev => ev[0].causas === 'areia' && ev[0].andou === 4,
      monta: () => mesa(['a.......', 'a..b.c..', 'aa.bbcc.', 'dd.eefff'], { mao: [['i4h', AMAR, 'areia'], ['r23', VERM, 'areia'], ['o2', AZUL]], meta: 1200, caixa: { areia: 2 } }) },
    { id: 'espelho', grupo: 'Um material', nome: 'Espelho nos dois lados', diz: 'Encaixe a barra em pé num dos lados: a cópia fecha o outro.', jogadas: [[0, 5, 0]], e: ev => ev[0].linhas === 3 && ev[0].reflexo === 3,
      monta: () => mesa(['.aabbcc.', '.ddeeff.', '.gghhii.'], { mao: [['i3v', AZUL, 'espelho'], ['l4a', VERD, 'espelho'], ['d2h', AMAR]], meta: 2500, caixa: { espelho: 2 } }) },
    { id: 'semente', grupo: 'Um material', nome: 'Semente cresce sozinha', diz: 'Plante embaixo do buraco e jogue outra peça: a planta sobe e fecha a linha.', jogadas: [[0, 7, 3], [1, 7, 5]], e: ev => ev[0].brotos === 1 && ev[1].causas === 'broto',
      monta: () => mesa(['bbb.cccc', '........', '........'], { cores: { b: VERM, c: AZUL }, mao: [['m1', VERD, 'semente'], ['d2h', AMAR], ['m1', VERM]], meta: 900, caixa: { semente: 2 } }) },
    { id: 'espera', grupo: 'Um material', nome: 'A planta que espera', diz: 'Plante no vão de baixo. A mão que vem só cabe no vão de cima: a planta espera.', jogadas: [[0, 7, 2]], e: (ev, S) => ev[0].brotos === 0 && ev[0].esperou === 1 && S.status === 'play' && C.anyFits(S),
      monta: () => mesa(['a.b.c.d.', '.e.f.g.h', 'i.j.k.l.', '.m.n.o.p', 'q.r.s.t.', '.u.v.w.x', 'y...z.a.', '.b.c.d.e'], { mao: [['m1', VERD, 'semente']], pilha: ['i3h', 'o2', 'o3'], meta: 900, pecas: 9, caixa: { semente: 2 } }) },
    { id: 'chance', grupo: 'Um material', nome: 'A última chance', diz: 'Plante no canto de baixo: o combo acaba agora. A planta espera, e o Molde ainda vence a fase.', jogadas: [[0, 7, 0]], e: (ev, S) => ev[0].esperou === 1 && ev[0].brotos === 0 && S.combo === 0 && S.status === 'play' && !!C.escapes(S),
      monta: () => { const S = mesa(['.aaabbb.', '........'], { onde: 'normal', cores: { a: VERM, b: VERM }, mao: [['m1', AMAR, 'semente']], itens: ['molde'], combo: 1, meta: 640, caixa: { semente: 2 } }); S.left = 0; S.score = 480; S.since = 2; return S; } },
    // ---------- Com relíquias ----------
    { id: 'avalanche', grupo: 'Com relíquias', nome: 'Areia e Avalanche', diz: 'A areia cai e fecha a linha. Pra Avalanche, isso é queda: vale o dobro.', jogadas: [[0, 0, 5]], e: ev => ev[0].causas.startsWith('areia') && ev[0].fired.includes('avalanche'),
      monta: () => mesa(['aabb....', 'ccddd...', 'eeeff...'], { relics: ['avalanche', 'prumo'], mao: [['r23', AZUL, 'areia'], ['i3h', AMAR, 'areia'], ['m1', VERM]], meta: 6000, caixa: { areia: 2 }, combo: 1 }) },
    { id: 'arcoiris', grupo: 'Com relíquias', nome: 'Espelho e Arco-íris', diz: 'Barra de 4 num canto vazio: ela e a cópia fecham uma linha inteira de uma cor só.', jogadas: [[0, 7, 0]], e: ev => ev[0].linhas === 1 && ev[0].mono === 1 && ev[0].fired.includes('arcoiris'),
      monta: () => mesa(null, { relics: ['arcoiris'], niveis: { cor: 2 }, mao: [['i4h', VERM, 'espelho'], ['i3h', VERM, 'espelho'], ['d2h', VERM]], caixa: { espelho: 3 }, meta: 4000, onde: 'normal' }) },
    { id: 'recicla', grupo: 'Com relíquias', nome: 'Espelho e Reciclagem', diz: 'Use o bloquinho num buraco, depois feche as duas colunas de uma vez: ele volta.', jogadas: [[0, 0, 0]], e: ev => ev[0].tipo === 'dupla' && ev[0].bloco === 1,
      monta: () => mesa(['a......b', 'a......b', 'a......b', 'c..ee..d', 'c..ee..d', 'c.ffgg.d'], { relics: ['recicla'], bloco: 0, niveis: { dupla: 3 }, mao: [['d2v', AMAR, 'espelho'], ['i3h', AZUL], ['l3a', VERM]], meta: 4000, caixa: { espelho: 2 } }) },
    { id: 'rubi', grupo: 'Com relíquias', nome: 'Semente e Rubi', diz: 'A planta é toda vermelha: quando a coluna fechar, o Rubi dobra.', jogadas: [[1, 7, 6], [2, 5, 6]], e: ev => ev[1].causas === 'broto' && ev[1].fired.includes('rubi'),
      monta: () => mesa(['..a.....', '..a.....', '........', '........', '..p.....', '..p.....', 'bbp.....', 'bbp.....'], { cores: { a: AZUL, b: VERD, p: VERM }, plantas: { p: 3 }, relics: ['rubi', 'folego'], mao: [['m1', VERM, 'semente'], ['d2h', AMAR], ['d2v', AZUL]], meta: 3000, caixa: { semente: 2 }, combo: 2 }) },
    { id: 'domino', grupo: 'Com relíquias', nome: 'Semente e Dominó', diz: 'Limpe com uma peça, e a planta limpa de novo sem gastar outra: o combo dispara.', jogadas: [[1, 1, 7]], e: ev => ev[0].causas === ',broto' && ev[0].fired.includes('domino'),
      monta: () => mesa(['........', 'aabbccd.', '........', '........', '.eeefffg', 'p.i.h..j', 'p.i.h..j', 'p.i.h..j'], { cores: { p: VERD }, plantas: { p: 2 }, relics: ['domino', 'prumo'], domino: 2, combo: 2, mao: [['m1', VERM, 'semente'], ['m1', AZUL], ['o2', AMAR]], meta: 6000, caixa: { semente: 2 } }) },
    // ---------- Os três juntos ----------
    { id: 'trio', grupo: 'Materiais juntos', nome: 'Um de cada na mão', diz: 'Plante no vão, tape o resto com areia e feche os dois lados com o Espelho.', jogadas: [[2, 7, 3], [0, 1, 4], [1, 5, 0]], e: ev => ev[2].linhas >= 2 && ev[2].reflexo === 3,
      monta: () => mesa(['.cc...b.', '.cc...b.'], { mao: [['r23', AMAR, 'areia'], ['i3v', AZUL, 'espelho'], ['m1', VERD, 'semente']], meta: 2500, caixa: { areia: 2, espelho: 2, semente: 2 } }) },
    { id: 'jardim', grupo: 'Materiais juntos', nome: 'Areia no jardim', diz: 'A areia enche a coluna do meio e a planta sobe do lado. As duas chegam juntas na linha de cima.', jogadas: [[0, 0, 4], [2, 3, 7]], e: ev => ev[1].causas === 'broto',
      monta: () => mesa(['aaa..bb.', '........', '...p..q.', 'cc.pddq.', 'cc.pddq.'], { cores: { a: AZUL, b: AMAR, c: VERM, d: AZUL, p: VERD, q: VERM }, plantas: { p: 2, q: 1 }, mao: [['i3v', AMAR, 'areia'], ['l3a', AZUL, 'espelho'], ['m1', AZUL]], meta: 2000, caixa: { areia: 2, espelho: 1, semente: 2 } }) },
    { id: 'mistura', grupo: 'Materiais juntos', nome: 'Tabuleiro cheio de tudo', diz: 'Três plantas, seis grãos e o Espelho na mão. Feche os dois lados.', jogadas: [[0, 5, 0]], e: ev => ev[0].linhas === 3 && ev[0].reflexo === 3 && ev[0].brotos >= 2,
      monta: () => mesa(['..p.....', '..p.rq..', '.spaaqt.', '.sscbqt.', '.ddcbbt.'], { cores: { p: VERD, q: VERM, r: AMAR, s: AZUL, t: AMAR, a: AZUL, b: VERM, c: AMAR, d: VERD }, plantas: { p: 1, q: 2, r: 3 }, areia: 'st', relics: ['domino', 'prumo', 'avalanche'], domino: 1, combo: 1, mao: [['i3v', AZUL, 'espelho'], ['i4h', VERM, 'areia'], ['l3b', VERD, 'semente']], meta: 6000, caixa: { areia: 2, espelho: 2, semente: 2 } }) },
    // ---------- Situações ----------
    { id: 'cinco', grupo: 'Situações', nome: 'Cinco relíquias', diz: 'Meio de aventura: a estante cheia e seis peças suas na Caixa.', jogadas: [[0, 6, 0]], e: ev => ev[0].fired.length >= 3,
      monta: () => mesa(['aa....bb', '.ccddee.', '.ffgghh.'], { onde: 'normal2', relics: ['avalanche', 'prumo', 'domino', 'colecionador', 'safira'], domino: 3, itens: ['giro', 'molde'], coins: 11, combo: 2, mao: [['d2v', AZUL, 'espelho'], ['i3h', AZUL, 'areia'], ['l3b', VERD, 'semente']], meta: 14000, caixa: { areia: 2, espelho: 2, semente: 2 } }) },
    { id: 'aperto', grupo: 'Situações', nome: 'Tabuleiro apertado', diz: 'Quase nada cabe. Qual das três salva?', jogadas: [[0, 0, 1]], e: ev => ev[0].linhas >= 1,
      monta: () => mesa(['........', 'a....bbb', 'aac.dd.b', 'eec.dffg', '.ecchhfg', 'iijj.hkg', 'i.jllhkk', 'mmm.lnnk'], { mao: [['i4h', AZUL, 'areia'], ['l3c', AMAR, 'espelho'], ['i3v', VERD, 'semente']], meta: 900, caixa: { areia: 2, espelho: 2, semente: 1 }, pecas: 10 }) },
    { id: 'cristal', grupo: 'Situações', nome: 'Cristal das Minas', diz: 'O cristal está embaixo do entulho. A areia chega lá.', jogadas: [[0, 1, 4]], e: ev => ev[0].eco > 0,
      monta: () => mesa(['aabb....', 'aabb..c.', 'ddee..cc', 'ddeef.gg'], { onde: 'galeria', cristal: [7, 5], relics: ['pedreiro'], mao: [['o2', AMAR, 'areia'], ['i3v', AZUL, 'semente'], ['d2h', VERM]], caixa: { areia: 3, semente: 1 } }) },
    { id: 'guardiao', grupo: 'Situações', nome: 'Guardião com a Caixa cheia', diz: 'O último chefe, com sete peças suas.', jogadas: [], monta: () => mesa(null, { onde: 'guardiao', relics: ['avalanche', 'prumo', 'domino', 'rubi'], domino: 5, niveis: { deitada: 3, dupla: 2 }, itens: ['molde'], coins: 9, caixa: { areia: 3, espelho: 2, semente: 2 } }) },
    { id: 'encolhe', grupo: 'Situações', nome: 'Chefe Encolhe, 7×7', diz: 'O meio agora é uma coluna: o Espelho reflete em volta dela.', jogadas: [], monta: () => mesa(null, { onde: 'chefe', chefe: 'encolhe', relics: ['prumo', 'pedreiro', 'domino'], niveis: { deitada: 2 }, caixa: { areia: 2, espelho: 3, semente: 2 } }) },
    { id: 'pressa', grupo: 'Situações', nome: 'Chefe Pressa, 11 peças', diz: 'Poucas peças: as suas vêm logo.', jogadas: [], monta: () => mesa(null, { onde: 'chefe', chefe: 'pressa', relics: ['prumo', 'pedreiro', 'domino'], niveis: { deitada: 2 }, caixa: { areia: 2, espelho: 2, semente: 3 } }) },
    // ---------- O caminho das peças ----------
    { id: 'escolha-1', aventura: true, grupo: 'Escolher e herdar', nome: 'primeira escolha', diz: 'Encaixe pra vencer. Vêm duas cartas: Areia ou Espelho.', jogadas: [[0, 7, 0]], e: (ev, S) => K.oferta(S).cartas.map(c => c.m).join() === 'areia,espelho',
      monta: () => mesa(['.bbccdde'], { meta: 80, mao: [['m1', AMAR], ['o2', AZUL], ['i3h', VERM]] }) },
    { id: 'escolha-2', aventura: true, grupo: 'Escolher e herdar', nome: 'segunda escolha', diz: 'Encaixe pra vencer. Agora chega a Semente.', jogadas: [[0, 7, 0]], e: (ev, S) => K.oferta(S).papel === 'planta' && K.oferta(S).cartas[1].m === 'semente',
      monta: () => jaEscolheu(mesa(['.bbccdde'], { onde: 'normal2', relics: ['recicla'], coins: 7, meta: 80, mao: [['m1', AMAR], ['o2', AZUL], ['i3h', VERM]] }), [['primeira', ['areia', 'espelho'], 'espelho', ['i3v', 'l4a']]]) },
    { id: 'escolha-3', aventura: true, grupo: 'Escolher e herdar', nome: 'terceira escolha', diz: 'Encaixe pra derrubar o chefe. As cartas olham pro que você montou.', jogadas: [[0, 7, 0]], e: (ev, S) => K.oferta(S).papel === 'estilo' && K.oferta(S).cartas.some(c => c.laco),
      monta: () => jaEscolheu(mesa(['.bbccdde'], { onde: 'chefe', chefe: 'pressa', relics: ['avalanche', 'arcoiris', 'domino'], domino: 2, coins: 12, meta: 80, mao: [['m1', AMAR], ['o2', AZUL], ['i3h', VERM]] }), [['primeira', ['areia', 'espelho'], 'areia', ['i4h', 'r23']], ['normal2', ['areia', 'semente', 'espelho'], 'semente', ['d2h', 'l3a']]]) },
    { id: 'heranca', aventura: true, grupo: 'Escolher e herdar', nome: 'O fim, com cinco peças', diz: 'Encaixe a última peça: a aventura acaba e você leva uma.', jogadas: [[0, 7, 0]], e: (ev, S) => S.status === 'lost' && K.elegiveis(S).length === 5,
      monta: () => { const S = mesa(['..aa.bb.'], { mao: [['m1', AMAR]] }); S.left = 0; for (const [s, m] of [['i4h', 'areia'], ['r23', 'areia'], ['l4a', 'espelho'], ['i3v', 'espelho'], ['o2', 'semente']]) { const k = S.caixa.pecas.findIndex(p => p.s === s && !p.m); S.caixa.pecas[k] = { s, m, onde: 'primeira' }; } return S; } },
  ];
  const acha = id => CENAS.find(c => c.id === id) || null;
  // Joga a sugestão de uma cena e resume cada jogada. Serve pros testes
  function ensaia(c) { const S = c.monta(), ev = c.jogadas.map(([i, r, k]) => { const v = C.place(S, i, r, k); if (!v) throw new Error(c.id + ': a peça ' + i + ' não cabe em ' + r + ',' + k); return { causas: v.steps.map(s => s.causa).join(), linhas: v.steps.reduce((a, s) => a + s.lines, 0), mono: v.mono, tipo: v.type, andou: v.areia.filter(q => q.d).length, reflexo: v.reflexo.length, brotos: v.brotos.length, esperou: v.esperou.length, eco: v.eco, bloco: S.bloco, pontos: v.points, fired: [...new Set(v.steps.flatMap(s => s.fired).map(j => S.relics[j].id))] }; }); return { S, ev }; }

  const Cenas = { CENAS, acha, mesa, ensaia, poe };
  if (node) module.exports = Cenas; else root.CaixaCenas = Cenas;
})(typeof globalThis !== 'undefined' ? globalThis : this);
