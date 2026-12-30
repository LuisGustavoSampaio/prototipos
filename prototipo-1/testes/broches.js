// Os broches da mochila: com o que cada um começa, como se ganha, o que fica guardado e o laboratório. node testes/broches.js
const fs = require('fs'), path = require('path'), assert = require('assert'), onde = f => path.join(__dirname, '..', f), pega = f => require(onde(f)), leia = f => fs.readFileSync(onde(f), 'utf8');
const B = pega('broches/broches.js'), M = pega('mapa/mapa.js'), C = M.nucleo, A = pega('apoio.js'), Regras = pega('lab/nucleo/regras.js'), Simula = pega('lab/nucleo/simula.js'); pega('broches/arte.js'); const Arte = globalThis.BrocheArte;
let ok = 0; const t = (nome, f) => { try { f(); ok++; console.log('  ok  ' + nome); } catch (e) { console.log('FALHA ' + nome + '\n      ' + e.message.split('\n').slice(0, 8).join('\n      ')); process.exitCode = 1; } };
const nova = (id, seed = 39) => B.veste(M.comeca(C.newRun({ seed, colorsOn: true, numColors: 4 })), id), copia = S => JSON.parse(JSON.stringify(S));
// joga uma peça 1×1 que fecha a última linha. cadeia: um bloco solto em cima cai e fecha a de cima também
function fecha(S, cadeia) {
  S.board.fill(-1); S.pid.fill(0); const poe = (r, c, p) => { S.board[r * 8 + c] = (r + c) % 4; S.pid[r * 8 + c] = p; };
  for (let c = 1; c < 8; c++) poe(7, c, 900 + c); if (cadeia) { for (let c = 0; c < 7; c++) poe(6, c, 950 + c); poe(5, 7, 990); }
  S.hand = [{ s: 'm1', c: 1 }, { s: 'o2', c: 3 }, { s: 'o2', c: 2 }]; return C.place(S, 0, 7, 0);
}
const naFase = S => { M.entra(S, 'primeira'); return S; };

// ---------- Com o que a aventura começa ----------
t('Poupador: 5 moedas, e a pessoa chega à primeira loja com 12 em vez de 6', () => {
  const chega = id => { const S = naFase(nova(id)); S.score = S.target - 10; fecha(S); assert.equal(S.status, 'shop'); return S.coins; };
  assert.equal(nova('poupador').coins, 5); assert.equal(chega(null), 6); assert.equal(chega('poupador'), 12); });
t('Dobradinha: só a Linha dupla sobe, pro nível 3, e uma dupla rende +30 Fichas e +2 Mult', () => {
  const S = nova('dobradinha'), N = nova(null); assert.deepEqual(S.levels, { ...N.levels, dupla: 3 }); const a = A.jogada(copia(N), { rows: [6, 7] }), b = A.jogada(copia(S), { rows: [6, 7] }); assert.equal(b.chips - a.chips, 30); assert.equal(b.mult - a.mult, 2);
  for (const [o, nome] of [[{ rows: [7] }, 'uma linha só'], [{ rows: [7], cols: [0] }, 'uma Cruz']]) assert.equal(A.jogada(copia(S), o).points, A.jogada(copia(N), o).points, nome + ' não muda'); assert.ok(/2 linhas deitadas ou 2 em pé/.test(B.detalhe('dobradinha')), 'e a frase não deixa pensar que muda'); });
t('Cascata: começa com a Fragilidade equipada, e só com ela', () => { const S = nova('cascata'); assert.deepEqual(S.relics, [{ id: 'fragil', x: 0 }]); assert.equal(S.coins, 0); });
t('sem broche, ou com um que não existe mais, a aventura é a de sempre', () => { const S = nova(null), T = nova('sumiu'); assert.ok(!('broche' in S) && !('broche' in T)); assert.deepEqual(S, T); });
t('o broche não muda as peças: a mesma semente dá a mesma mão', () => { const mao = id => naFase(nova(id, 192)).hand; for (const id of B.ORDEM) assert.deepEqual(mao(id), mao(null), id); });

// ---------- Valores fáceis de mudar ----------
t('mudar um valor no arquivo muda o efeito e as frases juntos', () => {
  const P = B.BROCHES.poupador, antes = P.comeca; try {
    P.comeca = { moedas: 8, niveis: { cruz: 2 }, reliquias: ['prumo'], itens: ['molde'] }; const S = nova('poupador');
    assert.equal(S.coins, 8); assert.equal(S.levels.cruz, 2); assert.equal(S.relics[0].id, 'prumo'); assert.deepEqual([S.items, S.uses], [['molde'], [C.CONFIG.itemUses]]);
    assert.equal(B.efeito('poupador'), 'Comece com <b>8 moedas, a Cruz no nível 2, a relíquia Prumo e o item Molde</b>.'); assert.equal(B.resumo('poupador'), '+8 moedas, Cruz no nível 2, Prumo e Molde');
    P.comeca = { moedas: 1 }; assert.equal(B.efeito('poupador'), 'Comece com <b>1 moeda</b>.'); assert.ok(!/juros/.test(B.detalhe('poupador')));
  } finally { P.comeca = antes; } });
t('mudar a conquista no arquivo muda a regra e o convite', () => { const P = B.BROCHES.poupador, antes = P.ganha; try { P.ganha = { aventuras: 3 }; const d = B.vazio(), fim = () => B.termina(d, { mapa: { trilha: [], antes: [] }, status: 'lost' }).ganhos; assert.deepEqual([fim(), fim(), fim()], [[], [], ['poupador']]); assert.equal(B.como('poupador'), 'Termine 3 aventuras, mesmo perdendo.'); assert.deepEqual(B.progresso(B.arruma({ fins: 2 }), 'poupador'), { foi: 2, de: 3 }); } finally { P.ganha = antes; } });

// ---------- Conquistar ----------
t('terminar a primeira aventura dá o Poupador, vencendo ou perdendo, e conta uma vez só', () => {
  for (const status of ['lost', 'victory']) { const d = B.vazio(), S = nova(null); S.status = status; assert.deepEqual(B.termina(d, S).ganhos, ['poupador']); assert.deepEqual(B.termina(d, S).ganhos, []); assert.equal(d.fins, 1); assert.deepEqual([d.tem, d.novos, d.usa], [['poupador'], ['poupador'], null]); } });
// uma jogada de verdade com cada formato. linhas: quantas fecham juntas, sempre com a peça da vez
const NADA = { ganhos: [], avancos: [] };
function limpa(S, quais) {
  S.board.fill(-1); S.pid.fill(0); const poe = (r, c) => { S.board[r * 8 + c] = (r + c) % 4; S.pid[r * 8 + c] = 900 + r * 8 + c; }, forma = { deitadas: ['d2v', [6, 0]], empe: ['d2h', [0, 6]], cruz: ['m1', [7, 0]], tres: ['i3v', [5, 0]], uma: ['m1', [7, 0]] }[quais], [s, [R, K]] = forma;
  if (quais === 'deitadas') for (const r of [6, 7]) for (let c = 1; c < 8; c++) poe(r, c); if (quais === 'tres') for (const r of [5, 6, 7]) for (let c = 1; c < 8; c++) poe(r, c); if (quais === 'uma') for (let c = 1; c < 8; c++) poe(7, c);
  if (quais === 'empe') for (const c of [6, 7]) for (let r = 1; r < 8; r++) poe(r, c); if (quais === 'cruz') { for (let c = 1; c < 8; c++) poe(7, c); for (let r = 0; r < 7; r++) poe(r, 0); }
  S.score = 0; S.target = 1e6; S.hand = [{ s, c: 1 }, { s: 'o2', c: 3 }, { s: 'o2', c: 2 }]; const ev = C.place(S, 0, R, K); assert.ok(ev && ev.steps.length, quais); return ev;
}
t('Dobradinha: conta duas deitadas ou duas em pé; Cruz, três juntas e uma só não contam, como no bônus', () => {
  for (const [q, conta] of [['deitadas', true], ['empe', true], ['cruz', false], ['tres', false], ['uma', false]]) { const S = naFase(nova(null)), ev = limpa(S, q), d = B.vazio(); assert.deepEqual(B.confere(d, S, ev), { ganhos: [], avancos: conta ? ['dobradinha'] : [] }, q); assert.deepEqual(B.progresso(d, 'dobradinha'), { foi: conta ? 1 : 0, de: 3 }, q);
    const com = naFase(nova('dobradinha')), sem = naFase(nova(null)); assert.equal(limpa(com, q).steps[0].points > limpa(sem, q).steps[0].points, conta, q + ': o bônus e a conquista concordam'); } });
t('três aventuras diferentes, seguidas ou não, uma vez cada: na terceira ela vem na hora', () => {
  const d = B.vazio(), joga = q => { const S = naFase(nova(null)); return { S, r: B.confere(d, S, limpa(S, q)) }; }, um = joga('deitadas'); assert.deepEqual(um.r.avancos, ['dobradinha']);
  assert.deepEqual(B.confere(d, um.S, limpa(um.S, 'empe')), NADA, 'a segunda dupla da mesma aventura não conta'); assert.ok(B.avancou(d, um.S, 'dobradinha')); um.S.status = 'lost'; B.termina(d, um.S); assert.equal(B.progresso(d, 'dobradinha').foi, 1, 'perder depois não tira');
  for (let i = 0; i < 4; i++) { const { S, r } = joga('uma'); assert.deepEqual(r, NADA); assert.ok(!B.avancou(d, S, 'dobradinha')); B.termina(d, S); }   // aventuras sem dupla no meio
  assert.deepEqual(joga('empe').r.avancos, ['dobradinha']); assert.equal(B.progresso(d, 'dobradinha').foi, 2); const tres = joga('deitadas').r; assert.deepEqual(tres, { ganhos: ['dobradinha'], avancos: [] }); assert.ok(d.tem.includes('dobradinha') && d.novos.includes('dobradinha')); assert.deepEqual([d.passos, B.progresso(d, 'dobradinha')], [{}, null]); });
t('recarregar no meio não conta de novo: a marca vai com a partida e com o progresso', () => { const S = naFase(nova(null)), d = B.vazio(); B.marca(S); const antes = copia(S); B.confere(d, S, limpa(S, 'deitadas')); const volta = copia(antes), d2 = B.arruma(copia(d)); assert.deepEqual(B.confere(d2, volta, limpa(volta, 'deitadas')), NADA, 'partida de antes da jogada, progresso já guardado'); assert.equal(B.progresso(d2, 'dobradinha').foi, 1); });
t('repetir as mesmas peças é outra aventura', () => { const a = nova(null, 7), b = nova(null, 7); assert.notEqual(B.marca(a), B.marca(b)); assert.equal(B.marca(a), B.marca(a)); });
t('quem já tinha a Dobradinha continua com ela, no lugar em que estava', () => {
  const velho = { v: 1, tem: ['poupador', 'dobradinha'], novos: ['dobradinha'], usa: 'dobradinha', fins: 4 }, d = B.arruma(velho); assert.deepEqual([d.tem, d.novos, d.usa, d.fins], [velho.tem, velho.novos, velho.usa, velho.fins]);
  const S = naFase(nova(null)); assert.deepEqual(B.confere(d, S, limpa(S, 'deitadas')), NADA); assert.equal(B.progresso(d, 'dobradinha'), null); });
t('progresso estragado não vira broche nem derruba nada', () => { for (const x of ['oi', 3, { dobradinha: 'x' }, { dobradinha: [null, 7, '', 'a', 'a'] }, { sumiu: ['a', 'b', 'c'] }]) { const d = B.arruma({ passos: x }); assert.ok(!d.tem.length); assert.ok(B.progresso(d, 'dobradinha').foi <= 1); } });
t('a conquista antiga continua disponível no arquivo: chegar a um lugar do mapa', () => {
  const P = B.BROCHES.dobradinha, antes = P.ganha; try { P.ganha = { chega: 'chefe' }; const S = nova(null), d = B.vazio(); S.mapa.trilha = Regras.LUGARES.chefe.caminho.slice(); for (const id of S.mapa.trilha.slice(1)) S.mapa.fez[id] = 0; S.status = 'shop';
    assert.deepEqual(B.confere(d, S), NADA); assert.equal(M.entra(S, 'chefe'), 'fase'); assert.deepEqual(B.confere(d, S).ganhos, ['dobradinha']); assert.equal(B.como('dobradinha'), 'Chegue ao chefe do Vale.'); } finally { P.ganha = antes; } });
t('uma cadeia ×2 dá a Cascata; uma linha comum, não', () => { const d = B.vazio(), S = naFase(nova(null)), um = fecha(S); assert.equal(um.steps.length, 1); assert.deepEqual(B.confere(d, S, um), NADA); const dois = fecha(S, true); assert.equal(dois.steps.length, 2); assert.deepEqual(B.confere(d, S, dois), { ganhos: ['cascata'], avancos: [] }); });
t('o tutorial e as partidas do laboratório não dão broche; as do próprio jogo dão, mesmo medidas', () => {
  const passo = { rows: [6, 7], cols: [], causa: '' }, ev = { steps: [passo, { ...passo, causa: 'queda' }] }, S = nova(null); S.status = 'lost'; for (const T of [null, { ...S, mapa: undefined }, { ...S, lab: { cfg: { id: 'br-cascata' } } }, { ...S, lab: { cfg: { id: 'mina' } } }]) { const d = B.vazio(); assert.deepEqual(B.confere(d, T, ev), NADA); assert.deepEqual(B.termina(d, T), NADA); assert.deepEqual(d, B.vazio(), 'nem broche, nem progresso'); }
  { const d = B.vazio(), A = { ...S, lab: { cfg: { id: 'jogo' }, atalho: true } }; assert.deepEqual([B.confere(d, A, ev), B.termina(d, A), d], [NADA, NADA, B.vazio()], 'nem a aventura que usou atalho'); }
  const T = { ...S, lab: { cfg: { id: 'jogo' } } }; assert.deepEqual(B.confere(B.vazio(), T, ev), { ganhos: ['cascata'], avancos: ['dobradinha'] }); assert.deepEqual(B.termina(B.vazio(), T).ganhos, ['poupador']); });

// ---------- O que fica guardado ----------
t('dado velho ou estragado não derruba o jogo nem libera nada', () => {
  for (const x of [null, undefined, 'oi', 7, [], {}, { tem: 'poupador' }, { tem: ['sumiu', null], usa: 'sumiu', fins: 'x' }]) assert.deepEqual(B.arruma(x), B.vazio(), JSON.stringify(x));
  assert.deepEqual(B.arruma({ tem: ['cascata', 'cascata', 'sumiu'], novos: ['cascata', 'poupador'], usa: 'poupador', fins: 2.7 }), { v: 1, tem: ['cascata'], novos: ['cascata'], usa: null, fins: 2, passos: {} }); const d = B.vazio(); B.ganha(d, 'poupador'); d.usa = 'poupador'; assert.deepEqual(B.arruma(copia(d)), d); });
t('quem já tinha recorde antes dos broches recebe o Poupador, e só ele', () => { const d = B.chega(null, true); assert.deepEqual([d.tem, d.novos, d.fins], [['poupador'], ['poupador'], 1]); });
t('isso só vale na primeira abertura: um recorde que apareceu depois não dá broche', () => { const d = B.chega(null, false); assert.deepEqual(d, B.vazio()); assert.deepEqual(B.chega(copia(d), true), B.vazio()); assert.ok(/salva\(\);   \/\/ já na primeira abertura/.test(leia('broches/tela.js')), 'a tela guarda logo ao abrir'); });
t('tudo que é guardado mantém o começo minas-do-eco-2-, e a partida antiga continua valendo', () => {
  const nomes = [...leia('index.html').matchAll(/'(minas-do-eco[^']*)'/g)].map(m => m[1]); assert.ok(nomes.includes('minas-do-eco-2-broches')); for (const n of nomes) assert.ok(n.startsWith('minas-do-eco-2'), n); assert.ok(leia('lab/tela/dados.js').includes("PRE = 'minas-do-eco-2-'"));
  const S = naFase(nova(null)); assert.ok(M.serve(copia(S))); assert.ok(M.serve(copia(naFase(nova('cascata'))))); });

// ---------- Laboratório ----------
t('no laboratório qualquer broche pode ser jogado, sem depender do que foi ganho', () => { assert.deepEqual(Regras.COM_BROCHE.map(c => c.broche), B.ORDEM); for (const c of Regras.COM_BROCHE) { const S = Regras.monta(c, 7), N = nova(c.broche, 7); assert.deepEqual([S.broche, S.coins, S.levels, S.relics], [N.broche, N.coins, N.levels, N.relics]); } });
t('ele soma com a combinação montada no editor, também numa fase isolada', () => { const S = Regras.monta(Regras.nova({ modo: 'fase', lugar: 'normal', broche: 'cascata', moedas: 3, reliquias: ['avalanche'], niveis: { dupla: 4 } }), 7); assert.deepEqual([S.coins, S.levels.dupla, S.relics.map(r => r.id).join()], [3, 4, 'avalanche,fragil']); const D = Regras.monta(Regras.nova({ modo: 'aventura', broche: 'dobradinha', niveis: { dupla: 5 } }), 7); assert.equal(D.levels.dupla, 5, 'nunca rebaixa'); });
t('os resultados ficam separados por broche, e os antigos continuam no lugar deles', () => { const a = Regras.assinatura; assert.equal(new Set([...Regras.COM_BROCHE, ...Regras.AVENTURA].map(a)).size, B.ORDEM.length + 1); const antiga = { ...Regras.AVENTURA[0], cidade: '', faixa: 'A', fragil: '', torta: '', alivio: '' }; assert.equal(a({ modo: 'aventura' }), a({ ...antiga, caixa: '' })); assert.equal(new Set([{ modo: 'aventura' }, antiga, Regras.AVENTURA[0]].map(a)).size, 3, 'com a Caixa é outro grupo, e com a Cidade também'); assert.equal(Regras.nova({ broche: 'sumiu' }).broche, ''); });
t('robô joga uma aventura inteira com cada um', () => { for (const c of Regras.COM_BROCHE) for (const i of [1, 2, 3]) { const p = Simula.partida(c, i, 'intermediario'); assert.ok(p.fases.length && ['vitoria', 'derrota'].includes(p.fases[p.fases.length - 1].resultado)); } });

// ---------- Desenhos e ligações ----------
t('todo broche tem desenho grande, silhueta, versão da mochilinha e fala que cabe numa linha', () => {
  for (const id of B.ORDEM) { for (const k of ['pino', 'sombra', 'mini']) assert.ok(/^<svg .*<path/.test(Arte[k](id)), id + ' ' + k); assert.ok(/viewBox="0 0 7 7"/.test(Arte.mini(id)), id + ': a versão pequena tem 7 × 7'); assert.ok(!/undefined/.test(Arte.pino(id) + Arte.mini(id)), id); } assert.equal(new Set(Arte.MOCHILA.map(l => l.length)).size, 1);
  for (const f of [...leia('broches/tela.js').match(/const FALAS = \{([^}]*)\}/)[1].matchAll(/'([^']+)'/g)].map(m => m[1])) assert.ok(f.length <= 34, f); });
t('o que é do laboratório tem gaveta própria, e a aventura da pessoa nunca divide a dela', () => { const h = leia('index.html'); assert.ok(/SAVE_KEY = 'minas-do-eco-2-partida', LAB_KEY = 'minas-do-eco-2-partida-lab'/.test(h)); assert.equal((h.match(/localStorage\.setItem\(SAVE_KEY/g) || []).length, 0, 'só guarda() escolhe a gaveta'); assert.ok(/gavetaDe = T => deTeste\(T\) \? LAB_KEY : SAVE_KEY,/.test(h)); assert.ok(/const k = gavetaDe\(S\);\s+try \{ if \(emAndamento\(S\)\) localStorage\.setItem\(k, JSON\.stringify\(S\)\)/.test(h), 'guarda() pergunta a gaveta antes de gravar'); });
t('o laboratório não alcança a aventura da pessoa: só começa testes, e os atalhos só valem neles', () => {
  const h = leia('index.html'), p = leia('lab/tela/painel.js'); assert.ok(/if \(mapa\.trocando \|\| !deTeste\(T\)\) return false;/.test(h), 'a ponte recusa o que não é teste'); assert.ok(/function quaseLa\(vence\) \{\s+if \(!deTeste\(S\)/.test(h)); assert.ok(/'t-moedas'\) \{ if \(deTeste\(S\)\)/.test(h));
  assert.ok(/if \(cfg\.id === 'jogo'\) cfg = \{ \.\.\.cfg, id: 'aventura' \};/.test(p)); assert.ok(!/pilula/.test(p + leia('lab/tela/painel.css')), 'nada do laboratório flutua sobre o jogo no fim da aventura'); });
t('nada chama uma função dos broches que não existe', () => { for (const [f, re] of [['broches/tela.js', /\bB\.(\w+)/g], ['lab/tela/painel.js', /\bB\.(\w+)/g], ['lab/tela/medidor.js', /\bB\.(\w+)/g], ['lab/nucleo/regras.js', /\bB\.(\w+)/g], ['index.html', /\bBroches\.(\w+)/g]]) for (const [, n] of leia(f).matchAll(re)) assert.ok(n in B, f + ': ' + n); });
console.log('\n' + ok + ' passaram' + (process.exitCode ? ', com FALHAS' : ''));
