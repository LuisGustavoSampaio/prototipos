// As experiências da Cidade Suspensa: de onde a pessoa parte, o que ela joga e como a partida é montada. Só regra: roda igual no navegador e no Node.
// A tela está em lab/tela/cidade.js, e os testes da Cidade usam estas mesmas funções.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, M = node ? require('../../mapa/mapa.js') : root.Mapa, C = M.nucleo, L = node ? { Regras: require('./regras.js'), Simula: require('./simula.js') } : root.Lab, { Regras, Simula } = L, Cid = C.Cid, copia = x => JSON.parse(JSON.stringify(x));

  // ==================== As chegadas ====================
  // Cada uma é uma aventura de verdade: um robô venceu o Vale e as Minas com esta semente, comprando na loja e escolhendo na Caixa como sempre. Guardar a
  // receita, e não a partida pronta, garante que os recursos são os que uma pessoa poderia ter. i: número da semente. gosto: o material que ele preferiu
  // As cinco do meio têm força parecida (a mediana de 1.123 chegadas), pra comparar estratégia e não sorte. A de queda é mais fraca e a de pontos é a exceção
  const CHEGADAS = [
    { id: 'nada', nome: 'Sem relíquias', sub: 'Só você e o tabuleiro. Bom pra entender a mecânica.' },
    { id: 'equilibrada', nome: 'Equilibrada', sub: 'Duas peças de cada material e um pouco de tudo.', i: 302, perfil: 'intermediario' },
    { id: 'fragil', nome: 'Fragilidade', sub: 'Ela sem a Avalanche do lado, pra ver o que faz sozinha.', i: 104, perfil: 'casual' },
    { id: 'queda', nome: 'Fragilidade e Avalanche', sub: 'Tudo que desaba vale o dobro.', i: 283, perfil: 'casual' },
    { id: 'espelho', nome: 'Espelhos', sub: 'Seis Espelhos na Caixa.', i: 418, perfil: 'intermediario', gosto: 'espelho' },
    { id: 'areia', nome: 'Areias', sub: 'Seis Areias na Caixa.', i: 322, perfil: 'intermediario', gosto: 'areia' },
    { id: 'semente', nome: 'Sementes', sub: 'Quatro Sementes e duas Areias.', i: 694, perfil: 'intermediario', gosto: 'semente' },
    { id: 'pontos', nome: 'Pontuação alta', sub: 'Pacto, Avarento e 60 moedas: três vezes a força das outras.', i: 162, perfil: 'intermediario' },
    { id: 'robo', nome: 'Surpresa de robô', sub: 'Uma chegada diferente a cada vez.', perfil: 'intermediario' },
  ];
  const chegadaDe = id => CHEGADAS.find(c => c.id === id) || CHEGADAS[1], pronta = new Map(), CFG = () => Regras.nova({ modo: 'aventura', caixa: 'sim', rota: 'mista' });
  // As receitas com `i` foram gravadas quando havia 18 relíquias e o Prumo dava +4: o robô só repete aquelas compras se a loja for a daquela época. Depois de
  // montada, a partida segue as regras de hoje
  const daReceita = f => { const q = [C.CONFIG.catalogo, C.VALOR.prumo]; C.CONFIG.catalogo = 1; C.VALOR.prumo = 4; try { return f(); } finally { [C.CONFIG.catalogo, C.VALOR.prumo] = q; } };
  // A partida na entrada da Cidade. qual: pra a surpresa, que semente tentar (a primeira que o robô vencer, dali pra frente)
  function chega(id, qual = 1) {
    const R = chegadaDe(id); if (R.id === 'nada') { const c = Regras.nova({ modo: 'aventura', caixa: 'sim', cidade: 'sim' }); return Regras.com(c, () => Regras.poeNa(Regras.monta(c, 39), 2)); }
    const k = R.id + (R.i ? '' : qual); if (!pronta.has(k)) { let S = null, i = R.i || qual; const faz = () => Simula.chegadaCidade(CFG(), Regras.semente(i), R.perfil, R.gosto, !!R.i); for (; !S && i < (R.i || qual) + 60; i++) S = R.i ? daReceita(faz) : faz(); // A receita fixa só fornece os recursos de chegada. O mapa do ensaio é o atual.
      if (S && R.i) { S.mapa = Regras.poeNa(Regras.monta(CFG(), S.seed), 2).mapa; }
      if (pronta.size > 12) pronta.clear(); pronta.set(k, S); } return copia(pronta.get(k));
  }

  // ==================== As experiências ====================
  // exp: 'cidade' (a região inteira), 'construcao' (uma fase com um prédio), 'chefe' ou 'comparacao' (a mesma fase com e sem construção)
  // op: { exp, chegada, predio, faixa, ombro, virada, vazio, fases, nome }. A meta e as peças de cada lugar se ajustam em fases, uma de cada vez
  const NOMES = { cidade: 'Cidade isolada', construcao: 'Construção', chefe: 'O Carregador', comparacao: 'Comparação' };
  const lugarDe = (exp, predio) => exp === 'chefe' ? 'carregador' : ['aqueduto', 'distrito'].includes(predio) ? predio : predio === 'chamine' ? 'telhados' : 'torreE';
  function config(op) {
    const exp = NOMES[op.exp] ? op.exp : 'cidade', predio = exp === 'cidade' ? '' : exp === 'chefe' ? op.predio || '' : Regras.PREDIOS_CIDADE.includes(op.predio) ? op.predio : 'chamine', c = Regras.nova({ ...op, id: 'cid-' + exp, modo: exp === 'cidade' ? 'aventura' : 'fase', lugar: exp === 'cidade' ? 'telhados' : lugarDe(exp, predio), predio, caixa: 'sim', cidade: 'sim', faixa: op.faixa || 'B' });
    c.exp = exp; c.vem = chegadaDe(op.chegada).id; c.nome = op.nome || NOMES[exp] + (exp === 'construcao' || exp === 'comparacao' ? ' · ' + Cid.PREDIOS[predio].nome : '') + (c.vazio ? ' (vazio)' : ''); return c;
  }
  // Monta a partida de uma experiência. semente: a das peças (e das lojas, cores e lados da Cidade). A mesma semente dá as mesmas peças com ou sem
  // construção, em qualquer faixa. As relíquias, moedas e peças especiais vêm da chegada
  function monta(c, semente) {
    return Regras.com(c, () => {
      const S = chega(c.vem, semente % 997 + 1); S.seed = semente; delete S.lab; delete S.victoryShown; S.stats = { ...S.stats };
      if (c.faixa !== 'A') S.faixa = c.faixa; else delete S.faixa; if (c.ombro !== '') S.cadaOmbro = +c.ombro; if (c.virada) S.virar = c.virada === 'sim' ? 1 : 0; if (c.vazio) S.semPredio = 1; if (c.predio) S.predios = Object.fromEntries(Regras.DA_CIDADE.map(l => [l, c.predio]));
      for (const k of ['fragil', 'alivio']) if (c[k]) S[k] = c[k]; else delete S[k]; delete S.torres; if (c.torta) { S.torta = 1; M.escolheTorres(S); } else delete S.torta;   // as três regras que chegaram com a Cidade, uma por uma
      if (c.diff && c.diff !== S.diff) S.diff = c.diff; if (c.modo === 'aventura') return S;
      S.mapa.trilha = Regras.LUGARES[c.lugar].caminho.slice(); for (const id of S.mapa.trilha.slice(1)) S.mapa.fez[id] = 0; S.status = 'shop'; M.entra(S, c.lugar); if (S.status === 'play' && !C.anyFits(S) && !C.escapes(S)) { S.status = 'lost'; S.lostReason = 'espaco'; } return S;
    });
  }

  const Experiencias = { CHEGADAS, NOMES, chegadaDe, chega, config, monta, lugarDe };
  if (node) module.exports = Experiencias; else L.Experiencias = Experiencias;
})(typeof globalThis !== 'undefined' ? globalThis : this);
