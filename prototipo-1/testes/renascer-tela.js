// node testes/renascer-tela.js [trecho do nome do teste]
// O navegador usa um perfil próprio por teste. FOTOS=pasta guarda a tela de quem falhar.
'use strict';
const path = require('node:path'), assert = require('node:assert/strict'), { abre, dorme } = require('./pagina.js');
const raiz = path.resolve(process.env.JOGO || path.join(__dirname, '..')), pega = f => require(path.join(raiz, f));
const M = pega('mapa/mapa.js'), R = pega('lab/nucleo/regras.js'), Sim = pega('lab/nucleo/simula.js'), A = pega('testes/aventura.js');

// O robô faz a aventura inteira com as regras normais. Capturamos o instante
// anterior à peça decisiva para soltá-la pela interface, sem alterar a meta ou a pontuação.
function fim(diff, i = 4) {
  const C = M.nucleo, coloca = C.place;
  let jogo;
  try {
    C.place = (S, ...j) => {
      const antes = S.boss === 'carregador' && JSON.parse(JSON.stringify(S));
      const ev = coloca(S, ...j);
      if (antes && ev && S.status === 'victory') {
        antes.marca = 'teste-fim-' + diff + i;
        jogo = { antes, j, pontos: S.stats.points, cores: M.linhasDe(ev).at(-1), reliquias: S.relics.map(r => r.id) };
      }
      return ev;
    };
    const partida = Sim.partida({ ...R.AVENTURA[0], diff }, i, 'intermediario');
    assert.ok(partida.venceu && jogo, 'a semente ' + i + ' precisa vencer por encaixe no ' + diff);
  } finally { C.place = coloca; }
  return jogo;
}
const base = { tips: A.DICAS, viagens: '5', settings: { sound: false, music: false } };
const menu = P => P.espera('window.gameDebug && gameDebug.menu().aberto && !gameDebug.menu().indo && !!gameDebug.menu().cena', 'o menu');
const largura = id => 'document.querySelector(' + JSON.stringify('#' + id) + ')?.getBoundingClientRect().width';
const cena = largura('renascer'), pular = largura('pularRenascer'), placar = largura('vicv');
async function vence(P, partida, primeira = true) {
  const { antes, j, pontos } = partida;
  assert.ok(M.serve(antes));
  if (primeira) {
    await P.jogo({ ...base, partida: antes });
  } else {
    // Injeta só a aventura seguinte, preservando todas as conquistas da anterior.
    await P.vai('/vazia');
    await P.js(S => {
      sessionStorage.removeItem('minas-do-eco-2-dentro');
      localStorage.setItem('minas-do-eco-2-partida', JSON.stringify(S));
    }, antes);
    await P.vai('/');
  }
  await menu(P);
  assert.equal(!!await P.js(largura('mPraca')), !primeira);
  await P.toca('#mJogar');
  await P.espera('gameDebug.estado()?.status === "play" && Jogo.onde() === "reflexao" && !Jogo.ocupado() && !document.querySelector(".mcortina")', 'jogar contra o Carregador');
  await A.solta(P, antes, j);
  await P.espera('gameDebug.estado()?.status === "victory"', 'a vitória');
  const fim = await A.estado(P);
  assert.equal(fim.stats.points, pontos);
  assert.equal(fim.boss, 'carregador');
  assert.equal(fim.diff, antes.diff);
}

async function resultado(P, inedita) {
  const confirmou = await P.espera(cena + ' ? "cena" : ' + placar + ' ? "placar" : ""', 'o fim do Carregador', 40000);
  assert.equal(confirmou, inedita ? 'cena' : 'placar');
  assert.equal(await P.guardado('partida'), null);
  if (inedita) {
    assert.ok(!await P.js(placar), 'o placar espera a cena');
    await P.espera(pular, 'o botão de avançar');
  }
}

async function lembranca(P, partida) {
  const p = await P.guardado('praca'), { antes, pontos, reliquias, cores } = partida;
  assert.ok(p?.primeira, 'a primeira vitória já ficou salva');
  assert.equal(p.primeira.diff, antes.diff);
  assert.equal(p.primeira.pontos, pontos);
  assert.deepEqual(p.primeira.reliquias, reliquias);
  assert.deepEqual(p.primeira.cores, cores);
  assert.deepEqual(p.bandeiras, [antes.diff]);
  assert.deepEqual(p.coroas, Object.fromEntries(reliquias.map(id => [id, antes.diff])));
  return p;
}

async function fimDaCena(P, pula) {
  if (pula) await P.toca('#pularRenascer');
  await P.espera(placar + ' && !' + cena, 'o placar da aventura', pula ? 7000 : 30000);
  assert.match(await P.js('document.querySelector("#vicv").textContent'), /Vale, Minas e Cidade Suspensa/);
}

async function reabre(P) {
  await P.vai('/vazia');
  await P.js("sessionStorage.removeItem('minas-do-eco-2-dentro')");
  await P.vai('/');
  await menu(P);
}
async function praca(P) {
  assert.ok(!await P.js(cena));
  await P.toca('#mPraca');
  await P.espera(largura('pracaCampeoes'), 'a Praça dos Campeões');
  assert.ok(!await P.js(cena), 'a lembrança só se repete se o jogador pedir');
}

const casos = [
  ['Cena completa e passagem automática para o placar', { l: 390, a: 844 }, async P => {
    const jogo = fim('normal');
    await vence(P, jogo);
    await resultado(P, true);
    const inicio = Date.now(), guardada = await lembranca(P, jogo);
    await fimDaCena(P, false);
    assert.ok(Date.now() - inicio >= 8500, 'a cena não deve terminar cedo demais');
    assert.deepEqual(await P.guardado('praca'), guardada);
  }],
  ['Pular, abrir a praça e vencer no Difícil sem repetir a cena', { l: 375, a: 667 }, async P => {
    const jogo = fim('normal');
    await vence(P, jogo);
    await resultado(P, true);
    const guardada = await lembranca(P, jogo);
    await fimDaCena(P, true);
    const botao = '#vicv [data-v="menu"]';
    await P.js(s => document.querySelector(s).scrollIntoView({ block: 'center' }), botao);
    await P.toca(botao);
    await menu(P);
    await praca(P);
    const dados = await P.js(() => ({
      pontos: Number(document.querySelector('.prPlacar b').textContent.replace(/\D/g, '')),
      itens: [...document.querySelectorAll('.prItem span')].map(e => e.textContent),
      bandeiras: document.querySelectorAll('.prBand').length,
    }));
    assert.equal(dados.pontos, jogo.pontos);
    assert.deepEqual(dados.itens, jogo.reliquias.map(id => M.nucleo.RELICS[id].name));
    assert.equal(dados.bandeiras, 4);
    await P.toca('.prReplay');
    await P.espera(cena, 'rever a cena por escolha do jogador');
    await P.toca('#pularRenascer');
    await P.espera(largura('pracaCampeoes') + ' && !' + cena, 'voltar à mesma praça');
    assert.ok(!await P.js(placar));
    assert.deepEqual(await P.guardado('praca'), guardada);
    await P.toca('.prFecha');
    await P.espera('!document.getElementById("pracaCampeoes")', 'sair da praça');
    const seguinte = fim('dificil');
    await vence(P, seguinte, false);
    await resultado(P, false);
    const p = await P.guardado('praca');
    assert.deepEqual(p.primeira, guardada.primeira);
    assert.deepEqual(p.bandeiras, ['normal', 'dificil']);
    const coroas = { ...guardada.coroas };
    for (const id of seguinte.reliquias) coroas[id] = 'dificil';
    assert.deepEqual(p.coroas, coroas);
  }],
  ['Recarregar no meio da cena preserva a lembrança sem reiniciar', { l: 360, a: 640 }, async P => {
    const jogo = fim('normal');
    await vence(P, jogo);
    await resultado(P, true);
    const guardada = await lembranca(P, jogo);
    await P.recarrega();
    await P.espera('window.gameDebug && document.readyState === "complete"', 'a página recarregada');
    await dorme(1100);
    assert.ok(!await P.js(cena));
    assert.equal(await P.guardado('partida'), null);
    assert.deepEqual(await P.guardado('praca'), guardada);
    await reabre(P);
    await praca(P);
    assert.deepEqual(await P.guardado('praca'), guardada);
  }],
  ['Movimento reduzido em 320 × 568 com avanço no primeiro toque', { l: 320, a: 568, calmo: true }, async P => {
    const jogo = fim('normal');
    await vence(P, jogo);
    await resultado(P, true);
    assert.ok(await P.js('Jogo.reduz'));
    await lembranca(P, jogo);
    const quadro = () => P.js('document.querySelector("#renascer canvas")?.toDataURL()');
    await dorme(300);
    const inicial = await quadro();
    await dorme(600);
    assert.ok(await P.js(cena));
    assert.ok(inicial && inicial === await quadro(), 'a vista reduzida fica estática');
    await P.toca('.prMisterio');
    assert.ok(await P.js('document.querySelector(".prFala.sombra").offsetWidth'));
    assert.ok(inicial !== await quadro(), 'o mistério também está disponível sem animação');
    await fimDaCena(P, true);
  }],
  ['Vitória antiga abre a praça e não inventa a primeira combinação', { l: 390, a: 844, calmo: true }, async P => {
    const { col } = pega('testes/perfis.js');
    const colecao = col({ tem: { regioes: ['vale', 'mina', 'cidade'], chefes: ['guardiao', 'carregador'] },
      venceu: ['guardiao', 'carregador'], n: { fim: 4, sabe: 4, vitorias: 1 } });
    await P.jogo({ ...base, colecao });
    await menu(P);
    await praca(P);
    assert.equal((await P.guardado('praca'))?.primeira ?? null, null);
    const jogo = fim('normal');
    await vence(P, jogo, false);
    await resultado(P, false);
    const p = await lembranca(P, jogo);
    assert.ok(p.legado);
  }],
];

async function roda() {
  const filtro = (process.argv[2] || '').toLowerCase(), testes = casos.filter(([nome]) => nome.toLowerCase().includes(filtro));
  assert.ok(testes.length, 'nenhum teste para ' + filtro);
  const nav = await abre(raiz);
  assert.ok(nav, 'estes testes precisam de Edge ou Chrome e Node 22+');
  let ok = 0;
  try {
    for (const [nome, opcoes, testa] of testes) {
      const P = await nav.pagina({ ...opcoes, menu: true });
      try {
        await testa(P);
        assert.deepEqual(P.erros, []);
        console.log('OK  ' + nome); ok++;
      } catch (e) {
        console.error('FALHA  ' + nome, e.stack, P.erros);
        if (process.env.FOTOS) await P.foto(path.join(process.env.FOTOS, 'renascer-' + casos.findIndex(c => c[0] === nome) + '.png')).catch(() => {});
      } finally { await P.fecha(); }
    }
  } finally { await nav.fecha(); }
  console.log(ok + ' de ' + testes.length);
  return ok === testes.length ? 0 : 1;
}

roda().then(code => process.exit(code), e => { console.error(e); process.exit(1); });
