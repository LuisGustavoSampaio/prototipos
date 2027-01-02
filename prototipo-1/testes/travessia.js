// node testes/travessia.js
// Percurso de 15 fases, desafios antes dos chefes e compatibilidade com os mapas anteriores.
'use strict';
const assert = require('node:assert/strict');
const R = require('../lab/nucleo/regras.js'), M = require('../mapa/mapa.js'), C = M.nucleo;
const sim = require('../lab/nucleo/simula.js'), cfg = R.AVENTURA[0];
const fase = (lugar, diff = 'normal') => R.monta({ ...cfg, modo: 'fase', lugar, diff }, 123);
const salvo = S => M.atualiza(JSON.parse(JSON.stringify(S)));

// Todas as bifurcações, inclusive o atalho da ponte, preservam as cinco fases de cada região.
function percorre(reg, id, visitados = [], fases = []) {
  assert.ok(!visitados.includes(id), 'ciclo na rota de ' + id);
  const N = reg.nos[id];
  if (M.TIPOS[N.tipo].tela === 'fase') fases = [...fases, id];
  if (!N.vai.length) {
    assert.equal(fases.length, 5, reg.nome + ' ' + fases.join(', '));
    assert.equal(reg.nos[fases[4]].tipo, 'chefe');
    return 1;
  }
  return N.vai.reduce((n, para) => n + percorre(reg, para, [...visitados, id], fases), 0);
}
assert.deepEqual(M.REGIOES.map(reg => percorre(reg, 'inicio')), [8, 2, 2]);
console.log('OK  Cinco fases por região em todas as rotas');

function prepara(S) {
  S.board.fill(-1); S.pid.fill(0); S.mat.fill(0);
  S.hand = [{ s: 'm1', c: 1 }, null, null];
  S.left = 6;
}
function linha(S, r) {
  prepara(S);
  for (let c = 0; c < 7; c++) {
    S.board[r * 8 + c] = c % 4; S.pid[r * 8 + c] = ++S.nextPid;
  }
  return C.place(S, 0, r, 7);
}
function termina(S, ev, bonus, chefe, meta) {
  assert.equal(S.status, 'shop');
  assert.equal(S.lastReward.total, 0);
  assert.equal(S.lastReward.bonus, bonus);
  assert.equal(S.mapa.fez[S.encontro], S.score);
  assert.ok(!M.confere(S, ev));
  const T = salvo(S);
  assert.ok(M.serve(T));
  assert.deepEqual(M.livres(T), [chefe]);
  assert.equal(M.ficha(T, chefe).pecas, 18 + bonus);
  assert.equal(M.entra(T, chefe), 'fase');
  assert.equal(T.piecesTotal, 18 + bonus);
  assert.equal(T.target, meta);
  assert.ok(!T.pecaExtraChefe);
  return T;
}

for (const bonus of [0, 1]) {
  const S = fase('salao');
  assert.equal(S.target, 11000);
  assert.equal(S.cristais.length, 1);
  const moedas = S.coins = 41;
  S.cristal = 60; S.cristais = [27];
  if (bonus) {
    linha(S, 7);
    assert.equal(S.cristal, 27);
    assert.equal(S.quebrados, 1);
    assert.equal(S.status, 'play');
  }
  S.score = S.target - 1;
  const G = termina(S, linha(S, bonus ? 3 : 7), bonus, 'guardiao', 15900);
  assert.equal(G.armadura, 3);
  assert.equal(G.coins, moedas);

  const D = fase('distrito');
  assert.equal(D.ombro, 3);
  assert.equal(D.target, 31000);
  D.coins = moedas;
  D.score = D.target - 1;
  let ev;
  if (bonus) {
    prepara(D);
    for (let r = 0; r < 7; r++) { D.board[r * 9] = r % 4; D.pid[r * 9] = ++D.nextPid; }
    D.ombroEm = 1; D.ombroLado = 1;
    ev = C.place(D, 0, 7, 7);
    assert.equal(ev.ombro.linhas, 1);
    assert.equal(D.target, 31000);
  } else ev = linha(D, 7);
  const B = termina(D, ev, bonus, 'carregador', 42000);
  assert.equal(B.coins, moedas);
  assert.equal(B.ombro, 2);
  assert.equal(B.alivio, 'peso');
  assert.equal(B.aliviou, 0);
}
console.log('OK  Desafios com e sem bônus, recarga, peças e metas dos dois chefes');

const custos = (v, r) => [0, 1, 2].map(rerolls => C.rerollCost({ mapa: { v, r }, shop: { rerolls } }));
for (const v of [2, 3, 4]) {
  assert.deepEqual(custos(v, 0), [3, 6, 9]);
  for (const r of [1, 2]) assert.deepEqual(custos(v, r), v === 2 ? [3, 6, 9] : [3, 7, 11]);
}

// Saves antigos imediatamente antes e depois da última loja mantêm o próprio caminho.
for (const v of [2, 3]) {
  for (const [desafio, loja, chefe, alvo] of [['salao', 'loja5', 'guardiao', 11310], ['distrito', 'loja6', 'carregador', 31280]]) {
    const S = fase(desafio);
    S.mapa.v = v;
    S.mapa.dentro = false;
    S.mapa.trilha.pop();
    delete S.encontro;
    for (const a of [S.mapa, ...S.mapa.antes]) {
      a.trilha = a.trilha.filter(x => x !== 'quartzo' && x !== 'aqueduto' && (v !== 2 || x !== 'salao'));
      for (const id of Object.keys(a.fez)) if (!a.trilha.includes(id)) delete a.fez[id];
    }
    assert.ok(M.serve(S));
    assert.equal(M.aqui(S), loja);
    assert.equal(M.passos(S).length, v === 2 ? 3 : 4);
    // Antes de chegar ao balcão, não pode surgir uma fase da versão nova.
    const antes = salvo(S);
    antes.mapa.trilha.pop();
    delete antes.mapa.fez[loja];
    assert.ok(M.serve(antes));
    assert.deepEqual(M.livres(antes), [loja]);
    const T = salvo(S);
    assert.deepEqual(M.livres(T), [v === 2 ? chefe : desafio]);
    if (v === 3) {
      assert.equal(M.entra(T, desafio), 'fase');
      assert.equal(T.encontro, desafio);
      assert.equal(T.target, desafio === 'salao' ? 11000 : 31000);
      T.score = T.target - 1;
      linha(T, 7);
      assert.equal(T.lastReward.total, 0);
      assert.deepEqual(M.livres(T), [chefe]);
    }
    assert.equal(M.entra(T, chefe), 'fase');
    assert.equal(T.target, v === 2 ? alvo : chefe === 'guardiao' ? 15900 : 42000);
    assert.equal(T.mapa.v, v);
    assert.ok(M.serve(salvo(T)));
  }
}
console.log('OK  Preços de renovação e saves de 11 e 13 fases');

for (const [id, meta, loja, desafio] of [['quartzo', 9800, 'loja5', 'salao'], ['aqueduto', 28500, 'loja6', 'distrito']]) {
  const S = fase(id);
  assert.equal(S.mapa.v, 4);
  assert.ok(M.serve(S));
  assert.equal(S.encontro, id);
  assert.equal(S.target, meta);
  assert.equal(S.piecesTotal, 18);
  assert.equal(S.predio, id);
  assert.ok(S.board.some(x => x !== -1));
  assert.equal(S.cristal != null, id === 'quartzo');
  assert.equal(M.passos(S).length, 5);
  assert.ok(M.passos(S)[2].agora);
  assert.equal(M.proximaFase(S), desafio);
  const T = salvo(S);
  assert.deepEqual(T.hand, S.hand);
  assert.deepEqual(T.board, S.board);
  assert.equal(T.cristal, S.cristal);
  T.relics = [{ id: 'juros', x: 0 }];
  T.coins = 41;
  T.score = T.target - 1;
  const antes = T.stats.coins, ev = linha(T, 7);
  assert.equal(T.status, 'shop');
  assert.deepEqual([T.lastReward.base, T.lastReward.leftover, T.lastReward.interest, T.lastReward.total], [2, 0, 0, 2]);
  assert.equal(T.coins, 43);
  assert.equal(T.stats.coins, antes + 2);
  assert.ok(!T.pecaExtraChefe);
  assert.ok(!M.confere(T, ev));
  assert.deepEqual(M.livres(T), [loja]);
  const U = salvo(T);
  assert.ok(M.serve(U));
  assert.equal(M.entra(U, loja), 'loja');
  assert.equal(U.coins, 43);
  assert.ok(U.shop);
  M.sai(U);
  assert.deepEqual(M.livres(U), [desafio]);
  assert.equal(M.entra(U, desafio), 'fase');
  assert.equal(U.encontro, desafio);
  assert.equal(U.piecesTotal, 18);
}
console.log('OK  Novas formações, recarga, duas moedas fixas e acesso à loja e ao desafio');

for (const ids of [['galeria', 'camara', 'quartzo', 'salao', 'guardiao'], ['telhados', 'torreE', 'aqueduto', 'distrito', 'carregador']]) {
  assert.equal(new Set(ids.map(id => C.aParte(fase(id), 1).rng)).size, 5);
  for (const id of ids) {
    const base = fase(id).target;
    for (const diff of ['facil', 'normal', 'dificil', 'brutal']) {
      assert.equal(fase(id, diff).target, Math.round(base * C.CONFIG.difficulties[diff].mul / 10) * 10);
    }
  }
}
const partida = sim.partida(cfg, 2, 'intermediario');
assert.ok(partida.venceu);
assert.equal(partida.lojas.length, 6);
assert.equal(partida.fases.length, 15);
assert.deepEqual([7, 8, 9, 12, 13, 14].map(i => partida.fases[i].lugar), ['quartzo', 'salao', 'guardiao', 'aqueduto', 'distrito', 'carregador']);
console.log('OK  Sementes, quatro dificuldades, vitória em 15 fases e seis lojas');
