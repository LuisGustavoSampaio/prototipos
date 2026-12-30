// A Caixa de Peças fora do tabuleiro: quando ela oferece, o que oferece e o que passa pra próxima aventura. Só regra, sem tela.
// O que cada material faz está em materiais.js. A ordem de tudo dentro de uma jogada está em core.js, em resolve.
//
// Três escolhas na aventura, duas peças de cada vez. S.caixa: {
//   id: um nome só desta aventura     veio: o id da peça herdada, ou null
//   pecas: os 29 lugares, na ordem de sempre: { s, m, onde: em que lugar foi escolhida, nova: ainda não teve a vez dela, herdada }
//   oferta: a escolha em aberto, { onde, papel: o momento, cartas: [{ m, ks: os lugares que mudam, laco: por que combina }] }, ou null
//   feitas: [{ onde, viu, m, ks, laco }] das escolhas já feitas (m null = pulou)
//   rendeu: { areia: 320 } os pontos que cada material já deu a mais do que a peça comum no mesmo lugar }
// Uma aventura sem S.caixa é de antes da Caixa: ela segue até o fim com as regras de quando começou.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, C = node ? require('../core.js') : root.Core, Mat = C.Mat, { MATERIAIS, ORDEM } = Mat;

  const POR_CARTA = 2;
  // Os três momentos. Entre um e outro há sempre duas fases pra usar o que veio, e nenhum cai junto de outro prêmio à escolha (a Forja e o Baú
  // ficam sozinhos na mina):
  //   aprende  a primeira vitória, antes da primeira loja. Duas cartas só, Areia e Espelho, em formas que mostram bem o que cada uma faz
  //   planta   o meio do Vale, depois da segunda bifurcação. Entra a Semente, ao lado das outras duas
  //   estilo   o chefe caiu. A pessoa já conhece as três: aqui vale aprofundar o que ela montou, ou mudar de ideia
  const MOMENTOS = { primeira: 'aprende', normal2: 'planta', elite2: 'planta', chefe: 'estilo' };

  const blocos = s => C.CELLS[s].length, linhas = s => C.SHAPES[s];
  const serve = (m, s) => { const M = MATERIAIS[m], n = blocos(s), d = C.DIMS[s]; return n >= M.blocos[0] && n <= M.blocos[1] && d.w <= M.largo && d.h <= M.alto; };
  const FORMA = { m1: '1×1', d2h: 'Barra de 2 deitada', d2v: 'Barra de 2 em pé', i3h: 'Barra de 3 deitada', i3v: 'Barra de 3 em pé', i4h: 'Barra de 4 deitada', i4v: 'Barra de 4 em pé', i5h: 'Barra de 5 deitada', i5v: 'Barra de 5 em pé', o2: 'Quadrado', o3: 'Quadrado 3×3', r23: 'Retângulo deitado', r32: 'Retângulo em pé' }, forma = s => FORMA[s] || { l3: 'Cantinho', l4: 'L', t4: 'T', s4: 'Z', c5: 'Canto grande' }[s.slice(0, 2)] || s;

  // ==================== Começar ====================
  // op: { id: um nome só desta aventura, peca: a herdada ({ id, s, m }) }
  // S.v vira 4: na mão e na pilha, as peças passam a ser lugares da Caixa. Uma cópia antiga do jogo (guardada pelo navegador, ou posta de volta no ar)
  // só abre as de número 3, então ela deixa esta aventura quieta em vez de abrir pela metade
  function comeca(S, op = {}) {
    S.v = 4; S.caixa = { id: op.id || 's' + S.seed, pecas: C.BAG.map(s => ({ s })), oferta: null, feitas: [], veio: null, rendeu: {} }; S.mat = new Array(S.n * S.n).fill(0); if (op.peca) herda(S, op.peca); return S;
  }
  // A peça que veio da aventura passada entra no lugar de uma comum, da mesma forma
  function herda(S, p) { const K = S.caixa, k = K && !K.veio && p && MATERIAIS[p.m] ? K.pecas.findIndex(q => q.s === p.s && !q.m) : -1; if (k < 0) return false; K.pecas[k] = { s: p.s, m: p.m, herdada: true, nova: true }; K.veio = p.id || 'x'; return true; }
  const livres = (K, m) => K.pecas.map((p, k) => !p.m && serve(m, p.s) ? k : -1).filter(k => k >= 0);
  const especiais = S => S && S.caixa ? S.caixa.pecas.map((p, k) => ({ ...p, k })).filter(p => p.m) : [];

  // ==================== O que combina ====================
  // Um laço é um motivo de verdade: as duas coisas agem na mesma limpeza. A carta diz qual é; quem descobre como é a pessoa.
  // formas: as que mais aproveitam o laço, se ainda houver
  const tem = id => S => C.hasRelic(S, id), nivel = id => S => S.levels[id] > 1, DEITADAS = ['i4h', 'i3h', 'd2h'], EM_PE = ['i3v', 'd2v', 'l4a', 'l4d', 'i4v'];
  const PEDRAS = ['rubi', 'topazio', 'esmeralda', 'safira', 'ametista'], LACOS = [
    { m: 'areia', se: tem('avalanche'), com: 'Avalanche', formas: ['i5h', 'r23', 'i4h', 'i3h'] },
    { m: 'areia', se: S => C.hasItem(S, 'giro'), com: 'Giro' },
    { m: 'areia', se: nivel('deitada'), com: 'Linha deitada', formas: ['i5h', 'i4h', 'r23', 'i3h'] },
    { m: 'espelho', se: tem('arcoiris'), com: 'Arco-íris', formas: DEITADAS },
    { m: 'espelho', se: tem('recicla'), com: 'Reciclagem', formas: EM_PE },
    { m: 'espelho', se: nivel('dupla'), com: 'Linha dupla', formas: EM_PE },
    { m: 'espelho', se: nivel('cor'), com: 'Linha de cor', formas: DEITADAS },
    ...PEDRAS.map(id => ({ m: 'espelho', se: tem(id), com: C.RELICS[id].name, formas: DEITADAS })),
    ...PEDRAS.map(id => ({ m: 'semente', se: tem(id), com: C.RELICS[id].name })),
    { m: 'semente', se: nivel('empe'), com: 'Linha em pé' },
    { m: 'semente', se: tem('domino'), com: 'Dominó' }, { m: 'semente', se: tem('folego'), com: 'Fôlego' },
  ];
  const lacos = S => LACOS.filter(l => l.se(S));

  // ==================== A oferta ====================
  // As duas peças de uma carta sempre cabem uma em cima da outra ou lado a lado, grandes e no mesmo tamanho, até num celular de 320: uma peça alta só vem
  // com outra estreita. Assim ninguém confunde o par com uma peça só de forma estranha
  const deitada = (m, s) => C.DIMS[s].h <= (m === 'semente' ? 2 : 3), empe = s => C.DIMS[s].w <= 2, juntas = (m, a, b) => (deitada(m, a) && deitada(m, b)) || (empe(a) && empe(b));
  // Tira cartas da Caixa sem repetir peça nem forma. poe(m, laco, boas) devolve false se não houver o bastante. boas: as formas preferidas, se houver
  function mesaDeCartas(S, sorte) {
    const K = S.caixa, um = l => l[Math.floor(sorte() * l.length)], usadas = new Set(), formas = new Set(), out = [], ha = m => livres(K, m).filter(k => !usadas.has(k)).length >= POR_CARTA;
    const poe = (m, laco, boas) => {
      const ks = [], prefere = boas || (laco && laco.formas ? s => laco.formas.includes(s) : null); for (let j = 0; j < POR_CARTA; j++) {
        let l = livres(K, m).filter(k => !usadas.has(k)); const novas = l.filter(k => !formas.has(K.pecas[k].s)); if (novas.length) l = novas; if (ks.length) { const par = l.filter(k => juntas(m, K.pecas[ks[0]].s, K.pecas[k].s)); if (par.length) l = par; }
        const b = prefere ? l.filter(k => prefere(K.pecas[k].s)) : []; if (b.length) l = b; if (!l.length) return false; const k = um(l); ks.push(k); usadas.add(k); formas.add(K.pecas[k].s);
      }
      out.push({ m, ks, laco: laco ? laco.com : null }); return true;
    };
    return { out, poe, um, todos: () => ORDEM.filter(ha), lacos: () => lacos(S).filter(l => ha(l.m)) };
  }
  const solta = s => C.DIMS[s].w >= 2, larga = l => l && l.formas && l.m === 'areia' ? s => l.formas.includes(s) : null;
  const PAPEIS = {
    // formas em que o efeito aparece na primeira olhada: areia larga se desmancha em colunas, e uma cópia de três blocos ou mais já se reconhece
    aprende(S, sorte) { const { out, poe } = mesaDeCartas(S, sorte); poe('areia', null, s => C.DIMS[s].w >= 3); poe('espelho', null, s => blocos(s) >= 3 && C.DIMS[s].h <= 4); return out; },
    // a Semente no meio, em peças baixas, que deixam espaço pra crescer. As outras duas olham pro que a pessoa já tem
    // Areia em pé cai como uma peça comum: aqui ela vem sempre com duas colunas ou mais, pra se desmanchar de verdade
    planta(S, sorte) { const { out, poe, um, lacos } = mesaDeCartas(S, sorte), com = m => { const l = lacos().filter(l => l.m === m); return l.length && sorte() < .75 ? um(l) : null; }; { const l = com('areia'); poe('areia', l, larga(l) || solta); } poe('semente', com('semente'), s => C.DIMS[s].h <= 2); poe('espelho', com('espelho')); return out; },
    // Três motivos diferentes, em ordem sorteada, sem dizer qual é o melhor: uma conversa com o que a pessoa tem, uma aprofunda o material que ela mais
    // juntou, e uma é surpresa. O mesmo material só vem duas vezes se for por dois motivos diferentes: aí a escolha é que tipo de Espelho, e não a mesma carta
    estilo(S, sorte) {
      const { out, poe, um, todos, lacos } = mesaDeCartas(S, sorte), tem = m => especiais(S).filter(p => p.m === m).length, L = lacos(), mais = () => { const l = todos(), n = Math.max(...l.map(tem)); return um(l.filter(m => tem(m) === n)); }, da = (m, l) => poe(m, l, m === 'areia' ? larga(l) || solta : null);
      let a = null; if (L.length) { const m = um([...new Set(L.map(l => l.m))]); a = um(L.filter(l => l.m === m)); da(m, a); }
      if (todos().length) { const f = mais(), outro = lacos().filter(l => l.m === f && (!a || l.com !== a.com)); if (!a || f !== a.m) da(f, outro.length && sorte() < .5 ? um(outro) : null); else if (outro.length) da(f, um(outro)); }
      while (out.length < 3 && todos().length) { const l = todos(), novos = l.filter(m => !out.some(c => c.m === m)); if (!da(um(novos.length ? novos : l))) break; }
      for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out;
    },
  };
  // Uma fase foi vencida, e ainda há outra pela frente: se for a hora, a escolha fica em aberto. Ela é guardada com a partida, então recarregar mostra
  // as mesmas cartas. Sai de um sorteio só dela: não gasta nem muda o das peças e o das lojas
  function venceu(S, onde) {
    const K = S.caixa, papel = MOMENTOS[onde]; if (!K || !papel || S.status !== 'shop' || K.oferta || K.feitas.some(f => f.onde === onde) || (S.lab && S.lab.cfg && S.lab.cfg.modo === 'fase')) return false;
    const D = C.aParte(S, 6), cartas = PAPEIS[papel](S, () => C.rand(D)); if (!cartas.length) return false; K.oferta = { onde, papel, cartas }; return true;
  }
  const oferta = S => S && S.caixa && S.caixa.oferta || null;
  // j: qual carta; null = ficar como está. Vale na mesma hora, e o segundo de dois toques já não encontra oferta nenhuma
  function escolhe(S, j) {
    const K = S.caixa, o = oferta(S), c = o && (j == null ? { m: null, ks: [] } : o.cartas[j]); if (!c) return false;
    for (const k of c.ks) K.pecas[k] = { s: K.pecas[k].s, m: c.m, onde: o.onde, nova: true };
    K.feitas.push({ onde: o.onde, viu: o.cartas.map(x => x.m), m: c.m, ks: c.ks.slice(), laco: c.laco || null }); K.oferta = null; return true;
  }

  // ==================== A peça que segue com você ====================
  // Fora da partida mora uma gaveta: { espera: { de: a aventura que acabou, lista: as peças que dá pra levar, j: a escolhida }, peca: a que vai, com um id }.
  // Vai uma só, e só do que foi achado nesta aventura: a herdada já fez a viagem dela, então nada se acumula e cada aventura deixa uma lembrança nova.
  // Peça que se gasta não vai (campo `gasta`; nenhum dos três materiais de hoje se gasta)
  const vazia = () => ({ espera: null, peca: null });
  const certa = D => D && typeof D === 'object' && 'peca' in D && 'espera' in D ? D : vazia();
  const elegiveis = S => especiais(S).filter(p => !p.herdada && !p.gasta);
  // A aventura acabou, de um jeito ou de outro. Chamar de novo não muda nada
  function termina(D, S) {
    D = certa(D); if (!S.caixa || (S.status !== 'lost' && S.status !== 'victory') || (D.espera && D.espera.de === S.caixa.id)) return D;
    const l = elegiveis(S).map(p => ({ s: p.s, m: p.m, onde: p.onde })); return l.length ? { espera: { de: S.caixa.id, lista: l, j: null }, peca: null } : vazia();
  }
  // j: qual da lista; null = abrir mão. Dá pra mudar de ideia até a próxima aventura começar
  function leva(D, j) { D = certa(D); const E = D.espera, p = E && E.lista[j]; if (!E || (j != null && !p)) return D; return { espera: { ...E, j: j == null ? null : j }, peca: j == null ? null : { id: E.de + '#' + j, s: p.s, m: p.m } }; }
  // A aventura nova já está guardada com a peça dentro: só agora ela sai da gaveta. Se a página fechar entre uma coisa e outra, o id resolve: a peça que
  // já está numa aventura não pode estar também na gaveta. Assim ela nunca se perde nem vira duas
  function acerta(D, S) { D = certa(D); return S && S.caixa && S.caixa.veio && D.peca && D.peca.id === S.caixa.veio ? vazia() : D; }

  // ==================== O que as suas peças renderam ====================
  // Os pontos que uma jogada teve a mais por causa do material. sem(S, ...), antes de jogar: os pontos da mesma jogada com a peça comum, em cima da mesma
  // partida. rendeu(ev, sem), depois: [{ m, pts }]. O que uma planta fecha é dela inteiro, com as quedas que isso causa. anota guarda o total, que aparece na sua Caixa.
  // Na Cidade, o que a troca de ombro fecha não é da planta: as etapas dela vão de brotouEm até brotouAte, e o resto é da jogada
  const semPlanta = ev => ev.steps.reduce((a, x, j) => a + (ev.brotouEm >= 0 && j >= ev.brotouEm && j < ev.brotouAte ? 0 : x.points), 0);
  function sem(S, i, r, c) { const p = S.hand[i]; if (!p || (p.m !== 'areia' && p.m !== 'espelho')) return 0; const q = C.prever({ ...S, hand: S.hand.map((x, j) => j === i ? { s: x.s, c: x.c } : x) }, i, r, c); return q ? semPlanta(q) : 0; }
  function rendeu(ev, sem) { const o = [], meu = semPlanta(ev), broto = ev.points - meu; if ((ev.m === 'areia' || ev.m === 'espelho') && meu !== sem) o.push({ m: ev.m, pts: meu - sem }); if (broto > 0) o.push({ m: 'semente', pts: broto }); return o; }
  function anota(S, ev) { const R = S.caixa.rendeu; for (const { m, pts } of ev.rendeu) R[m] = (R[m] || 0) + pts; }

  const Caixa = { MOMENTOS, MATERIAIS, ORDEM, LACOS, POR_CARTA, juntas, deitada, serve, forma, linhas, blocos, comeca, herda, livres, especiais, lacos, venceu, oferta, escolhe, vazia, certa, elegiveis, termina, leva, acerta, sem, rendeu, anota };
  if (node) module.exports = Caixa; else root.Caixa = Caixa;
})(typeof globalThis !== 'undefined' ? globalThis : this);
