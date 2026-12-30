// O que cada material faz no tabuleiro. Só regra: quem desenha é caixa/arte.js, quem anima é caixa/tela.js.
//
// Uma ideia só, em três direções: a forma que você encaixa não é a forma que fica.
//   Areia desce       cada bloco cai até o fundo da coluna dele. Depois, cada um continua caindo sozinho
//   Espelho atravessa  uma cópia virada aparece do outro lado do tabuleiro, se couber inteira. Depois as duas são peças comuns
//   Semente sobe       a cada peça encaixada, contando ela mesma, a ponta cresce um bloco pra cima, até CRESCE
//
// S.mat guarda um número por casa. Ele anda junto com o bloco quando algo cai, então a planta e a areia não precisam de lista à parte.
(function (root) {
  'use strict';
  const AREIA = 1, CAULE = 3, FLOR = 10;   // FLOR + n = a ponta de uma planta que ainda cresce n vezes. FLOR = já cresceu tudo
  const CRESCE = 3;

  // blocos: de que tamanho pode ser a peça. largo e alto: o máximo pra um lado e pro outro. O resto do jogo só lê daqui
  const MATERIAIS = {
    areia: { nome: 'Areia', verbo: 'Escorre até o fundo', regra: 'Cada bloco cai até o fundo da coluna dele.', blocos: [3, 9], largo: 5, alto: 5 },
    espelho: { nome: 'Espelho', verbo: 'Aparece do outro lado', regra: 'Surge uma cópia do outro lado do tabuleiro, se ela couber.', blocos: [1, 5], largo: 4, alto: 5 },   // largo: meio tabuleiro. Mais que isso, a cópia nunca caberia
    semente: { nome: 'Semente', verbo: 'Cresce pra cima', regra: 'Cresce 1 bloco na hora, e mais 1 a cada peça depois, até ' + CRESCE + '.', blocos: [1, 4], largo: 4, alto: 3 },
  };
  const ORDEM = ['areia', 'espelho', 'semente'];

  const faltaCrescer = v => v < FLOR ? 0 : v - FLOR, cresceAinda = v => faltaCrescer(v) > 0, ePonta = v => v >= FLOR;

  // De que bloco a planta cresce: o mais alto. Se houver empate, o mais perto do meio da peça. linhas: a forma, do jeito que está em SHAPES
  function pontaDe(linhas) {
    const r = linhas.findIndex(l => l.includes('X')), l = [...linhas[r]].map((ch, c) => ch === 'X' ? c : -1).filter(c => c >= 0), meio = (linhas[0].length - 1) / 2;
    return [r, l.sort((a, b) => Math.abs(a - meio) - Math.abs(b - meio) || a - b)[0]];
  }

  // ---------- Ao encaixar ----------
  // As casas da peça acabaram de ser preenchidas. Marca de que material ela é
  function poe(S, ks, m) {
    if (m === 'areia') for (const k of ks) S.mat[k] = AREIA;
    if (m !== 'semente') return;
    const n = S.n, r0 = Math.min(...ks.map(k => (k / n) | 0)), c0 = Math.min(...ks.map(k => k % n)), c1 = Math.max(...ks.map(k => k % n)), linhas = [Array.from({ length: c1 - c0 + 1 }, (_, c) => ks.includes(r0 * n + c0 + c) ? 'X' : '.').join('')], [, c] = pontaDe(linhas);
    for (const k of ks) S.mat[k] = CAULE; S.mat[r0 * n + c0 + c] = FLOR + CRESCE;
  }
  // As casas do outro lado do tabuleiro
  const reflete = (n, ks) => ks.map(k => ((k / n) | 0) * n + n - 1 - k % n);
  // O que o material faz na hora. Devolve { ks: onde os blocos ficaram, andou: [{ de, k, d }] da Areia, reflexo: as casas da cópia, barrado: onde ela não coube }
  function pousa(S, ks, p) {
    const n = S.n, b = S.board, X = { ks, andou: [], reflexo: [], barrado: [] };
    if (p.m === 'areia') {
      X.ks = [];
      for (const k of ks.slice().sort((a, z) => z - a)) {   // de baixo pra cima: quem está embaixo cai primeiro
        let q = k; while (q + n < n * n && b[q + n] === -1) q += n;
        if (q !== k) { b[q] = b[k]; S.mat[q] = AREIA; b[k] = -1; S.pid[k] = 0; S.mat[k] = 0; }
        S.pid[q] = ++S.nextPid;   // cada grão é uma peça só dele
        X.andou.push({ de: k, k: q, d: (q - k) / n }); X.ks.push(q);
      }
    }
    if (p.m === 'espelho') {
      const g = reflete(n, ks);
      if (g.every(k => b[k] === -1 && !ks.includes(k))) { const id = ++S.nextPid; for (const k of g) { b[k] = p.c; S.pid[k] = id; } X.reflexo = g; X.ks = [...ks, ...g]; } else X.barrado = g;
    }
    return X;
  }

  // ---------- Depois de cada peça ----------
  // As pontas que crescem agora: ainda têm o que crescer, e a casa de cima está livre
  const prontas = S => S.mat.map((v, k) => k >= S.n && cresceAinda(v) && S.board[k - S.n] === -1 ? k : -1).filter(k => k >= 0);
  // Cada planta do tabuleiro cresce um bloco. A que acabou de ser plantada também: ela já nasce mostrando o que faz.
  // espera: as pontas que ficam pra próxima peça (quem decide é quemEspera, em core.js)
  function cresce(S, espera = []) {
    const o = [];
    for (const k of prontas(S)) {
      if (espera.includes(k)) continue;
      const q = k - S.n; S.board[q] = S.board[k]; S.pid[q] = S.pid[k]; S.mat[q] = S.mat[k] - 1; S.mat[k] = CAULE; o.push({ de: k, k: q, falta: faltaCrescer(S.mat[q]) });
    }
    return o;
  }
  // Uma planta que perdeu a ponta é só uma peça: tira a marca, pra tela não prometer o que não vai acontecer
  function arruma(S) { const vivas = new Set(S.mat.map((v, k) => ePonta(v) ? S.pid[k] : 0)); S.mat.forEach((v, k) => { if (v === CAULE && !vivas.has(S.pid[k])) S.mat[k] = 0; }); }

  // ---------- A sua peça tem que aparecer ----------
  // A pilha da fase acabou de ser embaralhada. Quem precisa vir antes troca de lugar com uma peça comum que vinha cedo: nenhuma peça entra, nenhuma
  // sai, e todas as outras ficam na ordem do sorteio. mao: quantas peças vêm por mão
  //   a herdada vem na primeira mão da aventura, e as que acabaram de entrar na Caixa vêm até a segunda mão da fase seguinte
  //   em toda fase, a primeira especial vem até a 2ª mão, a segunda até a 4ª, a terceira até a 6ª...
  function garante(S, sorte, mao) {
    const K = S.caixa, P = S.pile, n = P.length, lugar = j => n - 1 - j; if (S.left !== S.piecesTotal) return;   // só no começo da fase
    const presas = new Set(), ate = (k, prazo) => {
      const j = n - 1 - P.indexOf(k), fim = Math.min(prazo, S.left); if (j >= n || presas.has(k)) return;
      if (j >= fim) { const l = []; for (let q = 0; q < fim; q++) if (!presas.has(P[lugar(q)])) l.push(q); if (!l.length) return; const q = l[Math.floor(sorte() * l.length)]; P[lugar(j)] = P[lugar(q)]; P[lugar(q)] = k; }
      presas.add(k);
    };
    const quais = f => K.pecas.map((p, k) => p.m && f(p) ? k : -1).filter(k => k >= 0);
    for (const k of quais(p => p.herdada && p.nova)) ate(k, mao); for (const k of quais(p => p.nova)) ate(k, 2 * mao); quais(() => true).sort((a, b) => P.indexOf(b) - P.indexOf(a)).forEach((k, j) => ate(k, 2 * mao * (j + 1)));
    for (const p of K.pecas) delete p.nova;   // a garantia vale uma fase
  }

  const Materiais = { MATERIAIS, ORDEM, AREIA, CAULE, FLOR, CRESCE, cresceAinda, ePonta, faltaCrescer, pontaDe, poe, pousa, reflete, prontas, cresce, arruma, garante };
  if (typeof module !== 'undefined' && module.exports) module.exports = Materiais; else root.Materiais = Materiais;
})(typeof globalThis !== 'undefined' ? globalThis : this);
