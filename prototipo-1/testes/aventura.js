// Aventuras inteiras jogadas na tela, do cartão inicial até o fim, com o mouse nas peças e o dedo no resto. node testes/aventura.js [quantas] [perfil]
// Quem decide as jogadas é o cérebro dos robôs do laboratório (sem itens). Depois de cada uma, a partida da tela tem que ser igual à do núcleo, jogada à
// parte. De vez em quando a página recarrega no meio. SEMENTE=n escolhe por onde começar, PRESSA=1 nunca espera os efeitos, e PAPO=1 conta o que está acontecendo
const path = require('path'), assert = require('assert'), { abre, dorme } = require('./pagina.js'), raiz = path.resolve(process.env.JOGO || path.join(__dirname, '..')), pega = f => require(path.join(raiz, f));
const M = pega('mapa/mapa.js'), C = M.nucleo, K = pega('caixa/caixa.js'), F = pega('farol/farol.js'), Robos = pega('lab/nucleo/robos.js'), igual = assert.deepStrictEqual, copia = x => JSON.parse(JSON.stringify(x));
const DICAS = Object.fromEntries(['aula', 'drag', 'clear', 'pecas', 'shop', 'mono', 'combo', 'relic', 'lvl', 'nofit', 'mochila', 'boss', 'bloco', 'cristal', 'armadura', 'mapa', 'premios', 'bifurca', 'ponte', 'obra', 'luz', 'presente', 'especial', 'espera', 'predio', 'predios', 'ombro', 'escorrega', 'salao', 'distrito', 'quartzo', 'aqueduto'].map(k => [k, 1])), papo = (...x) => process.env.PAPO && console.log('   ', ...x), PRESSA = +process.env.PRESSA || .35;

// a jogada que o robô faria agora: [peça, linha, coluna], ou null
function decide(S, perfil, sorte) {
  const X = copia(S), poe = C.place; let j = null; X.items = []; X.uses = []; X.bloco = 0; X.livre = false;
  C.place = (T, i, r, c) => { if (T === X && !j) { j = [i, r, c]; T.status = 'parou'; return null; } return poe(T, i, r, c); }; try { Robos.fase(X, perfil, sorte); } finally { C.place = poe; } return j;
}
const estado = P => P.js('(({ lab, ...S }) => S)(gameDebug.estado())'), onde = P => P.js('window.Jogo && gameDebug.estado() ? Jogo.onde() : ""').catch(() => ''), meio = (P, s) => P.js(s => { const e = document.querySelector(s), r = e && e.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }, s);
// o que se compara: tudo que decide o resto da partida
const CAMPOS = ['board', 'pid', 'mat', 'hand', 'pile', 'left', 'score', 'target', 'combo', 'since', 'rng', 'status', 'coins', 'relics', 'items', 'levels', 'cristal', 'caixa', 'n', 'boss', 'predio', 'torres', 'fragil', 'torta', 'alivio', 'peso', 'aliviou', 'ombroEm', 'ombroLado'], corpo = S => Object.fromEntries(CAMPOS.filter(k => S[k] !== undefined).map(k => [k, S[k]])), semSaudar = S => { const T = copia(corpo(S)); if (T.caixa) delete T.caixa.saudou; return T; };
const desenho = P => P.js(() => { const S = gameDebug.estado(), A = window.CaixaArte, o = []; [...document.getElementById('board').children].forEach((e, k) => { const v = S.board[k], m = S.mat ? A.classe(S.mat[k]).trim().split(' ').filter(Boolean) : []; if (e.classList.contains('b') !== v >= 0 || (v >= 0 && (!e.classList.contains('k' + v) || e.classList.contains('caco') !== (!!S.fragil && Mapa.nucleo.ehCaco(S.pid[k])) || m.some(c => !e.classList.contains(c))))) o.push(k); }); return o; });
// o que passa da borda da tela, e continua passando: um número voando ou uma carta entrando não conta
const fora = async P => { let l; for (let i = 0; i < 4; i++) { l = await passa(P); if (!l.length) return l; await dorme(350); } return l; }, passa = P => P.js(() => { const w = innerWidth; return [...document.querySelectorAll('body *')].filter(e => { if (!e.offsetWidth || e.closest('#mapav,#fxc,#vconf,#drag,#drag2,#hap,.bfim')) return false; const r = e.getBoundingClientRect(); return (r.right > w + 1.5 || r.left < -1.5) && getComputedStyle(e).position !== 'fixed'; }).map(e => e.tagName + '.' + e.className + '#' + e.id).slice(0, 4); });

// peça 3 é o bloquinho da Reciclagem
// a casa é medida pela posição dela no tabuleiro, e não pelo bloco desenhado: um bloco que ainda está caindo mandava a peça pro lugar errado
async function solta(P, S, [i, r, c]) {
  const d = C.DIMS[i === 3 ? 'm1' : S.hand[i].s], de = await meio(P, (i === 3 ? '#bloco' : '#hand .slot[data-i="' + i + '"]') + ' .mini'), ate = await P.js((r, c, n, w, h) => { const B = document.getElementById('board'), l = B.children, q = B.getBoundingClientRect(), pai = l[0].offsetParent === B, a = l[r * n + c], b = l[(r + h - 1) * n + c + w - 1], x = q.left + (pai ? B.clientLeft : -B.offsetLeft), y = q.top + (pai ? B.clientTop : -B.offsetTop); return { x: x + (a.offsetLeft + b.offsetLeft + b.offsetWidth) / 2, y: y + (a.offsetTop + b.offsetTop + b.offsetHeight) / 2 }; }, r, c, S.n, d.w, d.h);
  await P.mouse('mousePressed', de.x, de.y); for (let j = 1; j <= 4; j++) { await P.mouse('mouseMoved', de.x + (ate.x - de.x) * j / 4, de.y + (ate.y - de.y) * j / 4); await dorme(12); } await dorme(70); await P.mouse('mouseReleased', ate.x, ate.y);
}
// joga até a aventura acabar, ou até para(partida, onde) dizer que chega. o: { perfil, sorte, recarrega: chance por jogada, ponte: atravessar, loja: comprar,
// para }. Devolve a folha do que aconteceu
async function joga(P, o) {
  const R = { jogadas: 0, fases: [], escolhas: [], recargas: 0, lojas: 0, premios: 0, compras: 0, dicas: 0, ponte: false }, t0 = Date.now(), um = l => l[Math.floor(o.sorte() * l.length)]; let parado = Date.now(), antes = '';
  for (;;) {
    if (P.erros.length) throw new Error('erro na página: ' + P.erros[0]); const q = await onde(P), S = q ? await estado(P) : null, ja = q + (S ? S.stats.placed + S.status + (S.mapa ? S.mapa.trilha.length : '') + S.coins : ''); if (ja !== antes) { antes = ja; parado = Date.now(); } else if (Date.now() - parado > 25000) throw new Error('parou em ' + ja + ': ' + (await P.js('document.body.innerText')).replace(/\s+/g, ' ').slice(0, 200)); if (Date.now() - t0 > (o.limite || 9) * 60000) throw new Error('demorou demais');
    if (S && o.para && o.para(S, q)) { R.S = S; return R; }
    // A cena estática de movimento reduzido só deixa o placar abrir depois de um toque.
    if (S?.status === 'victory' && q === 'transicao' && await P.js('Jogo.reduz && document.getElementById("pularRenascer")?.offsetWidth')) {
      await P.toca('#pularRenascer'); continue;
    }
    if (S && (S.status === 'lost' || S.status === 'victory') && (q === 'fim' || q === 'pausa')) { R.fim = S.status; R.S = S; return R; }
    if (q === 'dicas') { R.dicas++; const b = await meio(P, '#coach button'); await P.toca(b || { x: P.l / 2, y: P.a / 2 }); await dorme(120); continue; }
    if (q === 'mapa') {
      const l = M.livres(S), p = l.includes('ponte') && o.ponte && !R.ponte; if (!M.naPorta(S) && l.length > 1) { const id = p ? 'ponte' : um(l.filter(x => x !== 'ponte')); await P.js(id => { const e = document.querySelector('[data-no=' + id + ']'); if (e) e.click(); }, id); await dorme(260); }
      const b = await P.js(() => { const b = [...document.querySelectorAll('.mpainel button.main')].find(e => e.offsetWidth && !e.disabled); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, y1: r.bottom }; }); if (b && b.y1 <= P.a) await P.toca(b); await dorme(220); continue;
    }
    if (q === 'loja' && await P.js('!document.getElementById("premiov").hidden')) {
      if (await P.js('!!document.querySelector("#premiov .sbar.lock")')) { await dorme(120); continue; } const pt = await P.js('!!document.querySelector("#premiov [data-a=cruza]")'); await dorme(300); await P.toca('#premiov .card'); await dorme(700);
      if (pt) { R.ponte = true; await P.toca('#premiov [data-a=cruza]'); } else { const cheia = M.cheia(S) && M.tipo(S, M.aqui(S)).tela !== 'forja'; if (cheia) { await P.toca('#premiov [data-a=solta]').catch(() => {}); await dorme(600); await P.toca('#premiov [data-a=recusa]'); } else await P.toca('#premiov [data-a=pega]'); } R.premios++; await dorme(700); continue;
    }
    if (q === 'loja') {
      await dorme(650); R.lojas++; for (let n = 0; n < 3 && o.loja !== false; n++) { const T = await estado(P), k = [0, 1, 2].filter(k => T.shop.items[k] && C.canBuy(T, k)); if (!k.length || M.cheia(T)) break; await P.toca('#shopv .shelf .cards:first-child .card:nth-child(' + (um(k) + 1) + ')'); await dorme(560); await P.toca('#shopv [data-s=buy]'); await dorme(700); const U = await estado(P); assert.ok(U.relics.length === T.relics.length + 1 && U.coins < T.coins, 'a compra'); R.compras++; }
      igual(await fora(P), [], 'na loja'); await P.toca('#shopv [data-s=back]').catch(() => {}); await dorme(120); if (await P.js('!!document.querySelector("#shopv [data-s=next]")')) await P.toca('#shopv [data-s=next]'); await dorme(400); continue;
    }
    if (q === 'caixa') {
      if (await P.js('!!document.querySelector(".cxcorpo.indo")')) { await dorme(60); continue; } await P.espera('!document.querySelector(".cxacts.lock")', 'as cartas soltarem', 4000); const f = S.caixa.oferta, j = Math.floor(o.sorte() * f.cartas.length); igual(await fora(P), [], 'na escolha'); if (o.sorte() < o.recarrega * 6) { R.recargas++; await P.recarrega(); await P.espera('window.gameDebug && document.querySelector(".cxcarta .cxfig") && !document.querySelector(".cxacts.lock")', 'a escolha de volta', 12000); igual((await estado(P)).caixa.oferta, f); }
      await dorme(260); await P.toca('.cxcarta[data-j="' + j + '"]'); await dorme(260); await P.toca('.cxacts [data-a=pega]'); await P.espera('gameDebug.estado().caixa.feitas.length === ' + (S.caixa.feitas.length + 1), 'a escolha valer', 3000); const T = await estado(P); igual(T.caixa.feitas[T.caixa.feitas.length - 1].m, f.cartas[j].m); R.escolhas.push(f.onde + ':' + f.cartas[j].m); papo('escolheu', R.escolhas[R.escolhas.length - 1]); continue;
    }
    if (q === 'placar') { if (await P.js('!!document.querySelector(".smbtn button") && !document.querySelector(".smrw.tot.esp")')) await P.toca('.smbtn button').catch(() => {}); await dorme(150); continue; }
    if (q !== 'reflexao') { await dorme(70); continue; }
    // uma jogada
    if (!R.fases.length || R.fases[R.fases.length - 1] !== M.aqui(S)) { R.fases.push(M.aqui(S)); papo('fase', M.aqui(S), S.left + 3, 'peças, meta', S.target); }
    let j = S.hand.some(Boolean) && decide(S, o.perfil, o.sorte); const X = copia(S);
    if (!j && !C.anyFits(S)) { const e = C.escapes(copia(S)); if (e && e.bloco.length) j = [3, (e.bloco[0] / S.n) | 0, e.bloco[0] % S.n]; else if (e) { R.fim = 'só um item salvaria'; R.S = S; return R; } } if (!j) { await dorme(200); continue; } const ev = j[0] === 3 ? C.poeBloco(X, j[1], j[2]) : C.place(X, ...j);
    // nenhuma peça cabe, mas a mochila ou o bloquinho ainda salvam: o núcleo dá a fase por perdida, e a tela espera a pessoa usar
    if (X.status === 'lost' && X.lostReason === 'espaco' && C.escapes(Object.assign(copia(X), { status: 'play' }))) X.status = 'play'; assert.ok(ev, 'a jogada do robô vale'); if (X.caixa && !X.caixa.oferta && ev && X.status === 'shop') K.venceu(X, M.aqui(X));
    await solta(P, S, j); await P.espera(j[0] === 3 ? '!gameDebug.estado().bloco || gameDebug.estado().status !== "play"' : 'gameDebug.estado().stats.placed > ' + S.stats.placed, 'a peça entrar', 5000); const T = await estado(P); R.jogadas++; if (j[0] === 3 || T.stats.placed === S.stats.placed + 1) for (const k of ['board', 'mat', 'score', 'status', 'left']) if (JSON.stringify(T[k]) !== JSON.stringify(X[k])) { if (process.env.FOTOS) require('fs').writeFileSync(path.join(process.env.FOTOS, 'jogada.json'), JSON.stringify({ S, j, T, X })); throw new Error(k + ' diferente do núcleo depois da jogada ' + R.jogadas + ', ' + j); }
    if (T.status !== 'play') { await dorme(120); continue; } if (T.hand.some(Boolean) && o.sorte() < PRESSA) continue;   // às vezes joga em cima dos efeitos, como quem tem pressa
    await P.espera('!Jogo.ocupado() || gameDebug.estado().status !== "play"', 'o tabuleiro liberar', 12000); if (o.sorte() < .12) { let d; for (let n = 0; n < 14; n++) { d = await desenho(P); if (!d.length) break; await dorme(250); } igual(d, [], 'o desenho é o do núcleo'); igual(await fora(P), [], 'na fase'); }
    if (o.sorte() < o.recarrega && await onde(P) === 'reflexao') { const A = semSaudar(await estado(P)); R.recargas++; await P.recarrega(); await P.espera('window.gameDebug && gameDebug.estado() && document.querySelector("#hand .mini") && Jogo.onde() === "reflexao"', 'a fase de volta', 12000); igual(semSaudar(await estado(P)), A, 'recarregar não muda a partida'); igual(await desenho(P), []); }
  }
}
module.exports = { joga, solta, decide, estado, onde, DICAS, fora, desenho };

if (require.main === module) (async () => {
  const quantas = +process.argv[2] || 2, perfil = process.argv[3] || 'intermediario', de = +process.env.SEMENTE || 1, TAM = [[320, 568], [390, 844], [360, 640], [430, 932], [375, 667]], nav = await abre(raiz); if (!nav) return console.log('Pulados: precisa do Edge ou do Chrome, e do Node 22 ou mais novo.'); let ok = 0;
  await Promise.all(Array.from({ length: quantas }, async (_, q) => {
    const n = de + q, [l, a] = TAM[n % TAM.length], P = await nav.pagina({ l, a, calmo: n % 4 === 3 }), sorte = Robos.sorteio(n * 7919), t = Date.now(), nome = 'aventura ' + n + ', ' + l + '×' + a + (n % 4 === 3 ? ', movimento reduzido' : '');
    try {
      await P.jogo({ tips: DICAS, viagens: '5', settings: { sound: false, music: false }, ...(n % 2 ? { farol: F.amostra(64, { luz: true }), broches: { v: 1, tem: ['poupador', 'dobradinha', 'cascata'], novos: [], usa: null, fins: 3, passos: {} } } : {}) }); await P.espera('window.gameDebug && !document.getElementById("modal").hidden', 'a tela inicial'); await dorme(400); await P.toca('#card [data-a=go]'); await dorme(500);
      if (await P.js('!document.getElementById("brochev").hidden')) { await dorme(1100); await P.toca({ x: l / 2, y: a / 2 }); await dorme(900); await P.toca(['#brochev button', 'Partir']); } await P.espera('gameDebug.estado() && gameDebug.estado().status !== "lost"', 'a aventura começar'); assert.equal((await estado(P)).caixa.pecas.length, 29); const R = await joga(P, { perfil, sorte, recarrega: .03, ponte: n % 2 === 1, limite: 14 }); if (R.fim === 'victory') igual(R.S.mapa.r, 2, 'a aventura acaba na Cidade');
      ok++; console.log('  ok  ' + nome + ': ' + (R.fim === 'victory' ? 'venceu' : 'perdeu em ' + R.fases[R.fases.length - 1]) + ', ' + R.jogadas + ' jogadas, ' + R.fases.length + ' fases, escolhas ' + (R.escolhas.join(' ') || 'nenhuma') + ', ' + R.compras + ' compras' + (R.ponte ? ', ponte' : '') + ', ' + R.recargas + ' recargas, ' + Math.round((Date.now() - t) / 1000) + ' s');
    } catch (e) { console.log('FALHA ' + nome + '\n      ' + String(e.stack || e.message).split('\n').slice(0, 14).join('\n      ')); process.exitCode = 1; if (process.env.FOTOS) await P.foto(path.join(process.env.FOTOS, 'aventura-' + n + '.png')).catch(() => {}); } await P.fecha();
  })); await nav.fecha(); console.log('\n' + ok + ' passaram' + (process.exitCode ? ', com FALHAS' : '')); process.exit();
})();
