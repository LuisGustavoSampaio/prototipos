// Os broches da mochila: com o que cada um começa a aventura, como se ganha e o que fica guardado entre uma aventura e outra.
// Só dados e contas, sem tela: os desenhos estão em arte.js e a tela em tela.js. Roda igual no navegador e no Node.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, M = node ? require('../mapa/mapa.js') : root.Mapa, C = M.nucleo;

  // ==================== Mexa aqui ====================
  // Um broche por linha, na ordem em que aparecem na tela.
  //
  // comeca: com o que a aventura começa. Pode juntar mais de um:
  //   moedas: 5               moedas no bolso
  //   niveis: { dupla: 3 }    o nível de uma jogada: deitada, empe, dupla, tripla, cruz ou cor (1 é sem melhoria)
  //   reliquias: ['fragil']   relíquias já equipadas (os nomes estão em RELICS, no core.js)
  //   itens: ['molde']        itens na mochila, com todos os usos: giro, molde, troca ou balde
  //
  // ganha: como se conquista, uma vez só:
  //   aventuras: 1                     terminar tantas aventuras, vencendo ou perdendo
  //   jogada: 'dupla', aventuras: 3    fazer essa jogada em tantas aventuras diferentes, seguidas ou não. Conta na hora, uma vez por
  //                                    aventura, e vale mesmo que a pessoa perca depois. As jogadas são as de `niveis`, menos cor
  //   cadeia: 2                        uma jogada com cadeia ×2 ou maior: depois de uma limpeza, a queda das peças fecha outra linha. Só queda conta: a linha
  //                                    que uma planta fecha rende igual, mas não é cadeia. Aceita `aventuras` do mesmo jeito
  //   chega: 'chefe'                   entrar nesse lugar do mapa (os nomes estão em mapa/regioes.js)
  // Mudar a conquista não tira o broche de ninguém: quem já ganhou continua com ele
  //
  // Os textos do jogo saem destes valores: mudou o número aqui, mudou a frase lá.
  // Pra testar um broche sem ganhar, ou outro valor sem editar o arquivo, use o laboratório.
  const BROCHES = {
    poupador: { nome: 'Poupador', comeca: { moedas: 5 }, ganha: { aventuras: 1 } },
    dobradinha: { nome: 'Dobradinha', comeca: { niveis: { dupla: 3 } }, ganha: { jogada: 'dupla', aventuras: 3 } },
    cascata: { nome: 'Cascata', comeca: { reliquias: ['fragil'] }, ganha: { cadeia: 2 } },
  };

  const ORDEM = Object.keys(BROCHES), existe = id => Object.prototype.hasOwnProperty.call(BROCHES, id);

  // ==================== Vestir ====================
  // Põe o broche numa aventura que acabou de começar. Sempre soma: no laboratório, vale junto com a combinação que a pessoa montou
  function veste(S, id) {
    if (!existe(id)) return S;
    const { moedas = 0, niveis = {}, reliquias = [], itens = [] } = BROCHES[id].comeca;
    S.broche = id; S.coins += moedas;
    for (const k in niveis) if (k in S.levels) S.levels[k] = Math.max(S.levels[k], niveis[k]);
    for (const r of reliquias) if (C.RELICS[r] && !C.hasRelic(S, r) && S.relics.length < C.CONFIG.maxRelics) S.relics.push({ id: r, x: 0 });
    for (const i of itens) if (C.ITEMS[i] && S.items.length < C.CONFIG.bagSize) { S.items.push(i); S.uses.push(C.CONFIG.itemUses); }
    return S;
  }

  // ==================== Textos ====================
  const junta = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1], moedasDe = n => n + (n === 1 ? ' moeda' : ' moedas');
  // Cada coisa que o broche dá: [curto, do jeito que se fala]
  const partes = id => {
    const { moedas = 0, niveis = {}, reliquias = [], itens = [] } = BROCHES[id].comeca;
    return [moedas && ['+' + moedasDe(moedas), moedasDe(moedas)], ...Object.keys(niveis).map(k => [C.PLAYS[k].name + ' no nível ' + niveis[k], 'a ' + C.PLAYS[k].name + ' no nível ' + niveis[k]]), ...reliquias.map(r => [C.RELICS[r].name, 'a relíquia ' + C.RELICS[r].name]), ...itens.map(i => [C.ITEMS[i].name, 'o item ' + C.ITEMS[i].name])].filter(Boolean);
  };
  const resumo = id => junta(partes(id).map(p => p[0]));                   // "+5 moedas", "Fragilidade"
  const comeco = id => junta(partes(id).map(p => p[1]));                   // "5 moedas", "a relíquia Fragilidade"
  const efeito = id => 'Comece com <b>' + comeco(id) + '</b>.';
  // Em que jogadas a melhoria vale. O nome "Linha dupla" não conta que uma Cruz, com uma linha deitada e uma em pé, é outra jogada
  const ONDE = { dupla: 'ao limpar juntas 2 linhas deitadas ou 2 em pé' };
  // O que isso muda no jeito de jogar, com os números de verdade
  function detalhe(id, versao) {   // versao: que Fragilidade a próxima aventura usa (S.fragil)
    const { moedas = 0, niveis = {}, reliquias = [], itens = [] } = BROCHES[id].comeca, juros = Math.min(C.CONFIG.interestCap, Math.floor(moedas / 5)), l = [];
    if (moedas) l.push(juros ? 'Já rendem +' + juros + ' de juros na primeira fase.' : 'Pra comprar mais na primeira loja.');
    for (const k in niveis) { const P = C.PLAYS[k], n = niveis[k] - 1; l.push('+' + P.chips * n + ' Fichas e +' + P.mult * n + ' Mult ' + (ONDE[k] || 'em ' + P.desc) + '.'); }
    for (const r of reliquias) l.push(C.cartaDe(r, versao).desc);
    for (const i of itens) l.push(C.ITEMS[i].desc);
    return l.join(' ');
  }
  // Lugares que podem ser meta de um broche, do jeito que se fala
  const LUGAR = { chefe: 'ao chefe do Vale', galeria: 'às Minas do Eco', guardiao: 'ao Guardião de Quartzo' };
  function como(id) {   // o convite, enquanto ele não foi ganho
    const g = BROCHES[id].ganha, n = g.aventuras || 1, vezes = n > 1 ? ' em ' + n + ' aventuras' : '';
    if (g.jogada) return 'Faça uma ' + C.PLAYS[g.jogada].name + vezes + '.';
    if (g.cadeia) return 'Faça uma cadeia ×' + g.cadeia + vezes + ': a queda das peças fecha outra linha.';
    if (g.chega) return 'Chegue ' + (LUGAR[g.chega] || 'a: ' + g.chega) + '.';
    return n > 1 ? 'Termine ' + n + ' aventuras, mesmo perdendo.' : 'Termine uma aventura, mesmo perdendo.';
  }
  // O que conta e o que não conta, quando o nome da jogada não diz sozinho
  const CONTA = { dupla: 'São 2 linhas deitadas ou 2 em pé de uma vez. A Cruz não conta.' }, conta = id => CONTA[BROCHES[id].ganha.jogada] || '';
  function porque(id) {   // a comemoração, na hora em que ele é ganho
    const g = BROCHES[id].ganha, n = g.aventuras || 1, vezes = n > 1 ? ' em ' + n + ' aventuras' : '';
    if (g.jogada) return 'Por fazer uma ' + C.PLAYS[g.jogada].name + vezes;
    if (g.cadeia) return 'Por fazer uma cadeia ×' + g.cadeia + vezes;
    if (g.chega) return 'Por chegar ' + (LUGAR[g.chega] || 'a: ' + g.chega);
    return n > 1 ? 'Por terminar ' + n + ' aventuras' : 'Por terminar uma aventura';
  }

  // ==================== O que fica guardado ====================
  // tem: os conquistados, na ordem em que vieram   novos: os que a pessoa ainda não viu na mochila
  // usa: o que está preso nela (null = nenhum)     fins: quantas aventuras já terminaram
  // passos: dos que se ganham aos poucos, a marca de cada aventura em que o feito já aconteceu: { dobradinha: ['lx3…', 'lx9…'] }
  const vazio = () => ({ v: 1, tem: [], novos: [], usa: null, fins: 0, passos: {} });
  // O que veio do navegador pode estar velho ou estragado: só passa o que existe hoje
  function arruma(d) {
    const o = vazio(); if (!d || typeof d !== 'object') return o;
    const ids = l => [...new Set(Array.isArray(l) ? l : [])].filter(existe);
    o.tem = ids(d.tem); o.novos = ids(d.novos).filter(id => o.tem.includes(id)); o.usa = o.tem.includes(d.usa) ? d.usa : null; o.fins = Math.max(0, Math.floor(+d.fins) || 0);
    for (const id of ORDEM) { const l = d.passos && Array.isArray(d.passos[id]) ? [...new Set(d.passos[id].filter(m => m && typeof m === 'string'))].slice(0, precisa(id)) : []; if (l.length && !o.tem.includes(id)) o.passos[id] = l; }
    return o;
  }

  // ==================== Conquistar ====================
  // Só aventura de verdade conta: o tutorial, o que sai do laboratório e a partida que usou atalho de teste não dão broche nenhum
  const vale = S => !!S && !!S.mapa && (!S.lab || (!S.lab.atalho && (!S.lab.cfg || S.lab.cfg.id === 'jogo')));
  // Cada aventura tem uma marca só dela, guardada junto com a partida. É por ela que um feito conta uma vez por aventura, mesmo que a página
  // recarregue. "Repetir esta" usa as mesmas peças, mas é outra aventura e ganha outra marca
  const marca = S => S.marca || (S.marca = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36));
  const deJogada = g => !!(g.jogada || g.cadeia);   // acontece numa jogada. Os outros são de chegar num lugar ou de terminar aventuras
  const precisa = id => deJogada(BROCHES[id].ganha) ? BROCHES[id].ganha.aventuras || 1 : 1, passosDe = (d, id) => (d.passos[id] || []).length;
  // O feito aconteceu nesta jogada? playType é a mesma conta com que o jogo dá o bônus: o que a melhoria não melhora também não vale aqui
  // A cadeia começa em ×1, com a primeira limpeza, e sobe a cada queda que fecha mais linha. A Areia que escorre e fecha a primeira é uma queda (a
  // Avalanche dobra), mas ainda não é cadeia: falta a segunda
  const cadeia = ev => 1 + ev.steps.filter((s, i) => i && s.causa === 'queda').length;
  const aconteceu = (g, ev) => !!ev && !!ev.steps.length && (g.jogada ? ev.steps.some(s => C.playType(s.rows, s.cols) === g.jogada) : cadeia(ev) >= g.cadeia);
  function cumpriu(id, S, d) {
    const g = BROCHES[id].ganha; if (deJogada(g)) return passosDe(d, id) >= precisa(id);
    return g.chega ? M.jornada(S).some(m => m.trilha.includes(g.chega)) : d.fins >= g.aventuras;
  }
  function ganha(d, id) { if (!existe(id) || d.tem.includes(id)) return false; d.tem.push(id); d.novos.push(id); delete d.passos[id]; return true; }
  // Um passo a mais, com a marca da aventura. false = ela já tinha contado
  function anda(d, id, m) { const l = d.passos[id] || (d.passos[id] = []); if (l.includes(m)) return false; l.push(m); return true; }
  // Depois de cada jogada (ev) e ao entrar num lugar. Diz o que mudou: os broches que acabaram de vir, e os que deram um passo mas ainda faltam
  function confere(d, S, ev) {
    if (!vale(S)) return { ganhos: [], avancos: [] }; const falta = ORDEM.filter(id => !d.tem.includes(id));
    const andou = falta.filter(id => { const g = BROCHES[id].ganha; return deJogada(g) && aconteceu(g, ev) && anda(d, id, marca(S)); }), ganhos = falta.filter(id => cumpriu(id, S, d) && ganha(d, id));
    return { ganhos, avancos: andou.filter(id => !ganhos.includes(id)) };
  }
  // Uma aventura acabou, bem ou mal. Conta uma vez só, mesmo que a tela do fim abra de novo
  function termina(d, S) { if (!vale(S) || S.contou) return { ganhos: [], avancos: [] }; S.contou = true; d.fins++; return confere(d, S); }
  // Quanto já foi, pros que se ganham aos poucos: { foi, de }. null = é de uma vez só, ou já foi ganho
  function progresso(d, id) { const g = BROCHES[id].ganha, de = g.aventuras || 1; return d.tem.includes(id) || g.chega || de < 2 ? null : { foi: Math.min(de, deJogada(g) ? passosDe(d, id) : d.fins), de }; }
  const avancou = (d, S, id) => !!S && !!S.marca && (d.passos[id] || []).includes(S.marca);   // o passo mais novo veio desta aventura?

  // A primeira vez que o jogo abre com broches. Quem já jogava antes tem um recorde guardado, e ele prova que uma aventura terminou.
  // Só vale nessa hora: depois disso existe o que foi guardado, e um recorde novo não dá broche a ninguém
  const chega = (guardado, veterano) => guardado ? arruma(guardado) : veterano ? herda(vazio()) : vazio();
  function herda(d) { d.fins = Math.max(d.fins, 1); ORDEM.forEach(id => { const g = BROCHES[id].ganha; if (g.aventuras && !deJogada(g) && d.fins >= g.aventuras) ganha(d, id); }); return d; }

  const Broches = { BROCHES, ORDEM, existe, veste, resumo, comeco, efeito, detalhe, como, conta, porque, vazio, arruma, vale, marca, precisa, ganha, anda, cumpriu, confere, termina, progresso, avancou, herda, chega };
  if (node) module.exports = Broches; else root.Broches = Broches;
})(typeof globalThis !== 'undefined' ? globalThis : this);
