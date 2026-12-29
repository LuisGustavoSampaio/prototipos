// Lógica pura do mapa: onde o jogador está, pra onde pode ir e o que acontece ao entrar e sair de cada encontro.
// Também cuida da passagem de uma região pra outra e dos prêmios da Forja e do Baú. Não mexe na tela.
// As regras do puzzle continuam no core.js: este arquivo só escolhe qual fase dele cada lugar usa.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const C = node ? require('../core.js') : root.Core;
  const { TIPOS, REGIOES } = node ? require('./regioes.js') : root.Regioes;

  const VERSAO = 2;   // muda quando uma partida guardada de antes não servir mais
  // A aventura acaba no chefe da última região: é o "último nível" pro núcleo. Os chefes das outras pagam o prêmio e abrem o portão
  C.CONFIG.levels = 1 + Math.max(...REGIOES.flatMap(r => Object.values(r.nos).map(n => n.nivel || 0)));

  // ---------- Onde estou ----------
  // S.mapa = { v, r: região, trilha: os lugares por onde passei (o último é onde estou), dentro: estou jogando ele agora,
  //            fez: os lugares concluídos, com os pontos de cada fase,
  //            pontes: { 'de>para': as linhas que viraram ponte (ou que acenderam o portão) }, travessia: o trecho cuja animação ainda não foi vista, ou null,
  //            abre: o portão acendeu e ninguém viu a cena ainda, premios: { lugar: { ofertas, escolheu, saiu } } da Forja e do Baú,
  //            antes: as regiões que ficaram pra trás, cada uma com a trilha, as fases, as pontes e os prêmios dela }
  const limpo = () => ({ trilha: ['inicio'], dentro: false, fez: {}, pontes: {}, travessia: null, abre: false, premios: {} });
  function comeca(S) { S.mapa = { v: VERSAO, r: 0, ...limpo(), antes: [] }; return S; }
  const regiao = S => REGIOES[S.mapa ? S.mapa.r : 0];
  const lugar = (S, id) => regiao(S).nos[id];
  const tipo = (S, id) => TIPOS[lugar(S, id).tipo];
  const aqui = S => S.mapa.trilha[S.mapa.trilha.length - 1];
  const acabou = S => S.status === 'lost' || S.status === 'victory';

  // Pra onde dá pra ir agora. No meio de um encontro, ou na porta de uma loja onde ainda não entrou, lugar nenhum
  function livres(S) { return S.mapa.dentro || acabou(S) || naPorta(S) ? [] : lugar(S, aqui(S)).vai; }
  // A vitória levou o jogador até a loja, mas ele ainda não entrou: primeiro o balcão, depois a estrada
  const naPorta = S => lojaAberta(S) && !(aqui(S) in S.mapa.fez);
  // Os caminhos da próxima escolha, vistos daqui. Dá pra consultar mesmo antes de poder ir (e de dentro da loja)
  const rotas = S => { const v = S.mapa && !acabou(S) ? lugar(S, aqui(S)).vai : []; return v.length > 1 ? v.slice().sort((a, b) => lugar(S, a).x - lugar(S, b).x) : []; };   // da esquerda pra direita, como no mapa
  // A loja continua aberta enquanto você está na plataforma dela: dá pra olhar o mapa e voltar pra comprar
  function lojaAberta(S) { return !S.mapa.dentro && S.status === 'shop' && tipo(S, aqui(S)).tela === 'loja'; }
  // Tudo que ainda dá pra alcançar a partir de um lugar (sem contar ele)
  function adiante(S, de) {
    const vistos = new Set(), fila = [...lugar(S, de).vai];
    while (fila.length) { const id = fila.pop(); if (!vistos.has(id)) { vistos.add(id); fila.push(...lugar(S, id).vai); } }
    return vistos;
  }
  // aqui · feito · livre (dá pra ir já) · longe (ainda dá pra chegar) · perdido (ficou pra trás numa bifurcação)
  function estado(S, id) {
    if (id === aqui(S)) return 'aqui';
    if (S.mapa.trilha.includes(id)) return 'feito';
    if (livres(S).includes(id)) return 'livre';
    return adiante(S, aqui(S)).has(id) ? 'longe' : 'perdido';
  }
  function estadoCaminho(S, de, para) {
    const t = S.mapa.trilha, i = t.indexOf(de);
    if (i >= 0 && t[i + 1] === para) return 'feito';
    if (de === aqui(S)) return livres(S).includes(para) ? 'livre' : 'longe';
    return i < 0 && adiante(S, aqui(S)).has(de) ? 'longe' : 'perdido';
  }

  // ---------- Entrar e sair ----------
  // Monta a fase do núcleo que este lugar usa, com o que é só dele
  function montaFase(S, id) {
    const N = lugar(S, id);
    S.status = 'shop'; S.level = N.nivel; S.phase = N.fase - 1;   // o núcleo monta a próxima fase a partir da loja
    if (N.chefe) S.bosses[N.nivel] = N.chefe;   // o chefe deste lugar, no lugar do sorteado
    C.nextPhase(S);
    if (N.pecas) S.piecesTotal = S.left = N.pecas;
    // a meta deste lugar, com a dificuldade e a condição do chefe por cima
    if (N.alvo) S.target = Math.round(N.alvo * ((C.BOSSES[S.boss] || {}).targetMul || 1) * (C.CONFIG.difficulties[S.diff] || C.CONFIG.difficulties.normal).mul / 10) * 10;
    if (N.meta) S.target = N.meta;   // laboratório: valor exato
    if (N.cristais) C.poeCristais(S, N.cristais);
    return S;
  }
  // Escolher um caminho é entrar nele: daqui em diante a outra ponta da bifurcação está perdida.
  // Devolve a tela que abre, ou null se não dá pra ir
  function entra(S, id) {
    if (id === aqui(S) && lojaAberta(S)) { S.mapa.dentro = true; return 'loja'; }
    if (!livres(S).includes(id)) return null;
    const { tela } = tipo(S, id);
    if (tela === 'portao') { atravessa(S); return tela; }
    S.mapa.trilha.push(id); S.mapa.dentro = true;
    if (tela === 'fase') { montaFase(S, id); C.startPhase(S); }
    if (PREMIOS[tela]) S.mapa.premios[id] = { ofertas: PREMIOS[tela](S), escolheu: null, saiu: null };
    return tela;
  }
  // Passar pelo portão troca de região. O que é do lugar (caminho, pontes, fases concluídas) vai pra `antes` e a nova começa em branco.
  // O que é da aventura (relíquias e o que elas juntaram, moedas, níveis, itens e usos, pontos, estatísticas, semente) mora fora de S.mapa: ninguém mexe
  function atravessa(S) {
    const m = S.mapa; m.antes.push({ r: m.r, trilha: [...m.trilha, 'portao'], fez: m.fez, pontes: m.pontes, premios: m.premios });
    Object.assign(m, limpo(), { r: m.r + 1 });
  }

  // ---------- Prêmios à escolha ----------
  // As ofertas saem na entrada e ficam guardadas com a partida: recarregar mostra as mesmas. Aceitar conclui o lugar na mesma hora,
  // então o segundo de dois toques rápidos já não encontra prêmio nenhum
  const PREMIOS = { forja: S => C.jogadasValidas(S), bau: S => C.doBau(S) };
  const premio = S => S.mapa && S.mapa.dentro && PREMIOS[tipo(S, aqui(S)).tela] ? S.mapa.premios[aqui(S)] : null;
  const cheia = S => S.relics.length >= C.CONFIG.maxRelics;
  // id: a jogada ou a relíquia escolhida; null = seguir sem pegar nada (só no Baú). j: com os espaços cheios, qual relíquia sai.
  // Ela sai sem virar moedas: trocar não é vender
  function aceita(S, id, j) {
    const p = premio(S), forja = p && tipo(S, aqui(S)).tela === 'forja'; if (!p || (id == null ? forja : !p.ofertas.includes(id))) return false;
    if (forja) C.sobeNivel(S, id);
    else if (id != null && !cheia(S)) S.relics.push({ id, x: 0 });
    else if (id != null) { if (!S.relics[j]) return false; p.saiu = S.relics[j].id; S.relics.splice(j, 1, { id, x: 0 }); }
    p.escolheu = id == null ? null : id; sai(S); return true;
  }
  // Saiu da loja (ou, no futuro, de um encontro que não é fase). Devolve true na primeira vez: é quando o lugar fica concluído
  function sai(S) { const m = S.mapa, novo = !(aqui(S) in m.fez); m.dentro = false; if (novo) m.fez[aqui(S)] = 0; return novo; }
  // Depois de cada jogada: se a fase foi vencida, o encontro fica concluído e o prêmio dele entra, tudo de uma vez.
  // Isso acontece antes de a partida ser guardada, então recarregar a página nunca paga duas vezes nem perde o prêmio.
  // ev: a jogada que venceu. Nos trechos de `constroi`, as linhas dela viram a ponte e o jogador já fica do outro lado:
  // a chegada é salva junto com o prêmio. O que falta é só ver a travessia, uma vez (quem mostra é a tela)
  function confere(S, ev) {
    const m = S.mapa;
    if (!m || !m.dentro || (S.status !== 'shop' && S.status !== 'victory') || tipo(S, aqui(S)).tela !== 'fase') return false;
    const id = aqui(S), N = lugar(S, id), trecho = id + '>' + N.vai[0];
    m.dentro = false; m.fez[id] = S.score;
    if (S.status === 'shop' && N.vai.length && lugar(S, N.vai[0]).tipo === 'portao') { m.pontes[trecho] = linhasDe(ev); m.abre = true; S.shop = null; }   // a última limpeza acende o portão
    if (N.premio != null && S.status === 'shop') { const d = N.premio - S.lastReward.base; S.lastReward.base += d; S.lastReward.total += d; S.coins += d; S.stats.coins += d; }   // laboratório
    if (N.moedas && S.status === 'shop') {
      S.lastReward.extra = N.moedas; S.lastReward.total += N.moedas;
      S.coins += N.moedas; S.stats.coins += N.moedas;
    }
    if (S.status === 'shop' && (regiao(S).constroi || []).includes(trecho)) { m.pontes[trecho] = linhasDe(ev); m.trilha.push(N.vai[0]); m.travessia = trecho; }
    return true;
  }
  // Partida guardada de antes de os cristais também vencerem o Guardião: os que faltam passam a valer. Quem já tinha quebrado os três segue pela meta
  function atualiza(S) { if (S.armadura == null) S.armadura = S.cristal == null ? 0 : (S.quebrados || 0) + 1 + (S.cristais || []).length; return S; }
  // As linhas que a jogada limpou, com as cores no lugar em que estavam: cada linha é uma faixa da ponte. Fileira vai da esquerda
  // pra direita, coluna de baixo pra cima, e uma cadeia conta todas as etapas. Cabem 5 faixas
  function linhasDe(ev) {
    const out = [];
    for (const st of (ev && ev.steps) || []) {
      const n = Math.round(Math.sqrt(st.before.length)), linha = f => Array.from({ length: n }, (_, i) => st.before[f(i, n)]);
      for (const r of st.rows) out.push(linha((i, n) => r * n + i));
      for (const c of st.cols) out.push(linha((i, n) => (n - 1 - i) * n + c));
    }
    return out.length ? out.slice(0, 5) : [[0, 1, 2, 3, 4, 0, 1, 2]];   // sem a jogada (partida estragada), uma de cada cor
  }
  // O núcleo de sempre. A única diferença: vencer uma fase conclui o lugar dela no mapa
  const nucleo = Object.assign({}, C, {
    place(S, ...a) { const ev = C.place(S, ...a); if (ev) confere(S, ev); return ev; },
    mold(S, ...a) { const ev = C.mold(S, ...a); if (ev) confere(S, ev); return ev; },
    poeBloco(S, ...a) { const ev = C.poeBloco(S, ...a); if (ev) confere(S, ev); return ev; },
  });

  // ---------- Consultar ----------
  // Como a fase de um lugar vai ser, sem entrar nela
  const espia = (S, id) => montaFase(JSON.parse(JSON.stringify(S)), id);
  // A primeira fase que vem depois daqui (a loja usa pra dizer o que vem a seguir)
  function proximaFase(S) {
    const fila = [...lugar(S, aqui(S)).vai];
    while (fila.length) { const id = fila.shift(); if (tipo(S, id).tela === 'fase') return id; fila.push(...lugar(S, id).vai); }
    return null;
  }
  // A última fase por onde passei (depois de vencer, o jogador pode já estar na loja seguinte)
  const ultimaFase = S => [...S.mapa.trilha].reverse().find(id => tipo(S, id).tela === 'fase') || null;
  const nome = (S, id) => lugar(S, id).nome || tipo(S, id).nome;
  const curto = (S, id) => lugar(S, id).curto || tipo(S, id).curto || nome(S, id);
  // Os passos da região, pro alto do tabuleiro: as fases por onde passei, a de agora e as que faltam.
  // Onde ainda dá pra escolher, o passo é só "Caminho"
  function passos(S) {
    const fase = id => tipo(S, id).tela === 'fase', out = S.mapa.trilha.filter(fase).map(id => ({ nome: curto(S, id), chefe: lugar(S, id).tipo === 'chefe', foi: id in S.mapa.fez, agora: id === aqui(S) && S.mapa.dentro }));
    for (let l = [aqui(S)]; ;) {
      const prox = new Set(), fila = l.flatMap(id => lugar(S, id).vai); while (fila.length) { const id = fila.pop(); if (fase(id)) prox.add(id); else fila.push(...lugar(S, id).vai); }
      if (!prox.size) return out; l = [...prox]; out.push({ nome: l.length > 1 ? 'Caminho' : curto(S, l[0]), chefe: l.every(id => lugar(S, id).tipo === 'chefe'), foi: false, agora: false });
    }
  }
  // Quantas fases ainda faltam antes do chefe
  const faltam = S => passos(S).filter(p => !p.foi && !p.chefe).length;
  // O que o painel precisa saber de um lugar
  function ficha(S, id) {
    const N = lugar(S, id), T = tipo(S, id), F = { id, tipo: N.tipo, nome: nome(S, id), cor: N.cor || T.cor, botao: T.botao, perigo: N.perigo || T.perigo || 0, aviso: N.aviso || T.aviso || '', estado: estado(S, id), tela: T.tela };
    if (T.tela !== 'fase') return F;
    const P = espia(S, id), B = P.boss && C.BOSSES[P.boss];
    Object.assign(F, { final: N.nivel === C.CONFIG.levels - 1 && N.fase === 2, cristais: N.cristais || 0, meta: P.target, pecas: P.piecesTotal, premio: N.premio != null ? N.premio : C.CONFIG.rewards[N.fase], extra: N.moedas || 0, fez: S.mapa.fez[id] });
    if (N.pecas) F.menos = Math.max(0, C.CONFIG.pieces[N.fase] - N.pecas);
    if (B) Object.assign(F, { chefe: P.boss, nome: (B.fixo ? '' : 'Chefe: ') + B.name, aviso: B.desc });
    return F;
  }
  // Partida guardada: só serve se o caminho dela ainda existe no mapa de hoje
  function serve(S) {
    const m = S && S.mapa, certa = (r, x) => !!REGIOES[r] && Array.isArray(x.trilha) && x.trilha[0] === 'inicio' && !!x.fez && !!x.pontes && !!x.premios && x.trilha.every((id, i) => REGIOES[r].nos[id] && (!i || REGIOES[r].nos[x.trilha[i - 1]].vai.includes(id)));
    return !!m && m.v === VERSAO && Array.isArray(m.antes) && m.antes.length === m.r && certa(m.r, m) && m.antes.every((a, i) => a.r === i && certa(i, a));
  }
  // A aventura inteira, região por região: [{ r, trilha, fez, premios }]
  const jornada = S => S.mapa ? [...S.mapa.antes, S.mapa] : [];
  // Os caminhos escolhidos nas bifurcações, do primeiro ao último: [{ r, id }]
  const nomeEm = (r, id) => { const N = REGIOES[r].nos[id]; return N.curto || TIPOS[N.tipo].curto || N.nome || TIPOS[N.tipo].nome; };
  const escolhas = S => jornada(S).flatMap(m => m.trilha.filter((id, i, t) => i && REGIOES[m.r].nos[t[i - 1]].vai.length > 1).map(id => ({ r: m.r, id })));

  const Mapa = { TIPOS, REGIOES, nucleo, comeca, regiao, lugar, tipo, aqui, livres, lojaAberta, naPorta, rotas, linhasDe, ultimaFase, faltam, jornada, escolhas, nomeEm, premio, cheia, aceita, adiante, estado, estadoCaminho, entra, sai, confere, atualiza, espia, proximaFase, nome, curto, passos, ficha, serve, acabou };
  if (node) module.exports = Mapa; else root.Mapa = Mapa;
})(typeof globalThis !== 'undefined' ? globalThis : this);
