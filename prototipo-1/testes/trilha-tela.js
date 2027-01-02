// node testes/trilha-tela.js [trecho do nome]
// O perfil de teste não emite som nos alto-falantes. A decodificação e a reprodução são as do navegador.
'use strict';
const assert = require('node:assert/strict'), path = require('node:path');
const { abre, dorme } = require('./pagina.js');
const raiz = path.resolve(process.env.JOGO || path.join(__dirname, '..')), pega = f => require(path.join(raiz, f));
const M = pega('mapa/mapa.js'), K = pega('caixa/caixa.js'), { aventura } = pega('testes/perfis.js'), { DICAS, solta } = pega('testes/aventura.js');

// Observa o relógio de cada elemento, inclusive os que não estão na árvore do documento.
// A chamada original e a Promise que ela devolve ficam intactas.
function observa() {
  const faixas = new Set(), falhas = [], play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...args) {
    if (!faixas.has(this)) {
      faixas.add(this);
      this.addEventListener('error', () => falhas.push([this.currentSrc, this.error?.message]));
    }
    return play.apply(this, args);
  };
  window.fimDaFaixa = () => { const a = [...faixas].find(x => !x.paused); a.currentTime = a.duration - 1.9; };
  window.midiaTeste = () => ({
    falhas,
    ativas: [...faixas].filter(a => !a.paused && !a.ended).map(a => ({ src: a.currentSrc, tempo: a.currentTime, pronta: a.readyState >= 2 }))
  });
}

const menu = P => P.espera('window.gameDebug && gameDebug.menu().aberto && !gameDebug.menu().indo && !!gameDebug.menu().cena', 'o menu');
const fase = P => P.espera('gameDebug.estado()?.status === "play" && Jogo.onde() === "reflexao" && !Jogo.ocupado()', 'a fase');
async function abreMenu(P, partida) {
  assert.ok(M.serve(partida), 'partida válida');
  await P.jogo({ partida, tips: DICAS, viagens: '5', settings: { music: true, musicVol: .5, sound: false, reduz: true } });
  await menu(P);
  assert.equal(await P.js('gameDebug.trilha().tocando'), false, 'aguarda a primeira interação');
  assert.deepEqual(await P.js('midiaTeste()'), { ativas: [], falhas: [] });
}
async function tocando(P, cena, anterior = '') {
  const t = await P.espera(`(() => {
    const t = gameDebug.trilha(), a = midiaTeste().ativas;
    return t.cena === ${JSON.stringify(cena)} && t.id === t.cena && t.tocando && !t.silencio && !t.pausada &&
      t.ativas === 1 && a.length === 1 && a[0].pronta && a[0].src !== ${JSON.stringify(anterior)} && { ...t, ...a[0] };
  })()`, 'uma faixa tocando em ' + cena, 10000);
  await dorme(280);
  const a = await P.js('midiaTeste()');
  assert.deepEqual(a.falhas, []);
  assert.equal(a.ativas.length, 1, 'a transição terminou sem som duplicado');
  assert.ok(t.src && t.src === a.ativas[0].src && a.ativas[0].tempo > t.tempo, 'o áudio avança em ' + cena);
  return t;
}
async function silencio(P) {
  await P.espera('gameDebug.trilha().silencio && !gameDebug.trilha().tocando && !midiaTeste().ativas.length', 'a música parar', 5000);
  assert.equal((await P.guardado('settings')).music, false);
}

function mapa() {
  const S = M.deHoje(M.comeca(M.nucleo.newRun({ seed: 39, colorsOn: true, numColors: 4 })));
  K.comeca(S, {}); S.marca = 'trilha-mapa'; return S;
}
// Última peça. Com a fileira quase pronta, vence por um encaixe. Sem ela, perde por falta de peças.
function fim(lugar, ganha = true) {
  const S = aventura({ lugar });
  S.board.fill(-1); S.pid.fill(0);
  S.hand = [{ s: 'm1', c: 1, k: S.caixa.pecas.findIndex(p => p.s === 'm1') }, null, null];
  if (!ganha) { S.left = 0; return S; }
  for (let k = 1; k < 8; k++) { S.board[56 + k] = k % 4; S.pid[56 + k] = 900 + k; }
  S.score = S.target - 1;
  return S;
}
function loja() {
  const S = fim('primeira');
  M.nucleo.place(S, 0, 7, 0); K.escolhe(S, null); S.mapa.travessia = null;
  assert.equal(M.entra(S, 'loja1'), 'loja'); return S;
}

const testes = {
  async 'repetição, pausa e retomada do menu'(P) {
    await abreMenu(P, mapa());
    await P.toca('#mAjustes'); await tocando(P, 'menu');
    await P.js('fimDaFaixa()');
    await P.espera('midiaTeste().ativas.length === 2', 'cruzar o fim e o início do tema');
    const t = await tocando(P, 'menu');
    assert.ok(t.tempo < 5, 'o tema voltou ao início');
    await P.js("window.dispatchEvent(new Event('pagehide'))");
    await P.espera('gameDebug.trilha().pausada && !midiaTeste().ativas.length', 'suspender o áudio');
    const antes = await P.js('gameDebug.music().time');
    await dorme(230);
    assert.equal(antes, await P.js('gameDebug.music().time'));
    await P.js("window.dispatchEvent(new Event('pageshow'))");
    assert.ok((await tocando(P, 'menu')).tempo >= antes, 'retomou sem voltar ao início');
  },
  async 'primeiro toque, volume, silêncio, mapa, fase e volta ao menu'(P) {
    await abreMenu(P, mapa());
    await P.toca('#mAjustes');
    assert.equal((await tocando(P, 'menu')).volume, .5);
    await P.toca('.volume i:nth-child(3)');
    await P.espera('gameDebug.trilha().volume === .3', 'ajustar o volume');
    assert.equal((await P.guardado('settings')).musicVol, .3);
    await P.toca('[data-k=music]'); await silencio(P);
    await P.toca('[data-k=music]'); assert.equal((await tocando(P, 'menu')).volume, .3);
    await P.js('history.back()'); await P.espera('!gameDebug.menu().camadas.length', 'fechar ajustes');
    await dorme(300); // o menu bloqueia toques durante a saída do painel
    await P.toca('#mJogar'); await P.espera('Jogo.onde() === "mapa"', 'mapa');
    const caminho = await tocando(P, 'mapa');
    await P.toca('.mpainel button.main'); await fase(P);
    await tocando(P, 'vale', caminho.src);
    await P.toca('#optBtn');
    assert.equal(await P.js('document.getElementById("optMusicVol").value'), '30');
    await P.toca('#optMusic'); await silencio(P);
    await P.toca('#optMusic'); await tocando(P, 'vale');
    await P.toca('#card [data-a=menu]'); await menu(P);
    assert.equal((await tocando(P, 'menu')).volume, .3);
  },
  async 'loja do Bob e saída para o mapa'(P) {
    await abreMenu(P, loja()); await P.toca('#mJogar');
    await P.espera('Jogo.onde() === "loja" && !document.getElementById("shopv").hidden', 'loja');
    const bob = await tocando(P, 'loja');
    await P.espera('document.querySelector("#shopv .sbar:not(.lock) [data-s=next]") !== null', 'botão da loja liberado');
    await P.toca('#shopv [data-s=next]'); await P.espera('Jogo.onde() === "mapa"', 'o mapa após a loja');
    // A música entra junto com o mapa, sem a antiga espera de 1,3 s.
    await P.espera('gameDebug.trilha().id === "mapa" && gameDebug.trilha().ativas === 1', 'transição curta da loja ao mapa', 1000);
    await tocando(P, 'mapa', bob.src);
  },
  async 'regiões e chefes ao continuar aventuras salvas'(P) {
    const regioes = new Set();
    for (const [lugar, cena] of [['primeira', 'vale'], ['chefe', 'chefe'], ['quartzo', 'minas'], ['guardiao', 'chefe'], ['aqueduto', 'cidade'], ['carregador', 'final']]) {
      await abreMenu(P, aventura({ lugar })); await P.toca('#mJogar'); await fase(P);
      const t = await tocando(P, cena);
      if (cena === 'chefe' || cena === 'final') assert.ok(!regioes.has(t.src), 'trilha de chefe em ' + lugar);
      else regioes.add(t.src);
    }
    assert.equal(regioes.size, 3, 'uma trilha diferente por região');
  },
  async 'derrota em silêncio e música de volta ao menu'(P) {
    const S = fim('primeira', false);
    await abreMenu(P, S); await P.toca('#mJogar'); await fase(P); await tocando(P, 'vale');
    await solta(P, S, [0, 7, 0]);
    await P.espera('document.querySelector("#card [data-a=new]")?.offsetWidth', 'a derrota');
    await P.espera('gameDebug.trilha().cena === "derrota" && !gameDebug.trilha().tocando && !midiaTeste().ativas.length', 'a música terminar');
    await P.toca('#card [data-a=menu]'); await menu(P); await tocando(P, 'menu');
  },
  async 'primeira vitória, mistério e placar'(P) {
    const S = fim('carregador');
    await abreMenu(P, S); await P.toca('#mJogar'); await fase(P); await tocando(P, 'final');
    await solta(P, S, [0, 7, 0]);
    // Com movimento reduzido, é o jogador que escolhe quando revelar a sombra.
    await P.espera('document.querySelector("#renascer .prMisterio")?.offsetWidth', 'a primeira vitória', 30000);
    await tocando(P, 'vitoria');
    await P.toca('#renascer .prMisterio');
    await P.espera('gameDebug.trilha().cena === "misterio" && gameDebug.trilha().silencio && !midiaTeste().ativas.length', 'silêncio na sombra');
    await P.toca('#pularRenascer');
    await P.espera('document.getElementById("vicv")?.offsetWidth', 'o placar');
    await tocando(P, 'vitoria');
  }
};

async function roda() {
  const nav = await abre(raiz);
  assert.ok(nav, 'precisa do Edge ou Chrome e de Node 22+');
  const casos = Object.keys(testes).filter(nome => nome.includes(process.argv[2] || ''));
  try {
    assert.ok(casos.length, 'nenhum teste com esse nome');
    for (const nome of casos) {
      const P = await nav.pagina({ menu: true, calmo: true, nitidez: 1 });
      try {
        await P.antes('(' + observa.toString() + ')()');
        await testes[nome](P);
        assert.deepEqual(P.erros, []);
        console.log('OK', nome);
      } catch (e) {
        console.error(nome, P.erros, await P.js('[Jogo.onde(), gameDebug.trilha(), midiaTeste()]').catch(() => null));
        throw e;
      } finally { await P.fecha(); }
    }
  } finally { await nav.fecha(); }
}
roda().catch(e => { console.error(e); process.exitCode = 1; });
