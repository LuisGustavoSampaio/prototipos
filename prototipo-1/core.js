// Lógica pura do jogo: tabuleiro, peças, pontuação, fases, moedas e loja.
// Não mexe na tela. A página (index.html) só chama estas funções e desenha o resultado.
(function (root) {
  'use strict';

  // ---------- Números do jogo (mexa aqui pra balancear) ----------
  const CONFIG = {
    levels: 4,                                  // quatro conjuntos de regras. O mapa escolhe as 15 fases da aventura
    phaseNames: ['Fase pequena', 'Fase grande', 'Chefe'],
    pieces: [18, 21, 18],                       // peças por fase
    targets: [                                  // meta de pontos [pequena, grande, chefe] por nível, no Normal
      [400, 640, 510],                          // nível 1 dá pra passar sem relíquia
      [1330, 2240, 3260],                       // daqui pra frente a build é que decide
      [5900, 8900, 15900],                    // Minas. O mapa intercala o Salão antes do Guardião.
      [17500, 26000, 42000],                  // Cidade. O mapa intercala o Distrito antes do Carregador.
    ],
    // Multiplicadores das metas de pontos. As alternativas por objetivo continuam válidas.
    difficulties: {
      facil: { name: 'Fácil', mul: 0.75, desc: 'Pra aprender ou jogar com calma.' },
      normal: { name: 'Normal', mul: 1, desc: 'Desafio na medida.' },
      dificil: { name: 'Difícil', mul: 1.2, desc: 'Metas 20% maiores.' },
      brutal: { name: 'Brutal', mul: 1.5, desc: 'Metas 50% maiores. Boa sorte.' },
    },
    chipsPerBlock: 10,                          // Fichas por bloco limpo
    monoMult: 2,                                // +Mult por linha de uma cor só (se as cores estiverem ligadas)
    comboGrace: 3,                              // o combo acaba se passar 3 peças seguidas sem limpar
    comboFolego: 5,                             // com o Fôlego
    fall: 'pecas',                              // queda depois de limpar: 'pecas' = toda peça sem apoio cai inteira nos espaços vazios (pode dar cadeia);
                                                // 'linhas' = só o que está acima da linha limpa desce; 'nao' = nada cai
    handSize: 3,
    handPacto: 2,                               // com o Pacto
    bagSize: 2,                                 // quantos itens cabem na mochila
    itemUses: 3,                                // quantas vezes cada item funciona antes de sair da mochila
    moldMax: 3,                                 // o Molde completa uma linha em que faltam até tantos blocos
    size: 8,
    // economia
    startCoins: 0,
    rewards: [3, 4, 5],                         // moedas por bater a meta [pequena, grande, chefe]
    leftoverCap: 3,                             // +1 moeda por peça que sobrou, até este limite
    interestCap: 5,                             // juros: +1 a cada 5 moedas guardadas, até este limite
    maxRelics: 5,
    catalogo: 2,                                // qual catálogo de relíquias está valendo (RELICS, `desde`)
    shopSize: 3,
    rerollBase: 3,                              // atualizar a loja custa 3, depois 6, 9... na mesma loja
    rerollStep: 3,
    rerollStepFinal: 4,                       // Minas e Cidade: 3, 7, 11... até sair da loja
    upPrice: 3,                                 // preço de uma melhoria de jogada
    upSlots: 2,                                 // melhorias à venda em cada loja
  };

  // ---------- Chefes ----------
  const BOSSES = {
    encolhe: { name: 'Encolhe', desc: 'O tabuleiro perde uma linha e uma coluna: fica 7×7.', size: 7, targetMul: 1.4 },
    pressa: { name: 'Pressa', desc: 'Só 11 peças em vez de 18.', pieces: 11, targetMul: 0.25 },
    semcor: { name: 'Sem cor', desc: 'Linhas de uma cor só não dão Mult.', needsColors: true, targetMul: 1 },
    // só da mina: quem chama é o lugar dele no mapa (regioes.js). fixo = nunca entra no sorteio dos outros
    guardiao: { name: 'Guardião de Quartzo', desc: 'Bata a meta ou quebre os 3 cristais. Cada um dá +50%.', targetMul: 1, fixo: true },
    // só da Cidade Suspensa. O que ele faz está em trocaOmbro, mais abaixo, e em cidade/regras.js
    carregador: { name: 'O Carregador', desc: 'De tempos em tempos ele troca de ombro, e tudo desliza.', targetMul: 1, fixo: true },
  };

  // ---------- Relíquias ----------
  // Raridade: o peso é a chance da RARIDADE em cada carta da loja (não de cada relíquia).
  // A loja sorteia primeiro a raridade e depois uma relíquia dela, então ter 4 ou 5 épicas não lota a loja.
  const RARITY = {
    comum: { name: 'Comum', weight: 50 },
    rara: { name: 'Rara', weight: 34 },
    epica: { name: 'Épica', weight: 14 },
    lendaria: { name: 'Lendária', weight: 2 },
  };
  // Quanto cada uma destas dá. É o único lugar com o número: a regra, a carta, a prévia, a loja e a aula leem daqui
  const VALOR = { prumo: 2, pedreiro: 50, argamassa: 80, esquadro: 5, andaime: 10 };
  // desde: em que versão do catálogo ela entrou (sem nada, na primeira)   tranca: só aparece depois do desafio dela (DESAFIOS)
  // type: o tipo do bônus (a loja mostra o valor, em FACE no index.html). fx (abaixo): o que a relíquia soma numa jogada que limpa linha.
  const RELICS = {
    prumo: { name: 'Prumo', desc: '+' + VALOR.prumo + ' Mult sempre que você fecha linha.', price: 5, type: 'Mult', rarity: 'comum' },
    pedreiro: { name: 'Pedreiro', desc: '+' + VALOR.pedreiro + ' Fichas sempre que você fecha linha.', price: 4, type: 'Fichas', rarity: 'comum' },
    juros: { name: 'Juros altos', desc: 'Juros dobram: +2 moedas a cada 5 guardadas (até 10).', price: 4, type: 'Moedas', rarity: 'comum' },
    argamassa: { name: 'Argamassa', desc: '+' + VALOR.argamassa + ' Fichas por linha a mais na mesma limpeza.', price: 4, type: 'Fichas', rarity: 'comum', desde: 2 },
    esquadro: { name: 'Esquadro', desc: '+' + VALOR.esquadro + ' Mult ao trocar de direção: uma limpeza deitada depois de uma em pé, ou o contrário.', price: 5, type: 'Mult', rarity: 'comum', desde: 2 },
    andaime: { name: 'Andaime', desc: '+' + VALOR.andaime + ' Fichas por andar da linha deitada mais alta que você fechar.', price: 4, type: 'Fichas', rarity: 'comum', desde: 2 },
    colecionador: { name: 'Colecionador', desc: '+2 Mult por relíquia que você tem.', price: 6, type: 'Mult', rarity: 'rara' },
    avarento: { name: 'Avarento', desc: '+2 Mult a cada 5 moedas guardadas.', price: 6, type: 'Moedas', rarity: 'rara' },
    domino: { name: 'Dominó', desc: 'Ganha +1 Mult pra sempre a cada combo par: ×2, ×4, ×6...', price: 6, type: 'Cresce', rarity: 'rara' },
    ultima: { name: 'Última chance', desc: '×3 Mult nas peças da última mão da fase.', price: 6, type: '×Mult', rarity: 'rara' },
    mutirao: { name: 'Mutirão', desc: '2 linhas ou mais juntas: suas relíquias comuns valem uma vez por linha.', price: 6, type: 'Repete', rarity: 'rara', desde: 2, tranca: true },
    // épicas: uma pedra pra cada cor (só aparecem as das cores em jogo)
    rubi: { name: 'Rubi', desc: '×2 Mult se a jogada limpar 3 ou mais blocos vermelhos.', price: 7, type: '×Mult', rarity: 'epica', needsColors: true, color: 0 },
    topazio: { name: 'Topázio', desc: '×2 Mult se a jogada limpar 3 ou mais blocos amarelos.', price: 7, type: '×Mult', rarity: 'epica', needsColors: true, color: 1 },
    esmeralda: { name: 'Esmeralda', desc: '×2 Mult se a jogada limpar 3 ou mais blocos verdes.', price: 7, type: '×Mult', rarity: 'epica', needsColors: true, color: 2 },
    safira: { name: 'Safira', desc: '×2 Mult se a jogada limpar 3 ou mais blocos azuis.', price: 7, type: '×Mult', rarity: 'epica', needsColors: true, color: 3 },
    ametista: { name: 'Ametista', desc: '×2 Mult se a jogada limpar 3 ou mais blocos roxos.', price: 7, type: '×Mult', rarity: 'epica', needsColors: true, color: 4 },
    arcoiris: { name: 'Arco-íris', desc: '×3 Mult se a jogada limpar uma linha com até 2 cores.', price: 9, type: '×Mult', rarity: 'lendaria', needsColors: true },
  };
  // blocos limpos da cor da pedra (épicas)
  const gem = a => { const c = RELICS[a.R.id].color; let n = 0; for (const k of a.cleared) if (a.b[k] === c) n++; return a.S.colorsOn && n >= 3 ? { k: 'xmult', v: 2 } : null; };   // vale até no chefe Sem cor (ele só tira o bônus de linha de uma cor)

  // ---- as que mudam o jeito de jogar. As que não somam pontos avisam que agiram em st.ativou (clearStep)
  Object.assign(RELICS, {
    folego: { name: 'Fôlego', desc: 'O combo aguenta ' + CONFIG.comboFolego + ' peças sem limpar, em vez de ' + CONFIG.comboGrace + '.', price: 5, type: 'Combo', rarity: 'rara' },
    fragil: { name: 'Fragilidade', desc: 'Peças cortadas por uma limpeza viram blocos soltos e caem um a um.', price: 7, type: 'Queda', rarity: 'epica' },
    avalanche: { name: 'Avalanche', desc: '×2 Mult em cada limpeza causada por uma queda.', price: 6, type: '×Mult', rarity: 'rara' },
    recicla: { name: 'Reciclagem', desc: 'Guarda 1 bloquinho por fase, pra usar quando quiser. Limpou 2 linhas de uma vez, ele volta.', price: 6, type: 'Bloco', rarity: 'rara' },
    pacto: { name: 'Pacto', desc: '×2 Mult em tudo, mas cada mão vem com ' + CONFIG.handPacto + ' peças.', price: 8, type: '×Mult', rarity: 'epica' },
  });
  const graca = S => hasRelic(S, 'folego') ? CONFIG.comboFolego : CONFIG.comboGrace;   // quantas peças o combo espera
  const maoDe = S => hasRelic(S, 'pacto') ? CONFIG.handPacto : CONFIG.handSize;        // quantas peças vêm por mão

  // ---------- Fragilidade: os estilhaços ----------
  // O que sobra de uma peça cortada vira estilhaço, e continua sendo até sair do tabuleiro. S.fragil diz como a partida paga por isso (vazio: a regra de
  // antes, sem bônus nenhum):
  //   D: Fichas por estilhaço que sai numa linha, na hora ou depois
  //   B: Mult por estilhaço que fechou a linha caindo, e só se a peça inteira não a fecharia (aQuebraFez)
  const ESTILHACO = { D: { k: 'chips', v: 15 }, B: { k: 'mult', v: 10 } };
  // o que a carta da Fragilidade diz em cada versão. v: S.fragil
  const DIZ = { D: 'Peças cortadas por uma limpeza viram estilhaços e caem um a um. Cada estilhaço limpo dá +' + ESTILHACO.D.v + ' Fichas.', B: 'Peças cortadas por uma limpeza viram blocos soltos e caem um a um. Se fecharem outra linha, +' + ESTILHACO.B.v + ' Mult por bloco.' };
  const cartaDe = (id, v) => id === 'fragil' && DIZ[v] ? { ...RELICS.fragil, desc: DIZ[v] } : RELICS[id];
  const CACO = 1e7, ehCaco = p => p >= CACO;   // o número da peça já diz que o bloco é um estilhaço: assim ele anda junto em toda cópia da partida, sem nada a mais pra guardar

  const RELIC_FX = {
    fragil: a => { const E = ESTILHACO[a.S.fragil], q = E && (a.S.fragil === 'D' ? a.cacos : a.est.length); return q ? { k: E.k, v: E.v * q } : null; },
    prumo: () => ({ k: 'mult', v: VALOR.prumo }),
    pedreiro: () => ({ k: 'chips', v: VALOR.pedreiro }),
    argamassa: a => a.lines > 1 ? { k: 'chips', v: VALOR.argamassa * (a.lines - 1) } : null,
    esquadro: a => a.virou ? { k: 'mult', v: VALOR.esquadro } : null,
    andaime: a => a.rows.length ? { k: 'chips', v: VALOR.andaime * (a.S.n - Math.min(...a.rows)) } : null,   // o andar conta de baixo pra cima, com o tabuleiro ainda como estava antes de cair
    colecionador: a => ({ k: 'mult', v: 2 * a.S.relics.length }),
    domino: a => a.R.x ? { k: 'mult', v: a.R.x } : null,
    avarento: a => { const v = 2 * Math.floor(a.S.coins / 5); return v ? { k: 'mult', v } : null; },
    ultima: a => a.lastHand ? { k: 'xmult', v: 3 } : null,
    rubi: gem, topazio: gem, esmeralda: gem, safira: gem, ametista: gem,
    arcoiris: a => a.few && a.S.colorsOn ? { k: 'xmult', v: 3 } : null,
    avalanche: a => a.queda ? { k: 'xmult', v: 2 } : null,   // dobra só esta etapa, nunca o que já foi somado
    pacto: () => ({ k: 'xmult', v: 2 }),
  };

  // ---------- Desafios ----------
  // Cada um abre uma relíquia, pra sempre. Um novo é só mais uma linha aqui (e `tranca: true` na relíquia).
  //   relic: o que ele abre   de: quantas vezes   conta(st): quantas esta etapa vale   texto, pista: o que a Coleção mostra antes de abrir
  // Quem guarda o progresso da pessoa é desafios.js. A partida leva em S.desafio o que ela já tinha, e a conta acontece dentro da jogada de verdade. Sem
  // S.desafio (aula, laboratório, robôs) nada conta. S.abertas: as trancadas que já podem aparecer   S.encomenda: a que o Bob vai reservar (encomendaBob)
  const DESAFIOS = {
    mutirao: { relic: 'mutirao', de: 3, conta: st => st.lines > 1 ? 1 : 0, texto: 'Elimine 2 ou mais linhas de uma vez em 3 ocasiões.', pista: 'Quem tem relíquias comuns vai gostar muito.' },
  };
  // Conta a jogada inteira. Devolve { id: { antes, agora, de, abriu } } do que andou, ou null
  function contaDesafios(S, steps) {
    let out = null; if (!S.desafio) return out;
    for (const id in DESAFIOS) {
      const D = DESAFIOS[id], q = S.desafio[id]; if (!q) continue; const antes = q.tinha + q.foi, n = antes < D.de ? steps.reduce((a, st) => a + D.conta(st), 0) : 0; if (!n) continue;
      const agora = Math.min(D.de, antes + n), abriu = agora >= D.de; S.desafio = { ...S.desafio, [id]: { ...q, foi: agora - q.tinha, ...(abriu ? { abriu: 1 } : null) } };
      if (abriu) { S.abertas = [...new Set([...(S.abertas || []), D.relic])]; if (!hasRelic(S, D.relic)) S.encomenda = D.relic; } (out = out || {})[id] = { antes, agora, de: D.de, abriu };
    }
    return out;
  }

  // ---------- Melhorias de jogada (como os planetas do Balatro) ----------
  // Cada nível acima do 1 soma estas Fichas e Mult quando a jogada é desse tipo.
  const PLAYS = {
    // a linha de uma só era a melhoria óbvia (94% das limpezas): agora é uma pra cada direção
    deitada: { name: 'Linha deitada', desc: 'jogadas que limpam 1 linha deitada', chips: 10, mult: 1 },
    empe: { name: 'Linha em pé', desc: 'jogadas que limpam 1 linha em pé', chips: 10, mult: 1 },
    dupla: { name: 'Linha dupla', desc: 'jogadas que limpam 2 linhas de uma vez', chips: 15, mult: 1 },
    tripla: { name: 'Linha tripla+', desc: 'jogadas que limpam 3 linhas ou mais', chips: 20, mult: 2 },
    cruz: { name: 'Cruz', desc: 'jogadas que limpam linha e coluna juntas', chips: 20, mult: 2 },
    cor: { name: 'Linha de cor', desc: 'linhas de uma cor só', chips: 10, mult: 1, needsColors: true },
  };

  // Que tipo de jogada foi: cruz (linha e coluna juntas) vale mais que contar linhas
  function playType(rows, cols) {
    const lines = rows.length + cols.length;
    if (rows.length && cols.length) return 'cruz';
    if (lines >= 3) return 'tripla';
    if (lines === 2) return 'dupla';
    return rows.length ? 'deitada' : 'empe';
  }

  // ---------- Formas das peças ("X" = bloco) ----------
  const SHAPES = {
    m1: ['X'],
    d2h: ['XX'], d2v: ['X', 'X'],
    i3h: ['XXX'], i3v: ['X', 'X', 'X'],
    i4h: ['XXXX'], i4v: ['X', 'X', 'X', 'X'],
    i5h: ['XXXXX'], i5v: ['X', 'X', 'X', 'X', 'X'],
    o2: ['XX', 'XX'],
    o3: ['XXX', 'XXX', 'XXX'],
    r23: ['XXX', 'XXX'], r32: ['XX', 'XX', 'XX'],
    l3a: ['X.', 'XX'], l3b: ['.X', 'XX'], l3c: ['XX', 'X.'], l3d: ['XX', '.X'],
    l4a: ['X.', 'X.', 'XX'], l4b: ['.X', '.X', 'XX'], l4c: ['XX', 'X.', 'X.'], l4d: ['XX', '.X', '.X'],
    l4e: ['XXX', 'X..'], l4f: ['XXX', '..X'], l4g: ['X..', 'XXX'], l4h: ['..X', 'XXX'],
    t4a: ['XXX', '.X.'], t4b: ['.X.', 'XXX'], t4c: ['X.', 'XX', 'X.'], t4d: ['.X', 'XX', '.X'],
    s4a: ['.XX', 'XX.'], s4b: ['XX.', '.XX'], s4c: ['X.', 'XX', '.X'], s4d: ['.X', 'XX', 'X.'],
    c5a: ['XXX', 'X..', 'X..'], c5b: ['XXX', '..X', '..X'], c5c: ['X..', 'X..', 'XXX'], c5d: ['..X', '..X', 'XXX'],
  };

  // Bolsa inicial (o "baralho"): 29 peças. Ao acabar, ela é embaralhada de novo.
  const BAG = [
    'm1', 'm1', 'd2h', 'd2v', 'i3h', 'i3v', 'i4h', 'i4v', 'i5h', 'i5v',
    'o2', 'o2', 'o3', 'r23', 'r32',
    'l3a', 'l3b', 'l3c', 'l3d',
    'l4a', 'l4d', 'l4e', 'l4h',
    't4a', 't4c', 's4a', 's4c', 'c5a', 'c5d',
  ];

  // ---------- Caixa de Peças ----------
  // S.caixa só existe na aventura que usa a Caixa: { pecas: 29 lugares, na ordem de BAG: { s: a forma, m: o material, se for especial, ... } }.
  // S.mat acompanha o tabuleiro: o material de cada bloco, ou 0. Sem S.caixa, nada daqui roda e o jogo é o original, sorteio por sorteio.
  // O que cada material faz está em caixa/materiais.js
  const Mat = typeof module !== 'undefined' && module.exports ? require('./caixa/materiais.js') : root.Materiais;
  const Cid = typeof module !== 'undefined' && module.exports ? require('./cidade/regras.js') : root.Cidade;   // as construções e a troca de ombro

  const CELLS = {};
  const DIMS = {};
  for (const id in SHAPES) {
    const rows = SHAPES[id];
    CELLS[id] = [];
    rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'X') CELLS[id].push([r, c]); }));
    DIMS[id] = { h: rows.length, w: rows[0].length };
  }

  // ---------- Itens da mochila ----------
  // S.items guarda os ids na ordem em que entraram, até CONFIG.bagSize, e passa de uma fase pra outra.
  // S.uses guarda, na mesma ordem, quantos usos sobram em cada um. O item só sai da mochila no último.
  const ITEMS = {
    giro: { name: 'Giro', desc: 'Gire à vontade as peças da mão. Cada uso vale até vir a próxima mão.', price: 4 },
    molde: { name: 'Molde', desc: 'Complete uma linha ou coluna em que faltam até ' + CONFIG.moldMax + ' blocos, sem gastar peça.', price: 5 },
    troca: { name: 'Troca', desc: 'Descarte a mão e receba outra, sem gastar peças da fase.', price: 4 },
    balde: { name: 'Balde', desc: 'Pinte uma linha ou coluna inteira do tabuleiro da cor que quiser.', price: 4, needsColors: true },
  };
  // As viradas de cada forma, a partir dela mesma, de 90 em 90 graus
  const TURNS = {};
  {
    const byRows = new Map(Object.keys(SHAPES).map(id => [SHAPES[id].join('/'), id]));
    for (const id in SHAPES) {
      const cyc = [id];
      let rows = SHAPES[id];
      for (let k = 1; k < 4; k++) {
        const up = rows.slice().reverse();
        rows = [...rows[0]].map((_, c) => up.map(row => row[c]).join(''));
        const t = byRows.get(rows.join('/'));
        if (!t || t === id) break;
        cyc.push(t);
      }
      TURNS[id] = cyc;
    }
  }
  function countItem(S, id) { return (S.items || []).filter(x => x === id).length; }
  function hasItem(S, id) { return countItem(S, id) > 0; }
  function usesLeft(S, k) { const u = (S.uses || [])[k]; return u > 0 ? u : CONFIG.itemUses; }
  // Com dois iguais, gasta primeiro o que já está mais usado: é o que libera espaço antes
  function nextItem(S, id) {
    let k = -1;
    (S.items || []).forEach((x, j) => { if (x === id && (k < 0 || usesLeft(S, j) < usesLeft(S, k))) k = j; });
    return k;
  }
  function useItem(S, id) {
    const k = nextItem(S, id);
    if (k < 0) return false;
    S.uses = S.items.map((_, j) => usesLeft(S, j) - (j === k ? 1 : 0));
    if (!S.uses[k]) { S.items.splice(k, 1); S.uses.splice(k, 1); }
    return true;
  }
  function sellsItem(S, id) { return !ITEMS[id].needsColors || S.colorsOn; }
  function canBuyItem(S, id) { return S.status === 'shop' && sellsItem(S, id) && (S.items || []).length < CONFIG.bagSize && S.coins >= ITEMS[id].price; }
  function buyItem(S, id) {
    if (!canBuyItem(S, id)) return false;
    S.coins -= ITEMS[id].price;
    S.uses = (S.items = S.items || []).map((_, k) => usesLeft(S, k));
    S.items.push(id); S.uses.push(CONFIG.itemUses);
    return true;
  }
  // Trocar: com a mochila cheia, o item novo entra no espaço k e o que estava lá vai embora
  function canSwapItem(S, id) { return S.status === 'shop' && sellsItem(S, id) && (S.items || []).length >= CONFIG.bagSize && S.coins >= ITEMS[id].price; }
  function swapItem(S, id, k) {
    if (!canSwapItem(S, id) || !S.items[k]) return false;
    S.coins -= ITEMS[id].price;
    S.uses = S.items.map((_, j) => j === k ? CONFIG.itemUses : usesLeft(S, j));
    S.items[k] = id;
    return true;
  }
  // Uma linha do tabuleiro: axis 'r' (deitada) ou 'c' (em pé) e o número dela
  function lineKs(S, axis, i) { return Array.from({ length: S.n }, (_, j) => axis === 'r' ? i * S.n + j : j * S.n + i); }

  // Giro: libera girar qualquer peça desta mão. Acaba quando vem a próxima mão (deal).
  function spin(S) {
    if (S.status !== 'play' || S.livre || !useItem(S, 'giro')) return false;
    S.livre = true;
    return true;
  }
  function turn(S, i) {
    const p = S.hand[i];
    if (!S.livre || !p || TURNS[p.s].length < 2) return false;
    p.s = TURNS[p.s][1];
    return true;
  }

  // Balde: pinta os blocos que já estão na linha. Devolve as casas que mudaram de cor.
  function canPaint(S, axis, i, c) { return c >= 0 && c < S.numColors && lineKs(S, axis, i).some(k => S.board[k] !== -1 && S.board[k] !== c); }
  function paintLine(S, axis, i, c) {
    if (S.status !== 'play' || !canPaint(S, axis, i, c) || !useItem(S, 'balde')) return null;
    const ks = lineKs(S, axis, i).filter(k => S.board[k] !== -1 && S.board[k] !== c);
    for (const k of ks) S.board[k] = c;
    return ks;
  }

  // Molde: completa uma linha na cor que mais aparece nela. Pontua igual a uma jogada, mas não gasta peça.
  function gaps(S, axis, i) { return lineKs(S, axis, i).filter(k => S.board[k] === -1); }
  function canMold(S, axis, i) { const f = gaps(S, axis, i).length; return f > 0 && f <= CONFIG.moldMax; }
  function moldLines(S) {
    const out = [];
    for (const axis of ['r', 'c']) for (let i = 0; i < S.n; i++) if (canMold(S, axis, i)) out.push({ axis, i });
    return out;
  }
  function moldColor(S, axis, i) {
    const n = {}; let best = 0;
    for (const k of lineKs(S, axis, i)) { const v = S.board[k]; if (v !== -1) { n[v] = (n[v] || 0) + 1; if (n[v] > (n[best] || 0)) best = v; } }
    return best;
  }
  function mold(S, axis, i) {
    if (S.status !== 'play' || !canMold(S, axis, i) || !useItem(S, 'molde')) return null;
    const color = moldColor(S, axis, i), ks = gaps(S, axis, i);
    put(S, ks, color);
    return resolve(S, ks, color);
  }

  // ---------- O bloquinho da Reciclagem ----------
  // S.bloco: 1 = guardado, 0 = já usado. Não é peça da fase: não gasta peça, não mexe na mão e não conta contra o combo.
  // Cai com a cor que mais aparece na linha e na coluna dele, como o Molde
  function corDoBloco(S, r, c) {
    const n = {}; let m = -1;
    for (let j = 0; j < S.n; j++) for (const k of [r * S.n + j, j * S.n + c]) { const v = S.board[k]; if (v === -1) continue; n[v] = (n[v] || 0) + 1; if (m < 0 || n[v] > n[m]) m = v; }
    return m < 0 ? 0 : m;
  }
  function poeBloco(S, r, c) {
    const k = r * S.n + c;
    if (S.status !== 'play' || !S.bloco || S.board[k] !== -1) return null;
    const cor = corDoBloco(S, r, c);
    S.bloco = 0; put(S, [k], cor);
    return resolve(S, [k], cor, true);
  }
  // As casas em que ele fecha uma linha: as que faltam só um bloco
  function blocoFecha(S) {
    if (!S.bloco) return [];
    const out = new Set();
    for (const axis of ['r', 'c']) for (let i = 0; i < S.n; i++) { const g = gaps(S, axis, i); if (g.length === 1) out.add(g[0]); }
    return [...out];
  }
  // Dessas, as que deixam a fase continuar (ou vencer) quando nada mais dá
  function blocoSalva(S, b) {
    b = b || busca();
    return blocoFecha(S).filter(k => { const T = ensaia(S, b); poeBloco(T, (k / S.n) | 0, k % S.n); return segue(T, b); });
  }
  // Balde e bloquinho juntos: pintar antes pode dar os pontos que faltam. Devolve { k, pinturas } da primeira combinação que salva, ou null
  function pintaBloco(S, b, dentro) {
    if (!S.bloco || !hasItem(S, 'balde')) return null;
    b = b || busca();
    const casas = blocoFecha(S), cores = Array.from({ length: S.numColors }, (_, c) => c);
    const tenta = (k, pinturas) => { if (pinturas.some(([axis, i, c]) => !canPaint(S, axis, i, c))) return null; const T = ensaia(S, b); for (const [axis, i, c] of pinturas) if (!paintLine(T, axis, i, c)) return null; poeBloco(T, (k / S.n) | 0, k % S.n); return segue(T, b) ? { k, pinturas } : null; };
    for (const k of casas) {   // primeiro as linhas que ele fecha: uma, ou as duas de uma cruz
      const l = [['r', (k / S.n) | 0], ['c', k % S.n]].filter(([axis, i]) => gaps(S, axis, i).length === 1);
      for (const [axis, i] of l) for (const c of cores) { const q = tenta(k, [[axis, i, c]]); if (q) return q; }
      if (l.length === 2) for (const a of cores) for (const c of cores) { const q = tenta(k, [[...l[0], a], [...l[1], c]]); if (q) return q; }
    }
    // depois qualquer outra: a queda pode fechar uma linha pintada longe dele
    if (!dentro) for (const k of casas) for (const axis of ['r', 'c']) for (let i = 0; i < S.n; i++) for (const c of cores) { const q = tenta(k, [[axis, i, c]]); if (q) return q; }
    return null;
  }

  // ---------- Ensaiar uma saída ----------
  // b: o caderno de uma busca. vistos evita refazer a mesma situação em outra ordem; resta é quantos ensaios ainda cabem sem travar a tela
  const busca = () => ({ vistos: new Map(), resta: 1200, melhor: 0 });
  // Uma cópia leve. simula: dentro dela ninguém procura saída por conta própria (quem procura é segue)
  function ensaia(S, b) {
    b.resta--;
    return Object.assign({}, S, { status: 'play', lostReason: null, simula: true, lab: null, mapa: null, shop: null, board: S.board.slice(), pid: S.pid.slice(), ...(S.mat ? { mat: S.mat.slice() } : null), pile: S.pile.slice(), hand: S.hand.map(p => p && { ...p }), relics: S.relics.map(r => ({ ...r })), items: (S.items || []).slice(), uses: (S.uses || []).slice(), stats: { ...S.stats } });
  }
  // Depois da jogada ensaiada, a partida continua?
  function segue(T, b) {
    b.melhor = Math.max(b.melhor, T.score);
    if (T.status !== 'lost') return true;
    // acabaram os ensaios: na dúvida não é derrota. Sem peças na mão só os pontos salvam, então vale se a busca chegou perto da meta
    if (b.resta <= 0) return T.hand.some(Boolean) || b.melhor >= T.target * .85;
    const key = T.board.join() + '|' + T.score + '|' + T.items.join() + T.uses.join() + '|' + (T.bloco || 0) + '|' + T.cristal + '/' + (T.cristais || []).length;
    if (!b.vistos.has(key)) b.vistos.set(key, !!escapes(T, b));
    return b.vistos.get(key);
  }

  // Troca: as peças que ainda estão na mão vão embora e vêm outras tantas, no mesmo lugar. O total da fase não muda
  function trade(S) {
    if (S.status !== 'play' || !S.hand.some(Boolean) || !useItem(S, 'troca')) return null;
    const foi = S.hand.slice();
    S.livre = false;
    S.hand = S.hand.map(p => p && draw(S));
    if (!anyFits(S)) { S.status = 'lost'; S.lostReason = 'espaco'; }
    return { foi, veio: S.hand.slice() };
  }

  // Nenhuma peça cabe: dá pra escapar com o que tem na mochila?
  // turn = alguma peça cabe girada; lines = linhas que, completadas, deixam a partida continuar;
  // paint = só pintando a linha antes de completar é que dá (os pontos batem a meta).
  // Com vários usos dá pra encadear Moldes.
  // Cada busca tem um limite de ensaios (busca). Dentro dela, basta achar a primeira saída; fora, a tela quer saber de todas.
  function escapes(S, b) {
    const dentro = !!b;
    b = b || busca();
    if (anyFits(S)) return null;
    const turn = hasItem(S, 'giro') && S.hand.some(p => p && TURNS[p.s].some(s => fits(S, s)));
    const trade = hasItem(S, 'troca') && S.hand.some(Boolean) && S.board.includes(-1);   // é uma chance: ninguém sabe que mão vem
    if (dentro && (turn || trade)) return true;
    let lines = [], paint = false;
    if (hasItem(S, 'molde')) {
      const all = moldLines(S), salva = l => survives(S, l, -1, b);
      if (dentro) { if (all.some(salva)) return true; } else lines = all.filter(salva);
      paint = !lines.length && hasItem(S, 'balde') && all.some(l => Array.from({ length: S.numColors }, (_, c) => c).some(c => canPaint(S, l.axis, l.i, c) && survives(S, l, c, b)));
      if (dentro && paint) return true;
    }
    const bloco = blocoSalva(S, b);
    if (dentro && bloco.length) return true;
    const pinta = bloco.length ? null : pintaBloco(S, b, dentro);   // só quando o bloquinho sozinho não resolve
    if (dentro) return !!pinta;
    return turn || lines.length || paint || trade || bloco.length || pinta ? { turn, lines, paint, trade, bloco, pintaBloco: pinta } : null;
  }
  function survives(S, l, c, b) {
    const T = ensaia(S, b);
    if (c >= 0) paintLine(T, l.axis, l.i, c);
    mold(T, l.axis, l.i);
    return segue(T, b);
  }

  // ---------- Sorteio com semente (mulberry32) ----------
  function rand(S) {
    let t = (S.rng = (S.rng + 0x6D2B79F5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  // Cada fase e cada loja sorteiam de um ponto próprio, que só depende da semente. Quem joga a mesma semente
  // recebe as mesmas peças em todas as fases, não importa quantas usou antes nem o que fez na loja.
  function sorteio(S, qual) {
    let h = S.seed >>> 0;
    // Os desafios usam o modelo de uma fase existente, mas têm sequências próprias.
    // O número dos demais encontros permanece idêntico, inclusive nos mapas antigos.
    const fase = premioFixo(S) ? 5 : desafioDaFase(S) ? 4 : S.phase + 1;
    for (const x of [S.level + 1, fase, qual]) { h = Math.imul(h ^ Math.imul(x, 0x9E3779B1), 0x85EBCA77); h ^= h >>> 15; }
    S.rng = h >>> 0;
  }
  // Um sorteio à parte, da mesma semente: não gasta nem muda o das peças e o das lojas. qual: 3 = cristais, 4 = baú
  function aParte(S, qual) { const D = { seed: S.seed, level: S.level, phase: S.phase, encontro: S.encontro, rng: 0 }; sorteio(D, qual); return D; }
  function pick(S, arr) { return arr[Math.floor(rand(S) * arr.length)]; }
  function shuffle(S, arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand(S) * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // ---------- Run ----------
  function newRun(o) {
    o = o || {};
    const seed = o.seed || 1 + Math.floor(Math.random() * 999999);
    const S = {
      v: 3, catalogo: CONFIG.catalogo, seed, rng: (seed * 2654435761) >>> 0,
      colorsOn: !!o.colorsOn, numColors: o.numColors || 4,
      diff: CONFIG.difficulties[o.diff] ? o.diff : 'normal',
      level: 0, phase: 0, bosses: [], boss: null,
      status: 'intro', lostReason: null,
      n: CONFIG.size, board: [], hand: [], pile: [], left: 0,
      score: 0, target: 0, piecesTotal: 0, combo: 0, since: 0,
      coins: CONFIG.startCoins, relics: [], items: [], uses: [], shop: null, lastReward: null,
      levels: { deitada: 1, empe: 1, dupla: 1, tripla: 1, cruz: 1, cor: 1 },
      stats: { best: 0, points: 0, lines: 0, mono: 0, placed: 0, maxCombo: 0, coins: 0, ups: 0 },
    };
    const pool = Object.keys(BOSSES).filter(id => !BOSSES[id].fixo && (S.colorsOn || !BOSSES[id].needsColors));
    for (let i = 0; i < CONFIG.levels; i++) {
      const options = pool.filter(id => id !== S.bosses[i - 1]);
      S.bosses.push(pick(S, options));
    }
    setupPhase(S);
    return S;
  }

  // Em que nível a aventura acaba: no Guardião (2) ou, na aventura que tem a Cidade Suspensa, no Carregador (3)
  const ultimoNivel = S => S.cidade ? 3 : 2;

  const metasAnteriores = { 2: [5360, 8090, 11310], 3: [15650, 23120, 31280] };
  function setupPhase(S) {
    Cid.descarrega(S);   // a construção e o Carregador são do lugar: quem põe é o mapa (montaFase)
    const boss = S.phase === 2 ? S.bosses[S.level] : null;
    const def = boss ? BOSSES[boss] : {};
    S.boss = boss;
    S.n = def.size || CONFIG.size;
    S.board = new Array(S.n * S.n).fill(-1);
    S.pid = new Array(S.n * S.n).fill(0);   // de qual peça é cada bloco (pra peça cair inteira)
    if (S.caixa) S.mat = new Array(S.n * S.n).fill(0);   // de que material é cada bloco
    S.piecesTotal = def.pieces || CONFIG.pieces[S.phase];
    const dm = (CONFIG.difficulties[S.diff] || CONFIG.difficulties.normal).mul;
    const metas = (S.mapa && S.mapa.v < 3 && metasAnteriores[S.level]) || CONFIG.targets[S.level];
    S.target = Math.round(metas[S.phase] * (def.targetMul || 1) * dm / 10) * 10;
    S.left = S.piecesTotal;
    S.hand = [];
    S.livre = false;                         // Giro ligado: dá pra girar as peças desta mão
    S.pile = [];
    S.score = 0; S.combo = 0; S.since = 0; S.dir = null;   // dir: a direção da última limpeza ('h', 'v' ou null). É a memória do Esquadro
    S.bloco = hasRelic(S, 'recicla') ? 1 : 0;
    S.cristal = null; S.cristais = []; S.quebrados = 0; S.eco = 0; S.armadura = 0; S.venceuPor = null;   // só a mina põe cristais (poeCristais)
    S.status = 'intro'; S.lostReason = null;
  }

  // ---------- Cristal da mina ----------
  // Uma casa marcada do tabuleiro. É só uma marca: não ocupa espaço e continua lá com um bloco por cima. A etapa que limpa a casa
  // ganha o Eco (metade dos pontos dela) e o cristal quebra. Se houver outro, ele só aparece depois da jogada inteira.
  //   S.cristal: a casa de agora (null = nenhuma)   S.cristais: as que ainda vêm   S.quebrados, S.eco: a conta desta fase
  // q: quantos a fase tem. Cada um nasce num quarto do tabuleiro diferente, nunca na borda
  function poeCristais(S, q) {
    const D = aParte(S, 3), n = S.n, meio = n >> 1, faixa = [[1, meio - 1], [meio, n - 2]], casa = ([a, b]) => a + Math.floor(rand(D) * (b - a + 1));
    const casas = shuffle(D, [[0, 0], [0, 1], [1, 0], [1, 1]]).slice(0, q).map(([y, x]) => casa(faixa[y]) * n + casa(faixa[x]));
    S.cristal = casas.length ? casas[0] : null; S.cristais = casas.slice(1); S.quebrados = 0; S.eco = 0; S.armadura = casas.length;
  }
  // ---------- As duas maneiras de vencer o Guardião ----------
  // Bater a meta ou quebrar todos os cristais da armadura. S.venceuPor diz como foi: 'pontos', 'cristais' ou 'ambas'.
  // A conta é pelo total (S.armadura): quem só não sabe onde nasce o próximo, como os robôs, não pode achar que já acabou
  const duasMetas = S => S.boss === 'guardiao' && S.armadura > 0, semArmadura = S => duasMetas(S) && S.quebrados >= S.armadura;

  function startPhase(S) {
    S.status = 'play';
    sorteio(S, 1);
    deal(S);
  }

  function draw(S) {
    const K = S.caixa;
    if (!S.pile.length) { S.pile = shuffle(S, K ? K.pecas.map((_, k) => k) : BAG.slice()); if (K) { const D = aParte(S, 5); Mat.garante(S, () => rand(D), maoDe(S)); } }
    const q = S.pile.pop(), c = Math.floor(rand(S) * S.numColors);
    return K ? Object.assign({ s: K.pecas[q].s, c, k: q }, K.pecas[q].m ? { m: K.pecas[q].m } : null) : { s: q, c };
  }

  function deal(S) {
    const k = Math.min(maoDe(S), S.left);
    S.livre = false;
    S.hand = [];
    for (let i = 0; i < k; i++) S.hand.push(draw(S));
    S.left -= k;
  }

  // ---------- Tabuleiro ----------
  function canPlace(S, s, r, c) {
    const n = S.n;
    for (const [dr, dc] of CELLS[s]) {
      const rr = r + dr, cc = c + dc;
      if (rr < 0 || cc < 0 || rr >= n || cc >= n || S.board[rr * n + cc] !== -1) return false;
    }
    return true;
  }

  function fits(S, s) {
    const n = S.n, d = DIMS[s];
    for (let r = 0; r <= n - d.h; r++) for (let c = 0; c <= n - d.w; c++) if (canPlace(S, s, r, c)) return true;
    return false;
  }

  // Com o Giro ligado, vale a peça em qualquer posição
  function anyFits(S) { return S.hand.some(p => p && (S.livre ? TURNS[p.s].some(s => fits(S, s)) : fits(S, p.s))); }

  function fullLines(board, n) {
    const rows = [], cols = [];
    for (let i = 0; i < n; i++) {
      let rf = true, cf = true;
      for (let j = 0; j < n; j++) {
        if (board[i * n + j] === -1) rf = false;
        if (board[j * n + i] === -1) cf = false;
      }
      if (rf) rows.push(i);
      if (cf) cols.push(i);
    }
    return { rows, cols };
  }

  function lineCells(n, rows, cols) {
    const out = [];
    for (const r of rows) out.push(Array.from({ length: n }, (_, c) => r * n + c));
    for (const c of cols) out.push(Array.from({ length: n }, (_, r) => r * n + c));
    return out;
  }

  // O que aconteceria se a peça fosse colocada aqui (pra mostrar na tela antes de soltar)
  function preview(S, s, r, c) {
    if (!canPlace(S, s, r, c)) return null;
    const b = S.board.slice(), n = S.n, cells = [];
    for (const [dr, dc] of CELLS[s]) { const k = (r + dr) * n + (c + dc); b[k] = 0; cells.push(k); }
    const { rows, cols } = fullLines(b, n);
    const cleared = new Set();
    lineCells(n, rows, cols).forEach(ks => ks.forEach(k => cleared.add(k)));
    return { cells, cleared: [...cleared] };
  }

  // ---------- Jogada ----------
  // Ordem da pontuação: soma todas as Fichas, soma todo o Mult, depois aplica os ×Mult.
  // Pontua as linhas que estiverem completas agora: é uma etapa da jogada. A primeira é a linha que a
  // peça fechou; se a queda fechar outra linha, vem mais uma etapa (cadeia), e assim por diante.
  // causa: o que fechou a linha: '' a peça encaixada, 'areia' a peça que escorreu, 'queda' uma peça que caiu, 'broto' uma planta que cresceu, 'ombro' a troca de ombro do Carregador
  // antes: a etapa que causou esta queda. É dela que vêm os estilhaços (st.soltou)
  function clearStep(S, lastHand, chain, causa = chain > 1 ? 'queda' : '', antes = null) {
    const n = S.n, b = S.board;
    const { rows, cols } = fullLines(b, n);
    const lines = rows.length + cols.length;
    if (!lines) return null;
    const st = { rows, cols, lines, chain, fired: [], grew: -1, ativou: [], quebrou: [] };
    const cleared = new Set();
    let mono = 0, few = 0;
    for (const ks of lineCells(n, rows, cols)) {
      ks.forEach(k => cleared.add(k));
      const cs = new Set(ks.map(k => b[k]));
      if (cs.size === 1) mono++;
      if (cs.size <= 2) few++;        // Arco-íris: linha com até 2 cores
    }
    st.causa = causa;
    // uma Cruz não tem direção: não ganha o bônus e apaga a referência. Peça que não limpa nada nem passa por aqui
    const dir = rows.length && cols.length ? null : rows.length ? 'h' : 'v', virou = !!S.dir && !!dir && dir !== S.dir; S.dir = dir;
    if (S.combo > 0 && S.since >= CONFIG.comboGrace) st.ativou.push('folego');   // sem o Fôlego este combo já tinha acabado
    if (lines > 1 && hasRelic(S, 'recicla') && !S.bloco) st.ativou.push('recicla');
    S.combo++; S.since = 0;
    const colorOk = S.colorsOn && S.boss !== 'semcor';

    // Dominó cresce a cada combo par (×2, ×4, ×6...), antes de pontuar: a jogada que fez o combo já ganha
    const di = S.relics.findIndex(x => x.id === 'domino');
    if (di >= 0 && S.combo % 2 === 0) { S.relics[di].x++; st.grew = di; }

    // os estilhaços que fecharam estas linhas: só valem nas linhas que a peça inteira não teria fechado
    st.est = antes && antes.soltou && causa === 'queda' ? antes.soltou.pecas.filter(q => cleared.has(q.to) && (antes.soltou.rows.includes((q.to / n) | 0) || antes.soltou.cols.includes(q.to % n))) : [];
    st.cacos = 0; if (S.fragil) for (const k of cleared) if (ehCaco(S.pid[k])) st.cacos++;   // quantos estilhaços estão saindo

    const parts = [{ t: cleared.size + ' blocos', v: CONFIG.chipsPerBlock * cleared.size, k: 'chips', base: true }, { t: 'Base', v: 1, k: 'mult' }];
    if (lines > 1) parts.push({ t: lines + ' linhas de uma vez', v: lines - 1, k: 'mult' });
    if (S.combo > 1) parts.push({ t: 'Combo ×' + S.combo, v: S.combo - 1, k: 'mult' });
    if (chain > 1) parts.push({ t: (causa === 'broto' ? 'Broto ×' : 'Cadeia ×') + chain, v: chain - 1, k: 'mult' });   // cadeia é sempre queda. O que uma planta fecha rende igual, com o nome dela
    if (S.colorsOn && mono) {
      const label = mono > 1 ? mono + ' linhas de uma cor' : 'Linha de uma cor';
      parts.push({ t: colorOk ? label : label + ' (Sem cor)', v: colorOk ? CONFIG.monoMult * mono : 0, k: 'mult' });
    }
    // Melhorias compradas na loja
    const type = playType(rows, cols), L = S.levels[type];
    st.type = type;
    if (L > 1) parts.push({ t: PLAYS[type].name + ' nv' + L, v: PLAYS[type].chips * (L - 1), m: PLAYS[type].mult * (L - 1), k: 'lvl', up: type });
    if (colorOk && mono && S.levels.cor > 1) {
      const Lc = S.levels.cor - 1;
      parts.push({ t: PLAYS.cor.name + ' nv' + S.levels.cor, v: PLAYS.cor.chips * Lc * mono, m: PLAYS.cor.mult * Lc * mono, k: 'lvl', up: 'cor' });
    }
    S.relics.forEach((R, j) => {
      const fx = RELIC_FX[R.id];
      const out = fx && fx({ S, R, rows, virou, lines, mono, few, colorOk, lastHand, cleared, b, chain, est: st.est, cacos: st.cacos, queda: causa === 'queda' || causa === 'areia' || causa === 'ombro' });
      if (out) { parts.push({ t: RELICS[R.id].name, v: out.v, k: out.k, relic: j }); st.fired.push(j); }
    });
    // Mutirão: com 2 linhas ou mais, o que as comuns deram nesta etapa vale uma vez por linha. Só o número se repete, somado numa parte de cada tipo: nada age de
    // novo, e a ordem de compra não muda a conta. de: quais relíquias ele repetiu   vezes: quantas vezes cada uma vale no total
    const mu = lines > 1 ? S.relics.findIndex(x => x.id === 'mutirao') : -1; if (mu >= 0) {
      const comuns = parts.filter(x => x.relic >= 0 && (x.k === 'chips' || x.k === 'mult') && RELICS[S.relics[x.relic].id].rarity === 'comum');
      for (const k of ['chips', 'mult']) { const l = comuns.filter(x => x.k === k); if (l.length) parts.push({ t: RELICS.mutirao.name, v: l.reduce((a, x) => a + x.v, 0) * (lines - 1), k, relic: mu, de: l.map(x => x.relic), vezes: lines }); }
      if (comuns.length) st.fired.push(mu);
    }

    let chips = 0, mult = 0;
    for (const x of parts) {
      if (x.k === 'chips') chips += x.v;
      else if (x.k === 'mult') mult += x.v;
      else if (x.k === 'lvl') { chips += x.v; mult += x.m; }
    }
    for (const x of parts) if (x.k === 'xmult') mult *= x.v;

    st.cleared = [...cleared];
    st.clearedColors = st.cleared.map(k => b[k]);
    st.mono = mono;
    st.parts = parts;
    st.chips = chips;
    st.mult = mult;
    st.points = chips * mult;
    // Cristal: a etapa que limpa a casa dele rende metade a mais, uma vez só, depois da conta toda. points já é o total com o Eco
    st.eco = 0; st.cristal = -1;
    if (S.cristal != null && cleared.has(S.cristal)) {
      st.eco = Math.floor(st.points / 2); st.points += st.eco; st.cristal = S.cristal;
      S.cristal = null; S.quebrados++; S.eco += st.eco;
    }
    st.combo = S.combo;
    st.before = foto(S);                       // tabuleiro com as linhas cheias (pra animar o estouro)
    // Fragilidade: o que sobrou de cada peça cortada pela linha se solta, e cada bloco vira uma peça só dele
    const inteiras = S.fragil && hasRelic(S, 'fragil') ? S.pid.slice() : null;   // como as peças eram antes de quebrar
    if (hasRelic(S, 'fragil')) {
      const cortadas = new Set(st.cleared.map(k => S.pid[k]));
      for (let k = 0; k < n * n; k++) if (b[k] !== -1 && !cleared.has(k) && cortadas.has(S.pid[k])) st.quebrou.push(k);
      if (st.quebrou.length) { st.ativou.push('fragil'); for (const k of st.quebrou) { S.nextPid = (S.nextPid || 0) + 1; S.pid[k] = (S.fragil ? CACO : 0) + S.nextPid; } }
    }
    if (S.mat) st.beforeMat = S.mat.slice();
    for (const k of cleared) { b[k] = -1; S.pid[k] = 0; if (S.mat) S.mat[k] = 0; }
    const limpo = inteiras && st.quebrou.length ? { n, board: b.slice(), pid: inteiras.map((p, k) => cleared.has(k) ? 0 : p) } : null, de = limpo ? new Map() : null;
    st.falls = gravity(S, rows, de);           // quem caiu, pra onde e quantas casas
    if (limpo) st.soltou = aQuebraFez(S, limpo, st.quebrou, de);
    st.after = foto(S); if (S.mat) st.afterMat = S.mat.slice();
    S.score += st.points;
    const sx = S.stats;
    sx.points += st.points; sx.lines += lines; sx.mono += mono;
    sx.maxCombo = Math.max(sx.maxCombo, S.combo);
    return st;
  }

  // O tabuleiro de agora, pra tela desenhar. Com a Fragilidade nova, ele lembra quais blocos são estilhaços (cacos, que não aparece em cópias nem comparações)
  function foto(S) { const b = S.board.slice(); if (S.fragil) Object.defineProperty(b, 'cacos', { value: S.pid.map(ehCaco) }); return b; }

  // O que só aconteceu porque a peça quebrou. limpo: o mesmo tabuleiro, com as peças ainda inteiras. Ele cai à parte, e as linhas que fechariam assim mesmo não
  // contam. Devolve { rows, cols: as linhas que são da quebra, pecas: [{ to, d }] os estilhaços que foram mais longe do que a peça inteira iria }
  function aQuebraFez(S, limpo, quebrou, de) {
    const n = S.n, foi = new Map(); gravity(limpo, [], foi); const q = fullLines(S.board, n), z = fullLines(limpo.board, n), cai = m => new Map([...m].map(([to, k]) => [k, to])), aqui = cai(de), la = cai(foi), pecas = [];
    for (const k of quebrou) { const to = aqui.has(k) ? aqui.get(k) : k, inteira = la.has(k) ? la.get(k) : k; if (to > inteira) pecas.push({ to, d: (to - k) / n }); }
    return { rows: q.rows.filter(x => !z.rows.includes(x)), cols: q.cols.filter(x => !z.cols.includes(x)), pecas };
  }

  // Blocos da mesma peça que se tocam formam um corpo rígido (cai inteiro)
  function bodies(S) {
    const n = S.n, b = S.board, pid = S.pid, seen = new Uint8Array(n * n), out = [];
    for (let k = 0; k < n * n; k++) {
      if (b[k] === -1 || seen[k]) continue;
      const comp = [], stack = [k]; seen[k] = 1;
      while (stack.length) {
        const q = stack.pop(); comp.push(q);
        const r = (q / n) | 0, c = q % n;
        const nb = [r > 0 ? q - n : -1, r < n - 1 ? q + n : -1, c > 0 ? q - 1 : -1, c < n - 1 ? q + 1 : -1];
        for (const x of nb) if (x >= 0 && !seen[x] && b[x] !== -1 && pid[x] === pid[q]) { seen[x] = 1; stack.push(x); }
      }
      out.push(comp);
    }
    return out;
  }

  // Queda depois de limpar. Devolve [{ to: casa final, d: quantas casas caiu }]. origem: se vier um Map, sai com { casa final: casa de onde veio }
  function gravity(S, rows, origem) {
    const n = S.n, b = S.board, pid = S.pid, falls = [];
    if (CONFIG.fall === 'linhas') {
      if (!rows.length) return falls;
      const nb = new Array(n * n).fill(-1), np = new Array(n * n).fill(0);
      for (let rr = n - 1; rr >= 0; rr--) {
        if (rows.includes(rr)) continue;
        const sh = rows.filter(x => x > rr).length;
        for (let cc = 0; cc < n; cc++) {
          const k = rr * n + cc;
          if (b[k] === -1) continue;
          const to = (rr + sh) * n + cc;
          nb[to] = b[k]; np[to] = pid[k];
          if (sh) falls.push({ to, d: sh });
        }
      }
      for (let k = 0; k < n * n; k++) { b[k] = nb[k]; pid[k] = np[k]; }
      return falls;
    }
    if (CONFIG.fall !== 'pecas') return falls;
    // peças inteiras: desce uma casa de cada vez o corpo que não tem apoio, até tudo assentar
    const mv = new Array(n * n).fill(0), mat = S.mat || null;
    let moved = true, guard = 0;
    while (moved && guard++ < n * 4) {
      moved = false;
      const comps = bodies(S).sort((A, B) => Math.max(...B) - Math.max(...A));
      for (const comp of comps) {
        const set = new Set(comp);
        if (!comp.every(k => k + n < n * n && (b[k + n] === -1 || set.has(k + n)))) continue;
        const vals = comp.map(k => [b[k], pid[k], mv[k], mat ? mat[k] : 0]);
        comp.forEach(k => { b[k] = -1; pid[k] = 0; mv[k] = 0; if (mat) mat[k] = 0; });
        comp.forEach((k, j) => { b[k + n] = vals[j][0]; pid[k + n] = vals[j][1]; mv[k + n] = vals[j][2] + 1; if (mat) mat[k + n] = vals[j][3]; });
        moved = true;
      }
    }
    for (let k = 0; k < n * n; k++) if (b[k] !== -1 && mv[k] > 0) { falls.push({ to: k, d: mv[k] }); if (origem) origem.set(k, k - mv[k] * n); }
    return falls;
  }

  function place(S, i, r, c) {
    const p = S.hand[i];
    if (S.status !== 'play' || !p || !canPlace(S, p.s, r, c)) return null;
    const placed = CELLS[p.s].map(([dr, dc]) => (r + dr) * S.n + c + dc);
    put(S, placed, p.c, p.m);
    S.hand[i] = null;
    S.stats.placed++;
    // o que o material faz ao encaixar: a Areia escorre, e a jogada segue de onde os blocos pararam
    const X = p.m && S.mat ? Mat.pousa(S, placed, p) : null;
    return resolve(S, X ? X.ks : placed, p.c, false, { p, X, encaixe: placed });
  }

  // Coloca blocos no tabuleiro como uma peça só (caem juntos)
  // m: o material, se a peça for especial
  function put(S, ks, c, m) {
    if (!S.pid || S.pid.length !== S.n * S.n) S.pid = S.board.map((v, k) => v === -1 ? 0 : 1e6 + k); // jogo salvo de antes
    S.nextPid = (S.nextPid || 0) + 1;
    for (const k of ks) { S.board[k] = c; S.pid[k] = S.nextPid; if (S.mat) S.mat[k] = 0; }
    if (m && S.mat) Mat.poe(S, ks, m);
  }

  // Um grão que andou está numa linha que ficou cheia?
  function caiuNaLinha(S, andou) { const { rows, cols } = fullLines(S.board, S.n); return andou.some(q => q.d && (rows.includes((q.k / S.n) | 0) || cols.includes(q.k % S.n))); }

  // Limpa enquanto houver linha cheia e junta as etapas em steps. A primeira é por `causa`; as outras, pela queda do que ficou sem apoio
  function limpaTudo(S, steps, causa, lastHand) {
    for (; steps.length < 30; causa = 'queda') {
      const st = clearStep(S, lastHand, steps.length + 1, causa, causa === 'queda' ? steps[steps.length - 1] : null);
      if (!st) break;
      steps.push(st);
      if (CONFIG.fall !== 'pecas') break;   // sem queda de peças não tem como fechar linha nova
    }
  }

  // Como toda jogada termina, com as linhas já resolvidas: o próximo cristal aparece, o combo conta a jogada, o bloquinho volta e, se a mão acabou, vem
  // outra. É uma função só, de propósito: a partida (resolve) e o ensaio da planta (quemEspera) fecham pela mesma conta. Quando eram duas, o ensaio
  // esquecia que o combo vence, e a planta tirava a última saída da pessoa achando que ela ainda valia
  function fechaJogada(S, steps, livre) {
    const F = { nasceu: -1, comboLost: false, reciclou: 0, newHand: false };
    if (S.cristal == null && S.cristais && S.cristais.length && S.score < S.target) { F.nasceu = S.cristal = S.cristais[0]; S.cristais = S.cristais.slice(1); }
    F.meta = S.score >= S.target; F.armadura = semArmadura(S); F.venceu = F.meta || F.armadura;
    if (!steps.length && !livre) { S.since++; if (S.since >= graca(S) && S.combo > 0) { F.comboLost = S.combo > 1; S.combo = 0; } }
    if (F.venceu) return F;
    if (steps.some(x => x.ativou.includes('recicla'))) S.bloco = F.reciclou = 1;   // Reciclagem: limpou 2 linhas de uma vez, o bloquinho volta. Nunca tem mais de um
    if (S.hand.every(x => !x) && S.left > 0) { deal(S); F.newHand = true; }
    return F;
  }

  // Com que saída a pessoa fica se a jogada acabar agora, depois de faz(cópia, etapas): 4 venceu a fase · 3 alguma peça cabe · 2 um item ou o bloquinho
  // salva com certeza · 1 só a sorte da Troca · 0 acabou. Tudo numa cópia: espiar a mão que vem não gasta sorteio nenhum
  function sobraDepois(S, etapas, faz) {
    // a busca curta basta, menos com Balde e bloquinho juntos: só a inteira, a mesma que a tela faz depois, vê a linha pintada longe dele
    const salva = T => !!escapes(T, busca()) || !!T.bloco && hasItem(T, 'balde') && !!escapes(T);
    const T = ensaia(S, busca()), l = etapas.slice(); if (faz) faz(T, l);
    if (fechaJogada(T, l).venceu) return 4; if (anyFits(T)) return 3; return salva(semTroca(T)) ? 2 : hasItem(T, 'troca') && salva(T) ? 1 : 0;
  }
  // A planta que espera. Nenhuma planta pode ser a culpada pelo fim da jogada: se, com ela maior, a pessoa ficasse com menos saída do que teria sem
  // ela, ela só cresce na próxima peça. Vale pra mão que a pessoa tem e, se esta foi a última peça dela, pra mão que vem. Tudo é visto numa cópia:
  // espiar a próxima mão não gasta sorteio nenhum. Derrota que viria do mesmo jeito sem a planta continua sendo derrota.
  // Devolve as casas das pontas que esperam: nenhuma, uma só (quando ela sozinha resolve) ou só as que precisam
  function quemEspera(S, etapas, lastHand) {
    const pontas = Mat.prontas(S); if (!pontas.length) return pontas;
    // espera null: nenhuma planta cresce
    const sobra = espera => sobraDepois(S, etapas, espera && ((T, l) => { Mat.cresce(T, espera); limpaTudo(T, l, 'broto', lastHand); }));
    const com = sobra([]); if (com > 2) return []; const sem = sobra(null); if (com >= sem) return [];
    const uma = pontas.find(k => sobra([k]) >= sem); if (uma != null) return [uma];
    // nenhuma resolve sozinha: todas esperam, menos as que podem crescer sem tirar a saída
    let l = pontas; for (let i = 0; l.length > 2 && i < l.length;) { const m = l.filter((_, q) => q !== i); if (sobra(m) >= sem) { l = m; i = 0; } else i++; } return l;
  }
  // A troca de ombro do Carregador. De S.ombro em S.ombro mãos, quando a última peça da mão termina de resolver, tudo desliza pro lado anunciado
  // (S.ombroLado) e a próxima vai pro outro. As colunas que fecharem contam como queda: a Avalanche dobra, a cadeia continua, o combo segue vivo.
  // Vem antes de a conta fechar, então pode bater a meta. E ele não tira a última saída de ninguém: se, com o tabuleiro deslizado, a pessoa ficasse com
  // menos saída do que teria sem isso (contando a mão que vem), ele segura firme e tenta de novo na mão seguinte.
  // Devolve null se ainda não é a vez, ou { lado, etapa: em que etapa começa o que ela fechou, segurou, moveu, antes, depois } pra tela contar a história
  // Alívio do peso (S.alivio): a meta é o peso que ele carrega. Cada linha que a troca fecha tira 10% do peso com que a luta começou (S.peso), e ele nunca
  // fica com menos da metade. 'so': ele só reage, e a meta não muda. Vazio: a troca só desliza
  const ALIVIO = { linha: .1, minimo: .5 };
  const quantoAlivia = (S, linhas) => S.alivio === 'peso' && linhas ? Math.max(0, Math.min(S.target - Math.ceil(S.peso * ALIVIO.minimo / 10) * 10, Math.round(S.peso * ALIVIO.linha * linhas / 10) * 10)) : 0;
  function alivia(S, linhas) {
    if (!S.alivio || !linhas) return 0; S.aliviou = (S.aliviou || 0) + 1; const v = quantoAlivia(S, linhas); S.target -= v; return v;
  }
  const maoVazia = S => S.hand.slice(0, CONFIG.handSize).every(x => !x);
  function trocaOmbro(S, etapas, lastHand) {
    if (!S.ombro || !maoVazia(S)) return null; if (--S.ombroEm > 0) return null;
    const lado = S.ombroLado, O = { lado, etapa: etapas.length, segurou: false, moveu: [], antes: foto(S), antesMat: S.mat ? S.mat.slice() : null };
    const linhas = l => l.slice(O.etapa).reduce((a, x) => a + x.lines, 0), vai = (T, l) => { Cid.desliza(T, lado, bodies); limpaTudo(T, l, 'ombro', lastHand); alivia(T, linhas(l)); };
    if (sobraDepois(S, etapas, vai) < sobraDepois(S, etapas, null)) { S.ombroEm = 1; O.segurou = true; return O; }
    O.moveu = Cid.desliza(S, lado, bodies); O.depois = foto(S); O.depoisMat = S.mat ? S.mat.slice() : null; limpaTudo(S, etapas, 'ombro', lastHand);
    O.linhas = linhas(etapas); O.alivio = alivia(S, O.linhas);   // linhas: quantas a troca fechou. alivio: quanto a meta caiu
    S.ombroEm = S.ombro; S.ombroLado = -lado; return O;
  }
  // A mesma partida sem a Troca na mochila: a mão que ela traz é sorte, e não vale o mesmo que uma saída que a pessoa já tem
  function semTroca(S) { if (!hasItem(S, 'troca')) return S; const T = ensaia(S, busca()), fica = (_, j) => S.items[j] !== 'troca'; T.items = T.items.filter(fica); T.uses = T.uses.filter(fica); return T; }

  // Resolve a jogada (de uma peça ou do Molde): limpa, pontua, faz cair e vê se a fase acabou
  // livre: o bloquinho da Reciclagem, que não gasta a paciência do combo
  // mao: { p: a peça, X: o que o material dela fez ao encaixar, encaixe: onde a pessoa soltou }, só quando a jogada veio da mão
  //
  // A ordem, sempre a mesma:
  //   1. a peça encaixa, e o material dela age (a Areia escorre, o Espelho põe a cópia)
  //   2. as linhas cheias saem e pontuam   3. o que ficou sem apoio cai, e volta pro 2 enquanto houver linha cheia
  //   4. cada planta do tabuleiro cresce um bloco, a recém-plantada também (a que tiraria a última saída espera). Se isso fechar linha, volta pro 2
  //   5. se a mão acabou e é a vez dele, o Carregador troca de ombro. Se isso fechar linha, volta pro 2 (só na Cidade Suspensa)
  //   6. a conta fecha: meta, combo e mão nova
  // O passo 4 acontece uma vez por peça e cada volta pelo 2 tira blocos do tabuleiro: não tem como se repetir sem fim
  function resolve(S, placed, color, livre, mao) {
    const lastHand = S.left === 0;               // não vem mais peça: esta é a última mão da fase

    const steps = [], X = mao && mao.X;
    // a linha que só fechou porque um grão caiu nela conta como queda: é o que a Avalanche dobra
    limpaTudo(S, steps, X && X.andou.length && caiuNaLinha(S, X.andou) ? 'areia' : '', lastHand);
    const antes = steps.length; let brotos = [], esperou = [];
    if (mao && S.mat && S.score < S.target && !semArmadura(S)) { esperou = quemEspera(S, steps, lastHand); brotos = Mat.cresce(S, esperou); if (brotos.length) limpaTudo(S, steps, 'broto', lastHand); }
    const daPlanta = steps.length;   // as etapas [antes, daPlanta) são da planta. O que vier depois já é do Carregador
    const ombro = mao && S.score < S.target && !semArmadura(S) ? trocaOmbro(S, steps, lastHand) : null;
    if (S.mat) Mat.arruma(S);
    const ev = Object.assign({ rows: [], cols: [], lines: 0, cleared: [], clearedColors: [], mono: 0, chips: 0, mult: 0, parts: [], fired: [], grew: -1, falls: [] }, steps[0] || {});
    ev.placed = placed; ev.color = color;
    ev.steps = steps;
    if (S.mat) Object.assign(ev, { m: (mao && mao.p.m) || null, k: mao && mao.p.k != null ? mao.p.k : -1, encaixe: (mao && mao.encaixe) || placed, areia: X ? X.andou : [], reflexo: X ? X.reflexo : [], barrado: X ? X.barrado : [], brotos, esperou, brotouEm: daPlanta > antes ? antes : -1, brotouAte: daPlanta, fim: foto(S), fimMat: S.mat.slice() });   // brotouEm: a primeira etapa que a planta fechou (-1 se ela só cresceu). brotouAte: onde as etapas dela acabam. fim: o tabuleiro no fim de tudo
    if (ombro) ev.ombro = ombro;
    ev.chain = steps.length;
    ev.points = steps.reduce((a, x) => a + x.points, 0);   // total da jogada (todas as etapas, com o Eco)
    ev.eco = steps.reduce((a, x) => a + x.eco, 0);
    ev.desafio = contaDesafios(S, steps);   // antes de a loja abrir: o que esta jogada liberou já pode aparecer nela
    ev.combo = S.combo; if (steps.length) S.stats.best = Math.max(S.stats.best, ev.points);
    // a conta só fecha aqui, com a jogada inteira resolvida: todas as quedas já caíram e todos os pontos já entraram
    const { nasceu, comboLost, reciclou, newHand, meta, armadura, venceu } = fechaJogada(S, steps, livre);
    Object.assign(ev, { nasceu, comboLost, reciclou }); if (newHand) ev.newHand = true;   // nasceu: a casa do próximo cristal do Guardião, se um novo apareceu agora

    if (venceu) {
      S.venceuPor = meta ? armadura ? 'ambas' : 'pontos' : 'cristais';
      const last = S.level === ultimoNivel(S) && S.phase === 2;
      if (last) S.status = 'victory';
      else {
        S.lastReward = reward(S);
        if (S.lastReward.desafio) S.pecaExtraChefe = S.lastReward.bonus;
        S.coins += S.lastReward.total;
        S.stats.coins += S.lastReward.total;
        openShop(S);
      }
    } else {
      if (S.hand.every(x => !x)) { S.status = 'lost'; S.lostReason = 'pecas'; if (!S.simula && escapes(S)) { S.status = 'play'; S.lostReason = null; } }   // sem peças, o bloquinho ou um item ainda pode decidir
      else if (!anyFits(S)) { S.status = 'lost'; S.lostReason = 'espaco'; }
    }
    return ev;
  }

  // ---------- Moedas e loja ----------
  function hasRelic(S, id) { return S.relics.some(x => x.id === id); }

  // A recompensa dos dois desafios vale apenas para o chefe daquela região.
  // Chegar à meta continua sendo suficiente para passar, mesmo sem cumprir o objetivo.
  function desafioDaFase(S) {
    return S.encontro === 'salao' || S.encontro === 'distrito';
  }
  function bonusDaFase(S) {
    return S.encontro === 'salao' ? S.quebrados >= 2 : S.encontro === 'distrito' && S.aliviou > 0;
  }
  // Entre a escolha de rota e a última loja, só o prêmio da fase. Uma entrada
  // extra de juros e sobras daria uma vantagem crescente a quem já tem mais.
  function premioFixo(S) { return S.encontro === 'quartzo' || S.encontro === 'aqueduto'; }
  function reward(S) {
    if (premioFixo(S)) return { base: 2, leftover: 0, interest: 0, total: 2, fixo: true };
    if (desafioDaFase(S)) return { base: 0, leftover: 0, interest: 0, total: 0, desafio: S.encontro, bonus: bonusDaFase(S) ? 1 : 0 };
    const base = CONFIG.rewards[S.phase];
    const leftover = Math.min(CONFIG.leftoverCap, remaining(S));
    const high = hasRelic(S, 'juros');
    const interest = Math.min(high ? CONFIG.interestCap * 2 : CONFIG.interestCap, Math.floor(S.coins / 5) * (high ? 2 : 1));
    return { base, leftover, interest, total: base + leftover + interest };
  }

  // Sorteia as ofertas sem repetir, com peso pela raridade
  function shopItems(S) {
    const pool = Object.keys(RELICS).filter(id => !hasRelic(S, id) && (S.colorsOn || !RELICS[id].needsColors) && (RELICS[id].color == null || RELICS[id].color < S.numColors) && (!RELICS[id].tranca || (S.abertas || []).includes(id)) && (RELICS[id].desde || 1) <= (S.cat == null ? CONFIG.catalogo : S.cat));   // cat: só o catálogo daquela versão
    const out = [];
    while (out.length < CONFIG.shopSize && pool.length) {
      // primeiro a raridade (só as que ainda têm relíquia), depois uma relíquia dela
      const tiers = Object.keys(RARITY).filter(t => pool.some(id => RELICS[id].rarity === t));
      const total = tiers.reduce((a, t) => a + RARITY[t].weight, 0);
      let roll = rand(S) * total, t = 0;
      while ((roll -= RARITY[tiers[t]].weight) > 0) t++;
      const ids = pool.filter(id => RELICS[id].rarity === tiers[t]);
      const id = ids[Math.floor(rand(S) * ids.length)];
      out.push(id); pool.splice(pool.indexOf(id), 1);
    }
    return out;
  }

  function upItems(S) {
    return shuffle(S, jogadasValidas(S)).slice(0, CONFIG.upSlots);
  }

  // Três relíquias que a pessoa não tem, pro Baú: a mesma regra e os mesmos pesos da loja, num sorteio só dele
  const doBau = S => shopItems(Object.assign({}, S, { rng: aParte(S, 4).rng }));

  function openShop(S) {
    sorteio(S, 2);
    S.shop = { items: shopItems(S), ups: upItems(S), rerolls: 0 };
    S.status = 'shop';
  }

  // A encomenda do Bob: a relíquia que um desafio acabou de abrir ganha uma das três ofertas da loja em que a pessoa entra, se der pra comprar ali (moedas e
  // espaço). Só na primeira vez que entra: loja já vista não muda. Sem condições, ela continua reservada. Se já veio no sorteio, é essa mesmo que vale.
  // O lugar é o da oferta mais comum, pra nunca tirar uma épica da frente de ninguém, e nenhum sorteio é gasto. Devolve true se pôs
  function encomendaBob(S) {
    const id = S.encomenda, L = S.shop; if (!L || L.vista) return false; L.vista = 1; if (!id) return false; if (hasRelic(S, id)) { pegou(S, id); return false; }
    if (S.coins < RELICS[id].price || S.relics.length >= CONFIG.maxRelics) return false; const peso = x => x ? RARITY[RELICS[x].rarity].weight : 99;
    if (!L.items.includes(id)) { const k = L.items.reduce((m, x, i) => peso(x) >= peso(L.items[m]) ? i : m, 0); L.items[k] = id; }
    L.nova = id; pegou(S, id); return true;
  }

  // Chegou por qualquer caminho (loja, Baú, ponte): a reserva acaba
  function pegou(S, id) { if (S.encomenda === id) { delete S.encomenda; S.encomendou = [...(S.encomendou || []), id]; } }

  function canBuyUp(S, k) {
    const id = S.shop && S.shop.ups && S.shop.ups[k];
    return !!id && S.coins >= CONFIG.upPrice;
  }

  // Uma jogada sobe um nível até o fim da aventura: comprada na loja ou ganha na Forja
  function sobeNivel(S, id) { S.levels[id]++; S.stats.ups++; }
  const jogadasValidas = S => Object.keys(PLAYS).filter(id => S.colorsOn || !PLAYS[id].needsColors);

  function buyUp(S, k) {
    if (S.status !== 'shop' || !canBuyUp(S, k)) return false;
    const id = S.shop.ups[k];
    S.coins -= CONFIG.upPrice;
    sobeNivel(S, id);
    S.shop.ups[k] = null;
    return true;
  }

  function rerollCost(S) {
    const passo = S.mapa && S.mapa.v >= 3 && S.mapa.r >= 1 ? CONFIG.rerollStepFinal : CONFIG.rerollStep;
    return CONFIG.rerollBase + passo * (S.shop ? S.shop.rerolls : 0);
  }
  function sellPrice(id) { return Math.floor(RELICS[id].price / 2); }

  function canBuy(S, k) {
    const id = S.shop && S.shop.items[k];
    return !!id && S.coins >= RELICS[id].price && S.relics.length < CONFIG.maxRelics;
  }

  function buy(S, k) {
    if (S.status !== 'shop' || !canBuy(S, k)) return false;
    const id = S.shop.items[k];
    S.coins -= RELICS[id].price;
    S.relics.push({ id, x: 0 }); pegou(S, id);
    S.shop.items[k] = null;
    return true;
  }

  // Dá pra vender na loja ou no meio da fase
  function canSell(S) { return S.status === 'shop' || S.status === 'play'; }
  // O bloquinho vai embora junto com a Reciclagem. Se ele é a única saída da partida, ela não pode ser vendida agora
  function prendeVenda(S, j) {
    const R = S.relics[j];
    if (!R || R.id !== 'recicla' || S.status !== 'play' || !S.bloco) return false;
    const T = JSON.parse(JSON.stringify(S)); T.bloco = 0; T.relics.splice(j, 1);
    return !anyFits(T) && !escapes(T);
  }
  function sell(S, j) {
    if (!canSell(S) || !S.relics[j] || prendeVenda(S, j)) return false;
    const id = S.relics[j].id;
    S.coins += sellPrice(id);
    S.relics.splice(j, 1);
    if (id === 'recicla') S.bloco = 0;
    if (id === 'folego' && S.since >= CONFIG.comboGrace) S.combo = 0;   // era ele que segurava este combo
    return true;
  }

  function reroll(S) {
    if (S.status !== 'shop') return false;
    const cost = rerollCost(S);
    if (S.coins < cost) return false;
    S.coins -= cost;
    S.shop.rerolls++;
    S.shop.items = shopItems(S); delete S.shop.nova;
    S.shop.ups = upItems(S);
    return true;
  }

  function nextPhase(S) {
    if (S.status !== 'shop') return;
    S.shop = null;
    S.phase++;
    if (S.phase > 2) { S.phase = 0; S.level++; }
    setupPhase(S);
  }

  function remaining(S) { return S.left + S.hand.filter(Boolean).length; }
  function comboLeft(S) { return S.combo > 0 ? graca(S) - S.since : 0; }

  // Tudo que esta jogada vai fazer, jogado de verdade numa cópia: a prévia da tela e o resultado saem da mesma conta, então não têm como discordar.
  // Devolve o que place devolveria, ou null se a peça não cabe
  function prever(S, i, r, c) { const T = ensaia(S, busca()); T.hand = S.hand.map(p => p && { ...p }); return place(T, i, r, c); }

  const Core = {
    Mat, prever, rand, shuffle, aParte,
    duasMetas, semArmadura, poeCristais, doBau, sobeNivel, jogadasValidas,
    graca, maoDe, trade, prendeVenda, corDoBloco, poeBloco, blocoFecha, blocoSalva, pintaBloco, ITEMS, TURNS, countItem, hasItem, useItem, usesLeft, nextItem, canBuyItem, buyItem, canSwapItem, swapItem, lineKs, spin, turn, canPaint, paintLine, gaps, canMold, moldLines, moldColor, mold, escapes,
    CONFIG, BOSSES, RELICS, VALOR, DESAFIOS, encomendaBob, pegou, RARITY, PLAYS, SHAPES, CELLS, DIMS, BAG, ESTILHACO, ehCaco, cartaDe, ALIVIO, quantoAlivia,
    ultimoNivel, bodies, Cid,
    newRun, startPhase, clearStep, canPlace, fits, anyFits, preview, place, nextPhase, remaining, comboLeft, fullLines,
    desafioDaFase, bonusDaFase, reward, canBuy, buy, sell, canSell, canBuyUp, buyUp, playType, reroll, rerollCost, sellPrice, hasRelic,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Core;
  else root.Core = Core;
})(typeof globalThis !== 'undefined' ? globalThis : this);
