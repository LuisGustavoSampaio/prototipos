// O jogo aberto num navegador de verdade, com toques de verdade. node testes/navegador.js [pedaço do nome de um teste]
// Usa o Edge ou o Chrome que já está na máquina, sem janela e sem instalar nada (pagina.js). Cada teste tem o próprio armazenamento, vazio:
// nenhum enxerga o que outro guardou, nem o que você joga. Sem navegador, ou com Node mais velho que o 22, eles são pulados.
// JOGO=pasta testa outra cópia do jogo. FOTOS=pasta guarda a tela de cada teste que falhar. PARTE=1/3 roda só um terço, pra dividir em três janelas
const path = require('path'), assert = require('assert'), { abre, dorme } = require('./pagina.js'), raiz = path.resolve(process.env.JOGO || path.join(__dirname, '..')), pega = f => require(path.join(raiz, f));
const F = pega('farol/farol.js'), M = pega('mapa/mapa.js'), C = M.nucleo, Regras = pega('lab/nucleo/regras.js'), igual = assert.deepStrictEqual, copia = x => JSON.parse(JSON.stringify(x));

// ==================== O que já está no aparelho quando o jogo abre ====================
const DICAS = Object.fromEntries(['aula', 'drag', 'clear', 'pecas', 'shop', 'mono', 'combo', 'relic', 'lvl', 'nofit', 'mochila', 'boss', 'bloco', 'cristal', 'armadura', 'mapa', 'premios', 'bifurca', 'ponte', 'obra', 'luz', 'presente'].map(k => [k, 1]));
const base = { tips: DICAS, viagens: '5', settings: { sound: false, music: false } }, CHEIA = ['prumo', 'pedreiro', 'juros', 'folego', 'colecionador'], TAMANHOS = [[320, 568], [360, 640], [375, 667], [390, 844], [430, 932]];
const nova = (o = {}) => Object.assign(M.comeca(C.newRun({ seed: 39, colorsOn: true, numColors: 4 })), { marca: 'm1' }, o);
// falta uma casa pra última linha de baixo ficar cheia, e a peça que cabe nela está na mão
const quase = S => { S.board.fill(-1); S.pid.fill(0); for (let c = 1; c < 8; c++) { S.board[56 + c] = c % 4; S.pid[56 + c] = 900 + c; } S.hand = [{ s: 'm1', c: 1 }, null, null]; S.items = []; S.uses = []; return S; };
const vence = (S, id) => { M.entra(S, id); quase(S); S.score = S.target - 1; C.place(S, 0, 7, 0); S.mapa.travessia = null; return S; };
const margem = (o = {}) => Object.assign(Regras.naMargem(Regras.nova({ modo: 'aventura', chefe: 'semcor' }), o.seed || 39, o.por || 'normal', { moedas: 8, reliquias: o.reliquias || [] }), { marca: 'm1' }, o.mais);
// o Farol aceso, com a travessia grátis já usada (a ponte cobra o preço de sempre) ou ainda guardada
const acesa = () => F.amostra(64, { luz: true, usou: true }), presenteada = () => F.amostra(64, { luz: true }), CHEIO = { v: 1, tem: ['poupador', 'dobradinha', 'cascata'], novos: [], usa: null, fins: 3, passos: {} };
// Vence tudo que vier pela frente até poder entrar num lugar das Minas
function nasMinas(id) { const S = nova(); for (let i = 0; i < 40 && !M.livres(S).includes(id); i++) { const l = M.naPorta(S) ? M.aqui(S) : M.livres(S)[0]; if (M.tipo(S, l).tela === 'fase') { vence(S, l); S.mapa.abre = false; } else { M.entra(S, l); if (S.mapa.dentro) M.sai(S); } } return S; }
// Uma semente em que a ponte oferece o nome mais comprido do jogo, com os espaços vazios e com os cinco cheios
const COMPRIDA = Array.from({ length: 900 }, (_, i) => i + 1).find(seed => [[], CHEIA].every(reliquias => M.daPonte(margem({ seed, reliquias })).some(id => C.RELICS[id].name.length >= 13)));

// ==================== O que os testes repetem ====================
const onde = (P, lugar, ms) => P.espera('Jogo.onde() === "' + lugar + '"', 'chegar em: ' + lugar, ms), estado = P => P.js('(({ lab, ...S }) => S)(gameDebug.estado())'), obra = P => P.js('gameDebug.mapa().obra');
async function noMapa(P, partida, farol, mais) { await P.jogo({ ...base, partida, ...(farol ? { farol } : {}), ...mais }); await onde(P, 'mapa'); await dorme(260); }
const painel = P => P.js('document.querySelector(".mpainel").innerText.replace(/\\s+/g, " ").trim()'), diz = (P, texto) => P.espera('document.querySelector(".mpainel").innerText.replace(/\\s+/g, " ").includes(' + JSON.stringify(texto) + ')', 'o painel dizer: ' + texto, 5000);
const botao = texto => ['.mpainel button', texto], lugar = (P, id) => P.js(id => { document.querySelector('[data-no=' + id + ']').click(); }, id);   // o clique sem dedo é o do teclado e o do leitor de tela
async function naPonte(P, o = {}) { await noMapa(P, margem(o), o.farol || acesa(), o.guarda); await P.toca('.rota.ponte'); await P.espera('!document.getElementById("premiov").hidden', 'abrir a ponte'); await dorme(420); }
const carta = (P, i) => P.toca('#premiov .card:nth-child(' + (i + 1) + ')'), acao = q => '#premiov button[data-a=' + q + ']', solto = P => P.espera('!document.querySelector("#premiov .sbar.lock")', 'a barra soltar');
async function atravessa(P, i = 0) { await carta(P, i); await solto(P); await P.toca(acao('cruza')); }
// a peça de uma casa vai da mão até o canto de baixo: fecha a linha
async function joga(P) {
  await onde(P, 'reflexao'); await dorme(150); const de = await P.ponto('#hand .slot'), ate = await P.js(() => { const b = document.getElementById('board').children[56].getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await P.mouse('mousePressed', de.x, de.y); for (let i = 1; i <= 6; i++) { await P.mouse('mouseMoved', de.x + (ate.x - de.x) * i / 6, de.y + (ate.y - de.y) * i / 6); await dorme(16); } await dorme(110); await P.mouse('mouseReleased', ate.x, ate.y);
}
// Dentro da primeira fase, a uma peça de perder. antes: os blocos que a torre já tinha   ganhou: quantos esta aventura dá, com a linha da última peça
async function perde(P, antes, ganhou, mais) {
  const S = nova(), d = F.amostra(antes); M.entra(S, 'primeira'); quase(S); S.left = 0; S.score = 10; if (ganhou > 1) { S.obra = '0123'.repeat(20).slice(0, ganhou - 1); F.credita(d, S); }
  await P.jogo({ ...base, partida: S, farol: d, record: { normal: 90000 }, ...mais }); await joga(P); await P.espera('document.querySelector("#card .qa") && !document.getElementById("modal").hidden', 'o cartão da derrota');
}
const texto = (P, q) => P.js('(document.querySelector(' + JSON.stringify(q) + ') || { innerText: "" }).innerText.replace(/\\s+/g, " ").trim()'), torre = async P => F.obraDe(F.arruma(await P.guardado('farol'))), semDica = (...l) => ({ tips: Object.fromEntries(Object.entries(DICAS).filter(([k]) => !l.includes(k))) });
const frase = P => P.js('(document.querySelector(".tfim") || { innerText: "" }).innerText');
// Tudo que tem que aparecer na tela da ponte, sem rolar e sem cortar. Devolve o que está errado
const cortes = () => {
  const el = document.getElementById('premiov'), sv = el.querySelector('.sv'), barra = el.querySelector('.sbar').getBoundingClientRect(), lado = barra.left > 10, l = [], ve = (e, nome) => { const r = e.getBoundingClientRect(); if (r.height && (r.top < 0 || r.left < 0 || r.right > innerWidth + .5 || r.bottom > innerHeight + .5)) l.push('fora da tela: ' + nome); return r; };
  if (sv.scrollHeight > sv.clientHeight + 1) l.push('precisa rolar ' + (sv.scrollHeight - sv.clientHeight)); for (const q of ['.say', '.placa', '.card', '.minhas']) for (const e of el.querySelectorAll(q)) { const r = ve(e, q); if (!lado && r.height && r.bottom > barra.top + 1) l.push('atrás da barra: ' + q); }
  for (const b of el.querySelectorAll('button[data-a]')) { const r = ve(b, b.textContent); if (r.height < 44) l.push('botão baixo: ' + b.textContent); } for (const e of el.querySelectorAll('.say,.nm,.val,.cond,.quemSai small,.tnr,.quemSai b,.quemSai p,.preco span,button[data-a]')) if (e.scrollWidth > e.clientWidth + 1) l.push('não cabe: ' + e.textContent); return l;
};

// ==================== Os testes ====================
const testes = [], t = (nome, f, o = {}) => testes.push({ nome, f, o });

// ---------- Regressão: os três erros da revisão do Farol ----------
t('erro 1: Voltar fecha o painel da torre, o do chefe e o da névoa', async P => {
  await noMapa(P, nova(), F.amostra(43)); assert.match(await painel(P), /^Fase inicial/);
  for (const [abre, texto] of [[() => P.toca('[data-no=obra]'), 'Sua torre 43 de 64 blocos'], [() => P.toca('.mprog'), 'Peças 18'], [() => lugar(P, 'nevoa'), 'Névoa parada'], [() => lugar(P, 'quarta'), 'Voltar']]) { await abre(); await diz(P, texto); await dorme(200); await P.toca(botao('Voltar')); await diz(P, 'Fase inicial'); await P.ponto(botao('Jogar')); }
});
t('erro 1: todos os botões do mapa respondem, da porta da loja até a ponte', async P => {
  await noMapa(P, vence(nova(), 'primeira')); await diz(P, 'Ver caminhos'); await P.toca(botao('Ver caminhos')); await diz(P, 'Depois da loja'); await dorme(150); await P.toca('.mpainel .rota.elite'); await P.espera('document.querySelector(".rota.elite").getAttribute("aria-pressed") === "true"', 'marcar a rota'); await P.toca(botao('Voltar')); await diz(P, 'Ver caminhos');
  await P.toca('.mprog'); await P.toca(botao('Voltar')); await diz(P, 'Ver caminhos'); await P.toca(['.mpainel button.main', '']); await onde(P, 'loja'); await dorme(900);   // na porta, consultar o chefe volta pra porta
  await P.toca('[data-s=caminhos]'); await diz(P, 'Voltar pra loja'); await dorme(400); await P.toca('.mprog'); await diz(P, 'Peças'); await P.toca(botao('Voltar')); await diz(P, 'Voltar pra loja'); await dorme(200); await P.toca(botao('Voltar pra loja')); await P.espera('!document.getElementById("shopv").classList.contains("baixa") && !gameDebug.mapa().on', 'o balcão subir');
  await noMapa(P, margem({ por: 'elite' }), acesa()); const c0 = (await P.js('gameDebug.mapa().cam')), x = 60; await P.aperta(x, 200); for (let y = 200; y <= 440; y += 30) { await P.arrasta(x, y); await dorme(16); } await P.solta(); await P.espera('!document.querySelector(".mvai").hidden', 'o botão de voltar pra onde estou'); await dorme(500); await P.toca('.mvai'); await P.espera('Math.abs(gameDebug.mapa().cam - ' + c0 + ') < 3', 'a câmera voltar');
  await P.toca('.mtopo .gear'); await onde(P, 'pausa'); await P.js('document.querySelector("#card [data-a=close],#card [data-a=back],#card .main").click()'); await onde(P, 'mapa');
  await P.toca('.rota.loja'); await P.toca(botao('Seguir')); await onde(P, 'loja'); igual((await estado(P)).mapa.deve, undefined);
});
t('erro 1: no Farol aceso, Voltar, Rever a luz e Ver a ponte levam aonde dizem', async P => {
  const antes = nova({ luz: 1 }); await noMapa(P, antes, acesa()); await P.toca('[data-no=obra]'); await diz(P, 'Farol do Vale'); await P.toca(botao('Voltar')); await diz(P, 'Fase inicial'); await P.toca('[data-no=obra]'); await P.toca(botao('Ver a ponte')); await diz(P, '1 de 3 relíquias'); await dorme(500); await P.toca(botao('Ver as três')); await P.espera('!document.getElementById("premiov").hidden', 'mostrar as três');
  await dorme(420); igual(await P.js('!!document.querySelector("#premiov [data-a=cruza]")'), false, 'de longe não dá pra atravessar'); await P.toca(acao('fecha')); await onde(P, 'mapa'); await dorme(150); await P.toca(botao('Voltar')); await diz(P, 'Fase inicial'); await dorme(600); await P.toca('[data-no=obra]'); await dorme(350); await P.toca(botao('Rever a luz')); await P.espera('gameDebug.mapa().obra.cena === "luz"', 'a luz de novo'); await dorme(650); await P.toca({ x: 190, y: 300 }); await onde(P, 'mapa'); await diz(P, 'Fase inicial'); igual((await estado(P)).mapa, antes.mapa);
});
t('erro 2: depois da ponte, só a próxima fase perde as seis peças, também ao recarregar', async P => {
  await naPonte(P); await atravessa(P); await onde(P, 'mapa', 9000);
  const confere = async () => { await diz(P, 'Já sem as 6 peças da ponte'); igual(await P.js('["normal2", "elite2"].map(id => document.querySelector(".rota[data-id=" + id + "] em").textContent)'), ['15 peças', '7 peças']); for (const [id, n] of [['chefe', 18], ['quarta', 21]]) { await lugar(P, id); await diz(P, 'Peças ' + n); await dorme(250); await P.toca(botao('Voltar')); await diz(P, 'Escolha a rota'); } };
  await confere(); await P.recarrega(); await onde(P, 'mapa'); await dorme(250); await confere(); await P.toca('.rota[data-id=normal2]'); await P.toca(botao('Seguir')); await onde(P, 'reflexao', 9000); const S = await estado(P); igual([S.piecesTotal, S.mapa.deve], [15, undefined]);
});
t('erro 3: o leitor de tela ouve a relíquia, o custo e quem sai, e nunca "de graça"', async P => {
  await naPonte(P, { reliquias: CHEIA }); await carta(P, 1); await dorme(120); await P.toca('#premiov .minhas .rel:nth-child(3)'); await dorme(120); const l = await P.leitor(), nomes = l.filter(n => n.papel === 'button').map(n => n.nome), S = await estado(P), ofertas = M.daPonte(S).map(id => C.RELICS[id].name);
  for (const nome of ofertas) assert.ok(nomes.some(n => n.startsWith(nome + ',') && n.endsWith('Custa 6 peças da próxima fase.')), nome); igual(l.filter(n => /de graça|grátis/i.test(n.nome)), []); assert.ok(nomes.includes('Atravessar e levar ' + ofertas[1] + '. Custa 6 peças da próxima fase. Juros altos sai de vez.'), nomes.join(' | '));
  igual(l.filter(n => n.papel === 'button' && n.apertado).map(n => n.nome.split(',')[0]).sort(), [ofertas[1], 'Juros altos'].sort()); igual(nomes.filter(n => /Opções|Jogar|Seguir|Loja/.test(n)), [], 'o mapa atrás não fala junto'); assert.ok(l.some(n => /Normal: de 21 para 15 peças\. Elite: de 13 para 7 peças\./.test(n.nome)), 'quantas peças sobram');
  await P.tecla('Escape'); await onde(P, 'mapa'); igual((await P.leitor()).some(n => n.nome === 'Opções'), true, 'fechou, e o mapa volta a falar');
});
for (const [l, a] of [...TAMANHOS, [844, 390]]) t('erro 3: a ponte cabe inteira em ' + l + '×' + a + ', do começo à troca', async P => {
  for (const [reliquias, toques] of [[[], ['nada', 'uma']], [CHEIA, ['nada', 'uma', 'troca']]]) {
    await naPonte(P, { seed: COMPRIDA, reliquias }); for (const passo of toques) { if (passo === 'uma') { const i = await P.js('[...document.querySelectorAll("#premiov .nm")].map(e => e.textContent.length).reduce((m, n, i, l) => n > l[m] ? i : m, 0)'); await carta(P, i); } if (passo === 'troca') await P.toca('#premiov .minhas .rel:nth-child(5)'); await dorme(380); igual(await P.js(cortes), [], (reliquias.length ? 'cinco relíquias, ' : 'sem relíquias, ') + passo); } }
}, { l, a });

// ---------- Regressão: vender uma relíquia onde não tem loja ----------
const cartao = P => P.js('document.getElementById("tip").hidden ? "" : document.getElementById("tip").innerText.replace(/\\s+/g, " ")'), vender = P => P.js('!!document.querySelector("#tip:not([hidden]) [data-sell]")'), naLoja = () => { const S = vence(nova({ luz: 1 }), 'primeira'); M.entra(S, 'loja1'); S.relics = [{ id: 'prumo', x: 0 }, { id: 'juros', x: 0 }]; return S; };
t('erro 4: na ponte, com a semente 468260 e os cinco espaços cheios, não dá pra vender o Prumo', async P => {
  await noMapa(P, nova()); await P.js(() => { Lab.Painel.semente = '468260'; Lab.abre('exp'); [...document.getElementById('lab').shadowRoot.querySelectorAll('.doFarol button')].find(b => /Com os 5 espaços cheios/.test(b.textContent)).click(); }); await P.espera('gameDebug.estado().lab && gameDebug.mapa().on && Jogo.onde() === "mapa"', 'a beira do rio', 9000); await dorme(300); await P.toca('.rota.ponte'); await P.espera('!document.getElementById("premiov").hidden', 'a ponte'); await dorme(420);
  const antes = await estado(P), ofertas = await P.js('Mapa.ponte(gameDebug.estado()).ofertas'); igual(antes.relics[0].id, 'prumo'); await P.toca('#premiov .minhas .rel:nth-child(1)'); assert.match(await cartao(P), /^Prumo .*Dá pra vender durante a fase ou na loja\.$/, 'dá pra consultar'); igual(await vender(P), false); await P.js('Mapa.nucleo.sell(gameDebug.estado(), 0)'); igual(await estado(P), antes, 'nem pedindo direto');
  await P.toca('#premiov .card:nth-child(3)'); await dorme(380); igual(await cartao(P), ''); igual(await P.js('[...document.querySelectorAll("#premiov .card")].map(e => e.dataset.p)'), ofertas); assert.match(await texto(P, '#premiov .dt'), new RegExp('^' + C.RELICS[ofertas[2]].name)); igual(await P.js('document.querySelector("#premiov [data-a=cruza]").disabled'), true, 'falta dizer quem sai');
  await P.toca(acao('fecha')); await onde(P, 'mapa'); await dorme(250); igual(await P.js('document.getElementById("shopv").hidden'), true, 'nenhuma loja aparece'); assert.ok(!/undefined|NaN/.test(await P.js('document.body.innerText'))); igual((({ presente, ...S }) => S)(await estado(P)), (({ presente, ...S }) => S)(antes));
  await P.toca('.rota.ponte'); await dorme(700); await P.toca('#premiov .card:nth-child(3)'); await dorme(380); await P.toca('#premiov .minhas .rel:nth-child(1)'); await solto(P); await P.toca(acao('cruza')); await onde(P, 'mapa', 9000); const S = await estado(P); igual([S.relics.length, S.relics.some(r => r.id === 'prumo'), S.relics.some(r => r.id === ofertas[2]), S.coins], [5, false, true, antes.coins], 'trocar continua valendo');
});
t('erro 4: consultar as suas relíquias na ponte não muda nada, da margem, de longe ou de dentro da loja', async P => {
  const olha = async () => { const antes = await estado(P); for (const n of [1, 2]) { await P.toca('#premiov .minhas .rel:nth-child(' + n + ')'); assert.match(await cartao(P), /Agora/); igual(await vender(P), false); await dorme(60); } await P.toca('#premiov .card'); await dorme(360); await P.toca(acao('fecha')); await P.espera('document.getElementById("premiov").hidden', 'fechar'); await dorme(150); igual(await cartao(P), ''); igual(await estado(P), antes); };
  const poucas = ['prumo', 'juros']; await naPonte(P, { reliquias: poucas }); await olha(); const S = nova({ luz: 1 }); S.relics = poucas.map(id => ({ id, x: 0 })); await noMapa(P, S, acesa()); await lugar(P, 'ponte'); await P.toca(botao('Ver as três')); await dorme(500); await olha();
  await P.jogo({ ...base, partida: naLoja(), farol: acesa() }); await onde(P, 'loja'); await dorme(900); await P.toca('[data-s=caminhos]'); await diz(P, 'Voltar pra loja'); await dorme(300); await lugar(P, 'ponte'); await P.toca(botao('Ver as três')); await dorme(500); await olha(); await P.toca(botao('Voltar')); await P.toca(botao('Voltar pra loja')); await P.espera('!document.getElementById("shopv").classList.contains("baixa") && !gameDebug.mapa().on', 'o balcão subir'); await dorme(300); await P.toca('#shopv .rel'); igual(await vender(P), true, 'no balcão, sim');
});
t('erro 4: um cartão aberto com a tela já indo embora não sobra no mapa nem vende', async P => {
  const casos = { 'fechar a ponte': [() => margem({ reliquias: ['prumo', 'juros'] }), '#premiov [data-a=fecha]', '#premiov .rel'], atravessar: [() => margem({ reliquias: ['prumo', 'juros'] }), '#premiov [data-a=cruza]', '#premiov .rel'], 'aceitar no Baú': [() => { const S = nasMinas('bau'); M.entra(S, 'bau'); S.relics = [{ id: 'prumo', x: 0 }]; return S; }, '#premiov [data-a=pega]', '#premiov .rel'], 'sair da loja': [naLoja, '[data-s=next]', '#shopv .rel'] };
  for (const nome in casos) { const [S, sai, rel] = casos[nome]; await P.jogo({ ...base, partida: S(), farol: acesa() }); if (/ponte|atravessar/.test(nome)) { await onde(P, 'mapa'); await dorme(250); await P.toca('.rota.ponte'); } await P.espera('document.querySelector("' + rel + '")', nome); await dorme(900); if (/atravessar|Baú/.test(nome)) { await P.toca('#premiov .card'); await dorme(420); } const moedas = (await estado(P)).coins;
    await P.js((b, r) => { document.querySelector(b).click(); setTimeout(() => { const e = document.querySelector(r); if (e) e.click(); }, 60); }, sai, rel); await dorme(1100); igual([await cartao(P), await P.js('gameDebug.mapa().on && document.getElementById("shopv").hidden')], ['', true], nome); igual((await estado(P)).coins, moedas, nome); }
});
t('erro 4: na loja e no meio da fase, vender continua igual', async P => {
  await P.jogo({ ...base, partida: naLoja() }); await onde(P, 'loja'); await dorme(900); let antes = await estado(P); await P.toca('#shopv .rel'); await P.toca('#tip [data-sell]'); await dorme(500); let S = await estado(P); igual([S.coins, S.relics.map(r => r.id)], [antes.coins + 2, ['juros']]); assert.match(await texto(P, '#shopv .say'), /Vendido/);
  const T = nova(); M.entra(T, 'primeira'); T.relics = [{ id: 'prumo', x: 0 }]; await P.jogo({ ...base, partida: T }); await onde(P, 'reflexao'); await dorme(200); antes = await estado(P); await P.toca('#relics .rel'); await P.toca('#tip [data-sell]'); await dorme(400); S = await estado(P); igual([S.coins, S.relics.length, S.status], [antes.coins + 2, 0, 'play']); await P.recarrega(); await onde(P, 'reflexao'); igual((await estado(P)).coins, antes.coins + 2);
});

// ---------- Regressão: a mesma aventura aberta em duas abas ----------
// uma segunda aba no mesmo aparelho, já com a aventura carregada
async function outraAba(P, nav, lugar = 'mapa') { const Q = await nav.pagina({ junto: P }); await Q.vai('/'); await onde(Q, lugar); await dorme(450); return Q; }
// faz alguma coisa numa aba que ficou pra trás e espera a página se atualizar
async function seAtualiza(P, faz) { await P.js('window.__antes = 1'); await faz(); await P.espera('!window.__antes && window.gameDebug && document.readyState === "complete"', 'a aba se atualizar', 8000); await dorme(250); }
const resumo = S => S && [M.aqui(S), S.status, S.relics.map(r => r.id), S.piecesTotal, S.score];
for (const [como, sai] of [['fechar', Q => Q.fecha()], ['sair da página', Q => Q.vai('/vazia')], ['só esconder', Q => Q.js(() => { Object.defineProperty(document, 'hidden', { value: true }); document.dispatchEvent(new Event('visibilitychange')); })]]) t('erro 5: ' + como + ' uma aba esquecida não desfaz o que foi jogado na outra', async (P, nav) => {
  await naPonte(P, { farol: presenteada() }); await atravessa(P); await onde(P, 'mapa', 9000); await dorme(400); const Q = await outraAba(P, nav); let R = null; try {
    igual(M.aqui(await estado(Q)), 'ponte'); await P.toca('.rota[data-id=normal2]'); await P.toca(botao('Seguir')); await onde(P, 'reflexao', 9000); await dorme(300); const fase = resumo(await P.guardado('partida')); igual(fase.slice(0, 2), ['normal2', 'play']); await sai(Q); await dorme(500); igual(resumo(await P.guardado('partida')), fase, 'o que estava guardado');
    R = await nav.pagina({ junto: P }); await R.vai('/'); await onde(R, 'reflexao'); igual(resumo(await estado(R)), fase, 'o que volta ao abrir de novo');
  } finally { if (R) await R.fecha(); if (como !== 'fechar') await Q.fecha(); }
});
t('erro 5: voltar pra aba que ficou pra trás mostra a aventura como está, e o toque não vale como jogada', async (P, nav) => {
  await noMapa(P, margem(), acesa()); const Q = await outraAba(P, nav); try {
    await P.toca('.rota.loja'); await P.toca(botao('Seguir')); await onde(P, 'loja'); await dorme(300); await seAtualiza(Q, () => Q.toca('.rota.ponte')); await onde(Q, 'loja'); igual(M.aqui(await estado(Q)), 'loja2'); await dorme(900); await Q.toca('[data-s=next]'); await onde(Q, 'mapa', 6000); const S = await estado(Q);
    await seAtualiza(P, () => P.js('window.dispatchEvent(new Event("focus"))')); await onde(P, 'mapa'); igual(resumo(await estado(P)), resumo(S)); igual(M.livres(await estado(P)), ['normal2', 'elite2']);
  } finally { await Q.fecha(); }
});
t('erro 5: a aventura que acabou numa aba não volta pela outra, e a tela inicial aberta não apaga a que começou', async (P, nav) => {
  const S = nova(); M.entra(S, 'primeira'); quase(S); S.left = 0; S.score = 10; await P.jogo({ ...base, partida: S, record: { normal: 90000 }, broches: CHEIO }); await onde(P, 'reflexao'); const Q = await outraAba(P, nav, 'reflexao'); await joga(P); await P.espera('document.querySelector("#card .qa") && !document.getElementById("modal").hidden', 'perder'); igual(await P.guardado('partida'), null); await Q.fecha(); await dorme(400); igual(await P.guardado('partida'), null, 'perdeu, está perdida');
  await P.recarrega(); await P.espera('window.gameDebug && !document.getElementById("modal").hidden', 'a tela inicial'); const R = await nav.pagina({ junto: P }); await R.vai('/vazia'); await R.js(S => localStorage.setItem('minas-do-eco-2-partida', JSON.stringify(S)), nova({ marca: 'm5' })); await R.vai('/'); await onde(R, 'mapa'); await dorme(300); await P.vai('/vazia'); await dorme(400); igual((await R.guardado('partida')).marca, 'm5'); await R.fecha();
});
t('erro 5: uma segunda aba que só olhou não atrapalha a primeira', async (P, nav) => {
  await noMapa(P, margem(), acesa()); await P.js('window.__fica = 1'); const Q = await outraAba(P, nav); await Q.toca('[data-no=normal]').catch(() => {}); await Q.fecha(); await dorme(400); await P.js('window.dispatchEvent(new Event("focus"))'); await P.toca('.rota.loja'); await P.toca(botao('Seguir')); await onde(P, 'loja'); await dorme(1000); await P.toca('[data-s=next]'); await onde(P, 'mapa', 6000); igual(await P.js('window.__fica'), 1, 'nenhuma recarga no caminho'); igual(M.livres(await P.guardado('partida')), ['normal2', 'elite2']);
});

// ---------- O presente do Farol ----------
const naPonteDePresente = (P, o = {}) => naPonte(P, { farol: presenteada(), ...o });
t('presente: do último bloco, numa derrota, até a travessia dourada', async P => {
  await perde(P, 58, 9, { broches: CHEIO, ...semDica('presente') }); await P.espera('/Algo mudou/.test(document.querySelector(".tfim").innerText)', 'a notícia', 4000); assert.ok(!/grátis|travessia/i.test(await texto(P, '#card')), 'o cartão não estraga a surpresa'); await P.toca('#card .acts .main'); await P.espera('Jogo.onde() === "broches"', 'os broches', 5000); await dorme(900); await P.toca(['#brochev button', 'Partir']);
  await P.espera('gameDebug.mapa().obra.cena === "luz"', 'a revelação', 12000); igual((await obra(P)).presente, false, 'a cena é a de sempre'); await dorme(650); await P.toca({ x: 200, y: 300 }); await P.espera('!document.getElementById("coach").hidden', 'a fala do Bob', 5000); assert.match(await texto(P, '#cbox'), /Você ergueu o Farol! A primeira travessia da ponte é por conta dele/); await dorme(600); await P.toca({ x: 100, y: 200 }); await onde(P, 'mapa'); igual((await obra(P)).presente, true); await dorme(200); await P.toca('[data-no=obra]'); await diz(P, 'A primeira travessia da ponte é por conta dele');
  const d = await P.guardado('farol'); await noMapa(P, margem({ mais: { marca: 'm2' } }), d, semDica('presente', 'ponte')); await dorme(300); igual(await P.js('document.getElementById("coach").hidden'), true, 'na beira, quem avisa é o selo'); await diz(P, 'Primeira travessia grátis. Depois, 6 peças.'); assert.ok(!/A ponte leva/.test(await painel(P))); await P.toca('.rota.ponte'); await dorme(700); assert.match(await texto(P, '#premiov .preco'), /Recompensa do Farol Primeira travessia grátis! Você mantém todas as peças\. Normal 21 Elite 13$/); await carta(P, 1); await solto(P); igual(await texto(P, acao('cruza')), 'Atravessar grátis');
  await P.toca(acao('cruza')); await P.espera('gameDebug.mapa().obra.douradas > 2', 'as tábuas de luz', 5000); let S = await estado(P); igual([S.relics.length, S.mapa.deve, (await torre(P)).usou], [1, undefined, 'm2'], 'pago e guardado antes da animação'); await onde(P, 'mapa', 9000); await diz(P, 'Escolha a rota'); igual(await P.js('["normal2", "elite2"].map(id => document.querySelector(".rota[data-id=" + id + "] em").textContent)'), ['21 peças', '13 peças']); await P.toca('.rota[data-id=elite2]'); await P.toca(botao('Seguir')); await onde(P, 'reflexao', 9000); igual((await estado(P)).piecesTotal, 13);
  await noMapa(P, margem({ mais: { marca: 'm3' } }), await P.guardado('farol'), semDica('ponte')).catch(() => {}); await P.espera('!document.getElementById("coach").hidden', 'o preço explicado na segunda vez', 5000); assert.match(await texto(P, '#cbox'), /leva 6 peças/); await dorme(600); await P.toca({ x: 100, y: 200 }); await diz(P, 'A ponte leva 6 peças da próxima fase');
});
t('presente: olhar, escolher, voltar, recarregar, rever a luz, ir à loja e perder não gastam', async P => {
  await naPonteDePresente(P, { reliquias: CHEIA }); const antes = await estado(P); await carta(P, 1); await dorme(340); await P.toca('#premiov .minhas .rel'); await solto(P); await P.toca(acao('fecha')); await onde(P, 'mapa'); igual(await estado(P), antes); await P.recarrega(); await onde(P, 'mapa'); await dorme(250); await diz(P, 'Primeira travessia grátis'); igual((await torre(P)).usou, '');
  await P.toca('.rota.loja'); await P.toca(botao('Seguir')); await onde(P, 'loja'); igual((await torre(P)).usou, ''); const d = await P.guardado('farol'); await noMapa(P, nova({ luz: 1, marca: 'm2' }), d); await P.toca('[data-no=obra]'); await dorme(300); await P.toca(botao('Rever a luz')); await P.espera('gameDebug.mapa().obra.cena === "luz"', 'rever'); await dorme(650); await P.toca({ x: 190, y: 300 }); await onde(P, 'mapa'); igual((await torre(P)).usou, '');
  const S = nova({ luz: 1, marca: 'm3' }); M.entra(S, 'primeira'); quase(S); S.left = 0; S.score = 10; await P.jogo({ ...base, partida: S, farol: d, record: { normal: 90000 }, broches: CHEIO }); await joga(P); await P.espera('document.querySelector("#card .qa") && !document.getElementById("modal").hidden', 'perder'); igual(await frase(P), 'Sua travessia grátis te espera!'); igual((await torre(P)).usou, ''); await P.toca(['#card .acts button', 'Repetir esta']); await P.espera('Jogo.onde() === "broches" || gameDebug.mapa().on', 'repetir', 6000); if (await P.js('Jogo.onde() === "broches"')) { await dorme(900); await P.toca(['#brochev button', 'Partir']); } await onde(P, 'mapa', 12000); igual((await estado(P)).presente, 1, 'continua valendo');
});
t('presente: depois de usado, nova aventura, repetir e rever a luz não devolvem', async P => {
  await naPonteDePresente(P); await atravessa(P); await onde(P, 'mapa', 9000); const d = await P.guardado('farol'); igual(F.obraDe(d).usou, 'm1'); await noMapa(P, nova({ luz: 1, marca: 'm2' }), d); igual([(await estado(P)).presente, (await obra(P)).presente], [undefined, false]); await P.toca('[data-no=obra]'); await diz(P, 'A luz dele alcança a ponte'); await dorme(300); await P.toca(botao('Rever a luz')); await P.espera('gameDebug.mapa().obra.cena === "luz"', 'rever'); await dorme(650); await P.toca({ x: 190, y: 300 }); await onde(P, 'mapa'); igual((await torre(P)).usou, 'm1');
  await naPonte(P, { farol: d, mais: { marca: 'm7' } }); assert.match(await texto(P, '#premiov .preco'), /A ponte leva 6 peças/, 'nem numa aventura igual à outra'); igual(await P.js('document.querySelector("#premiov .gratis")'), null);
});
t('presente: três toques seguidos e recarregar na mesma hora atravessam uma vez só', async P => {
  await naPonteDePresente(P); await carta(P, 0); await solto(P); await P.toca(acao('cruza'), 3); await P.espera('gameDebug.estado().relics.length === 1', 'receber'); await P.recarrega(); await onde(P, 'mapa'); await dorme(200); let S = await estado(P); igual([S.relics.length, S.mapa.deve, M.aqui(S), S.mapa.trilha.filter(x => x === 'ponte').length, (await torre(P)).usou], [1, undefined, 'ponte', 1, 'm1']); await P.recarrega(); await onde(P, 'mapa'); igual((await estado(P)).relics.length, 1); igual((await obra(P)).presente, false);
});
t('presente: a mesma aventura em duas abas atravessa uma vez só, e a aba velha não desfaz isso', async (P, nav) => {
  await naPonteDePresente(P); await carta(P, 0); await solto(P); const Q = await outraAba(P, nav); try {
    await Q.toca('.rota.ponte'); await dorme(700); await Q.toca('#premiov .card:nth-child(2)'); await solto(Q); const id = await Q.js('document.querySelector("#premiov .card.sel").dataset.p'); await Q.toca(acao('cruza')); await onde(Q, 'mapa', 9000); igual(await texto(P, acao('cruza')), 'Atravessar grátis', 'a primeira ainda mostra o de antes');
    await seAtualiza(P, () => P.toca(acao('cruza'))); await onde(P, 'mapa'); for (const X of [P, Q]) { const S = await estado(X); igual([S.relics.map(r => r.id), S.mapa.deve, M.aqui(S)], [[id], undefined, 'ponte']); } igual((await torre(P)).usou, 'm1'); igual((await P.guardado('partida')).relics.length, 1);
  } finally { await Q.fecha(); }
});
t('presente: se ele for usado com a tela da ponte aberta, o preço novo aparece e a pessoa decide de novo', async (P, nav) => {
  await naPonteDePresente(P); await carta(P, 0); await solto(P); const Q = await nav.pagina({ junto: P }); try {
    await Q.vai('/vazia'); await Q.js(() => { const k = 'minas-do-eco-2-farol', d = JSON.parse(localStorage.getItem(k)); d.obras.farol.usou = 'outra'; localStorage.setItem(k, JSON.stringify(d)); }); await P.espera('/já foi usada/.test(document.querySelector("#premiov .say").innerText)', 'avisar', 5000);
    let S = await estado(P); igual([S.relics.length, M.aqui(S), await P.js('document.getElementById("premiov").hidden')], [0, 'normal', false], 'nada foi cobrado'); assert.match(await texto(P, '#premiov .say'), /já foi usada.*6 peças/); assert.match(await texto(P, '#premiov .preco'), /21 → 15/); await solto(P); await P.toca(acao('cruza')); await onde(P, 'mapa', 9000); S = await estado(P); igual([S.relics.length, S.mapa.deve], [1, 6]);
  } finally { await Q.fecha(); }
});
t('presente: com os cinco espaços cheios, quem sai sai de vez, e nenhuma peça é cobrada', async P => {
  await naPonteDePresente(P, { reliquias: CHEIA }); const id = M.daPonte(await estado(P))[2]; await carta(P, 2); await dorme(100); igual(await texto(P, acao('cruza')), 'Escolha quem sai'); await P.toca('#premiov .minhas .rel:nth-child(5)'); await solto(P); assert.match(await texto(P, '#premiov .quemSai'), /^Sai de vez Colecionador.*Entra/); assert.match(await texto(P, '#premiov .say'), /Colecionador vai embora de vez/); await P.toca(acao('cruza')); await onde(P, 'mapa', 9000); const S = await estado(P); igual(S.relics.map(r => r.id).sort(), [...CHEIA.slice(0, 4), id].sort()); igual([S.mapa.deve, S.coins], [undefined, 8]);
});
t('presente: o leitor de tela ouve o ganho, e nenhuma perda de peças', async P => {
  await naPonteDePresente(P, { reliquias: CHEIA }); await carta(P, 1); await dorme(120); await P.toca('#premiov .minhas .rel:nth-child(3)'); await dorme(120); const l = (await P.leitor()).map(n => n.nome), S = await estado(P), nome = C.RELICS[M.daPonte(S)[1]].name; igual(l.filter(n => /menos peças|leva 6|custa|custar|de 21 para|de 13 para/i.test(n)), []);
  assert.ok(l.includes('Atravessar grátis e levar ' + nome + '. Recompensa do Farol. Juros altos sai de vez.'), l.filter(n => /Atravessar/.test(n)).join()); assert.ok(l.some(n => /Primeira travessia grátis, recompensa do Farol\. Você mantém todas as peças\. Na próxima fase: Normal: 21 peças\. Elite: 13 peças\./.test(n))); assert.ok(l.some(n => n.startsWith(nome + ',') && /Primeira travessia grátis/.test(n)));
});
for (const [l, a] of [...TAMANHOS, [844, 390]]) t('presente: cabe inteiro em ' + l + '×' + a + ', do começo à troca', async P => {
  for (const [reliquias, toques] of [[[], ['nada', 'uma']], [CHEIA, ['nada', 'uma', 'troca']]]) { await naPonteDePresente(P, { seed: COMPRIDA, reliquias }); for (const passo of toques) { if (passo === 'uma') { const i = await P.js('[...document.querySelectorAll("#premiov .nm")].map(e => e.textContent.length).reduce((m, n, i, l) => n > l[m] ? i : m, 0)'); await carta(P, i); } if (passo === 'troca') await P.toca('#premiov .minhas .rel:nth-child(5)'); await dorme(380); igual(await P.js(cortes), [], (reliquias.length ? 'cinco relíquias, ' : 'sem relíquias, ') + passo); } }
}, { l, a });
t('presente: um toque encurta a travessia, e quem reduz o movimento recebe a mesma coisa', async P => {
  await naPonteDePresente(P); await carta(P, 0); await solto(P); await P.toca(acao('cruza')); await P.espera('gameDebug.mapa().obra.cena === "ponte"', 'a travessia'); await dorme(300); const t0 = Date.now(); await P.toca({ x: 200, y: 300 }); await onde(P, 'mapa', 3000); assert.ok(Date.now() - t0 < 1500, 'encurtou'); igual((await obra(P)).noite, 0); await P.calmo(true); await naPonteDePresente(P); await atravessa(P); await onde(P, 'mapa', 2500); const S = await estado(P); igual([S.relics.length, S.mapa.deve, (await torre(P)).usou], [1, undefined, 'm1']); igual((await obra(P)).noite, 0);
});

for (const [l, a] of TAMANHOS) t('troca: em ' + l + '×' + a + ', dá pra ver que o exemplo vai render menos', async P => {
  for (const farol of [acesa(), presenteada()]) { await naPonte(P, { reliquias: CHEIA, farol }); const i = M.daPonte(await estado(P)).indexOf('avarento'); await carta(P, i); await dorme(340); await P.toca('#premiov .minhas .rel:nth-child(2)'); await dorme(340); assert.match(await texto(P, '#premiov .quemSai'), /^Sai de vez Pedreiro.*Entra.*Avarento/); igual(await P.js(cortes), []);
    igual(await P.js(() => [...document.querySelectorAll('#premiov .exd')].filter(e => e.offsetWidth).map(e => { const r = e.getBoundingClientRect(); return [e.textContent, e.classList.contains('neg'), r.top > 0 && r.bottom < innerHeight && r.right < innerWidth]; })), [['−29%', true, true]], 'uma vez só, em vermelho e na tela'); }
  assert.ok((await P.leitor()).some(n => /menos 29 por cento/.test(n.nome) || n.nome === '−29%'), 'o leitor de tela também ouve');
}, { l, a });

// ---------- A ponte com segurança ----------
t('ponte: olhar, escolher, mudar de ideia e voltar não gasta nada', async P => {
  await naPonte(P, { reliquias: CHEIA }); const antes = await estado(P); await carta(P, 0); await dorme(340); await carta(P, 2); await dorme(340); igual(await P.js('document.querySelector("#premiov [data-a=cruza]").disabled'), true, 'falta dizer quem sai'); await P.toca('#premiov .minhas .rel:nth-child(2)'); await dorme(340); await P.toca('#premiov .minhas .rel:nth-child(4)'); await solto(P);
  igual(await P.js('[...document.querySelectorAll("#premiov .preco div span")].map(e => e.innerText.replace(/\\s+/g, " ").trim())'), ['Normal 21 → 15', 'Elite 13 → 7']); assert.match(await P.js('document.querySelector("#premiov .quemSai").innerText.replace(/\\s+/g, " ")'), /^Sai de vez Fôlego/); await P.toca(acao('fecha')); await onde(P, 'mapa'); igual(await estado(P), antes); await P.recarrega(); await onde(P, 'mapa'); igual((await estado(P)).relics, antes.relics);
});
t('ponte: com cinco relíquias, sai só a que a pessoa escolheu', async P => {
  await naPonte(P, { reliquias: CHEIA }); const id = M.daPonte(await estado(P))[1]; await carta(P, 1); await dorme(100); await P.toca('#premiov .minhas .rel:nth-child(4)'); await solto(P); await P.toca(acao('cruza')); await onde(P, 'mapa', 9000); const S = await estado(P); igual(S.relics.map(r => r.id).sort(), [...CHEIA.filter(x => x !== 'folego'), id].sort()); igual([S.mapa.deve, S.coins, M.aqui(S)], [6, 8, 'ponte']);
});
t('ponte: toque duplo escolhe uma vez, não confirma sem querer e não paga duas vezes', async P => {
  await naPonte(P); await P.js(() => { document.getElementById('premiov').addEventListener('click', () => { const t = performance.now(); while (window.__lento && performance.now() - t < 400); }); window.__lento = 1; }); await P.toca('#premiov .card', 2); await dorme(700); igual(await P.js('document.querySelectorAll("#premiov .card.sel").length'), 1, 'dois toques na carta deixam ela escolhida, até num aparelho lento'); await P.js('window.__lento = 0'); await carta(P, 0); await dorme(500); await carta(P, 0); const { x, y } = await P.ponto(acao('fecha')); await P.toca({ x, y: y - 2 }); await dorme(60); igual((await estado(P)).mapa.deve, undefined); if (await P.js('document.getElementById("premiov").hidden')) throw new Error('fechou com a barra travada');
  await solto(P); await P.toca(acao('cruza'), 3); await onde(P, 'mapa', 9000); const S = await estado(P); igual([S.relics.length, S.mapa.deve, S.mapa.trilha.filter(n => n === 'ponte').length], [1, 6, 1]);
});
t('ponte: recarregar logo depois de atravessar volta do outro lado, sem pagar de novo', async P => {
  await naPonte(P); await atravessa(P, 2); await P.espera('gameDebug.estado().mapa.deve === 6', 'pagar'); await P.recarrega(); await onde(P, 'mapa'); let S = await estado(P); igual([S.relics.length, S.mapa.deve, M.aqui(S)], [1, 6, 'ponte']); const o = await obra(P); igual([o.aberto, o.tabuas, o.cena], [true, 0, null]); await P.recarrega(); await onde(P, 'mapa'); igual((await estado(P)).mapa.deve, 6); igual(await P.js('document.getElementById("premiov").hidden'), true);
});

t('Forja e Baú, que usam o mesmo lugar da tela, continuam de graça e entregando', async P => {
  for (const [id, reliquias] of [['forja', []], ['bau', []], ['bau', CHEIA]]) {
    const S = nasMinas(id); S.relics = reliquias.map(id => ({ id, x: 0 })); M.entra(S, id); await P.jogo({ ...base, partida: S, farol: acesa() }); await P.espera('document.querySelector("#premiov .card") && !document.getElementById("premiov").hidden', 'abrir: ' + id); await dorme(700); igual(await P.js('document.getElementById("premiov").className.includes("daPonte") || document.getElementById("mapav").inert'), false); const antes = await estado(P);
    if (id === 'bau') assert.ok((await P.leitor()).some(n => n.papel === 'button' && /, de graça$/.test(n.nome)), 'no Baú é de graça mesmo'); await P.toca('#premiov .card'); await dorme(450); if (reliquias.length) { await P.toca('#premiov .minhas .rel:nth-child(2)'); await dorme(450); } await P.toca('#premiov .sbar button.main'); await onde(P, 'mapa', 9000); const T = await estado(P);
    if (id === 'forja') assert.equal(Object.values(T.levels).reduce((a, b) => a + b), Object.values(antes.levels).reduce((a, b) => a + b) + 1); else { assert.equal(T.relics.length, reliquias.length || 1); assert.ok(!reliquias.length || !T.relics.some(r => r.id === 'pedreiro')); } igual([T.mapa.deve, T.coins], [undefined, antes.coins]);
  }
});

// ---------- A torre no fim da aventura ----------
t('fim: a derrota conta os blocos e mostra onde a torre está', async P => { await perde(P, 29, 14); igual(await frase(P), '+14 blocos · Torre 29/64'); await P.espera('/43\\/64/.test(document.querySelector(".tfim").innerText) && !document.querySelector(".tfim.contando")', 'chegar em 43', 4000); igual(await frase(P), '+14 blocos · Torre 43/64'); igual(F.obraDe(await P.guardado('farol')).blocos.length, 43); });
t('fim: perto do fim, a frase diz quanto falta', async P => { await perde(P, 54, 6); await P.espera('/Faltam só 4!/.test(document.querySelector(".tfim").innerText)', 'dizer quanto falta', 4000); igual(await frase(P), '+6 blocos · Faltam só 4!'); });
t('fim: o último bloco veio numa derrota, e a próxima aventura acende a luz', async P => {
  await perde(P, 58, 9); await P.espera('/Algo mudou no Vale/.test(document.querySelector(".tfim").innerText)', 'a notícia', 4000); igual(await P.js('/farol/i.test(document.getElementById("card").innerText)'), false, 'não conta o que é'); let o = F.obraDe(await P.guardado('farol')); igual([o.blocos.length, !!o.fim, o.luz], [64, true, false]);
  await P.toca('#card .acts .main'); await P.espera('Jogo.onde() === "broches" || gameDebug.mapa().on', 'sair do cartão'); if (await P.js('Jogo.onde() === "broches"')) { await dorme(1200); await P.toca({ x: 195, y: 420 }); await dorme(1200); await P.toca(['#brochev button', 'Partir']); }   // ganhou o Poupador: prende na mochila e parte
  await P.espera('gameDebug.mapa().obra.cena === "luz"', 'a revelação', 12000); await P.espera('/história/.test(document.querySelector(".mlegenda").innerText)', 'a fala do Bob', 9000); await onde(P, 'mapa', 12000); o = F.obraDe(await P.guardado('farol')); igual([o.vistos, o.luz], [64, true]); const S = await estado(P); igual(S.luz, 1); igual(M.existe(S, 'ponte'), true);
});
t('fim: tocar em Nova aventura no meio da contagem não atrapalha', async P => { await perde(P, 10, 24, { broches: null }); await P.espera('document.querySelector(".tfim.contando")', 'contar'); await P.toca('#card .acts .main'); await P.espera('document.getElementById("modal").hidden || Jogo.onde() === "broches"', 'sair do cartão', 5000); igual(F.obraDe(await P.guardado('farol')).blocos.length, 34); });
for (const [l, a] of TAMANHOS) t('fim: a frase cabe numa linha, com o botão à vista, em ' + l + '×' + a, async P => {
  await perde(P, 50, 14); await P.espera('/Algo mudou/.test(document.querySelector(".tfim").innerText)', 'a notícia', 4000); await dorme(500); igual(await P.js(() => { const t = document.querySelector('.tfim').getBoundingClientRect(), c = document.getElementById('card').getBoundingClientRect(), b = document.querySelector('#card .acts .main').getBoundingClientRect(); return [t.height < 26, t.left >= c.left && t.right <= c.right, b.bottom <= innerHeight && b.height >= 44]; }), [true, true, true]);
}, { l, a });

// ---------- A obra no mapa ----------
t('obra: vários andares de uma vez, e dá pra jogar antes de ela acabar', async P => {
  await P.jogo({ ...base, partida: nova(), farol: F.amostra(48, { vistos: 10 }) }); await P.espera('gameDebug.mapa().obra.cena === "obra"', 'começar'); const t0 = Date.now(); await P.toca(botao('Jogar')); await onde(P, 'reflexao', 6000); igual(F.obraDe(await P.guardado('farol')).vistos, 48); await P.recarrega(); await onde(P, 'reflexao'); igual(F.obraDe(await P.guardado('farol')).blocos.length, 48); assert.ok(Date.now() - t0 < 15000);
});
t('obra: quatro andares se fecham em menos de três segundos e deixam o total, não sobras', async P => {
  await P.jogo({ ...base, partida: nova(), farol: F.amostra(48, { vistos: 10 }) }); await P.espera('gameDebug.mapa().obra.cena === "obra"', 'começar'); const t0 = Date.now(); await P.espera('gameDebug.mapa().obra.cena === null', 'acabar', 6000); const ms = Date.now() - t0; assert.ok(ms < 3000, ms + ' ms'); await dorme(300); let o = await obra(P); igual([o.n, o.mais, o.brilhos], [48, '48/64', 0]);
  await P.toca(botao('Jogar')); await onde(P, 'reflexao', 6000); await P.js('document.querySelector("#hand")'); await P.recarrega(); await onde(P, 'reflexao'); await dorme(100); o = await obra(P); igual([o.mais, o.brilhos], ['', 0]);
});
t('obra: recarregar no meio não perde nem repete bloco', async P => {
  await P.jogo({ ...base, partida: nova(), farol: F.amostra(35, { vistos: 21 }) }); for (let i = 0; i < 2; i++) { await P.espera('(o => o.cena === "obra" && o.n > 23 && o.n < 35)(gameDebug.mapa().obra)', 'o meio da obra', 6000); igual(F.obraDe(await P.guardado('farol')).vistos, 21, 'só conta como visto no fim'); await P.recarrega(); }
  await P.espera('(o => o.cena === null && o.n === 35)(gameDebug.mapa().obra)', 'terminar', 6000); await dorme(120); const o = F.obraDe(await P.guardado('farol')); igual([o.blocos, o.vistos], [F.obraDe(F.amostra(35)).blocos, 35]); await P.recarrega(); await onde(P, 'mapa'); await dorme(400); igual((await obra(P)).cena, null, 'vista, não repete');
});
t('luz: recarregar durante a revelação faz ela voltar; vista até o fim, não repete', async P => {
  await P.jogo({ ...base, partida: nova({ luz: 1 }), farol: F.amostra(64, { vistos: 58 }) }); for (let i = 0; i < 2; i++) { await P.espera('gameDebug.mapa().obra.cena === "luz"', 'a revelação', 9000); await dorme(900); igual(F.obraDe(await P.guardado('farol')).luz, false); await P.recarrega(); }
  await P.espera('gameDebug.mapa().obra.cena === "luz"', 'a revelação', 9000); await dorme(600); const t0 = Date.now(); await P.toca({ x: 200, y: 300 }); await onde(P, 'mapa', 3000); assert.ok(Date.now() - t0 < 1500, 'um toque termina a cena'); igual(F.obraDe(await P.guardado('farol')).luz, true); igual((await obra(P)).vista, true); await P.recarrega(); await onde(P, 'mapa'); await dorme(500); igual((await obra(P)).cena, null);
});
t('luz: enquanto ela toca, nada da obra disputa a atenção', async P => { await P.jogo({ ...base, partida: nova({ luz: 1 }), farol: F.amostra(64, { vistos: 56 }) }); await P.espera('gameDebug.mapa().obra.cena === "luz"', 'a revelação', 9000); const o = await obra(P); igual([o.brilhos, o.voando, o.numero], [0, 0, 0]); });

// ---------- Movimento reduzido ----------
t('calmo: a torre cresce na hora, a frase já vem com o total e a ponte funciona igual', async P => {
  await P.jogo({ ...base, partida: nova(), farol: F.amostra(43, { vistos: 29 }) }); await onde(P, 'mapa'); await P.espera('gameDebug.mapa().obra.mais === "+14"', 'o número', 3000); let o = await obra(P); igual([o.n, o.voando, o.brilhos], [43, 0, 0]); await P.espera('gameDebug.mapa().obra.mais === "43/64"', 'o total', 4000); await P.espera('gameDebug.mapa().obra.numero === 0', 'o número sumir', 5000);
  await naPonte(P); await atravessa(P); await onde(P, 'mapa', 3000); igual((await estado(P)).mapa.deve, 6); await diz(P, 'Já sem as 6 peças da ponte'); await perde(P, 29, 14); igual(await frase(P), '+14 blocos · Torre 43/64');
}, { calmo: true });
t('calmo: a revelação fica parada até a pessoa tocar', async P => { await P.jogo({ ...base, partida: nova({ luz: 1 }), farol: F.amostra(64, { vistos: 58 }) }); await P.espera('gameDebug.mapa().obra.cena === "luz"', 'a cena'); igual((await obra(P)).numero, 0); assert.match(await P.js('document.querySelector(".mlegenda").innerText'), /história/); await dorme(700); await P.toca({ x: 200, y: 300 }); await onde(P, 'mapa', 3000); igual(F.obraDe(await P.guardado('farol')).luz, true); }, { calmo: true });

// ---------- Vibração ----------
for (const vib of [true, false]) t('vibração: ' + (vib ? 'um toque leve por andar, com ela ligada' : 'desligada, nada vibra'), async P => {
  await P.vai('/vazia'); await P.antes('Object.defineProperty(navigator, "vibrate", { value: v => { (window.__vib = window.__vib || []).push(v); return true; } })'); await P.jogo({ ...base, settings: { ...base.settings, vib }, partida: nova(), farol: F.amostra(32, { vistos: 15 }) }); await P.espera('gameDebug.mapa().obra.cena === "obra"', 'começar'); await P.espera('gameDebug.mapa().obra.cena === null', 'acabar', 6000); await dorme(400);
  const l = (await P.js('window.__vib || []')).flat(); if (!vib) return igual(l, []); assert.ok(l.length > 2 && l.every(ms => ms <= 60), JSON.stringify(l));
});

// ---------- Laboratório ----------
t('laboratório: nenhum atalho do Farol encosta na aventura nem na torre de verdade', async P => {
  const minha = vence(nova({ luz: 1, obra: '0123012' }), 'primeira'); await noMapa(P, minha, F.amostra(21)); await dorme(200); const foto = () => P.js(() => ['partida', 'farol', 'record', 'broches'].map(k => { const o = JSON.parse(localStorage.getItem('minas-do-eco-2-' + k)); if (o) delete o.lab; return JSON.stringify(o); })), antes = await foto();
  const atalhos = () => P.js(() => { Lab.abre('exp'); const r = document.getElementById('lab').shadowRoot, l = [...r.querySelectorAll('.doFarol .torres button,.doFarol .acoes button')].filter(b => !b.disabled); window.__atalhos = l; return l.map(b => b.textContent); }), nomes = await atalhos(); assert.ok(nomes.length >= 19, nomes.join(' | '));
  for (let i = 0; i < nomes.length; i++) { if (i) await atalhos(); await P.js(n => { window.__era = (gameDebug.estado().lab || {}).id; __atalhos.find(b => b.textContent === n).click(); }, nomes[i]); await P.espera('(S => S.lab && S.lab.id !== __era && S.lab.cfg.id === "farol" && (gameDebug.mapa().on || Jogo.onde() === "reflexao") && !document.querySelector(".mcortina"))(gameDebug.estado())', nomes[i], 9000); igual(await foto(), antes, nomes[i]); }
  await onde(P, 'mapa', 12000); await dorme(300); await P.toca('.rota.ponte'); await P.espera('!document.getElementById("premiov").hidden', 'a ponte do laboratório'); await dorme(420); await carta(P, 0); await dorme(80); await P.toca('#premiov .minhas .rel'); await solto(P); await P.toca(acao('cruza')); await onde(P, 'mapa', 9000); igual((await estado(P)).mapa.deve, 6); igual(await foto(), antes, 'depois de atravessar'); assert.ok(await P.guardado('partida-lab'));
  await P.recarrega(); await P.espera('gameDebug.estado()', 'abrir de novo'); igual(await foto(), antes, 'depois de recarregar');
});

// ==================== Roda tudo ====================
(async () => {
  const quer = (process.argv[2] || '').toLowerCase(), [parte, de] = (process.env.PARTE || '1/1').split('/').map(Number), l = testes.filter(x => x.nome.toLowerCase().includes(quer)).filter((_, i) => i % de === parte - 1), nav = await abre(raiz); if (!nav) return console.log('Pulados: precisa do Edge ou do Chrome nesta máquina (ou do caminho dele em NAVEGADOR) e do Node 22 ou mais novo.');
  let ok = 0, i = 0; const fila = async () => {
    while (i < l.length) {
      const x = l[i++]; let P = null; try { P = await nav.pagina(x.o); await x.f(P, nav); assert.deepEqual(P.erros, [], 'erro no console'); ok++; console.log('  ok  ' + x.nome); }
      catch (e) { process.exitCode = 1; console.log('FALHA ' + x.nome + '\n      ' + String(e.message).split('\n').slice(0, 14).join('\n      ') + (P && P.erros.length ? '\n      console: ' + P.erros[0].split('\n').slice(0, 3).join(' ') : '')); if (P && process.env.FOTOS) await P.foto(path.join(process.env.FOTOS, x.nome.replace(/[^\wÀ-ú]+/g, '-') + '.png')).catch(() => {}); } if (P) await P.fecha();
    }
  }; await Promise.all(Array.from({ length: 6 }, fila)); await nav.fecha(); console.log('\n' + ok + ' passaram' + (process.exitCode ? ', com FALHAS' : ''));
})().catch(e => { console.log(e); process.exit(1); });
