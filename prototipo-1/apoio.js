// Contas da tela que não precisam dela: quem desenha é o index.html, quem confere é testes/tela.js (roda no Node).
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, C = node ? require('./core.js') : root.Core;

  // ==================== Desistir do 1×1 ====================
  // O lugar de onde ele saiu é uma área de desistência: com o dedo ali não há sombra, e soltar guarda. Ela vai até o canto da tela, porque
  // dali pra baixo e pra direita não existe casa que alguém possa estar mirando.
  // o: { l, t } do lugar. estava: o dedo já estava dentro (pra sair precisa passar 4 px da beirada, senão a sombra pisca)
  const naOrigem = (x, y, o, estava) => x >= o.l - (estava ? 4 : 0) && y >= o.t - (estava ? 4 : 0);

  // A que altura o 1×1 flutua acima do dedo. Em tela baixa, o dedo chegava ao lugar de origem antes de a peça chegar à última fileira.
  // Então, na descida, ela se aproxima do dedo aos poucos, e a última fileira cabe inteira antes da área de desistência.
  // y: o dedo. normal: a altura de sempre. ultima: o meio da última fileira. topo: onde começa a desistência. casa: o tamanho de uma casa
  function altura(y, normal, ultima, topo, casa) {
    const fim = topo - casa * .7, perto = Math.max(casa * .35, Math.min(normal, fim - ultima)); if (perto >= normal || topo < ultima) return normal;   // sobra espaço, ou o lugar não fica embaixo do tabuleiro
    const k = Math.max(0, Math.min(1, (y - fim + casa * 2.4) / (casa * 2.4))); return normal + (perto - normal) * k;
  }

  // ==================== Exemplo de uma limpeza ====================
  // A conta de verdade (clearStep) num tabuleiro limpo, sem combo, sem chefe e sem o cristal que sobrou da fase: é sempre a mesma comparação
  // chain 2: a limpeza que uma queda causa. Ela só existe depois de outra, então quem responde é uma cascata inteira
  function jogada(T, o = {}) {
    if (o.chain > 1) return queda(T);
    const n = T.n = C.CONFIG.size, cs = o.colors || [0, 1, 2]; let p = 900;
    T.board = new Array(n * n).fill(-1); T.pid = new Array(n * n).fill(0); T.mat = null; T.combo = 0; T.since = 0; T.boss = null; T.cristal = null; T.cristais = []; T.dir = o.dir || null;   // dir: a direção da limpeza anterior, pro Esquadro
    for (const r of o.rows || []) for (let c = 0; c < n; c++) { T.board[r * n + c] = cs[c % cs.length]; T.pid[r * n + c] = p++ + (c < (o.cacos || 0) ? 1e7 : 0); }   // cacos: quantos blocos da fileira são estilhaços da Fragilidade
    for (const c of o.cols || []) for (let r = 0; r < n; r++) { T.board[r * n + c] = cs[r % cs.length]; T.pid[r * n + c] = p++; }
    return C.clearStep(T, !!o.last, 1);
  }
  // A primeira cascata de uma fase, jogada no motor de verdade (place): a peça limpa a fileira de baixo, as de cima caem e fecham outra.
  // Devolve a segunda limpeza, a que a queda causou, com o combo e o Dominó do jeito que o motor deixa nela. Parte sem combo, sem chefe e sem cristal
  function queda(T) {
    const n = C.CONFIG.size, poe = (r, c, pid) => { T.board[r * n + c] = c % 3; T.pid[r * n + c] = pid; };
    Object.assign(T, { n, board: new Array(n * n).fill(-1), pid: new Array(n * n).fill(0), nextPid: 5000, mat: null, boss: null, cristal: null, cristais: [], combo: 0, since: 0, dir: null, score: 0, target: 1e12, status: 'play', lostReason: null, livre: false, hand: [{ s: 'm1', c: 1 }, null, null], left: 9, mapa: null, lab: null });
    for (let c = 0; c < n; c++) { if (c < n - 1) poe(n - 1, c, 900 + c); poe(c === 2 ? n - 4 : n - 2, c, 950 + c); }   // a casa livre é a do canto; o bloco da coluna 2 está mais alto, então só a queda completa a segunda fileira
    return C.place(T, 0, n - 1, n - 1).steps[1];
  }

  // Quanto o Avarento da partida T dá agora, e com quantas moedas ele sobe. O valor sai da própria conta da jogada, não de uma cópia da regra
  function avarento(T) {
    const mult = moedas => { const Z = JSON.parse(JSON.stringify(T)); Z.coins = moedas; const st = jogada(Z, { rows: [C.CONFIG.size - 1] }), p = st.parts.find(q => q.relic >= 0 && Z.relics[q.relic].id === 'avarento'); return p ? p.v : 0; };
    const agora = mult(T.coins); for (let m = T.coins + 1; m <= T.coins + 20; m++) { const v = mult(m); if (v > agora) return { agora, moedas: m, depois: v }; } return { agora, moedas: null, depois: agora };
  }

  // Juros ao bater a próxima meta guardando v moedas. alto: com Juros altos
  const juros = (v, alto) => Math.min(C.CONFIG.interestCap * (alto ? 2 : 1), Math.floor(v / 5) * (alto ? 2 : 1));

  // ==================== Comparar antes de escolher ====================
  // A mesma limpeza com a partida como ela está (antes) e como ela ficaria (depois). É a única conta que a loja, a Forja e o Baú mostram.
  //   kind: 'r' relíquia ou 'u' melhoria de jogada. op: { gratis: não gasta moedas, sai: o lugar da relíquia que dá lugar a esta }
  // Cada lado joga numa cópia só dele: S nunca muda. null = não há o que comparar (a descrição da carta já diz tudo)
  const NOMES = ['vermelhos', 'amarelos', 'verdes', 'azuis', 'roxos'], JOGADAS = n => ({ deitada: [[n - 1], [], '1 linha deitada'], empe: [[], [0], '1 linha em pé'], dupla: [[n - 2, n - 1], [], '2 linhas'], tripla: [[n - 3, n - 2, n - 1], [], '3 linhas'], cruz: [[n - 1], [0], 'linha + coluna'], cor: [[n - 1], [], '1 linha de uma cor'] });
  function compara(S, kind, id, op = {}) {
    const n = C.CONFIG.size, clone = () => JSON.parse(JSON.stringify(S)), sai = op.sai == null ? -1 : op.sai, troca = sai >= 0, linha = { rows: [n - 1] };
    // toda compra gasta moedas: o "depois" já joga com o que sobra (com o Avarento, menos moedas = menos Mult)
    const preco = op.gratis ? 0 : kind === 'u' ? C.CONFIG.upPrice : C.RELICS[id].price, sobra = Math.max(0, S.coins - preco), X = { rotulo: '1 linha', preco, sobra, troca, juros: null, avarento: null, comum: null, queda: null, antes: null, depois: null };
    let faz = T => jogada(T, linha), muda = T => { T.relics.splice(troca ? sai : T.relics.length, troca ? 1 : 0, { id, x: id === 'domino' ? 3 : 0 }); };
    if (kind === 'u') { const q = JOGADAS(n)[id]; if (!q) return null; faz = T => jogada(T, { rows: q[0], cols: q[1], colors: id === 'cor' ? [0] : undefined }); X.rotulo = q[2]; muda = T => { T.levels[id]++; }; }
    else {
      const cor = C.RELICS[id].color, com = o => { faz = T => jogada(T, { ...linha, ...o }); };
      if (id === 'juros') { const v = sobra >= 5 ? sobra : 10; X.juros = { v, de: juros(v, false), para: juros(v, true) }; if (!troca) return X; }   // no lugar de outra, o que se perde também conta
      const vidro = id === 'fragil' && S.fragil === 'D'; if (vidro) { com({ cacos: 3 }); X.rotulo = '1 linha com 3 estilhaços'; }
      if (['folego', 'fragil', 'recicla'].includes(id) && !troca && !vidro) return null;   // não somam pontos: a descrição já diz tudo. Trocando, falta ver o que a outra dava
      if (cor != null) { const o = [0, 1, 2, 3, 4].filter(c => c !== cor); com({ colors: [cor, cor, cor, o[0], o[1], o[0], o[1], o[0], o[1]] }); X.rotulo = '1 linha com 3 ' + NOMES[cor]; }
      if (id === 'avalanche') { faz = queda; X.rotulo = '1 linha fechada por uma queda'; }
      if (id === 'argamassa' || id === 'mutirao') { faz = T => jogada(T, { rows: [n - 2, n - 1] }); X.rotulo = '2 linhas juntas'; }
      if (id === 'esquadro') { faz = T => jogada(T, { cols: [0], dir: 'h' }); X.rotulo = '1 em pé depois de 1 deitada'; }
      if (id === 'andaime') { faz = T => jogada(T, { rows: [n - 4] }); X.rotulo = '1 linha no 4º andar'; }
      if (id === 'arcoiris') { com({ colors: [0, 1] }); X.rotulo = '1 linha com 2 cores'; }
      if (id === 'ultima') { com({ last: true }); X.rotulo = '1 linha na última mão'; }
      if (id === 'colecionador') { const q = S.relics.length + (troca ? 0 : 1); X.rotulo = '1 linha · com ' + q + (q > 1 ? ' relíquias' : ' relíquia'); }
      if (id === 'domino') X.rotulo = '1 linha · após 3 combos pares';
      if (id === 'avarento') X.rotulo = '1 linha · ' + (op.gratis ? 'com ' : 'sobram ') + sobra + ' moedas';
    }
    const depois = () => { const T = clone(); muda(T); T.coins = sobra; return T; }, par = f => ({ antes: f(clone()).points, depois: f(depois()).points });
    X.antes = faz(clone()); X.depois = faz(depois()); X.pct = X.antes.points ? Math.round((X.depois.points / X.antes.points - 1) * 100) : 0;
    if (op.gratis && id === 'avarento') X.avarento = avarento(depois());
    // com a Avalanche na troca, uma conta só engana: ela dobra as quedas e não faz nada nas linhas comuns
    if (troca && id === 'avalanche') X.comum = par(T => jogada(T, linha)); if (troca && S.relics[sai].id === 'avalanche') X.queda = par(queda);
    X.perdeAvarento = S.relics.some(r => r.id === 'avarento') ? 2 * Math.floor(S.coins / 5) - 2 * Math.floor(sobra / 5) : 0;   // o Mult que o Avarento que a pessoa já tem perde com as moedas gastas
    return X;
  }

  // ==================== Dicas ao abrir uma fase ====================
  // Uma só por fase, da mais urgente pra menos: a regra do chefe, a regra da região, e por último o que a pessoa carrega.
  // O que não coube agora aparece na fase seguinte. vistas: { id: 1 } das que já foram mostradas
  const ordem = S => [S.encontro === 'salao' && 'salao', S.encontro === 'distrito' && S.ombro && 'distrito', S.boss && (S.boss === 'guardiao' ? 'armadura' : S.boss === 'carregador' ? S.alivio ? S.ombroEm === 1 && 'escorrega' : 'ombro' : 'boss'), S.cristal != null && 'cristal', S.predio && 'predio', S.bloco > 0 && 'bloco', (S.items || []).length > 0 && 'mochila'].filter(Boolean);
  const dica = (S, vistas) => ordem(S).find(id => !vistas[id]) || null;

  const Apoio = { naOrigem, altura, jogada, queda, juros, avarento, compara, ordem, dica };
  if (node) module.exports = Apoio; else root.Apoio = Apoio;
})(typeof globalThis !== 'undefined' ? globalThis : this);
