// As regras da segunda rodada da Cidade Suspensa, sem tela: node testes/cidade2.js [pedaço do nome]. JOGO=pasta testa outra cópia (o laboratório 1, por exemplo)
const path = require('path'), assert = require('assert'), raiz = path.resolve(process.env.JOGO || path.join(__dirname, '..')), pega = f => require(path.join(raiz, f));
const M = pega('mapa/mapa.js'), C = pega('core.js'), J = M.nucleo, Cid = C.Cid, X = pega('lab/nucleo/cidade.js'), Regras = pega('lab/nucleo/regras.js'), Robos = pega('lab/nucleo/robos.js'), igual = assert.deepStrictEqual, copia = x => JSON.parse(JSON.stringify(x));
const testes = [], t = (nome, f) => testes.push([nome, f]), TRAVA = { s: 'm1', c: 0 }, soma = l => l.reduce((a, x) => a + x.points, 0);
const chefe = (o = {}) => X.monta(X.config({ exp: 'chefe', chegada: o.chegada || 'semente', faixa: 'B', virada: 'nao', ombro: o.ombro || '2', ...o.cfg }), o.seed || 15);

// ==================== O que é da Semente e o que é do Carregador ====================
// O crédito que a Caixa dá à planta numa jogada
const credito = (S, j) => { const T = copia(S), a = T.caixa.rendeu.semente || 0, ev = J.place(T, ...j); return { ev, T, pts: (T.caixa.rendeu.semente || 0) - a }; };
for (const [seed, ombro, pontos, prep, fim] of [[15, '2', 3750, [[1, 1, 2], [2, 0, 5], [0, 3, 2], [0, 1, 2], [1, 0, 0]], [2, 1, 0]], [5, '1', 3300, [[0, 0, 4], [2, 0, 1]], [1, 1, 6]]])
  t(`caso do Codex, semente ${seed}: a troca fecha a coluna, e a planta não leva os ${pontos} pontos`, require('./antigo.js')(C, () => {
    const S = chefe({ seed, ombro }); for (const m of prep) assert.ok(J.place(S, ...m)); assert.equal(S.hand[fim[0]].m, 'semente'); const a = credito(S, fim), K = copia(S); delete K.hand[fim[0]].m; const b = credito(K, fim);
    igual([a.ev.points, a.ev.steps.map(x => x.causa), a.ev.brotouEm, a.pts], [pontos, ['ombro'], -1, 0]); igual([b.ev.points, b.pts], [pontos, 0], 'a peça comum dá o mesmo'); igual(a.T.score - S.score, pontos, 'o placar não muda'); assert.ok(a.ev.brotos.length, 'a planta cresceu'); igual(a.ev.rendeu, []);
  }));
// tabuleiros da luta jogados a esmo, com peças de qualquer material, até a última peça da mão antes da troca
function aEsmo(s, o = {}) {
  const S = chefe({ seed: s, chegada: 'equilibrada', cfg: o.cfg }), sorte = Robos.sorteio(s * 77 + 3), um = l => l[Math.floor(sorte() * l.length)], ms = [null, 'semente', 'semente', 'areia', 'espelho']; S.target = 1e12; S.relics = (o.reliquias || (s % 3 ? ['prumo', 'pedreiro', 'domino'] : ['fragil', 'avalanche', 'prumo'])).map(id => ({ id, x: 0 })); S.ombroEm = 9; S.ombroLado = s % 2 ? 1 : -1;
  const peca = () => { const s1 = um(C.BAG), m = um(ms); return m ? { s: s1, c: Math.floor(sorte() * 4), m } : { s: s1, c: Math.floor(sorte() * 4) }; }, lugares = p => { const d = C.DIMS[p.s], l = []; for (let r = 0; r <= 8 - d.h; r++) for (let c = 0; c <= 8 - d.w; c++) if (C.canPlace(S, p.s, r, c)) l.push([r, c]); return l; };
  for (let q = 0; q < 3 + s % 9; q++) { const p = peca(), l = lugares(p); if (!l.length) continue; S.hand = [p, { ...TRAVA }, null]; S.left = 30; S.status = 'play'; J.place(S, 0, ...um(l)); if (S.status !== 'play') return null; }
  for (let q = 0; q < 12; q++) { const p = peca(), l = lugares(p); if (!l.length) continue; S.hand = [p, null, null]; S.left = 30; S.ombroEm = 1; S.status = 'play'; return { S, j: [0, ...um(l)] }; } return null;
}
t('em milhares de jogadas da luta, o crédito da planta é o mesmo com e sem a troca de ombro, e a conta fecha', () => {
  const n = { soPlanta: 0, soOmbro: 0, ambos: 0, cresceuSemPontuar: 0, cascataDaPlanta: 0, queda: 0 };
  for (let s = 1; s <= 9000; s++) {
    const q = aEsmo(s); if (!q) continue; const { S, j } = q, a = credito(S, j), P = copia(S); P.ombro = 0; const b = credito(P, j), ev = a.ev, O = ev.ombro; if (!O || O.segurou) continue;
    igual(a.pts, b.pts, 'semente ' + s + ': sem a troca a planta teria ' + b.pts); igual(ev.steps.slice(0, O.etapa).map(x => [x.causa, x.points]), b.ev.steps.map(x => [x.causa, x.points]), 'o que vem antes da troca não muda');
    const da = ev.brotouEm < 0 ? [] : ev.steps.slice(ev.brotouEm, ev.brotouAte), dele = ev.steps.slice(O.etapa); igual(a.pts, soma(da)); igual(ev.points, soma(ev.steps)); igual(a.T.score - S.score, ev.points); if (da.length) { assert.equal(da[0].causa, 'broto'); assert.equal(ev.brotouAte, O.etapa); } if (dele.length) assert.equal(dele[0].causa, 'ombro'); assert.ok(da.every(x => ['broto', 'queda'].includes(x.causa)) && dele.every(x => ['ombro', 'queda'].includes(x.causa)));
    const pv = C.prever(S, ...j); igual([pv.points, pv.brotouEm, pv.brotouAte, pv.fim], [ev.points, ev.brotouEm, ev.brotouAte, ev.fim], 'a prévia é o resultado');
    if (da.length && !dele.length) n.soPlanta++; if (!da.length && dele.length) n.soOmbro++; if (da.length && dele.length) n.ambos++; if (ev.brotos.length && !da.length) n.cresceuSemPontuar++; if (da.length > 1) n.cascataDaPlanta++; assert.ok(dele.length < 2, 'a troca esvazia uma coluna inteira: depois dela nenhuma linha deitada pode fechar, e nada muda de coluna caindo. Cascata depois da troca não existe'); if (s % 3 === 0 && da.length && dele.length) n.queda++;
  }
  console.log('      ' + JSON.stringify(n)); for (const k in n) assert.ok(n[k] >= 3, 'faltou exemplo de ' + k + ': ' + n[k]);
});

// ==================== Fragilidade ====================
const V = (S, o) => Object.assign(copia(S), o), rel = (S, ...l) => { S.relics = l.map(id => ({ id, x: 0 })); return S; }, parte = (st, S) => st.parts.find(p => p.relic >= 0 && S.relics[p.relic].id === 'fragil');
// um tabuleiro desenhado (a mesma letra é a mesma peça), numa fase de verdade, sem Carregador e sem Caixa atrapalhando
const mesa = (l, mao, o = {}) => { const S = X.monta(X.config({ exp: 'construcao', predio: 'instavel', chegada: 'equilibrada', faixa: 'B', virada: 'nao' }), 7); S.board.fill(-1); S.pid.fill(0); S.mat.fill(0); Cid.PREDIOS.__t = { planta: Array.from({ length: 8 - l.length }, () => '........').concat(l) }; const p = S.predio; Cid.monta(S, '__t', { sorte: () => .3 }); S.predio = p; delete Cid.PREDIOS.__t; S.target = 1e9; S.combo = 0; S.since = 0; S.hand = mao.map(s => s && { s, c: 1 }); rel(S, ...(o.rel || ['fragil'])); if (o.fragil) S.fragil = o.fragil; return S; };
const DUAS = ['...PP...', '...PP...', 'CCCPPDD.', 'EEE.FFFF', 'AAA.BBBB'];   // a linha do meio corta a peça P: inteira ela para em cima do F, quebrada ela entra no buraco e fecha duas
t('a peça cortada quebra, os pedaços fecham duas linhas, e só a regra nova paga por isso', () => {
  const vai = f => { const S = mesa(DUAS, ['d2v', 'o2', null], { fragil: f }), T = copia(S), ev = J.place(T, 0, 4, 7); return { S, T, ev }; }, o = vai(''), d = vai('D'), b = vai('B');
  for (const q of [o, d, b]) { igual(q.ev.steps.map(x => x.lines), [1, 2]); igual(q.T.board, o.T.board, 'o tabuleiro acaba igual'); }
  igual([d, b].map(q => q.ev.steps[1].est.map(x => x.to).sort((x, y) => x - y)), [[51, 59], [51, 59]], 'os dois que entraram no buraco'); igual(o.ev.steps.map(x => x.est.length), [0, 0]);
  igual(o.ev.steps.map(x => parte(x, o.S)), [undefined, undefined], 'original: nada'); igual(d.ev.steps.map(x => (parte(x, d.S) || {}).v), [undefined, 30], 'dois estilhaços, 15 cada'); igual([parte(b.ev.steps[1], b.S).k, parte(b.ev.steps[1], b.S).v], ['mult', 20]);
  igual(d.ev.steps[1].chips, o.ev.steps[1].chips + 30); igual(d.ev.steps[1].mult, o.ev.steps[1].mult); igual(b.ev.steps[1].mult, o.ev.steps[1].mult + 20); igual(d.ev.steps[0].points, o.ev.steps[0].points, 'a linha que a pessoa fechou rende o de sempre');
});
t('a linha que a peça fecharia inteira não é mérito da quebra', () => {
  // aqui a peça de um bloco de largura desce inteira pro buraco: quebrada ou não, a linha de baixo fecha
  const S = mesa(['...P....', '...P....', 'CCCPDDD.', '........', 'AAA.BBBB'], ['d2v', 'o2', null], { fragil: 'B' }), sem = V(S, { relics: [] }), a = J.place(S, 0, 4, 7), b = J.place(sem, 0, 4, 7); igual([a.steps.length, b.steps.length], [2, 2], 'fecha com e sem a relíquia'); igual(a.steps[1].est, []); igual(parte(a.steps[1], S), undefined, 'o Golpe não paga'); igual(a.points, b.points);
});
t('linha sem nenhum pedaço de peça cortada rende o de sempre, e peça que sai inteira não vira estilhaço', () => {
  const S = mesa(['ABBCCDD.'], ['m1', 'o2', null], { fragil: 'D' }), ev = J.place(S, 0, 7, 7); igual([ev.steps.length, ev.steps[0].cacos, ev.steps[0].quebrou], [1, 0, []]); igual(parte(ev.steps[0], S), undefined);
  const Q = mesa(['PP......', 'PP......', 'PPAABBC.'], ['m1', 'm1', 'o2'], { fragil: 'D' }); let e = J.place(Q, 0, 7, 7); igual(e.steps[0].quebrou.length, 4); igual(Q.pid.map((p, k) => C.ehCaco(p) ? k : -1).filter(k => k >= 0), [48, 49, 56, 57], 'os quatro continuam estilhaços depois de cair');
  const R = JSON.parse(JSON.stringify(Q)); igual(R.pid, Q.pid, 'e continuam depois de guardar e abrir'); for (let c = 2; c < 7; c++) { R.board[56 + c] = 1; R.pid[56 + c] = 700; } R.hand[1] = { s: 'm1', c: 1 }; e = J.place(R, 1, 7, 7); igual([e.steps[0].cacos, parte(e.steps[0], R).v], [2, 30], 'e rendem quando saem, jogadas depois');
});
// Quem confere não olha o número da peça: segue os estilhaços à mão, pelo que o núcleo diz que quebrou, caiu e saiu
t('em milhares de jogadas, com os três materiais, Avalanche e troca de ombro, cada estilhaço é contado uma vez', () => {
  const n = { jogadas: 0, golpes: 0, cacos: 0, troca: 0, naTroca: 0, comAvalanche: 0, planta: 0, brotoRachado: 0, abriuCaminho: 0 };
  for (let s = 1; s <= 6000; s++) for (const f of ['D', 'B']) {
    const q = aEsmo(s, { reliquias: s % 2 ? ['fragil', 'avalanche', 'prumo'] : ['fragil', 'pedreiro', 'domino'], cfg: { fragil: f, alivio: 'peso' }, comLinhas: true }); if (!q) continue; const { S, j } = q, sem = V(S, { fragil: undefined }), T = copia(S), ev = J.place(T, ...j), eo = J.place(sem, ...j), O = ev.ombro; n.jogadas++;
    igual(ev.steps.map(x => [x.cleared, x.falls]), eo.steps.map(x => [x.cleared, x.falls]), 'a relíquia nova não mexe em bloco nenhum'); igual(T.board, sem.board); let E = new Set(S.pid.flatMap((p, k) => C.ehCaco(p) ? [k] : []));
    // a planta que está num estilhaço cresce rachada também: os blocos novos são da mesma peça
    const cresce = i => { if (i === (ev.brotouEm >= 0 ? ev.brotouEm : O ? O.etapa : ev.steps.length)) for (const b of ev.brotos) if (E.has(b.de)) { E.add(b.k); n.brotoRachado++; } };
    ev.steps.forEach((x, i) => {
      cresce(i);
      if (O && i === O.etapa && !O.segurou) { const foi = new Map(O.moveu.map(m => [m.to - m.d, m.to])); E = new Set([...E].map(k => foi.has(k) ? foi.get(k) : k)); }
      const saiu = x.cleared.filter(k => E.has(k)).length; igual(x.cacos, saiu, `semente ${s}, etapa ${i}`); igual(x.before.cacos.flatMap((v, k) => v ? [k] : []), [...E].sort((a, b) => a - b), 'os que a tela racha são os mesmos'); const p = parte(x, S), quanto = f === 'D' ? saiu : x.est.length; igual(p ? [p.k, p.v] : null, quanto ? f === 'D' ? ['chips', 15 * quanto] : ['mult', 10 * quanto] : null);
      const y = eo.steps[i]; igual(x.points, f === 'D' ? (y.chips + 15 * saiu) * y.mult : p ? y.chips * (y.mult / dobra(y) + p.v) * dobra(y) : y.points, 'só muda o que a relíquia somou');
      E = new Set([...E].filter(k => !x.cleared.includes(k)).concat(x.quebrou)); const foi = new Map(x.falls.map(m => [m.to - m.d * 8, m.to])); E = new Set([...E].map(k => foi.has(k) ? foi.get(k) : k));
      if (saiu) n.cacos++; if (x.est.length) { n.golpes++; if (C.hasRelic(S, 'avalanche')) n.comAvalanche++; } if (x.causa === 'ombro') { n.troca++; if (saiu) n.naTroca++; } if (x.causa === 'broto') n.planta++;
    });
    cresce(ev.steps.length); if (O && !O.segurou && O.etapa === ev.steps.length) { const foi = new Map(O.moveu.map(m => [m.to - m.d, m.to])); E = new Set([...E].map(k => foi.has(k) ? foi.get(k) : k)); }
    igual(T.pid.flatMap((p, k) => C.ehCaco(p) ? [k] : []), [...E].sort((a, b) => a - b));
    // a quebra e a troca nunca fecham linha na mesma jogada: a quebra tira uma fileira, e sem oito fileiras ocupadas a troca não completa coluna (só uma planta crescendo no meio mudaria isso)
    if (ev.steps.some(x => x.est.length) && O && O.linhas) assert.ok(ev.brotos.length);
    // o mérito da quebra, conferido com a mesma jogada sem a relíquia: contam os pedaços que caíram mais fundo do que a peça inteira cairia, e só nas
    // linhas que não fechariam sem isso. Às vezes a quebra abre caminho pra outra peça fechar a linha: aí nenhum pedaço fechou nada, e nenhum leva o mérito
    if (ev.steps.length > 1 && ev.steps[0].quebrou.length && ev.steps[1].causa === 'queda') {
      const e0 = J.place(sem0(S), ...j).steps[0], L = C.fullLines(e0.after, 8), x = ev.steps[1], vai = l => { const m = new Map(l.map(q => [q.to - q.d * 8, q.to])); return k => m.has(k) ? m.get(k) : k; }, foi = vai(ev.steps[0].falls), iria = vai(e0.falls), nova = k => x.rows.includes(k / 8 | 0) && !L.rows.includes(k / 8 | 0) || x.cols.includes(k % 8) && !L.cols.includes(k % 8);
      const certos = ev.steps[0].quebrou.filter(k => foi(k) > iria(k)).map(foi).filter(nova); igual(x.est.map(q => q.to).sort((a, b) => a - b), certos.sort((a, b) => a - b), 'semente ' + s); if (!certos.length && x.rows.concat(x.cols).length && (x.rows.some(r => !L.rows.includes(r)) || x.cols.some(c => !L.cols.includes(c)))) n.abriuCaminho++;
    }
    const pv = C.prever(S, ...j); igual([pv.points, pv.fim, pv.steps.map(x => [x.points, x.cacos, x.est, x.parts]), pv.fim.cacos], [ev.points, ev.fim, ev.steps.map(x => [x.points, x.cacos, x.est, x.parts]), ev.fim.cacos], 'a prévia é o resultado');
  }
  console.log('      ' + JSON.stringify(n)); for (const k in n) assert.ok(n[k] >= (k === 'abriuCaminho' ? 1 : 5), 'faltou exemplo de ' + k + ': ' + n[k]);
});
const dobra = y => y.parts.filter(p => p.k === 'xmult').reduce((a, p) => a * p.v, 1), sem0 = S => { const T = copia(S); T.relics = T.relics.filter(r => r.id !== 'fragil'); return T; };
t('num cruzamento, o estilhaço que está nas duas linhas conta uma vez só', () => {
  const S = mesa(['.......A', '.......A', '.......B', '.......B', '.......C', '.......C', '........', 'DDDEEE.F'], [Object.keys(C.CELLS).find(s => JSON.stringify(C.CELLS[s].slice().sort()) === '[[0,0],[0,1],[1,0]]'), 'o2', null], { fragil: 'D' }), rach = [7, 15, 56, 57, 63]; for (const k of rach) S.pid[k] = 1e7 + k;
  const pv = C.prever(S, 0, 6, 6), ev = J.place(S, 0, 6, 6), x = ev.steps[0]; igual([x.rows, x.cols, x.cleared.length, x.cacos], [[7], [7], 15, 5]); igual(parte(x, { relics: [{ id: 'fragil' }] }).v, 75); igual(pv.points, ev.points);
});
t('a relíquia nova vale também no Vale e nas Minas, com a prévia certa e sem mexer nas peças', () => {
  for (const lugar of ['primeira', 'normal', 'elite', 'chefe', 'galeria', 'guardiao']) for (let s = 1; s <= 12; s++) {
    const cfg = f => Regras.nova({ id: 'x', nome: 'x', modo: 'fase', lugar, caixa: 'sim', reliquias: ['fragil', 'avalanche', 'pacto', 'domino', 'recicla'], fragil: f, fases: { [lugar]: { meta: 90000 } } }), S = Regras.monta(cfg('D'), s), O = Regras.monta(cfg(''), s), sorte = Robos.sorteio(s * 13 + 5); igual(S.hand, O.hand); igual(O.fragil, undefined);
    for (let q = 0; q < 14 && S.status === 'play'; q++) { const l = []; S.hand.forEach((p, i) => { if (p) for (let r = 0; r < S.n; r++) for (let c = 0; c < S.n; c++) if (C.canPlace(S, p.s, r, c)) l.push([i, r, c]); }); if (!l.length) break; const m = l.sort((a, b) => 0)[Math.floor(sorte() * l.length)], pv = C.prever(S, ...m), ev = J.place(S, ...m); J.place(O, ...m); igual([pv.points, pv.fim], [ev.points, ev.fim]); igual([S.board, S.hand], [O.board, O.hand], lugar); assert.ok(S.score >= O.score); }
  }
});
t('o texto, o valor e a conta da carta seguem a versão da partida', () => {
  igual(C.cartaDe('fragil', '').desc, C.RELICS.fragil.desc); assert.ok(/\+15 Fichas/.test(C.cartaDe('fragil', 'D').desc)); assert.ok(/\+10 Mult/.test(C.cartaDe('fragil', 'B').desc)); igual(C.cartaDe('prumo', 'D'), C.RELICS.prumo);
  const A = pega('apoio.js'), S = mesa(DUAS, ['d2v', null, null], { fragil: 'D', rel: ['prumo'] }); S.coins = 20; const x = A.compara(S, 'r', 'fragil', {}); igual([x.antes.chips, x.depois.chips], [x.antes.chips, x.antes.chips + 45], 'o exemplo da loja: uma linha com 3 estilhaços'); delete S.fragil; igual(A.compara(S, 'r', 'fragil', {}), null, 'na original ela não soma pontos');
});

// ==================== A Casa Torta na bifurcação ====================
const chega = (s, o = {}) => { const S = X.monta(X.config({ exp: 'cidade', chegada: 'nada', faixa: 'B', torta: o.torta == null ? 'sim' : o.torta }), s); if (o.rel) { rel(S, ...o.rel); delete S.torres; M.escolheTorres(S); } return S; }, duas = S => [M.predioDe(S, 'torreE'), M.predioDe(S, 'torreD')];
t('quem traz a Fragilidade encontra a Casa Torta em 3 de cada 4 aventuras, dos dois lados, sempre com outra construção', () => {
  let com = 0, esq = 0; const outras = {}; for (let s = 1; s <= 800; s++) { const d = duas(chega(s, { rel: ['prumo', 'fragil'] })); assert.notEqual(d[0], d[1]); if (d.includes('instavel')) { com++; if (d[0] === 'instavel') esq++; const o = d.find(x => x !== 'instavel'); outras[o] = (outras[o] || 0) + 1; } } console.log('      ' + com + ' de 800, ' + esq + ' à esquerda, ' + JSON.stringify(outras));
  assert.ok(com > 560 && com < 640, com); assert.ok(esq > com * .4 && esq < com * .6); igual(Object.keys(outras).sort(), ['campanario', 'gemeas', 'jardins']); for (const k in outras) assert.ok(outras[k] > com * .25);
});
t('sem a relíquia a Casa Torta nunca aparece, e há sempre duas construções diferentes', () => { const v = {}; for (let s = 1; s <= 400; s++) { const d = duas(chega(s, { rel: ['prumo', 'avalanche'] })); assert.ok(!d.includes('instavel')); assert.notEqual(d[0], d[1]); d.forEach(x => { v[x] = (v[x] || 0) + 1; }); } igual(Object.keys(v).sort(), ['campanario', 'gemeas', 'jardins']); });
t('a distribuição original continua a mesma, semente por semente', () => {
  const l1 = 'jc ij gj ig ic ci cj jc ci cj cj ij ci gi ji ig ci cj gj ij jc cg jg cg cg gi gi gc jc gj jc ci gc gj cj ji ij ic ci ic ic ji cg gi ci ic ij cg jg gc gc gi ig ic jg gi jc jc gc gj'.split(' ');
  igual(l1.map((_, i) => duas(chega(i + 1, { torta: '' })).map(x => x[0]).join('')), l1); for (const s of [1, 2, 3]) { const S = chega(s, { torta: '', rel: ['fragil'] }); igual(S.torres, undefined); igual(duas(S).map(x => x[0]).join(''), l1[s - 1], 'com ou sem a relíquia'); }
});
t('a escolha é feita na chegada e não muda: recarregar, vender a relíquia antes ou depois, comprar depois', () => {
  for (let s = 1; s <= 60; s++) {
    const S = chega(s, { rel: ['fragil', 'prumo'] }), d = duas(S), R = M.atualiza(JSON.parse(JSON.stringify(S))); igual(duas(R), d, 'recarregou'); M.entra(R, 'telhados'); igual(duas(R), d, 'na primeira fase');
    if (C.canSell(R)) { C.sell(R, 0); assert.ok(!C.hasRelic(R, 'fragil')); } else R.relics.shift(); igual(duas(M.atualiza(JSON.parse(JSON.stringify(R)))), d, 'vendeu antes de escolher');
    R.mapa.dentro = false; R.mapa.trilha = ['inicio', 'telhados']; R.mapa.fez = { telhados: 1 }; R.status = 'shop'; for (const lado of ['torreE', 'torreD']) { const T = copia(R); assert.ok(M.livres(T).includes(lado)); const F = M.espia(T, lado); M.entra(T, lado); igual([T.predio, T.board], [F.predio, F.board], 'o que o mapa mostrou é o que vem'); igual(T.predio, d[lado === 'torreE' ? 0 : 1]); T.relics = []; const V2 = M.atualiza(JSON.parse(JSON.stringify(T))); igual([V2.predio, V2.board], [T.predio, T.board], 'vendeu depois de entrar'); }
    const Z = chega(s, { rel: ['prumo'] }), z = duas(Z); Z.relics.push({ id: 'fragil', x: 0 }); igual(duas(M.atualiza(JSON.parse(JSON.stringify(Z)))), z, 'ganhar a relíquia depois não troca a cidade');
  }
});
t('chegando de verdade pelas Minas, a cidade decide na escada, e o sorteio não mexe nas peças', () => {
  let vi = 0; for (let i = 1; vi < 3 && i < 40; i++) { const cfg = Regras.nova({ id: 'x', nome: 'x', modo: 'aventura', caixa: 'sim', rota: 'mista', cidade: 'sim', faixa: 'B', torta: 'sim' }), Sim = pega('lab/nucleo/simula.js'); Regras.com(cfg, () => { const S = Sim.chegadaCidade(cfg, Regras.semente(i), 'intermediario'); if (!S) return; vi++; assert.equal(S.torres.split(',').length, 2); if (!C.hasRelic(S, 'fragil')) assert.ok(!S.torres.includes('instavel')); const T = copia(S); delete T.torres; delete T.torta; M.entra(S, 'telhados'); M.entra(T, 'telhados'); igual([S.hand, S.board, S.pile], [T.hand, T.board, T.pile]); }); } assert.ok(vi === 3);
});
t('nos modos diretos qualquer construção abre, com ou sem a relíquia', () => { for (const predio of Cid.ORDEM().filter(p => p !== 'ombros')) for (const torta of ['', 'sim']) igual(X.monta(X.config({ exp: 'construcao', predio, chegada: 'equilibrada', torta }), 3).predio, predio); });

// ==================== O alívio do peso ====================
t('em milhares de trocas: a meta só cai pelo que a troca fechou, os pontos não mudam e a prévia acerta', require('./antigo.js')(C, () => {
  const n = { trocas: 0, aliviou: 0, semTroca: 0, segurou: 0, duas: 0, venceu: 0, venceuTrocando: 0 };
  for (let s = 1; s <= 5000; s++) {
    const q = aEsmo(s, { cfg: { alivio: 'peso' }, comLinhas: true }); if (!q) continue; const { S, j } = q; S.target = S.peso = 30000; S.score = s % 5 ? 0 : 26500; if (S.score >= S.target) continue; const R = {}; for (const a of ['', 'so', 'peso']) { const T = V(S, a ? { alivio: a } : { alivio: undefined }), ev = J.place(T, ...j); R[a] = { T, ev }; }
    const { T, ev } = R.peso, O = ev.ombro, velha = R[''].ev; igual(R.so.ev.points, velha.points);
    // ele segura quando a troca deixaria a pessoa sem saída. Se com menos meta a troca já vence, não há de que proteger, e ele troca
    if (O && velha.ombro.segurou && !O.segurou) { n.venceuTrocando++; assert.equal(T.status, 'victory'); assert.ok(O.alivio); continue; } igual(ev.points, velha.points, 'os pontos são os mesmos nas três'); igual([R[''].T.target, R.so.T.target], [30000, 30000], 'sem a regra a meta não muda'); if (!O) { igual(T.target, 30000); continue; }
    const l = ev.steps.slice(O.etapa).reduce((a, x) => a + x.lines, 0), P = V(S, { ombro: 0 }), sem = J.place(P, ...j); igual(ev.steps.slice(0, O.etapa).map(x => x.cleared), sem.steps.map(x => x.cleared), 'as linhas que fechariam sem ele não contam'); igual(O.linhas || 0, O.segurou ? 0 : l); igual(30000 - T.target, O.segurou ? 0 : Math.min(15000, 3000 * l)); igual(O.alivio || 0, 30000 - T.target); if (!O.segurou) igual([O.alivio, R.so.ev.ombro.alivio, R.so.ev.ombro.linhas], [C.quantoAlivia(S, l), 0, l]);
    const pv = C.prever(S, ...j); igual([pv.points, pv.ombro.alivio, pv.ombro.linhas, pv.fim], [ev.points, O.alivio, O.linhas, ev.fim], 'a prévia é o resultado'); if (O.segurou) n.segurou++; else n.trocas++; if (l) n.aliviou++; else if (sem.steps.length) n.semTroca++; if (l > 1) n.duas++;
    const bate = T.score >= T.target; assert.equal(T.status === 'victory', bate); if (bate && R[''].T.status !== 'victory') { n.venceu++; assert.ok(l); }
  }
  console.log('      ' + JSON.stringify(n)); for (const k in n) assert.ok(n[k] >= (k === 'venceuTrocando' ? 1 : 3), 'faltou exemplo de ' + k + ': ' + n[k]);
}));
t('a espiada nunca promete errado: um bloco em qualquer casa acesa chega na parede, e com todos os andares a coluna fecha', () => {
  const n = { casas: 0, fecha: 0, um: 0 }, vai = (b, p, lado) => { const T = { n: 8, board: b.slice(), pid: p.slice(), mat: null }; Cid.desliza(T, lado, C.bodies); return T.board; };
  for (let s = 1; s <= 500; s++) { const q = aEsmo(s, { cfg: { alivio: 'peso' } }); if (!q) continue; const { S } = q, lado = S.ombroLado, d = vai(S.board, S.pid, lado), f = Cid.faltam(S.board, d, lado), cheia = b => [...Array(8).keys()].every(r => b[r * 8 + f.ponta] >= 0); assert.equal(f.andares.length === 0, cheia(d)); if (!f.andares.length) { n.fecha++; continue; } if (f.andares.length === 1) n.um++;
    for (const k of f.casas) { const b = S.board.slice(), p = S.pid.slice(); b[k] = 1; p[k] = 777777; assert.ok(vai(b, p, lado)[(k >> 3) * 8 + f.ponta] >= 0, `semente ${s}, casa ${k}`); n.casas++; }
    const b = S.board.slice(), p = S.pid.slice(); f.andares.forEach((r, i) => { b[r * 8 + f.ponta] = 1; p[r * 8 + f.ponta] = 800000 + i; }); assert.ok(cheia(vai(b, p, lado)), 'um bloco em cada andar que falta fecha a coluna'); }
  console.log('      ' + JSON.stringify(n)); for (const k in n) assert.ok(n[k] >= 5, k);
});
t('ele nunca larga mais da metade do peso, e o alívio atravessa salvar e abrir', () => {
  const S = chefe({ chegada: 'equilibrada', cfg: { alivio: 'peso' } }), p = S.peso; igual([S.peso, S.aliviou], [S.target, 0]); let T = S, tot = 0; for (let q = 0; q < 9; q++) { const v = C.quantoAlivia(T, 1); T.target -= v; tot += v; T = JSON.parse(JSON.stringify(T)); igual(T.peso, p); } igual(T.target, Math.ceil(p * .5 / 10) * 10); igual(C.quantoAlivia(T, 3), 0); igual(tot, p - T.target);
  T.status = 'shop'; T.level = 0; T.phase = 0; C.nextPhase(T); igual([T.peso, T.aliviou, T.ombro], [undefined, undefined, undefined], 'na fase seguinte não sobra nada');
});
t('cada regra nova liga sozinha, e sem nenhuma a luta e a fase são as da versão 1', () => {
  for (const cfg of [{}, { fragil: 'D' }, { torta: 'sim' }, { alivio: 'peso' }, { alivio: 'so' }]) { const S = chefe({ chegada: 'queda', cfg }); igual([S.fragil || '', S.torta ? 'sim' : '', S.alivio || ''], [cfg.fragil || '', cfg.torta || '', cfg.alivio || '']); igual(S.peso != null, !!cfg.alivio); }
  const a = Regras.nova({ modo: 'aventura', caixa: 'sim', cidade: 'sim' }); igual([a.fragil, a.torta, a.alivio], ['', '', '']); const S = Regras.monta(a, 5); for (const k of ['fragil', 'torta', 'torres', 'alivio', 'peso']) igual(S[k], undefined, k);
});

const quer = (process.argv[2] || '').toLowerCase(); let ok = 0, de = 0; for (const [nome, f] of testes) { if (!nome.toLowerCase().includes(quer)) continue; de++; try { f(); ok++; console.log('ok   ' + nome); } catch (e) { console.log('FALHA ' + nome + '\n      ' + String(e.stack || e.message).split('\n').slice(0, 12).join('\n      ')); process.exitCode = 1; } } console.log(ok + ' de ' + de);
