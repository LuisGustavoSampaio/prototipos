// O que esta pessoa já descobriu, pra Coleção e pro menu. Só dados e contas, sem tela. Roda igual no navegador e no Node.
//
// Nada aqui é inventado: uma relíquia só entra quando esteve com a pessoa, um chefe quando ela ficou na frente dele, uma região quando pisou nela.
// O jogo nunca guardou isto antes. Quem já jogava começa com o que dá pra provar (semeia, mais embaixo) e o resto é anotado daqui em diante.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, M = node ? require('../mapa/mapa.js') : root.Mapa, B = node ? require('../broches/broches.js') : root.Broches, C = M.nucleo;

  // Tudo que existe hoje, na ordem em que a Coleção mostra
  const TUDO = { reliquias: Object.keys(C.RELICS), itens: Object.keys(C.ITEMS), broches: B.ORDEM, materiais: C.Mat.ORDEM, chefes: Object.keys(C.BOSSES), regioes: M.REGIOES.map(r => r.id) }, PARTES = Object.keys(TUDO);
  const REGIOES = { vale: 'Vale', mina: 'Minas do Eco', cidade: 'Cidade Suspensa' };   // como o menu e a Coleção chamam cada uma
  const LEMBRA = 12;   // de quantas aventuras acabadas ele guarda a marca, pra nunca contar a mesma duas vezes

  // ==================== O que fica guardado ====================
  // desde: quando ele começou a anotar   antes: a pessoa já jogava, então os números começam no meio da história dela
  // tem: o que já foi descoberto, na ordem   novos: o que ainda não foi olhado na Coleção, um por um ('reliquias:prumo')
  // venceu: os chefes que ela já derrotou   n: os recordes e as contas   uso: em quantas aventuras cada relíquia chegou ao fim com ela
  // n.fim: as aventuras terminadas   n.sabe: de quantas delas se conhece o resultado   n.vitorias: as vencidas, que estão entre essas. O que sobra não é derrota: é o que
  // aconteceu antes de alguém anotar
  // pecas: quantas peças de cada material ela escolheu   contas: a marca das últimas aventuras já contadas   cenas: as que só passam uma vez   visto: quando o menu abriu por último
  const vazio = (agora = 0) => ({ v: 2, desde: agora, antes: 0, tem: Object.fromEntries(PARTES.map(p => [p, p === 'regioes' ? ['vale'] : []])), novos: [], venceu: [], n: { combo: 0, jogada: 0, cadeia: 0, fim: 0, sabe: 0, vitorias: 0 }, uso: {}, pecas: {}, contas: [], cenas: {}, visto: 0 });
  const inteiro = v => Math.max(0, Math.floor(+v) || 0), lista = l => [...new Set(Array.isArray(l) ? l : [])], objeto = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  // O que veio do navegador pode estar velho ou estragado: só passa o que existe hoje
  function arruma(d) {
    const o = vazio(); if (!d || typeof d !== 'object') return o; const contas = (de, partes) => { const s = {}; for (const id of partes) if (inteiro(objeto(de)[id])) s[id] = inteiro(de[id]); return s; };
    o.desde = inteiro(d.desde); o.antes = d.antes ? 1 : 0; for (const p of PARTES) o.tem[p] = lista(objeto(d.tem)[p]).filter(id => TUDO[p].includes(id)); if (!o.tem.regioes.includes('vale')) o.tem.regioes.unshift('vale');
    o.novos = lista(d.novos).filter(x => typeof x === 'string' && (([p, id]) => TUDO[p] && o.tem[p].includes(id))(x.split(':'))); o.venceu = lista(d.venceu).filter(id => o.tem.chefes.includes(id));
    for (const k in o.n) o.n[k] = inteiro(objeto(d.n)[k]); o.n.fim = Math.max(o.n.fim, o.n.vitorias); o.n.sabe = Math.min(o.n.fim, Math.max(o.n.sabe, o.n.vitorias)); o.uso = contas(d.uso, TUDO.reliquias); o.pecas = contas(d.pecas, TUDO.materiais); o.contas = lista(d.contas).filter(m => m && typeof m === 'string').slice(-LEMBRA); for (const k in objeto(d.cenas)) if (d.cenas[k]) o.cenas[k] = 1; o.visto = inteiro(d.visto); return o;
  }

  // ==================== Descobrir ====================
  // calado: entra sem marca de novidade. Devolve true se era mesmo a primeira vez
  function acha(d, parte, id, calado) { if (!TUDO[parte] || !TUDO[parte].includes(id) || d.tem[parte].includes(id)) return false; d.tem[parte].push(id); if (!calado) d.novos.push(parte + ':' + id); return true; }
  const doLugar = (S, r, id) => { const N = M.REGIOES[r].nos[id]; return N && N.tipo === 'chefe' ? N.chefe || (S.bosses || [])[N.nivel] : null; };
  // Tudo que uma aventura prova que a pessoa já viu: [[parte, id]]
  function deS(S) {
    const l = [], K = S.caixa; if (!S || !S.mapa) return l;
    for (const R of S.relics || []) l.push(['reliquias', R.id]); for (const id of S.items || []) l.push(['itens', id]);
    if (K) { for (const p of K.pecas || []) if (p.m) l.push(['materiais', p.m]); for (const f of K.feitas || []) if (f.m) l.push(['materiais', f.m]); }
    for (const m of M.jornada(S)) {
      if (!M.REGIOES[m.r]) continue; l.push(['regioes', M.REGIOES[m.r].id]);
      for (const p of Object.values(m.premios || {})) for (const id of [p && p.escolheu, p && p.saiu]) if (C.RELICS[id]) l.push(['reliquias', id]);   // a que ele pegou no Baú ou na ponte, e a que saiu no lugar
      for (const id of m.trilha || []) { const x = doLugar(S, m.r, id); if (x) l.push(['chefes', x]); }   // entrar no lugar do chefe já é ficar na frente dele
    }
    return l;
  }
  // Os chefes que esta aventura já derrubou
  function caidos(S) { const l = []; if (!S || !S.mapa) return l; for (const m of M.jornada(S)) if (M.REGIOES[m.r]) for (const id of m.trilha || []) { const x = doLugar(S, m.r, id); if (x && (id in (m.fez || {}) || (S.status === 'victory' && m === S.mapa && id === M.aqui(S)))) l.push(x); } return l; }
  // Olha a aventura de agora. Pode ser chamado à vontade. Devolve o que é novidade: ['reliquias:prumo']
  function olha(d, S, broches = []) {
    const antes = d.novos.length; if (S && S.mapa) { for (const [p, id] of deS(S)) acha(d, p, id); for (const id of caidos(S)) if (d.tem.chefes.includes(id) && !d.venceu.includes(id)) d.venceu.push(id); recordes(d, S); }
    for (const id of broches) acha(d, 'broches', id); return d.novos.slice(antes);
  }
  function recordes(d, S) { const s = S.stats || {}; d.n.combo = Math.max(d.n.combo, inteiro(s.maxCombo)); d.n.jogada = Math.max(d.n.jogada, inteiro(s.best)); }
  // Uma jogada: quantas etapas a queda encadeou. A conta é a mesma do broche Cascata: só queda conta
  function jogada(d, S, ev) { if (!ev || !ev.steps || !ev.steps.length) return; d.n.cadeia = Math.max(d.n.cadeia, 1 + ev.steps.filter((s, i) => i && s.causa === 'queda').length); recordes(d, S); }
  // A aventura acabou, de um jeito ou de outro. Uma vez só por aventura, mesmo que a página recarregue no meio
  function termina(d, S) {
    if (!S || !S.mapa || (S.status !== 'lost' && S.status !== 'victory')) return false; const m = B.marca(S); if (d.contas.includes(m)) return false;
    d.contas = [...d.contas, m].slice(-LEMBRA); d.n.fim++; d.n.sabe++; if (S.status === 'victory') d.n.vitorias++; for (const R of S.relics) if (C.RELICS[R.id]) d.uso[R.id] = (d.uso[R.id] || 0) + 1; for (const f of (S.caixa && S.caixa.feitas) || []) if (f.m && TUDO.materiais.includes(f.m)) d.pecas[f.m] = (d.pecas[f.m] || 0) + (f.ks || [1]).length; return true;
  }

  // ==================== Quem já jogava ====================
  // Na primeira vez que esta versão abre, ele junta o que os outros salvamentos provam. O que não dá pra provar fica de fora. Nada disto vira novidade.
  //   S: a aventura guardada   broches, farol, caixa: o que cada um guarda (já arrumado)   dicas: as que o Bob já deu   recorde: os pontos por dificuldade
  // Cada dica do Bob só aparece na hora em que a coisa está na frente da pessoa: por isso ela prova
  // O que o Farol prova das aventuras de antes: cada uma que pôs bloco nele ficou anotada, e a vencida tem a marca. Pronta a torre, ele para de anotar: daí pra
  // frente não dá pra saber. menos: as que não contam aqui (a que está em andamento, e as que a Coleção já contou)
  function doFarol(farol, menos = []) { const l = (((farol && farol.obras) || {}).farol || {}).partes || [], p = l.filter(x => x && x.m && !menos.includes(x.m)); return { sabe: p.length, vitorias: p.filter(x => x.v).length }; }
  // Quem abriu a primeira versão da Coleção ficou com todas as aventuras antigas contadas como se o resultado fosse conhecido. As vitórias daquela conta estão
  // certas; o que se refaz é de quantas aventuras se sabe o fim: as do Farol e as que a própria Coleção viu terminar
  function renova(cru, { S = null, farol = {} } = {}) {
    const d = arruma(cru); if (!cru || cru.v >= 2) return d; const F = doFarol(farol, [...d.contas, ...(S && S.marca ? [S.marca] : [])]), vistas = d.contas.length; d.n.sabe = Math.min(d.n.fim, Math.max(d.n.vitorias, Math.min(F.sabe, Math.max(0, d.n.fim - vistas)) + vistas)); return d;
  }
  const PROVA = { cristal: ['regioes:mina'], premios: ['regioes:mina'], armadura: ['regioes:mina', 'chefes:guardiao'], predio: ['regioes:cidade'], predios: ['regioes:cidade'], ombro: ['regioes:cidade', 'chefes:carregador'], escorrega: ['regioes:cidade', 'chefes:carregador'], bloco: ['reliquias:recicla'] };
  function semeia(d, { S = null, broches = {}, farol = {}, caixa = {}, dicas = {}, recorde = {}, viagens = 0 } = {}) {
    const poe = (...l) => l.forEach(x => { const [p, id] = x.split(':'); if (id === 'cidade') acha(d, 'regioes', 'mina', true); acha(d, p, id, true); }), partes = ((farol.obras || {}).farol || {}).partes || [], F = doFarol(farol, S && S.marca ? [S.marca] : []), vitorias = F.vitorias;
    if (S) olha(d, S); for (const id of broches.tem || []) acha(d, 'broches', id, true); for (const p of [caixa.peca, ...((caixa.espera || {}).lista || [])]) if (p && p.m) acha(d, 'materiais', p.m, true); for (const k in PROVA) if (dicas[k]) poe(...PROVA[k]);
    if (vitorias) { poe('regioes:mina', 'chefes:guardiao'); if (!d.venceu.includes('guardiao')) d.venceu.push('guardiao'); }   // toda aventura vencida passou pelo Guardião
    d.n.fim = Math.max(d.n.fim, inteiro(broches.fins), vitorias); d.n.vitorias = Math.max(d.n.vitorias, vitorias); d.n.sabe = Math.max(d.n.vitorias, Math.min(F.sabe, d.n.fim)); d.antes = S || d.n.fim || partes.length || viagens || (broches.tem || []).length || Object.keys(recorde || {}).length ? 1 : 0; d.novos = []; return d;
  }

  // ==================== Olhar ====================
  const chave = (parte, id) => parte + ':' + id, novo = (d, parte, id) => d.novos.includes(chave(parte, id)), temNovo = (d, parte) => d.novos.some(x => !parte || x.startsWith(parte + ':'));
  // Só a ficha que apareceu deixa de ser novidade
  function viu(d, parte, id) { const n = d.novos.length; d.novos = d.novos.filter(x => x !== chave(parte, id)); return d.novos.length < n; }
  // Onde a Coleção abre: na última novidade que ainda não foi vista. Sem novidade, quem está começando vê os broches, que já dizem o que perseguir
  function abreEm(d) { if (d.novos.length) { const [parte, id] = d.novos[d.novos.length - 1].split(':'); return { parte, id }; } return { parte: d.tem.reliquias.length ? 'reliquias' : 'broches', id: null }; }
  const preferida = o => Object.keys(o).sort((a, b) => o[b] - o[a])[0] || null;   // a de número mais alto. No empate, a que veio primeiro

  // ==================== O botão Continuar ====================
  // Em que ponto a aventura está, do jeito que se fala: { regiao: 'Minas do Eco', lugar: 'Fase 2' }
  function onde(S) {
    const R = M.regiao(S), id = M.aqui(S), T = M.tipo(S, id), daFase = x => M.TIPOS[R.nos[x].tipo].tela === 'fase' && R.nos[x].tipo !== 'chefe', fase = S.mapa.trilha.filter(daFase).length;
    const lugar = S.caixa && S.caixa.oferta && !S.mapa.dentro ? 'Escolha da Caixa' : S.mapa.dentro ? T.tela === 'fase' ? R.nos[id].tipo === 'chefe' ? 'Chefe' : 'Fase ' + fase : T.nome : M.naPorta(S) || M.lojaAberta(S) ? M.TIPOS.loja.nome : fase ? 'No mapa' : 'No começo';
    return { regiao: REGIOES[R.id] || R.nome, id: R.id, lugar, fase };
  }

  const D = { TUDO, PARTES, REGIOES, vazio, arruma, acha, olha, jogada, termina, semeia, renova, novo, temNovo, viu, abreEm, preferida, onde, caidos, deS };
  if (node) module.exports = D; else root.Descobertas = D;
})(typeof globalThis !== 'undefined' ? globalThis : this);
