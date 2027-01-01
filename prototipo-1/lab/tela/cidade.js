// A aba Cidade do laboratório: os seis modos, com o que se chega, as metas, e a conversa do fim (a avaliação e a comparação).
// O que cada experiência monta está em lab/nucleo/cidade.js. As partidas, os tempos e as respostas ficam em dados.js, como as das outras abas.
(function (root) {
  'use strict';
  const L = root.Lab, { Regras, Dados, Medidor, Experiencias: X } = L, J = root.Jogo, { h, n0, n1, seg } = L.Graficos, C = root.Mapa.nucleo, Cid = root.Cidade, A = root.CidadeArte;
  // as escolhas da aba, guardadas entre uma visita e outra
  const E = Object.assign({ chegada: 'equilibrada', faixa: 'B', ombro: '', virada: '', predio: 'chamine', semente: '', metas: {}, fragil: 'D', torta: 'sim', alivio: 'peso' }, Dados.le('cidade', {})), lembra = () => Dados.poe('cidade', E);
  const FAIXAS = { A: ['A · Referência', 'As mesmas metas das Minas. Uma construção quase resolve a fase.'], B: ['B · Intermediária', 'Perto de três vezes as das Minas. É por onde eu começaria.'], C: ['C · Desafiadora', 'Perto de quatro vezes. Pede cascata, combo e a Caixa trabalhando.'] };
  // As três regras que chegaram com a Cidade. Cada uma liga e desliga sozinha; versão 1 é tudo como antes, versão 2 é tudo novo
  const V1 = { fragil: '', torta: '', alivio: '' }, V2 = { fragil: 'D', torta: 'sim', alivio: 'peso' }, igualA = V => Object.keys(V).every(k => E[k] === V[k]), regras = () => ({ fragil: E.fragil, torta: E.torta, alivio: E.alivio });
  const NOVAS = [
    ['fragil', 'Fragilidade', { '': ['Original', 'Quebra a peça cortada, e só.'], B: ['Golpe', '+' + C.ESTILHACO.B.v + ' Mult por bloco quando os pedaços fecham outra linha ao cair.'], D: ['Estilhaços', 'A peça cortada racha. Cada estilhaço que sai numa linha dá +' + C.ESTILHACO.D.v + ' Fichas, na hora ou depois.'] }],
    ['torta', 'Casa Torta', { '': ['Pra todos', 'Aparece pra qualquer um, em metade das aventuras.'], sim: ['Com Fragilidade', 'Só aparece pra quem tem a relíquia, em 3 de cada 4 aventuras, sempre com outra construção do lado.'] }],
    ['alivio', 'Troca que fecha linha', { '': ['Original', 'Só os pontos da linha.'], so: ['Reação', 'Ele sente o alívio, e a meta continua a mesma.'], peso: ['Meta diminui', 'Ele sente o alívio, e cada linha tira ' + Math.round(C.ALIVIO.linha * 100) + '% da meta, até a metade.'] }],
  ];
  // Sem relíquia nenhuma as metas de verdade são impossíveis: estas são as que um robô atento alcança em metade das vezes, só com construção e combo
  const SEM = { telhados: 1900, torreE: 2400, torreD: 2400, distrito: 2600, carregador: 2300 };
  const maquete = (id, u = 2, virada) => { const P = A.daPlanta(virada ? Cid.vira(Cid.PREDIOS[id].planta) : Cid.PREDIOS[id].planta), s = h('span', { class: 'planta' }); s.innerHTML = A.mini(P.casas, P.pid, u, { torta: id === 'instavel' }); return s; };

  // ==================== O que a pessoa faz por conta própria ====================
  // Repetir, pedir outra, largar no meio: diz mais que uma nota. Fica só aqui, as 400 últimas
  const anota = (o, cfg, mais = {}) => { const l = Dados.le('habitos', []); l.push({ t: new Date().toISOString(), o, exp: cfg.exp || cfg.nome, predio: cfg.predio || '', vazio: cfg.vazio ? 1 : 0, faixa: cfg.faixa, ...mais }); Dados.poe('habitos', l.slice(-400)); };

  // ==================== Começar ====================
  const semente = () => +String(E.semente).replace(/\D/g, '') || 0, sorteia = () => 1 + Math.floor(Math.random() * 999999);
  function config(exp, o = {}) { const fases = {}; for (const l in Regras.LUGARES) if (Regras.DA_CIDADE.includes(l)) { const f = { ...(E.metas[l] || {}) }; if ((o.chegada || E.chegada) === 'nada' && f.meta == null) f.meta = SEM[l]; if (Object.keys(f).length) fases[l] = f; } return X.config({ exp, chegada: E.chegada, faixa: E.faixa, ombro: E.ombro, virada: E.virada, predio: E.predio, fases, ...regras(), ...o }); }
  // o: { semente, par: a comparação em andamento }
  function joga(cfg, o = {}) {
    const s = o.semente || semente() || sorteia(); J.guarda(); Medidor.larga(J.estado()); Regras.aplica(cfg); const T = X.monta(cfg, s); T.lab = Medidor.ficha(cfg, s, { chegada: cfg.vem, chegadaDe: cfg.vem === 'nada' ? null : 'robo' }); if (o.par) T.lab.par = o.par; J.liga(); if (J.joga(T)) L.fecha();
  }
  // As mesmas peças duas vezes. Quem vem primeiro muda com a semente: jogar de novo já é uma vantagem, e ela não pode ser sempre do mesmo lado
  const compara = (predio, s = semente() || sorteia()) => { const lado = s % 2 ? 'com' : 'sem'; joga(config('comparacao', { predio, vazio: lado === 'sem' ? 'sim' : '' }), { semente: s, par: { lado, predio, feitas: {} } }); };
  // A mesma fase com as regras de antes e com as novas. 'com' é a versão nova (as escolhas da aba, se alguma estiver ligada). o que: 'fragil' ou 'alivio'
  const doLado = (par, lado) => par.versao ? lado === 'sem' ? V1 : par.novas : { vazio: lado === 'sem' ? 'sim' : '' };
  function comparaVersoes(que, s = semente() || sorteia()) {
    const lado = s % 2 ? 'com' : 'sem', par = { versao: que, novas: { ...V1, [que]: E[que] || V2[que] }, lado, feitas: {} }, chega = que === 'fragil' && !['fragil', 'queda'].includes(E.chegada) ? { chegada: 'fragil' } : {};
    joga(config(que === 'fragil' ? 'construcao' : 'chefe', { predio: que === 'fragil' ? 'instavel' : '', ...chega, ...doLado(par, lado), nome: que === 'fragil' ? 'Comparação · Fragilidade' : 'Comparação · O Carregador' }), { semente: s, par });
  }

  // ==================== A aba ====================
  function aba(refaz) {
    const S = J.estado(), Y = S && S.lab, viva = Y && !Y.fim && S.status !== 'lost', d = h('div', { class: 'cid' }), muda = (k, v) => { E[k] = v; lembra(); refaz(); };
    const escolha = (itens, atual, f, nome) => h('div', { class: 'seg', role: 'group', 'aria-label': nome }, itens.map(([id, t]) => h('button', { 'aria-pressed': String(id === atual), onclick: () => f(id) }, t)));
    if (viva) d.append(h('section', { class: 'agora' }, h('div', {}, h('b', {}, Y.cfg.id === 'jogo' ? 'Sua aventura está em andamento' : 'Em andamento: ' + Y.cfg.nome), h('span', {}, 'O tempo está parado enquanto o painel está aberto.')), h('div', { class: 'acoes' }, h('button', { class: 'forte', onclick: L.fecha }, 'Continuar'), Y.cfg.id !== 'jogo' && J.minha() && h('button', { onclick: () => J.largaTeste() }, 'Voltar pra minha aventura'))));
    if (L.ultimaDaCidade) d.append(h('section', { class: 'agora' }, h('div', {}, h('b', {}, 'A última aventura acabou'), h('span', {}, 'Quer contar como foi? São toques rápidos.')), h('div', { class: 'acoes' }, h('button', { class: 'forte', onclick: () => fim(L.ultimaDaCidade) }, 'Avaliar'))));

    // ---------- a aventura inteira ----------
    // São testes, com gaveta própria: a aventura da pessoa espera guardada
    const inteira = o => L.joga(Regras.nova({ modo: 'aventura', caixa: 'sim', ...o }), { semente: semente() || undefined });
    d.append(h('h2', {}, 'Aventura'), h('div', { class: 'modos dois' },
      h('article', { class: 'modo grande' }, h('h3', {}, 'Completa'), h('p', {}, 'Vale, Minas e Cidade Suspensa, em sequência, com as regras e as metas escolhidas aqui embaixo.'), h('button', { class: 'forte', onclick: () => inteira({ id: 'completa', nome: 'Aventura completa', cidade: 'sim', faixa: E.faixa, ...regras() }) }, 'Começar')),
      h('article', { class: 'modo' }, h('h3', {}, 'Vale e Minas'), h('p', {}, 'Como era antes da Cidade. Acaba no Guardião.'), h('button', { onclick: () => inteira({ id: 'duas', nome: 'Vale e Minas' }) }, 'Começar'))));

    // ---------- as regras ----------
    const poeTodas = V => { Object.assign(E, V); lembra(); refaz(); }, qual = igualA(V2) ? '2' : igualA(V1) ? '1' : '';
    d.append(h('h2', {}, 'Regras'), h('p', { class: 'sub' }, 'Valem na Completa e em tudo daqui pra baixo.'), escolha([['1', 'Versão 1'], ['2', 'Versão 2']], qual, v => poeTodas(v === '1' ? V1 : V2), 'Versão das regras'),
      h('details', { class: 'mais regras', open: !!E.uma || !qual, ontoggle: e => { E.uma = e.currentTarget.open; lembra(); } }, h('summary', {}, qual ? 'Mudar uma de cada vez' : 'Misturadas: uma de cada vez'), NOVAS.map(([id, nome, op]) => h('div', { class: 'campo' }, h('span', {}, nome), escolha(Object.entries(op).map(([k, v]) => [k, v[0]]), E[id], v => muda(id, v), nome), h('p', { class: 'sub' }, op[E[id]][1])))),
      h('div', { class: 'acoes dupla' }, h('button', { onclick: () => comparaVersoes('fragil') }, 'Comparar a Fragilidade'), h('button', { onclick: () => comparaVersoes('alivio') }, 'Comparar o Carregador')), h('p', { class: 'sub' }, 'Comparar joga as mesmas peças duas vezes, com a regra de antes e com a nova.'));

    // ---------- com o que se chega ----------
    const R = X.chegadaDe(E.chegada), T = R.id === 'robo' ? null : X.chega(R.id), esp = T ? T.caixa.pecas.filter(p => p.m).length : 0;
    d.append(h('h2', {}, 'Direto na Cidade'), h('p', { class: 'sub' }, 'Com o que você chega. Menos a primeira, são aventuras de verdade: um robô venceu o Vale e as Minas e parou na porta.'), h('div', { class: 'fichas chegadas' }, X.CHEGADAS.map(c => h('button', { 'aria-pressed': String(c.id === R.id), onclick: () => muda('chegada', c.id) }, c.nome))),
      h('p', { class: 'detalhe' }, R.sub + (T && T.relics.length ? ' ' + T.relics.map(r => C.RELICS[r.id].name).join(', ') + '. ' + esp + ' especiais, ' + T.coins + ' moedas' + (T.items.length ? ', ' + T.items.map(i => C.ITEMS[i].name).join(' e ') : '') + '.' : R.id === 'nada' ? ' As metas descem pra caber sem combinação.' : '')));
    d.append(h('div', { class: 'campo' }, h('span', {}, 'Metas'), escolha(Object.entries(FAIXAS).map(([k, v]) => [k, v[0]]), E.faixa, v => muda('faixa', v), 'Metas')), h('p', { class: 'sub' }, FAIXAS[E.faixa][1] + ' ' + ['telhados', 'torreE', 'carregador'].map(l => n0(valor(l).meta)).join(', ') + ' pontos.'));

    // ---------- os quatro jeitos de entrar ----------
    d.append(h('div', { class: 'modos' }, h('article', { class: 'modo grande' }, h('h3', {}, 'Cidade isolada'), h('p', {}, 'A região inteira: Os Telhados, uma construção à escolha, a loja e o Carregador.'), h('button', { class: 'forte', onclick: () => joga(config('cidade')) }, 'Subir'))));
    d.append(h('h3', {}, 'Construções'), h('p', { class: 'sub' }, 'Escolha uma. Jogar abre a fase dela direto. Comparar joga as mesmas peças duas vezes: com ela e com o tabuleiro vazio.'), h('div', { class: 'plantas' }, Cid.ORDEM().map(id => h('button', { class: 'pl', 'aria-pressed': String(E.predio === id), onclick: () => muda('predio', id) }, maquete(id, 2, E.virada === 'sim'), h('b', {}, Cid.PREDIOS[id].nome)))), h('p', { class: 'detalhe' }, Cid.PREDIOS[E.predio].ideia),
      h('div', { class: 'acoes dupla' }, h('button', { class: 'forte', onclick: () => joga(config('construcao')) }, 'Jogar'), h('button', { onclick: () => compara(E.predio) }, 'Comparar com e sem')));
    d.append(h('h3', {}, 'O Carregador'), h('div', { class: 'campo' }, h('span', {}, 'De quanto em quanto ele troca de ombro'), escolha([['1', '1 mão'], ['', '2 mãos'], ['3', '3 mãos'], ['4', '4 mãos'], ['0', 'Nunca']], E.ombro, v => muda('ombro', v), 'Troca de ombro')), h('div', { class: 'acoes' }, h('button', { class: 'forte', onclick: () => joga(config('chefe', { predio: '' })) }, 'Enfrentar')));

    // ---------- cenas prontas e ajustes ----------
    d.append(h('details', { class: 'mais', open: !!E.aberto, ontoggle: e => { E.aberto = e.currentTarget.open; lembra(); } }, h('summary', {}, 'Ajustes e cenas prontas'),
      h('label', { class: 'campo semente' }, h('span', {}, 'Semente das peças'), h('input', { inputmode: 'numeric', value: E.semente, placeholder: 'nova a cada partida', oninput: e => { E.semente = e.target.value; lembra(); } })), h('p', { class: 'sub' }, 'O mesmo número dá as mesmas peças, com ou sem construção e em qualquer meta.'),
      h('div', { class: 'campo' }, h('span', {}, 'Lado do desenho'), escolha([['', 'Sorteado'], ['nao', 'Como desenhado'], ['sim', 'De trás pra frente']], E.virada, v => muda('virada', v), 'Lado do desenho')),
      ...['telhados', 'torreE', 'distrito', 'carregador'].map(l => ajuste(l, refaz)),
      h('h3', {}, 'Cenas prontas'), h('p', { class: 'sub' }, 'Um instante só, já montado. Não entram nos resultados.'), h('div', { class: 'acoes dupla' }, CENAS.map(c => h('button', { onclick: () => cena(c) }, c.nome)))));
    d.append(resumo()); return d;
  }
  // a meta e as peças de um lugar, já com a faixa e os ajustes
  const valor = l => { const c = config('cidade'); return Regras.valores(c)[l]; };
  function ajuste(l, refaz) {
    const base = Regras.valores({ ...config('cidade'), fases: E.chegada === 'nada' ? { [l]: { meta: SEM[l] } } : {} })[l], m = E.metas[l] || {}, poe = (k, v) => { const f = { ...(E.metas[l] || {}) }; if (v == null || v === base[k]) delete f[k]; else f[k] = v; E.metas = { ...E.metas, [l]: f }; if (l === 'torreE') E.metas.torreD = { ...f }; lembra(); refaz(); };
    const num = (k, nome, passo, min, max) => { const v = m[k] == null ? base[k] : m[k]; return h('div', { class: 'numero' + (m[k] != null ? ' mudou' : '') }, h('span', {}, nome), h('div', {}, h('button', { 'aria-label': 'Menos ' + nome, onclick: () => poe(k, Math.max(min, v - passo)) }, '−'), h('input', { inputmode: 'numeric', value: v, 'aria-label': nome, onchange: e => poe(k, Math.max(min, Math.min(max, +e.target.value.replace(/\D/g, '') || base[k]))) }), h('button', { 'aria-label': 'Mais ' + nome, onclick: () => poe(k, Math.min(max, v + passo)) }, '+')), h('small', {}, m[k] != null ? h('button', { onclick: () => poe(k, null) }, 'voltar pra ' + n0(base[k])) : 'da faixa')); };
    return h('fieldset', {}, h('legend', {}, { telhados: 'Os Telhados', torreE: 'Construção à escolha', distrito: 'Distrito Suspenso', carregador: 'O Carregador' }[l]), h('div', { class: 'campos' }, num('meta', 'Meta', l === 'telhados' ? 500 : 1000, 100, 99990), num('pecas', 'Peças', 1, 6, 36)));
  }

  // ==================== Cenas prontas ====================
  const mao = (...l) => l.map(p => p && ({ c: 1, ...(typeof p === 'string' ? { s: p } : p) })), CENAS = [
    { nome: '720 pontos: uma linha derruba tudo', exp: 'construcao', predio: 'chamine', chegada: 'nada', virada: 'nao', mao: mao('i3v', 'o2', 't4a'), relics: [] },
    { nome: '1.360 com a Avalanche', exp: 'construcao', predio: 'chamine', chegada: 'nada', virada: 'nao', mao: mao('i3v', 'o2', 't4a'), relics: ['avalanche'] },
    { nome: 'O sino em cima da viga', exp: 'construcao', predio: 'campanario', chegada: 'equilibrada', virada: 'nao', mao: mao('d2v', 'l3c', 'i4h') },
    { nome: 'Duas torres e um Espelho', exp: 'construcao', predio: 'gemeas', chegada: 'espelho', virada: 'nao', mao: mao({ s: 'o2', m: 'espelho' }, { s: 'd2h', m: 'espelho' }, 'r32') },
    { nome: 'Uma Semente no corredor', exp: 'construcao', predio: 'jardins', chegada: 'semente', virada: 'nao', mao: mao({ s: 'd2v', m: 'semente' }, 'l3a', 'd2h') },
    { nome: 'A casa torta e a Fragilidade', exp: 'construcao', predio: 'instavel', chegada: 'queda', virada: 'nao', mao: mao('i4h', 'd2h', 'i3v') },
    { nome: 'Os estilhaços fecham duas linhas', exp: 'construcao', predio: 'instavel', chegada: 'equilibrada', virada: 'nao', planta: ['........', '........', '........', '...PP...', '...PP...', 'CCCPPDD.', 'EEE.FFFF', 'AAA.BBBB'], mao: mao('d2v', 'o2', 'i3h'), relics: ['fragil', 'prumo'] },
    { nome: 'A Casa Torta na bifurcação', exp: 'cidade', chegada: 'fragil', virada: '', bifurca: true },
    { nome: 'Falta o telhado: a troca fecha duas', exp: 'chefe', predio: '', chegada: 'equilibrada', virada: 'nao', planta: ['........', 'AA......', '.BB.....', '..CC..D.', '...EE.D.', 'F..GG...', 'F.HHH...', 'III..JJ.'], ombro: 1, mao: mao('i3h', null, null) },
    { nome: 'A última peça antes da troca', exp: 'chefe', predio: '', chegada: 'equilibrada', virada: 'nao', ombro: -1, mao: mao('o2', null, null) },
    { nome: 'O Carregador descansa', exp: 'cidade', chegada: 'equilibrada', virada: 'nao', vence: true },
    { nome: 'O Guardião cai e a escada sobe', exp: 'escada', chegada: 'equilibrada' },
  ];
  function cena(c) {
    if (c.exp === 'escada') return escada(); const cfg = X.config({ exp: c.exp, chegada: c.chegada, faixa: 'B', predio: c.predio || '', virada: c.virada, ...regras() }); J.guarda(); Medidor.larga(J.estado()); Regras.aplica(cfg); let S = X.monta(cfg, 4242);
    if (c.vence) { S.mapa.trilha = Regras.LUGARES.carregador.caminho.slice(); for (const id of S.mapa.trilha.slice(1)) S.mapa.fez[id] = 1; root.Mapa.entra(S, 'carregador'); S.board.fill(-1); S.pid.fill(0); for (let k = 1; k < 8; k++) { S.board[56 + k] = k % 4; S.pid[56 + k] = 900 + k; } S.hand = mao('m1', 'o2', null); S.score = S.target - 10; }
    if (c.bifurca) { S.mapa.trilha = Regras.LUGARES.torreE.caminho.slice(); S.mapa.fez = { telhados: 12000 }; S.status = 'shop'; S.torta = 1; S.torres = 'gemeas,instavel'; }   // com as duas de pé, pra ver a escolha
    if (c.planta) { S.board.fill(-1); S.pid.fill(0); Cid.PREDIOS.__c = { planta: c.planta }; const p = S.predio; Cid.monta(S, '__c', { sorte: () => .3 }); S.predio = p; delete Cid.PREDIOS.__c; }
    if (c.relics) S.relics = c.relics.map(id => ({ id, x: 0 })); if (c.mao) S.hand = c.mao.map(p => p && { ...p, k: S.caixa.pecas.findIndex(q => q.s === p.s) }); if (c.ombro) { S.ombroEm = 1; S.ombroLado = c.ombro; }
    S.lab = Medidor.ficha({ ...cfg, nome: 'Cena: ' + c.nome }, 4242, {}); S.lab.atalho = true; J.liga(); if (J.joga(S)) L.fecha();
  }
  // o Guardião a uma linha de cair, numa aventura que segue até a Cidade
  function escada() { const R = X.chegadaDe('equilibrada'), cfg = Regras.nova({ id: 'cena', nome: 'Cena: a escada', modo: 'aventura', caixa: 'sim', cidade: 'sim', faixa: 'B' }); J.guarda(); Medidor.larga(J.estado()); Regras.aplica(cfg); const S = X.chega(R.id); const a = S.mapa.antes.pop(); Object.assign(S.mapa, { r: 1, trilha: a.trilha.slice(0, -2), fez: a.fez, pontes: {}, premios: a.premios, dentro: false }); delete S.mapa.fez.guardiao; S.faixa = 'B'; S.status = 'shop'; root.Mapa.entra(S, 'guardiao'); S.board.fill(-1); S.pid.fill(0); for (let k = 1; k < 8; k++) { S.board[56 + k] = k % 4; S.pid[56 + k] = 900 + k; } S.hand = mao('m1', 'o2', null); S.score = S.target - 10; S.lab = Medidor.ficha(cfg, S.seed, {}); S.lab.atalho = true; J.liga(); if (J.joga(S)) L.fecha(); }

  // ==================== O fim de uma experiência ====================
  // Perguntas de um toque. Só aparecem as que fazem sentido pro que foi jogado, e nenhuma é obrigatória. A resposta é guardada na hora
  const SIM = [['sim', 'Sim'], ['meio', 'Mais ou menos'], ['nao', 'Não']], PERGUNTAS = [
    { id: 'c_entendi', t: 'Entendi como derrubar a construção?', op: SIM, se: o => o.predio }, { id: 'c_proposito', t: 'Provoquei uma cascata de propósito?', op: SIM, se: () => true }, { id: 'c_poder', t: 'Senti minha estratégia poderosa?', op: SIM, se: o => o.vem !== 'nada' },
    { id: 'c_especiais', t: 'As peças especiais mudaram minhas decisões?', op: SIM, se: o => o.vem !== 'nada' }, { id: 'c_construcao', t: 'A construção foi divertida ou atrapalhou?', op: [['divertida', 'Divertida'], ['tanto', 'Tanto faz'], ['atrapalhou', 'Atrapalhou']], se: o => o.predio }, { id: 'c_chefe', t: 'O Carregador pareceu justo?', op: SIM, se: o => o.chefe },
    { id: 'c_longa', t: 'O tamanho da aventura', op: [['curta', 'Curta'], ['boa', 'Boa'], ['longa', 'Longa demais']], se: o => o.aventura }, { id: 'c_prefiro', t: 'Prefiro jogar com ou sem construções?', op: [['com', 'Com'], ['tanto', 'Tanto faz'], ['sem', 'Sem']], se: o => o.par || o.aventura },
    { id: 'c_fragil', t: 'Vi a Fragilidade fazer uma jogada acontecer?', op: SIM, se: o => o.fragil }, { id: 'c_troca', t: 'Usei a troca do Carregador a meu favor?', op: SIM, se: o => o.chefe }, { id: 'c_versao', t: 'Qual versão foi melhor de jogar?', op: [['nova', 'A nova'], ['tanto', 'Tanto faz'], ['antiga', 'A de antes']], se: o => o.versao }, { id: 'c_denovo', t: 'Fiquei com vontade de jogar de novo?', op: SIM, se: () => true },
  ];
  const janela = h('dialog', { class: 'fim cidfim', 'aria-label': 'Como foi' }); L.raiz.append(janela); janela.addEventListener('cancel', e => { e.preventDefault(); sai(); L.abre('cidade'); }); let tocada = false; janela.addEventListener('pointerdown', () => { tocada = true; }, true); janela.addEventListener('click', e => { if (e.detail && !tocada) { e.stopPropagation(); e.preventDefault(); } }, true);
  const sai = () => { if (janela.open) janela.close(); L.aberto = false; tocada = false; };
  const linha = f => { const t = f.tempos || {}, s = ((t.reflexao || 0) + (t.arrasto || 0) + (t.animacao || 0)) / 1000; return { ok: f.resultado === 'vitoria', pecas: f.jogadas, de: f.pecas, limpezas: f.limpezas, cascatas: f.cadeias, maior: f.maiorJogada, queda: f.pontos ? Math.round(100 * (f.ptsQueda || 0) / f.pontos) : 0, tempo: s, pontos: f.pontos, meta: f.meta, desceu: f.alivioPts || 0, fechou: f.ombroFechou, trocas: f.ombros, golpes: f.golpes, estilhacos: f.estilhacos }; };
  function fim(S) {
    const Y = S.lab, c = Y.cfg, F = Y.fases[Y.fases.length - 1], av = c.modo === 'aventura'; Medidor.atualiza(S); J.pausa(); const par = Y.par; if (par && !par.feitas[par.lado]) { par.feitas[par.lado] = linha(F); } const acabouPar = par && par.feitas.com && par.feitas.sem, cidade = Y.fases.filter(f => f.ptsQueda != null);
    const perto = Dados.partidas.find(p => p.id === Y.id), R = { ...((perto && perto.avaliacao) || {}) }, o = { predio: cidade.some(f => f.predio), vem: c.vem, chefe: cidade.some(f => f.lugar === 'carregador'), aventura: av && Y.fases.length > 1, par: !!acabouPar && !par.versao, versao: !!acabouPar && !!par.versao, fragil: cidade.some(f => f.golpes != null) }, venceu = F.resultado === 'vitoria', mostraP = !par || acabouPar;
    const pinta = () => { const corpo = h('div', { class: 'miolo' }, h('h2', { class: venceu ? 'bom' : 'ruim' }, av ? venceu ? 'Aventura vencida!' : 'A aventura acabou' : venceu ? 'Fase vencida!' : 'Fase perdida'), h('p', { class: 'sub' }, c.nome + (par ? par.versao ? par.lado === 'com' ? ', com a regra nova' : ', com a regra de antes' : par.lado === 'com' ? ', com a construção' : ', tabuleiro vazio' : '') + (F.motivo ? '. ' + ({ espaco: 'Nenhuma peça coube.', pecas: 'Acabaram as peças.' }[F.motivo] || '') : '')),
      acabouPar ? tabela(par.feitas, par.versao) : numeros(Y, av),
      mostraP && !Y.atalho && h('div', { class: 'perguntas rapidas' }, h('p', { class: 'sub' }, 'Se quiser contar como foi. Toque só no que souber.'), (o.versao ? ['c_versao', 'c_fragil', 'c_troca', 'c_denovo'].map(id => PERGUNTAS.find(p => p.id === id)) : PERGUNTAS).filter(p => p.se(o)).map(p => h('div', { class: 'pergunta', role: 'group', 'aria-label': p.t }, h('span', {}, p.t), h('div', {}, p.op.map(([id, t]) => h('button', { 'aria-pressed': String(R[p.id] === id), onclick: () => { if (R[p.id] === id) delete R[p.id]; else R[p.id] = id; Dados.avalia(Y.id, { ...R }); pinta(); } }, t)))))),
      botoes(S, venceu, av, par, acabouPar)); const y = janela.scrollTop; janela.replaceChildren(corpo); janela.scrollTop = y; };
    pinta(); if (!janela.open) janela.showModal(); L.aberto = true; janela.scrollTop = 0; if (L.ultimaDaCidade === S) L.ultimaDaCidade = null;
  }
  function numeros(Y, av) {
    const l = Y.fases.filter(f => f.resultado !== 'abandono'), cid = l.filter(f => f.ptsQueda != null), so = (k, x = l) => x.reduce((a, f) => a + (f[k] || 0), 0), tempo = l.reduce((a, f) => a + linha(f).tempo, 0), ult = l[l.length - 1], tudo = Object.values(Y.tempos).reduce((a, b) => a + b, 0) / 1000;
    const itens = [[av ? 'Aventura inteira' : 'Duração', seg(av ? tudo : tempo)], ['Peças usadas', so('jogadas') + (av ? '' : ' de ' + ult.pecas)], ['Limpezas', so('limpezas')], ['Cascatas', so('cadeias')], ['Maior cascata', (n => n > 1 ? n + ' etapas' : 'nenhuma')(Math.max(0, ...cid.map(f => f.etapas)))], ['Maior jogada', n0(Math.max(0, ...l.map(f => f.maiorJogada)))], ['Pontos do que caiu', n0(so('ptsQueda', cid))], ['Peças especiais usadas', so('especiais', cid)]];
    const om = cid.find(f => f.ombros != null); if (om) itens.push(['Trocas de ombro', om.ombros + (om.ombroSegurou ? ' (segurou ' + om.ombroSegurou + ')' : '')], ['Trocas que fecharam linha', om.ombroFechou + (om.ombroPts ? ', ' + n0(om.ombroPts) + ' pontos' : '')]); if (om && om.alivioPts) itens.push(['A meta desceu', n0(om.alivioPts)]); if (om && om.espiadas != null) itens.push(['Vezes em que você espiou', om.espiadas]); if (cid.some(f => f.golpes != null)) itens.push(['Linhas que a quebra fechou', so('golpes', cid)]); if (so('ptsFragil', cid)) itens.push(['Pontos da Fragilidade', n0(so('ptsFragil', cid))]); return h('dl', { class: 'numeros' }, itens.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b))));
  }
  function tabela(f, versao) { const chefe = f.com.trocas != null, l = [['Resultado', x => x.ok ? 'venceu' : 'perdeu'], ['Pontos', x => n0(x.pontos)], ['Peças usadas', x => x.pecas + ' de ' + x.de], ['Limpezas', x => x.limpezas], ['Cascatas', x => x.cascatas], ['Maior jogada', x => n0(x.maior)], ['Pontos do que caiu', x => x.queda + '%'], ['Tempo', x => seg(x.tempo)], ...(versao && chefe ? [['Trocas que fecharam linha', x => x.fechou + ' de ' + x.trocas], ['Meta no fim', x => n0(x.meta - x.desceu)]] : []), ...(versao && !chefe ? [['Linhas que a quebra fechou', x => x.golpes || 0]] : [])]; return h('table', { class: 'lado' }, h('thead', {}, h('tr', {}, h('th', {}), h('th', {}, versao ? 'Nova' : 'Com'), h('th', {}, versao ? 'Antes' : 'Sem'))), h('tbody', {}, l.map(([t, g]) => h('tr', {}, h('th', {}, t), h('td', {}, g(f.com)), h('td', {}, g(f.sem)))))); }
  const deNovo = (c, o) => c.exp ? joga(c, o) : L.joga(c, o);   // sem exp: é a aventura inteira, desde o Vale
  function botoes(S, venceu, av, par, acabouPar) {
    const Y = S.lab, c = Y.cfg, vai = (o, f) => () => { anota(o, c, { depois: venceu ? 'venceu' : 'perdeu' }); sai(); f(); }, painel = h('button', { onclick: () => { sai(); L.abre('cidade'); } }, 'Voltar ao laboratório'), minha = J.minha() && h('button', { onclick: () => J.largaTeste() }, 'Voltar pra minha aventura');
    if (par && !acabouPar) return h('div', { class: 'acoes' }, h('button', { class: 'forte', onclick: () => { sai(); const lado = par.lado === 'com' ? 'sem' : 'com'; joga({ ...c, ...doLado(par, lado) }, { semente: Y.semente, par: { ...par, lado } }); } }, par.versao ? par.lado === 'com' ? 'Agora com a regra de antes' : 'Agora com a regra nova' : par.lado === 'com' ? 'Agora o tabuleiro vazio' : 'Agora com a construção'), painel);
    if (Y.atalho || c.id === 'jogo') return h('div', { class: 'acoes' }, painel, minha);
    return h('div', { class: 'acoes' }, par ? h('button', { class: 'forte', onclick: vai('comparou-outra', () => par.versao ? comparaVersoes(par.versao, sorteia()) : compara(par.predio, sorteia())) }, 'Comparar outra vez') : h('button', { class: 'forte', onclick: vai('outra', () => deNovo(c, { semente: sorteia() })) }, 'Outra, com novas peças'), h('button', { onclick: vai('repetiu', () => par ? par.versao ? comparaVersoes(par.versao, Y.semente) : compara(par.predio, Y.semente) : deNovo(c, { semente: Y.semente })) }, 'Repetir as mesmas peças'), !av && !par && h('button', { onclick: vai('comparou', () => compara(c.predio || 'chamine', Y.semente)) }, 'Comparar com e sem'), painel, minha);
  }

  // ==================== O que já foi jogado ====================
  function resumo() {
    const P = Dados.partidas.filter(p => p.fases.some(f => f.ptsQueda != null)), F = P.flatMap(p => p.fases.filter(f => f.ptsQueda != null && f.resultado !== 'abandono')); if (!F.length) return h('p', { class: 'vazio' }, 'Quando você jogar, um resumo por construção aparece aqui. Tudo fica só neste navegador.');
    const G = new Map(); for (const f of F) { const k = f.predio || 'vazio'; if (!G.has(k)) G.set(k, []); G.get(k).push(f); } const media = (l, g) => l.reduce((a, f) => a + g(f), 0) / l.length, hab = Dados.le('habitos', []), conta = o => hab.filter(x => x.o === o).length, largou = P.filter(p => p.resultado === 'abandono').length;
    const R = {}; for (const p of P) for (const q of PERGUNTAS) { const v = (p.avaliacao || {})[q.id]; if (v) { R[q.id] = R[q.id] || {}; R[q.id][v] = (R[q.id][v] || 0) + 1; } }
    return h('section', { class: 'mina' }, h('h2', {}, 'O que você já jogou'), h('table', { class: 'lado larga' }, h('thead', {}, h('tr', {}, ['', 'Fases', 'Venceu', 'Cascatas', 'Tempo'].map(t => h('th', {}, t)))), h('tbody', {}, [...G].map(([k, l]) => h('tr', {}, h('th', {}, k === 'vazio' ? 'Vazio' : Cid.PREDIOS[k] ? Cid.PREDIOS[k].nome : k), h('td', {}, l.length), h('td', {}, l.filter(f => f.resultado === 'vitoria').length), h('td', {}, n1(media(l, f => f.cadeias)) + ' por fase'), h('td', {}, seg(media(l, f => linha(f).tempo))))))),
      Object.keys(R).length > 0 && h('ul', { class: 'respostas' }, PERGUNTAS.filter(q => R[q.id]).map(q => h('li', {}, h('span', {}, q.t), h('b', {}, q.op.filter(([id]) => R[q.id][id]).map(([id, t]) => t + ' ' + R[q.id][id]).join(' · '))))),
      h('p', { class: 'sub' }, 'Por vontade própria: repetiu ' + conta('repetiu') + ', pediu outra ' + conta('outra') + ', largou no meio ' + largou + '.'), h('div', { class: 'acoes' }, h('button', { onclick: () => Dados.baixa('cidade-suspensa-' + new Date().toISOString().slice(0, 10) + '.json', Dados.json(), 'application/json') }, 'Baixar tudo em JSON')));
  }

  L.Cidade = { aba, joga, config, fim, cena, compara, comparaVersoes, V1, V2, CENAS, PERGUNTAS, SEM, escolhas: E, anota };
  // o jogo abre nele mesmo. Com #laboratorio no fim do endereço, o painel é a primeira tela
  if (!J.estado() && location.hash === '#laboratorio') L.abre('cidade');
})(typeof globalThis !== 'undefined' ? globalThis : this);
