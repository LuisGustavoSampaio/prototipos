// O que é um experimento: quais valores do jogo ele muda e como a partida dele começa.
// Não mexe na tela. Roda igual no navegador e no Node, pra gente e robô jogarem exatamente a mesma coisa.
//
// O jogo nunca é editado: os valores são trocados na memória enquanto o experimento vale (aplica) e voltam depois (restaura).
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, M = node ? require('../../mapa/mapa.js') : root.Mapa, C = M.nucleo, B = node ? require('../../broches/broches.js') : root.Broches, K = node ? require('../../caixa/caixa.js') : root.Caixa;
  const copia = x => JSON.parse(JSON.stringify(x)), ONDE = {}, NOS = {};   // em que região cada lugar está, e os valores originais dele
  M.REGIOES.forEach((R, r) => { for (const id in R.nos) if (!(id in ONDE)) { ONDE[id] = r; NOS[id] = copia(R.nos[id]); } }); const noDe = l => M.REGIOES[ONDE[l]].nos[l];

  // Os lugares que dá pra testar sozinhos, e por onde a pessoa teria passado pra chegar neles
  const LUGARES = {
    primeira: { nome: 'Fase inicial', caminho: ['inicio'] },
    normal: { nome: 'Fase normal', caminho: ['inicio', 'primeira', 'loja1'] },
    elite: { nome: 'Fase de elite', caminho: ['inicio', 'primeira', 'loja1'] },
    normal2: { nome: 'Segunda normal', caminho: ['inicio', 'primeira', 'loja1', 'normal', 'loja2'] },
    elite2: { nome: 'Segundo elite', caminho: ['inicio', 'primeira', 'loja1', 'normal', 'loja2'] },
    quarta: { nome: 'Última fase', caminho: ['inicio', 'primeira', 'loja1', 'normal', 'loja2', 'normal2', 'loja3'] },
    chefe: { nome: 'Chefe', caminho: ['inicio', 'primeira', 'loja1', 'normal', 'loja2', 'normal2', 'loja3', 'quarta', 'loja4'] },
    // Região 2. Sozinhas, elas começam sem build: pra testar de verdade, use uma chegada de quem venceu o Vale
    galeria: { nome: 'Galeria', caminho: ['inicio'] },
    camara: { nome: 'Câmara', caminho: ['inicio', 'galeria', 'forja'] },
    quartzo: { nome: 'Veio de Quartzo', caminho: ['inicio', 'galeria', 'forja', 'camara'] },
    salao: { nome: 'Salão dos Cristais', caminho: ['inicio', 'galeria', 'forja', 'camara', 'quartzo', 'loja5'] },
    guardiao: { nome: 'Guardião', caminho: ['inicio', 'galeria', 'forja', 'camara', 'quartzo', 'loja5', 'salao'] },
    // Região 3. As duas torres são a mesma fase, em lados diferentes da bifurcação
    telhados: { nome: 'Os Telhados', caminho: ['inicio'] },
    torreE: { nome: 'Construção da esquerda', caminho: ['inicio', 'telhados'] },
    torreD: { nome: 'Construção da direita', caminho: ['inicio', 'telhados'] },
    aqueduto: { nome: 'Aqueduto', caminho: ['inicio', 'telhados', 'torreE', 'forja2'] },
    distrito: { nome: 'Distrito Suspenso', caminho: ['inicio', 'telhados', 'torreE', 'forja2', 'aqueduto', 'loja6'] },
    carregador: { nome: 'O Carregador', caminho: ['inicio', 'telhados', 'torreE', 'forja2', 'aqueduto', 'loja6', 'distrito'] },
  };

  // ==================== Parâmetros ====================
  // Uma ficha por coisa que dá pra mexer. O painel, o salvamento, a exportação e os robôs leem esta lista: uma mecânica nova
  // (cofre, moeda permanente, habilidade...) entra no laboratório ganhando uma ficha aqui.
  //   onde: 'lugar' = vale pra uma fase (muda o dado dela em regioes.js, na memória); 'partida' = vale desde o começo
  //   tipo: 'numero' (min, max, passo), 'escolha' (opcoes), 'lista' (opcoes, max, repete) ou 'niveis' (opcoes, max)
  //   poe(S, valor): como o valor entra na partida (só pra onde: 'partida'). naFase(S, valor): depois que a fase isolada foi montada
  const PRECO = M.REGIOES[0].nos.ponte.custo, DA_CIDADE = Object.keys(M.REGIOES[2].nos).filter(l => 'predio' in M.REGIOES[2].nos[l]);   // os lugares que têm construção
  const nomes = (o, k = 'name') => Object.fromEntries(Object.entries(o).map(([id, v]) => [id, v[k]]));
  // O quartzo usa a mesma representação das construções, mas pertence às Minas.
  const PREDIOS_CIDADE = Object.keys(C.Cid.PREDIOS).filter(id => id !== 'quartzo');
  const PARAMS = [
    { id: 'meta', onde: 'lugar', grupo: 'Fase', rotulo: 'Meta de pontos', tipo: 'numero', min: 10, max: 99990, passo: 10 },
    { id: 'pecas', onde: 'lugar', grupo: 'Fase', rotulo: 'Peças', tipo: 'numero', min: 3, max: 36, passo: 1 },
    { id: 'premio', onde: 'lugar', grupo: 'Fase', rotulo: 'Recompensa-base', tipo: 'numero', min: 0, max: 50, passo: 1 },
    { id: 'diff', onde: 'partida', grupo: 'Partida', rotulo: 'Dificuldade', tipo: 'escolha', opcoes: nomes(C.CONFIG.difficulties), original: 'normal' },   // entra no newRun
    { id: 'chefe', onde: 'partida', grupo: 'Partida', rotulo: 'Chefe', tipo: 'escolha', opcoes: { '': 'Sorteado', ...nomes(Object.fromEntries(Object.entries(C.BOSSES).filter(([, b]) => !b.fixo))) }, original: '', poe: (S, v) => { if (v) S.bosses = S.bosses.map(() => v); } },
    { id: 'tabuleiro', onde: 'partida', grupo: 'Partida', rotulo: 'Tabuleiro', tipo: 'escolha', opcoes: { '': 'Vazio', apertado: 'Apertado' }, original: '', naFase: (S, v) => { if (v) aperta(S); } },   // só na fase isolada
    { id: 'moedas', onde: 'partida', grupo: 'Partida', rotulo: 'Moedas iniciais', tipo: 'numero', min: 0, max: 99, passo: 1, original: 0, poe: (S, v) => { S.coins = v; } },
    { id: 'reliquias', onde: 'partida', grupo: 'Build', rotulo: 'Relíquias', tipo: 'lista', opcoes: nomes(C.RELICS), max: C.CONFIG.maxRelics, original: [], poe: (S, v) => { S.relics = v.map(id => ({ id, x: 0 })); } },
    { id: 'itens', onde: 'partida', grupo: 'Build', rotulo: 'Consumíveis', tipo: 'lista', opcoes: nomes(C.ITEMS), max: C.CONFIG.bagSize, repete: true, original: [], poe: (S, v) => { S.items = v.slice(); S.uses = v.map(() => C.CONFIG.itemUses); } },
    { id: 'niveis', onde: 'partida', grupo: 'Build', rotulo: 'Melhorias de jogada', tipo: 'niveis', opcoes: nomes(C.PLAYS), max: 9, original: {}, poe: (S, v) => { for (const k in v) S.levels[k] = v[k]; } },
    // só aparece com a luz do Farol acesa. O preço de verdade é o `custo` da ponte, em regioes.js
    { id: 'ponte', onde: 'partida', grupo: 'Partida', rotulo: 'Peças que a ponte leva', tipo: 'numero', min: 0, max: 12, passo: 1, original: PRECO, poe: (S, v) => { if (v !== PRECO) S.precoDaPonte = v; } },
    // sem ela, a aventura é como era antes da Caixa de Peças: é o que os experimentos antigos mediam
    { id: 'caixa', onde: 'partida', grupo: 'Partida', rotulo: 'Caixa de Peças', tipo: 'escolha', opcoes: { '': 'Sem a Caixa', sim: 'Com a Caixa, como no jogo' }, original: '', poe: (S, v) => { if (v) K.comeca(S); } },
    // ---------- A Cidade Suspensa ----------
    { id: 'cidade', onde: 'partida', grupo: 'Cidade', rotulo: 'Até onde a aventura vai', tipo: 'escolha', opcoes: { '': 'Vale e Minas, como era antes', sim: 'Vale, Minas e Cidade, como no jogo' }, original: '', poe: (S, v) => { if (v) S.cidade = 1; } },
    { id: 'faixa', onde: 'partida', grupo: 'Cidade', rotulo: 'Metas da Cidade', tipo: 'escolha', opcoes: { A: 'A · referência', B: 'B · intermediárias', C: 'C · desafiadoras' }, original: 'A', poe: (S, v) => { if (v !== 'A') S.faixa = v; } },
    { id: 'predio', onde: 'partida', grupo: 'Cidade', rotulo: 'Construção', tipo: 'escolha', opcoes: { '': 'A de cada lugar', ...Object.fromEntries(PREDIOS_CIDADE.map(id => [id, C.Cid.PREDIOS[id].nome])) }, original: '', poe: (S, v) => { if (v) S.predios = Object.fromEntries(DA_CIDADE.map(l => [l, v])); } },
    { id: 'virada', onde: 'partida', grupo: 'Cidade', rotulo: 'Lado da construção', tipo: 'escolha', opcoes: { '': 'Sorteado', nao: 'Como foi desenhada', sim: 'De trás pra frente' }, original: '', poe: (S, v) => { if (v) S.virar = v === 'sim' ? 1 : 0; } },
    { id: 'vazio', onde: 'partida', grupo: 'Cidade', rotulo: 'Tabuleiro da Cidade', tipo: 'escolha', opcoes: { '': 'Com a construção', sim: 'Vazio, pra comparar' }, original: '', poe: (S, v) => { if (v) S.semPredio = 1; } },
    { id: 'ombro', onde: 'partida', grupo: 'Cidade', rotulo: 'Deslize e troca de ombro', tipo: 'escolha', opcoes: { '': 'Ritmo de cada fase', 1: 'A cada mão', 2: 'A cada 2 mãos', 3: 'A cada 3 mãos', 4: 'A cada 4 mãos', 0: 'Nunca' }, original: '', poe: (S, v) => { if (v !== '') S.cadaOmbro = +v; } },
    // As três regras que chegaram com ela: cada uma liga e desliga sozinha
    { id: 'fragil', onde: 'partida', grupo: 'Cidade', rotulo: 'Fragilidade', tipo: 'escolha', opcoes: { '': 'Original', B: 'Golpe: Mult quando a quebra fecha a linha', D: 'Estilhaços: cada um rende ao sair' }, original: '', poe: (S, v) => { if (v) S.fragil = v; } },
    { id: 'torta', onde: 'partida', grupo: 'Cidade', rotulo: 'Casa Torta na bifurcação', tipo: 'escolha', opcoes: { '': 'Para todos', sim: 'Para quem tem Fragilidade' }, original: '', poe: (S, v) => { if (v) S.torta = 1; } },
    { id: 'alivio', onde: 'partida', grupo: 'Cidade', rotulo: 'Alívio do peso', tipo: 'escolha', opcoes: { '': 'Original', so: 'Só a reação dele', peso: 'A meta diminui' }, original: '', poe: (S, v) => { if (v) S.alivio = v; } },
    // por último, pra somar com o que veio antes. Não depende do que a pessoa já ganhou no jogo
    { id: 'broche', onde: 'partida', grupo: 'Partida', rotulo: 'Broche', tipo: 'escolha', opcoes: { '': 'Nenhum', ...nomes(B.BROCHES, 'nome') }, original: '', poe: (S, v) => { B.veste(S, v); } },
  ];
  // Um tabuleiro já cheio: sobram as duas linhas de cima e uns buracos estreitos. Nenhuma linha está pronta
  const APERTADO = ['........', '........', 'A.BB.C.D', 'AE.F.CCD', '.EE.FF.D', 'GG.HH.II', 'J.KK.LL.', 'JJK.MM.L'];
  function aperta(S) {
    const pid = {}; S.nextPid = S.nextPid || 0; APERTADO.forEach((l, r) => [...l].forEach((ch, c) => { if (ch === '.') return; pid[ch] = pid[ch] || ++S.nextPid; const k = r * S.n + c; S.board[k] = pid[ch] % S.numColors; S.pid[k] = pid[ch]; }));
  }
  const daPartida = PARAMS.filter(p => p.onde === 'partida'), doLugar = PARAMS.filter(p => p.onde === 'lugar');

  // ==================== Configuração ====================
  // { id, nome, nota, modo: 'fase' | 'aventura', lugar, rota: 'normal' | 'elite' | 'mista', premio: 'forja' | 'bau' | '' e lado: 'E' | 'D' | '' (só pros robôs: '' sorteia), fases: { primeira: { meta, pecas, premio }, ... }, diff, chefe, moedas, reliquias, itens, niveis }
  // Só guarda o que muda: o que falta é o valor original
  function nova(o = {}) {
    const c = { id: o.id || 'x' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), nome: o.nome || 'Sem nome', nota: o.nota || '', modo: o.modo === 'aventura' ? 'aventura' : 'fase', lugar: LUGARES[o.lugar] ? o.lugar : 'primeira', rota: ['elite', 'mista'].includes(o.rota) ? o.rota : 'normal', premio: ['forja', 'bau'].includes(o.premio) ? o.premio : '', fases: {} }; if (['E', 'D'].includes(o.lado)) c.lado = o.lado; if (o.exp) { c.exp = o.exp; c.vem = o.vem || ''; }   // exp e vem: experiências da Cidade (cidade.js)
    for (const l in LUGARES) { const f = {}; for (const p of doLugar) { const v = o.fases && o.fases[l] && o.fases[l][p.id]; if (v != null && v !== '' && Number.isFinite(+v)) f[p.id] = Math.max(p.min, Math.min(p.max, Math.round(+v))); } if (Object.keys(f).length) c.fases[l] = f; }
    for (const p of daPartida) c[p.id] = limpa(p, o[p.id]);
    return c;
  }
  // Um valor que o jogo não aceitaria vira o mais próximo que ele aceita
  function limpa(p, v) {
    if (v == null) return copia(p.original);
    if (p.tipo === 'numero') return Number.isFinite(+v) ? Math.max(p.min, Math.min(p.max, Math.round(+v))) : p.original;
    if (p.tipo === 'escolha') return v in p.opcoes ? v : p.original;
    if (p.tipo === 'lista') { const l = (Array.isArray(v) ? v : []).filter(x => x in p.opcoes); return (p.repete ? l : [...new Set(l)]).slice(0, p.max); }
    const o = {}; for (const k in p.opcoes) { const n = Math.round(+(v[k] || 1)); if (n > 1) o[k] = Math.min(p.max, n); } return o;
  }
  // Duas configurações com a mesma assinatura são o mesmo experimento, tenham o nome que tiverem
  const assinatura = c => { const { id, nome, nota, ...r } = nova(c); if (r.modo === 'fase') { r.fases = r.fases[r.lugar] ? { [r.lugar]: r.fases[r.lugar] } : {}; r.rota = r.premio = ''; r.ponte = PRECO; if (r.lugar !== 'chefe') r.chefe = ''; } return JSON.stringify(r); };

  // ==================== Trocar os valores do jogo ====================
  let valendo = null;
  function aplica(c) {
    restaura(); valendo = c || null; if (!c) return;
    for (const l in c.fases) if (c.modo === 'aventura' || l === c.lugar) for (const p of doLugar) if (c.fases[l][p.id] != null) noDe(l)[p.id] = c.fases[l][p.id];
  }
  function restaura() { for (const l in NOS) for (const p of doLugar) if (p.id in NOS[l]) noDe(l)[p.id] = NOS[l][p.id]; else delete noDe(l)[p.id]; valendo = null; }
  // Faz algo com os valores de uma configuração e devolve os que estavam (robôs rodando enquanto alguém joga outra coisa)
  function com(c, f) { const antes = valendo; aplica(c); try { return f(); } finally { if (antes) aplica(antes); else restaura(); } }

  // ==================== Começar ====================
  // Põe uma partida na entrada da mina, como se o Vale tivesse ficado pra trás
  const LINHA = [[0, 1, 2, 3, 0, 1, 2, 3]], naMina = S => { S.mapa.antes = [{ r: 0, trilha: [...LUGARES.chefe.caminho, 'chefe', 'portao'], fez: {}, pontes: { 'primeira>loja1': LINHA, 'chefe>portao': LINHA }, premios: {} }]; S.mapa.r = 1; return S; };
  // E uma na entrada da Cidade, com as duas regiões pra trás
  const naCidade = S => { naMina(S); S.cidade = 1; S.mapa.antes.push({ r: 1, trilha: [...LUGARES.guardiao.caminho, 'guardiao', 'subida'], fez: {}, pontes: { 'guardiao>subida': LINHA }, premios: {} }); S.mapa.r = 2; return S; }, poeNa = (S, r) => r === 2 ? naCidade(S) : r === 1 ? naMina(S) : S;
  // Uma partida pronta: no modo fase, já com a primeira mão; no modo aventura, parada no começo do mapa.
  // A mesma semente dá as mesmas peças em qualquer configuração: mudar a meta ou o número de peças não muda a sequência
  function monta(c, semente) {
    const S = M.comeca(C.newRun({ seed: semente, colorsOn: true, numColors: 4, diff: c.diff }));
    for (const p of daPartida) if (p.poe) p.poe(S, copia(c[p.id]));
    if (c.modo === 'fase') { poeNa(S, ONDE[c.lugar]); S.mapa.trilha = LUGARES[c.lugar].caminho.slice(); for (const id of S.mapa.trilha.slice(1)) S.mapa.fez[id] = 0; if (S.mapa.trilha.includes('loja1')) S.mapa.pontes = { 'primeira>loja1': [[0, 1, 2, 3, 0, 1, 2, 3]] }; S.status = 'shop'; M.entra(S, c.lugar); if (S.n === 8) for (const p of daPartida) if (p.naFase) p.naFase(S, c[p.id]);
      // a primeira mão segue a mesma regra das outras: sem encaixe e sem item que salve, a fase já está perdida
      if (S.status === 'play' && !C.anyFits(S) && !C.escapes(S)) { S.status = 'lost'; S.lostReason = 'espaco'; } }
    return S;
  }
  // Uma aventura parada na margem do segundo rio, com a luz do Farol acesa. As duas fases são vencidas de verdade (uma linha cada), então a loja,
  // a ponte e as peças que ainda vêm são as da semente. por: 'normal' ou 'elite'   o: { moedas, reliquias }
  function naMargem(c, semente, por = 'normal', o = {}) {
    const S = monta({ ...c, modo: 'aventura' }, semente); S.luz = 1;
    const vence = id => { M.entra(S, id); S.board.fill(-1); S.pid.fill(0); for (let k = 1; k < S.n; k++) { S.board[(S.n - 1) * S.n + k] = k % S.numColors; S.pid[(S.n - 1) * S.n + k] = 900 + k; } S.hand = [{ s: 'm1', c: 1 }, null, null]; S.score = S.target - 1; C.place(S, 0, S.n - 1, 0); S.mapa.travessia = null; };
    vence('primeira'); M.entra(S, 'loja1'); M.sai(S); vence(por); if (o.moedas != null) S.coins = o.moedas; if (o.reliquias) S.relics = o.reliquias.map(id => ({ id, x: 0 })); return S;
  }
  // Os valores que valem em cada lugar, já com a dificuldade e o chefe: { meta, pecas, premio, extra, chefe }
  function valores(c, semente = 1) { return com(c, () => { const de = [0, 1, 2].map(r => poeNa(monta({ ...c, modo: 'aventura' }, semente), r)), out = {}; for (const l in LUGARES) { const F = M.ficha(de[ONDE[l]], l); out[l] = { meta: F.meta, pecas: F.pecas, premio: F.premio, extra: F.extra, chefe: F.chefe || null }; } return out; }); }

  // As sementes dos experimentos: sempre as mesmas, na mesma ordem, em qualquer configuração
  const semente = i => i * 7919 % 999983 + 1;
  // Uma build que o jogo permitiria, sorteada com semente
  function buildAleatoria(sorteio = Math.random) {
    const pega = (l, n) => { l = l.slice(); const o = []; while (o.length < n && l.length) o.push(l.splice(Math.floor(sorteio() * l.length), 1)[0]); return o; }, rel = Object.keys(C.RELICS).filter(id => C.RELICS[id].color == null || C.RELICS[id].color < 4), ups = Object.keys(C.PLAYS), niveis = {};
    for (const id of pega(ups, Math.floor(sorteio() * 4))) niveis[id] = 2 + Math.floor(sorteio() * 3);
    return { reliquias: pega(rel, Math.floor(sorteio() * (C.CONFIG.maxRelics + 1))), itens: Array.from({ length: Math.floor(sorteio() * (C.CONFIG.bagSize + 1)) }, () => pega(Object.keys(C.ITEMS), 1)[0]), niveis };
  }

  // ==================== Prontas ====================
  // Todas na fase normal, com a mesma meta e as mesmas peças: o que muda é só a carta. "Sem cartas" é a régua pra comparar
  const carta = (id, nome, nota, o = {}) => nova({ id, nome, nota, lugar: 'normal', ...o });
  const PRONTAS = [
    carta('sem', 'Sem cartas', 'A mesma fase, sem nada. É com ela que as outras se comparam.'),
    carta('cascata', 'Cascata', 'Prepare o tabuleiro pra que os blocos soltos fechem outra linha ao cair.', { reliquias: ['fragil', 'avalanche'] }),
    carta('combo', 'Combo longo', 'Dá pra gastar mais peças arrumando antes de limpar de novo.', { reliquias: ['folego', 'domino'] }),
    carta('risco', 'Prumo e Pacto', 'Cada linha vale o dobro, mas são só duas peças pra escolher.', { reliquias: ['prumo', 'pacto'] }),
    carta('dupla', 'Jogada dupla', 'Use o bloquinho pra fechar duas linhas de uma vez: rende mais, e ele volta.', { reliquias: ['recicla'], niveis: { dupla: 2 } }),
    carta('aperto', 'Aperto com Troca', 'O tabuleiro já começa cheio. A Troca pode salvar quando nada couber.', { itens: ['troca'], tabuleiro: 'apertado' }),
    carta('aperto-sem', 'Aperto sem Troca', 'O mesmo tabuleiro cheio, sem ajuda, pra comparar.', { tabuleiro: 'apertado' }),
  ];
  const SOLO = [
    carta('so-folego', 'Só Fôlego', '', { reliquias: ['folego'] }), carta('so-fragil', 'Só Fragilidade', '', { reliquias: ['fragil'] }), carta('so-avalanche', 'Só Avalanche', '', { reliquias: ['avalanche'] }),
    carta('so-recicla', 'Só Reciclagem', '', { reliquias: ['recicla'] }), carta('so-pacto', 'Só Pacto', '', { reliquias: ['pacto'] }), carta('so-troca', 'Só Troca', '', { itens: ['troca'] }),
  ];
  // O caminho inteiro, com as regras de hoje (Mapa.HOJE): o mesmo que começa quando a pessoa toca em Começar aventura
  const DE_HOJE = { modo: 'aventura', caixa: 'sim', ...Object.fromEntries(Object.entries(M.HOJE).map(([k, v]) => [k, v === 1 ? 'sim' : v])) };
  // Uma aventura com cada broche, ganho ou não
  const COM_BROCHE = B.ORDEM.map(id => nova({ id: 'br-' + id, nome: 'Broche ' + B.BROCHES[id].nome, nota: B.detalhe(id, M.HOJE.fragil), broche: id, ...DE_HOJE }));
  const AVENTURA = [nova({ id: 'aventura', nome: 'Aventura', nota: 'O caminho inteiro. As cartas novas podem aparecer nas lojas do Bob.', ...DE_HOJE })];

  const Regras = { PARAMS, LUGARES, PRONTAS, SOLO, COM_BROCHE, AVENTURA, DE_HOJE, nova, limpa, assinatura, aplica, restaura, com, monta, poeNa, DA_CIDADE, PREDIOS_CIDADE, naMargem, valores, semente, buildAleatoria, get valendo() { return valendo; } };
  if (node) module.exports = Regras; else (root.Lab = root.Lab || {}).Regras = Regras;
})(typeof globalThis !== 'undefined' ? globalThis : this);
