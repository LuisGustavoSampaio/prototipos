// node testes/travessia.js
// Percurso de 13 fases, desafios antes dos chefes e compatibilidade com os mapas anteriores.
'use strict';
const assert = require('node:assert/strict');
const R = require('../lab/nucleo/regras.js'), M = require('../mapa/mapa.js'), C = M.nucleo;
const sim = require('../lab/nucleo/simula.js'), cfg = R.AVENTURA[0];
const fase = (lugar, diff = 'normal') => R.monta({ ...cfg, modo: 'fase', lugar, diff }, 123);
const salvo = S => M.atualiza(JSON.parse(JSON.stringify(S)));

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
assert.deepEqual(custos(3, 0), [3, 6, 9]);
for (const r of [1, 2]) {
  assert.deepEqual(custos(2, r), [3, 6, 9]);
  assert.deepEqual(custos(3, r), [3, 7, 11]);
}
for (const [id, chefe, alvo] of [['salao', 'guardiao', 11310], ['distrito', 'carregador', 31280]]) {
  const S = fase(id);
  S.mapa.v = 2; S.mapa.dentro = false; S.mapa.trilha.pop(); delete S.encontro;
  for (const a of S.mapa.antes) a.trilha = a.trilha.filter(x => x !== 'salao');
  assert.ok(M.serve(S));
  assert.deepEqual(M.livres(S), [chefe]);
  M.entra(S, chefe);
  assert.equal(S.target, alvo);
}
console.log('OK  Preços de renovação e saves de 11 fases');

for (const [id, outra] of [['salao', 'camara'], ['distrito', 'torreE']]) {
  assert.notEqual(C.aParte(fase(id), 1).rng, C.aParte(fase(outra), 1).rng);
  for (const diff of ['facil', 'normal', 'dificil', 'brutal']) {
    const base = fase(id).target;
    assert.equal(fase(id, diff).target, Math.round(base * C.CONFIG.difficulties[diff].mul / 10) * 10);
  }
}
const partida = sim.partida(cfg, 2, 'intermediario');
assert.ok(partida.venceu);
assert.equal(partida.lojas.length, 6);
assert.equal(partida.fases.length, 13);
assert.deepEqual([7, 8, 11, 12].map(i => partida.fases[i].lugar), ['salao', 'guardiao', 'distrito', 'carregador']);
console.log('OK  Sementes, quatro dificuldades, vitória em 13 fases e seis lojas');
