// node testes/praca.js
'use strict';
const assert = require('node:assert/strict'), P = require('../menu/praca.js');
const copia = x => JSON.parse(JSON.stringify(x));
let n = 0;
function testa(nome, f) { f(); n++; console.log('OK  ' + nome); }
const linha = [1, 2, 0, 3, 4, 4, 0, 2];
const etapa = () => ({ rows: [7], cols: [], before: [...Array(56).fill(-1), ...linha] });
const ev = { steps: [etapa()] };
const resultado = (campos = {}) => ({
  status: 'victory', marca: 'aventura1', boss: 'carregador', diff: 'normal',
  mapa: { r: 2, trilha: ['inicio', 'carregador'] }, stats: { points: 134567 },
  relics: [{ id: 'juros', pts: 5000 }, { id: 'prumo', pts: 1500 }, { id: 'pedreiro', pts: 800 }],
  ...campos,
});

testa('A última linha usa as cores reais e não fica presa ao limite de cinco faixas da ponte', () => {
  const passos = Array.from({ length: 6 }, etapa), coluna = { rows: [7], cols: [2, 5], before: Array(64).fill(0), causa: 'ombro' };
  linha.forEach((cor, i) => { coluna.before[(7 - i) * 8 + 5] = cor; });
  assert.deepEqual(P.ultima(ev), linha);
  assert.deepEqual(P.ultima({ steps: [...passos, coluna] }), linha);
  assert.equal(P.ultima(null), null);
  assert.equal(P.ultima({ steps: [{ ...etapa(), before: Array(64).fill(8) }] }), null);
});

testa('Derrota, teste do laboratório, atalho e vitória só no Guardião não inauguram a praça', () => {
  const p = P.le();
  for (const campos of [
    { status: 'lost' }, { marca: '' }, { diff: 'nenhuma' }, { boss: 'guardiao' },
    { mapa: { r: 1, trilha: ['guardiao'] } }, { lab: { cfg: { id: 'teste' } } },
    { lab: { cfg: { id: 'jogo' }, atalho: true } },
  ]) assert.equal(P.registra(p, resultado(campos), ev), null);
  assert.deepEqual(p, P.le());
  assert.equal(P.vista(p), null);
});

testa('A primeira vitória preserva linha, dificuldade, pontos e relíquias, com uma única gravação', () => {
  const p = P.le(), S = resultado(), antes = copia(S), jogada = { steps: [etapa()] };
  const r = P.registra(p, S, jogada, { n: { sabe: 4, fim: 4, vitorias: 0 } });
  assert.ok(r.inedita && r.bandeira);
  assert.deepEqual(S, antes);
  assert.deepEqual(p.primeira, { diff: 'normal', pontos: 134567, aventuras: 5, cores: linha,
    reliquias: ['juros', 'prumo', 'pedreiro'], destaque: 'prumo', rendeu: 1500 });
  assert.deepEqual(p.bandeiras, ['normal']);
  assert.deepEqual(p.coroas, { juros: 'normal', prumo: 'normal', pedreiro: 'normal' });
  const salva = P.le(copia(p));
  S.relics.length = 0;
  jogada.steps[0].before.fill(0);
  assert.deepEqual(p, salva);
  assert.equal(P.registra(salva, S, jogada), null);
  assert.deepEqual(p, salva);
});

testa('Coroas mantêm a maior dificuldade por relíquia e cada bandeira só entra uma vez', () => {
  const p = P.le();
  P.registra(p, resultado(), ev);
  const primeira = copia(p.primeira);
  const ganha = (marca, diff, ids) => P.registra(p, resultado({ marca, diff, relics: ids.map(id => ({ id })) }), ev);
  const r = ganha('2', 'brutal', ['prumo', 'domino']);
  assert.ok(!r.inedita && r.bandeira);
  assert.deepEqual(r.novas, ['prumo', 'domino']);
  assert.deepEqual(ganha('3', 'facil', ['prumo', 'pedreiro', 'rubi']).novas, ['rubi']);
  assert.ok(!ganha('4', 'normal', ['prumo']).bandeira);
  assert.deepEqual(p.bandeiras, ['facil', 'normal', 'brutal']);
  assert.deepEqual(p.coroas, { juros: 'normal', prumo: 'brutal', pedreiro: 'normal', domino: 'brutal', rubi: 'facil' });
  assert.deepEqual(p.primeira, primeira);
});

testa('Vitória anterior no Carregador abre a praça sem inventar resultados ou repetir a estreia', () => {
  const antiga = { venceu: ['guardiao'], n: { sabe: 1, fim: 1, vitorias: 1 } };
  assert.equal(P.vista(P.le(null, antiga)), null);
  antiga.venceu.push('carregador');
  const p = P.le(null, antiga);
  assert.ok(P.vista(p));
  assert.ok(p.legado);
  assert.equal(p.primeira, null);
  assert.deepEqual(p.bandeiras, []);
  assert.deepEqual(p.coroas, {});
  const conquista = P.registra(p, resultado({ relics: [] }), ev, antiga);
  assert.ok(!conquista.inedita);
  assert.equal(p.primeira.aventuras, 0);
  assert.deepEqual(p.primeira.reliquias, []);
  assert.equal(p.primeira.destaque, null);
});

testa('Dados incompletos não inventam contagens e identificadores inválidos são ignorados', () => {
  for (const colecao of [{ antes: 1, n: { sabe: 5, fim: 5 } }, { n: { sabe: 3, fim: 5 } }]) {
    const p = P.le();
    P.registra(p, resultado(), null, colecao);
    assert.equal(p.primeira.aventuras, 0);
    assert.equal(p.primeira.cores, null);
  }
  const p = P.le({ bandeiras: ['normal', 'normal', 'x'], coroas: { prumo: 'normal', pedreiro: 'x', x: 'normal' },
    primeira: { diff: 'normal', pontos: -1, reliquias: ['prumo', 'x'], cores: [1, 2], destaque: 'x' } });
  assert.deepEqual(p.bandeiras, ['normal']);
  assert.deepEqual(p.coroas, { prumo: 'normal' });
  assert.deepEqual(p.primeira.reliquias, ['prumo']);
  assert.equal(p.primeira.destaque, null);
  assert.equal(p.primeira.pontos, 0);
  assert.equal(p.primeira.cores, null);
});
console.log(n + ' passaram');
