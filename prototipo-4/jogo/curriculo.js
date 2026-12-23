// ---------- O currículo: cada demissão escreve uma linha, e cada linha dá uma vantagem que fica para sempre ----------
// Usado pela página (nomes e textos) e pelo jogo do monitor (efeitos). As linhas entram na conta como as relíquias do protótipo 1.
(function (raiz) {
  'use strict';
  // A carreira: cinco promoções de 40 andares, do segundo andar ao topo. Por enquanto só a primeira semana está pronta
  const CARGOS = [{ nome: 'Estagiário', andar: 2 }, { nome: 'Analista', andar: 40 }, { nome: 'Analista Sênior', andar: 80 }, { nome: 'Gerente', andar: 120 }, { nome: 'Vice-Presidente', andar: 160 }, { nome: 'CEO', andar: 200 }];
  // A semana de trabalho: a meta sobe aos poucos e dá um salto na sexta, que é a avaliação.
  // Calibrada com robôs (robo.js): um distraído, um mediano e um que planeja a mão inteira
  const DIAS = [{ nome: 'Segunda', meta: 300, pecas: 15 }, { nome: 'Terça', meta: 450, pecas: 15 }, { nome: 'Quarta', meta: 600, pecas: 15 }, { nome: 'Quinta', meta: 900, pecas: 15 }, { nome: 'Sexta', meta: 1500, pecas: 18, avaliacao: true }];
  const LINHAS = {
    extra: { nome: 'Faz hora extra', efeito: '+3 peças por dia', face: ['+3', 'f'] },
    foco: { nome: 'Foco em resultado', efeito: '+20 Fichas por linha', face: ['+20', 'f'], fx: a => ({ k: 'chips', v: 20 * a.lines }) },
    equipe: { nome: 'Trabalha em equipe', efeito: '+4 Mult com 2 linhas ou mais', face: ['+4', 'm'], fx: a => a.lines > 1 ? { k: 'mult', v: 4 } : null },
    pressao: { nome: 'Rende sob pressão', efeito: '×2 Mult na última mão', face: ['×2', 'x'], fx: a => a.lastHand ? { k: 'xmult', v: 2 } : null },
    resiste: { nome: 'Não desiste fácil', efeito: 'O combo aguenta mais 1 peça', face: ['+1', 'm'] },
    organiza: { nome: 'É organizado', efeito: '+5 Mult em linha de uma cor só', face: ['+5', 'm'], fx: a => a.mono ? { k: 'mult', v: 5 * a.mono } : null },
    proativo: { nome: 'É proativo', efeito: 'Começa com 20% da meta', face: ['20%', 'f'] },
  };
  // liga as linhas numa partida: S é o estado do protótipo 1, recém-criado
  function aplica(C, S, ids) {
    for (const id of ids) { const l = LINHAS[id]; C.RELICS[id] = C.RELICS[id] || { name: l.nome, desc: l.efeito + '.', price: 0, type: 'Mult', rarity: 'comum' }; if (l.fx) C.RELIC_FX[id] = l.fx; }
    S.relics = ids.map(id => ({ id, x: 0 })); C.CONFIG.comboGrace = ids.includes('resiste') ? 4 : 3; if (ids.includes('extra')) { S.piecesTotal += 3; S.left += 3; } if (ids.includes('proativo')) S.score = Math.round(S.target * .2 / 10) * 10;
  }
  const api = { CARGOS, DIAS, LINHAS, aplica }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Curriculo = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
