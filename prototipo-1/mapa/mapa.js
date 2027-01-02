// Lógica pura do mapa: onde o jogador está, pra onde pode ir e o que acontece ao entrar e sair de cada encontro.
// Também cuida da passagem de uma região pra outra e dos prêmios da Forja e do Baú. Não mexe na tela.
// As regras do puzzle continuam no core.js: este arquivo só escolhe qual fase dele cada lugar usa.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const C = node ? require('../core.js') : root.Core;
  const Caixa = node ? require('../caixa/caixa.js') : root.Caixa;   // só age quando a aventura tem S.caixa
  const { TIPOS, REGIOES, TREZE, ANTERIORES } = node ? require('./regioes.js') : root.Regioes, Cid = C.Cid;

  const VERSAO = 4;
  // Uma partida antiga continua na trilha em que começou, inclusive ao mudar de região.
  const regioes = S => {
    const versao = S && S.mapa && S.mapa.v;
    return versao === 2 ? ANTERIORES : versao === 3 ? TREZE : REGIOES;
  };
  // A aventura acaba no chefe da última região: é o "último nível" pro núcleo. Os chefes das outras pagam o prêmio e abrem o portão
  // (a Cidade fica de fora desta conta: ela só serve pro sorteio dos chefes, e sortear um a mais mudaria a aventura original)
  C.CONFIG.levels = 1 + Math.max(...REGIOES.filter(r => !r.pede).flatMap(r => Object.values(r.nos).map(n => n.nivel || 0)));

  // ---------- Onde estou ----------
  // S.mapa = { v, r: região, trilha: os lugares por onde passei (o último é onde estou), dentro: estou jogando ele agora,
  //            fez: os lugares concluídos, com os pontos de cada fase,
  //            pontes: { 'de>para': as linhas que viraram ponte (ou que acenderam o portão) }, travessia: o trecho cuja animação ainda não foi vista, ou null,
  //            deve: quantas peças da próxima fase viraram tábua da ponte,
  //            abre: o portão acendeu e ninguém viu a cena ainda, premios: { lugar: { ofertas, escolheu, saiu } } da Forja e do Baú,
  //            antes: as regiões que ficaram pra trás, cada uma com a trilha, as fases, as pontes e os prêmios dela }
  const limpo = () => ({ trilha: ['inicio'], dentro: false, fez: {}, pontes: {}, travessia: null, abre: false, premios: {} });
  function comeca(S) { S.mapa = { v: VERSAO, r: 0, ...limpo(), antes: [] }; return S; }
  // As regras de hoje, escritas em cada aventura nova: ela segue até a Cidade (com as metas B), a Fragilidade deixa estilhaços, a Casa Torta só aparece pra quem
  // tem a relíquia e a troca de ombro que fecha linha alivia a meta. A aventura que já tinha começado sem elas segue como era, e acaba no Guardião
  const HOJE = { cidade: 1, faixa: 'B', fragil: 'D', torta: 1, alivio: 'peso' }, deHoje = S => Object.assign(S, HOJE);
  const regiao = S => regioes(S)[S.mapa ? S.mapa.r : 0];
  const lugar = (S, id) => regiao(S).nos[id];
  const tipo = (S, id) => TIPOS[lugar(S, id).tipo];
  const aqui = S => S.mapa.trilha[S.mapa.trilha.length - 1];
  const acabou = S => S.status === 'lost' || S.status === 'victory';
  // Um lugar com `pede` só existe se a partida tiver aquilo (a luz do Farol). saidas: pra onde este lugar leva, contando só os que existem
  const existe = (S, id) => { const N = lugar(S, id); return !!N && (!N.pede || !!S[N.pede]); }, saidas = (S, id) => lugar(S, id).vai.filter(x => existe(S, x));

  // Pra onde dá pra ir agora. No meio de um encontro, ou na porta de uma loja onde ainda não entrou, lugar nenhum
  function livres(S) { return S.mapa.dentro || acabou(S) || naPorta(S) ? [] : saidas(S, aqui(S)); }
  // A vitória levou o jogador até a loja, mas ele ainda não entrou: primeiro o balcão, depois a estrada
  const naPorta = S => lojaAberta(S) && !(aqui(S) in S.mapa.fez);
  // Os caminhos da próxima escolha, vistos daqui. Dá pra consultar mesmo antes de poder ir (e de dentro da loja)
  const rotas = S => { const v = S.mapa && !acabou(S) ? saidas(S, aqui(S)) : []; return v.length > 1 ? v.slice().sort((a, b) => lugar(S, a).x - lugar(S, b).x) : []; };   // da esquerda pra direita, como no mapa
  // A loja continua aberta enquanto você está na plataforma dela: dá pra olhar o mapa e voltar pra comprar
  function lojaAberta(S) { return !S.mapa.dentro && S.status === 'shop' && tipo(S, aqui(S)).tela === 'loja'; }
  // Tudo que ainda dá pra alcançar a partir de um lugar (sem contar ele)
  function adiante(S, de) {
    const vistos = new Set(), fila = [...saidas(S, de)];
    while (fila.length) { const id = fila.pop(); if (!vistos.has(id)) { vistos.add(id); fila.push(...saidas(S, id)); } }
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

  // As fases que dá pra jogar a partir daqui sem passar por outra antes
  function proximasFases(S) { const out = new Set(), fila = [...saidas(S, aqui(S))]; while (fila.length) { const id = fila.pop(); if (tipo(S, id).tela === 'fase') out.add(id); else fila.push(...saidas(S, id)); } return out; }
  // A conta da ponte é da próxima fase jogada, seja qual for, e só dela: as que vêm depois não mudam. Ao entrar, a fase já é o `aqui`
  const cobra = (S, id) => !!S.mapa.deve && (id === aqui(S) || proximasFases(S).has(id));

  // ---------- Entrar e sair ----------
  // Monta a fase do núcleo que este lugar usa, com o que é só dele
  function montaFase(S, id) {
    const N = lugar(S, id);
    S.status = 'shop'; S.level = N.nivel; S.phase = N.fase - 1;   // o núcleo monta a próxima fase a partir da loja
    if (S.mapa.v >= 3) S.encontro = id;
    if (N.chefe) S.bosses[N.nivel] = N.chefe;   // o chefe deste lugar, no lugar do sorteado
    C.nextPhase(S);
    if (N.pecas) S.piecesTotal = S.left = N.pecas;
    if (S.pecaExtraChefe && (id === 'guardiao' || id === 'carregador')) {
      S.piecesTotal++; S.left++; delete S.pecaExtraChefe;
    }
    if (cobra(S, id)) S.piecesTotal = S.left = Math.max(C.maoDe(S), S.left - S.mapa.deve);   // as peças que viraram tábua. Sobra sempre pelo menos uma mão
    // a meta deste lugar, com a dificuldade e a condição do chefe por cima
    if (N.alvo) S.target = Math.round(N.alvo * ((C.BOSSES[S.boss] || {}).targetMul || 1) * (C.CONFIG.difficulties[S.diff] || C.CONFIG.difficulties.normal).mul / 10) * 10;
    if (N.faixas) S.target = Math.round(N.faixas[S.faixa || 'A'] * (C.CONFIG.difficulties[S.diff] || C.CONFIG.difficulties.normal).mul / 10) * 10;   // a Cidade: A, B ou C
    if (N.meta) S.target = N.meta;   // laboratório: valor exato
    if (N.cristais) C.poeCristais(S, N.cristais);
    if (N.predio) poePredio(S, id);
    if (N.ombro) Cid.carrega(S, S.cadaOmbro != null ? S.cadaOmbro : N.ombro, C.rand(C.aParte(S, 8)) < .5 ? 1 : -1);
    return S;
  }
  // ---------- As construções da Cidade ----------
  // Qual construção mora em cada lugar. predio: o nome de uma, ou uma lista: aí a semente da aventura escolhe, sem repetir entre os lugares que dividem a
  // mesma lista (os dois lados da bifurcação nunca mostram a mesma). Sai de um sorteio só dela, então não mexe nas peças nem nas lojas
  // S.predios: { lugar: id } troca à mão (laboratório). S.semPredio: a mesma fase, com o tabuleiro vazio, pra comparar
  function predioDe(S, id) {
    const N = lugar(S, id); if (!N || !N.predio) return null; if (S.predios && S.predios[id]) return S.predios[id]; if (!Array.isArray(N.predio)) return N.predio;
    const irmaos = lados(S), l = S.torta && S.torres ? S.torres.split(',') : C.shuffle(C.aParte({ seed: S.seed, level: 60, phase: 1 }, 7), N.predio.slice()); return l[irmaos.indexOf(id) % l.length];
  }
  const lados = S => { const N = regiao(S).nos; return Object.keys(N).filter(x => Array.isArray(N[x].predio)); };   // os lugares que dividem a lista
  // A Casa Torta só fica viva com a Fragilidade. Com S.torta, a cidade já nasce sabendo quem está chegando: quem traz a relíquia encontra a casa em 3 de
  // cada 4 aventuras, sempre com outra construção do lado; quem não traz recebe duas das outras. Não é sempre de propósito: com o broche Cascata a pessoa
  // começa com a relíquia, e uma certeza deixaria de ser descoberta. Sorteia uma vez, na chegada, e fica escrito em S.torres: recarregar não muda, e vender
  // a relíquia no caminho também não. O sorteio é só dele: não mexe nas peças nem nas lojas
  const TORTA = .75;
  function escolheTorres(S) {
    const l = lados(S); if (!S.torta || S.torres || !l.length) return; const D = C.aParte({ seed: S.seed, level: 60, phase: 1 }, 7), todas = C.shuffle(D, lugar(S, l[0]).predio.slice()), duas = todas.filter(x => x !== 'instavel').slice(0, l.length);
    if (C.hasRelic(S, 'fragil') && C.rand(D) < TORTA) duas[Math.floor(C.rand(D) * duas.length)] = 'instavel'; S.torres = duas.join();
  }
  // virada: metade das aventuras vê a construção de trás pra frente. No laboratório dá pra escolher
  function predioVirado(S, id) { if (S.virar != null) return !!S.virar; return C.rand(C.aParte({ seed: S.seed, level: 61, phase: Object.keys(regiao(S).nos).indexOf(id) }, 7)) < .5; }
  function poePredio(S, id) { if (S.semPredio) return; const D = C.aParte(S, 7); Cid.monta(S, predioDe(S, id), { sorte: () => C.rand(D), virada: predioVirado(S, id) }); }
  // Escolher um caminho é entrar nele: daqui em diante a outra ponta da bifurcação está perdida.
  // Devolve a tela que abre, ou null se não dá pra ir
  function entra(S, id) {
    if (id === aqui(S) && lojaAberta(S)) { if (!(id in S.mapa.fez)) C.encomendaBob(S); S.mapa.dentro = true; return 'loja'; }   // fez: já saiu dela uma vez, então é a mesma loja
    if (!livres(S).includes(id)) return null;
    const { tela } = tipo(S, id); if (tela === 'ponte') return null;   // nela só se passa pagando: atravessaPonte
    if (tela === 'portao') { atravessa(S, id); return tela; }
    S.mapa.trilha.push(id); S.mapa.dentro = true;
    if (tela === 'fase') { montaFase(S, id); delete S.mapa.deve; C.startPhase(S); }   // a conta da ponte é paga uma vez, aqui
    if (tela === 'loja') C.encomendaBob(S);
    if (PREMIOS[tela]) S.mapa.premios[id] = { ofertas: PREMIOS[tela](S), escolheu: null, saiu: null };
    return tela;
  }
  // Passar pelo portão troca de região. O que é do lugar (caminho, pontes, fases concluídas) vai pra `antes` e a nova começa em branco.
  // O que é da aventura (relíquias e o que elas juntaram, moedas, níveis, itens e usos, pontos, estatísticas, semente) mora fora de S.mapa: ninguém mexe
  // para: a região de destino, se a passagem disser qual. Sem isso, a próxima da lista
  function atravessa(S, id) {
    const m = S.mapa, para = lugar(S, id).para, r = para ? REGIOES.findIndex(R => R.id === para) : m.r + 1; m.antes.push({ r: m.r, trilha: [...m.trilha, id], fez: m.fez, pontes: m.pontes, premios: m.premios });
    Object.assign(m, limpo(), { r }); escolheTorres(S);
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
    p.escolheu = id == null ? null : id; if (!forja && id != null) C.pegou(S, id); sai(S); return true;
  }
  // ---------- A ponte abandonada ----------
  // As três relíquias da ponte saem da semente da aventura, com os pesos da loja: são as mesmas do começo ao fim, dá pra olhar quantas vezes quiser.
  // Se a pessoa já tem uma delas (comprou antes, ou veio com o broche), a próxima da fila entra no lugar
  // Por isso ela só conhece o que já estava liberado quando a aventura começou (S.noInicio), no catálogo daquela versão: quem já olhou as três não as vê trocar
  function daPonte(S) {
    const fila = []; for (let k = 0; k < 9 && fila.filter(id => !C.hasRelic(S, id)).length < 3; k++) { const l = C.doBau({ seed: S.seed, level: 40 + k, phase: 7, relics: fila.map(id => ({ id })), colorsOn: S.colorsOn, numColors: S.numColors, abertas: S.noInicio, cat: S.catalogo || 1 }); if (!l.length) break; fila.push(...l); }
    return fila.filter(id => !C.hasRelic(S, id)).slice(0, 3);
  }
  // Onde ela está nesta região, se existir
  const lugarDaPonte = S => Object.keys(regiao(S).nos).find(id => lugar(S, id).tipo === 'ponte' && existe(S, id)) || null;
  // Tudo que dá pra saber antes de decidir, sem mudar nada: as três ofertas, o preço e com quantas peças ficaria cada fase que vem depois.
  // pode: a pessoa está na margem e a escolha é agora. presente: esta é a travessia que o Farol dá (S.presente, posto por farol/farol.js).
  // preco: o que ela cobra sem o presente, e o que as próximas vão cobrar
  // null = ela não existe nesta aventura, ou já ficou pra trás
  function ponte(S) {
    const id = S && S.mapa && !acabou(S) ? lugarDaPonte(S) : null; if (!id || !(livres(S).includes(id) || adiante(S, aqui(S)).has(id))) return null;
    const preco = S.precoDaPonte != null ? S.precoDaPonte : lugar(S, id).custo, presente = !!S.presente && preco > 0, custo = presente ? 0 : preco, T = JSON.parse(JSON.stringify(S)); delete T.mapa.deve; const pagou = JSON.parse(JSON.stringify(T)); pagou.mapa.trilha.push(id); pagou.mapa.fez[id] = 0; pagou.mapa.deve = custo;   // como vai estar do outro lado
    return { id, custo, presente, preco, ofertas: daPonte(S), pode: livres(S).includes(id), depois: saidas(S, id).map(f => ({ id: f, tipo: lugar(S, f).tipo, nome: curto(S, f), antes: ficha(T, f).pecas, fica: ficha(pagou, f).pecas })) };
  }
  // Atravessar: paga, leva a relíquia escolhida e fica do outro lado, tudo na mesma conta. Ou acontece inteiro, ou não acontece nada.
  // As peças saem da próxima fase, então a dívida viaja com a partida até ela. j: com os espaços cheios, qual relíquia sai
  function atravessaPonte(S, qual, j) {
    const p = ponte(S); if (!p || !p.pode || !p.ofertas.includes(qual) || (cheia(S) && !S.relics[j])) return false; const saiu = cheia(S) ? S.relics[j].id : null;
    if (saiu) S.relics.splice(j, 1, { id: qual, x: 0 }); else S.relics.push({ id: qual, x: 0 }); C.pegou(S, qual);
    S.mapa.trilha.push(p.id); S.mapa.fez[p.id] = 0; S.mapa.premios[p.id] = { ofertas: p.ofertas, escolheu: qual, saiu, pagou: p.custo }; if (p.custo) S.mapa.deve = p.custo; if (p.presente) { S.mapa.premios[p.id].presente = 1; delete S.presente; } return true;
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
    if (S.status === 'shop' && saidas(S, id).some(x => tipo(S, x).tela === 'portao')) { m.pontes[trecho] = linhasDe(ev); m.abre = true; S.shop = null; }   // a última limpeza acende o portão
    if (N.premio != null && S.status === 'shop') { const d = N.premio - S.lastReward.base; S.lastReward.base += d; S.lastReward.total += d; S.coins += d; S.stats.coins += d; }   // laboratório
    if (N.moedas && S.status === 'shop') {
      S.lastReward.extra = N.moedas; S.lastReward.total += N.moedas;
      S.coins += N.moedas; S.stats.coins += N.moedas;
    }
    if (S.status === 'shop' && (regiao(S).constroi || []).includes(trecho)) { m.pontes[trecho] = linhasDe(ev); m.trilha.push(N.vai[0]); m.travessia = trecho; }
    if (S.caixa) Caixa.venceu(S, id);   // a escolha de uma peça nova, se for a hora dela
    return true;
  }
  // Partida guardada de antes de os cristais também vencerem o Guardião: os que faltam passam a valer. Quem já tinha quebrado os três segue pela meta
  function atualiza(S) { if (S.armadura == null) S.armadura = S.cristal == null ? 0 : (S.quebrados || 0) + 1 + (S.cristais || []).length; if (S.mapa) escolheTorres(S); return S; }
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
  // Vender é no balcão da loja ou no meio de uma fase. Pro núcleo, o mapa, a Forja, o Baú e a ponte também são "entre fases", mas ali não
  // tem loja nenhuma aberta: as relíquias da pessoa são só pra olhar, ou pra trocar
  const podeVender = S => C.canSell(S) && (!S.mapa || S.status === 'play' || (S.mapa.dentro && tipo(S, aqui(S)).tela === 'loja'));
  // O núcleo de sempre, com duas diferenças (e, com a Caixa, o que as suas peças renderam): vencer uma fase conclui o lugar dela no mapa, e só se vende onde dá pra vender
  const nucleo = Object.assign({}, C, {
    canSell: podeVender, sell: (S, j) => podeVender(S) && C.sell(S, j),
    place(S, ...a) { const sem = S.caixa ? Caixa.sem(S, ...a) : 0, ev = C.place(S, ...a); if (ev) { if (S.caixa) { ev.rendeu = Caixa.rendeu(ev, sem); Caixa.anota(S, ev); } confere(S, ev); } return ev; },   // sem: quanto a mesma jogada daria com a peça comum
    mold(S, ...a) { const ev = C.mold(S, ...a); if (ev) confere(S, ev); return ev; },
    poeBloco(S, ...a) { const ev = C.poeBloco(S, ...a); if (ev) confere(S, ev); return ev; },
  });

  // ---------- Consultar ----------
  // Como a fase de um lugar vai ser, sem entrar nela
  const espia = (S, id) => montaFase(JSON.parse(JSON.stringify(S)), id);
  // A primeira fase que vem depois daqui (a loja usa pra dizer o que vem a seguir)
  function proximaFase(S) {
    const fila = [...saidas(S, aqui(S))];
    while (fila.length) { const id = fila.shift(); if (tipo(S, id).tela === 'fase') return id; fila.push(...saidas(S, id)); }
    return null;
  }
  // A última fase por onde passei (depois de vencer, o jogador pode já estar na loja seguinte)
  const ultimaFase = S => [...S.mapa.trilha].reverse().find(id => tipo(S, id).tela === 'fase') || null;
  // a construção de um lugar sem nome próprio dá o nome a ele
  const daCasa = (S, id) => { const N = lugar(S, id); return N.predio && !N.nome && !S.semPredio && Cid.existe(predioDe(S, id)) ? Cid.PREDIOS[predioDe(S, id)].nome : null; };
  const nome = (S, id) => lugar(S, id).nome || daCasa(S, id) || tipo(S, id).nome;
  const curto = (S, id) => lugar(S, id).curto || daCasa(S, id) || tipo(S, id).curto || nome(S, id);
  // Os passos da região, pro alto do tabuleiro: as fases por onde passei, a de agora e as que faltam.
  // Onde ainda dá pra escolher, o passo é só "Caminho"
  function passos(S) {
    const fase = id => tipo(S, id).tela === 'fase', out = S.mapa.trilha.filter(fase).map(id => ({ nome: curto(S, id), chefe: lugar(S, id).tipo === 'chefe', foi: id in S.mapa.fez, agora: id === aqui(S) && S.mapa.dentro }));
    for (let l = [aqui(S)]; ;) {
      const prox = new Set(), fila = l.flatMap(id => saidas(S, id)); while (fila.length) { const id = fila.pop(); if (fase(id)) prox.add(id); else fila.push(...saidas(S, id)); }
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
    Object.assign(F, { final: N.nivel === C.ultimoNivel(S) && N.fase === 2, cristais: N.cristais || 0, meta: P.target, pecas: P.piecesTotal, premio: N.premio != null ? N.premio : C.CONFIG.rewards[N.fase], extra: N.moedas || 0, fez: S.mapa.fez[id] });
    if (N.pecas && N.tipo === 'elite') F.menos = Math.max(0, C.CONFIG.pieces[N.fase] - N.pecas);
    if (N.predio && !S.semPredio) { F.predio = predioDe(S, id); F.virada = predioVirado(S, id); }
    if (N.guarda) F.guarda = N.guarda; if (N.ombro) F.ombro = S.cadaOmbro != null ? S.cadaOmbro : N.ombro;
    if (cobra(S, id)) F.deve = S.mapa.deve;   // F.pecas já vem sem as que ficaram na ponte
    if (B) Object.assign(F, { chefe: P.boss, nome: (B.fixo ? '' : 'Chefe: ') + B.name, aviso: B.desc });
    if (id === 'distrito') F.aviso = F.ombro ? 'A cada ' + (F.ombro === 1 ? 'mão' : F.ombro + ' mãos') + ', tudo desliza. Feche uma linha no deslize para ganhar +1 peça contra o Carregador.' : 'O deslize está desligado.';
    if (S.pecaExtraChefe && (id === 'guardiao' || id === 'carregador')) F.bonusChefe = 1;
    return F;
  }
  // Partida guardada: só serve se o caminho dela ainda existe no mapa de hoje
  function serve(S) {
    const m = S && S.mapa, todas = regioes(S), certa = (r, x) => !!todas[r] && Array.isArray(x.trilha) && x.trilha[0] === 'inicio' && !!x.fez && !!x.pontes && !!x.premios && x.trilha.every((id, i) => todas[r].nos[id] && (!i || todas[r].nos[x.trilha[i - 1]].vai.includes(id)));
    return !!m && (m.v === VERSAO || m.v === 3 || m.v === 2) && Array.isArray(m.antes) && m.antes.length > 0 === m.r > 0 && certa(m.r, m) && m.antes.every(a => certa(a.r, a));   // sem exigir que as regiões venham em fila: um dia uma pode ficar ao lado da outra
  }
  // A aventura inteira, região por região: [{ r, trilha, fez, premios }]
  const jornada = S => S.mapa ? [...S.mapa.antes, S.mapa] : [];
  // Os caminhos escolhidos nas bifurcações, do primeiro ao último: [{ r, id }]
  const nomeEm = (r, id, S) => { const N = regioes(S)[r].nos[id]; if (S && S.mapa && S.mapa.r === r && daCasa(S, id)) return daCasa(S, id); return N.curto || TIPOS[N.tipo].curto || N.nome || TIPOS[N.tipo].nome; };
  // Entre a loja e a ponte, só a ponte é desvio: ir à loja é o caminho de sempre
  const escolhas = S => jornada(S).flatMap(m => { const N = regioes(S)[m.r].nos; return m.trilha.filter((id, i, t) => i && (N[id].pede && N[id].tipo !== 'subida' || N[t[i - 1]].vai.filter(x => !N[x].pede).length > 1)).map(id => ({ r: m.r, id })); });

  const Mapa = { HOJE, deHoje, predioDe, predioVirado, escolheTorres, TIPOS, REGIOES, ANTERIORES, nucleo, comeca, regiao, lugar, tipo, aqui, livres, lojaAberta, naPorta, rotas, linhasDe, ultimaFase, faltam, jornada, escolhas, nomeEm, premio, cheia, aceita, existe, saidas, proximasFases, lugarDaPonte, ponte, daPonte, atravessaPonte, adiante, estado, estadoCaminho, entra, sai, confere, atualiza, espia, proximaFase, nome, curto, passos, ficha, serve, acabou };
  if (node) module.exports = Mapa; else root.Mapa = Mapa;
})(typeof globalThis !== 'undefined' ? globalThis : this);
