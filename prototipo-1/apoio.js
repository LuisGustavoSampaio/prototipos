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
  function jogada(T, o = {}) {
    const n = T.n = C.CONFIG.size, cs = o.colors || [0, 1, 2]; let p = 900;
    T.board = new Array(n * n).fill(-1); T.pid = new Array(n * n).fill(0); T.combo = 0; T.since = 0; T.boss = null; T.cristal = null; T.cristais = [];
    for (const r of o.rows || []) for (let c = 0; c < n; c++) { T.board[r * n + c] = cs[c % cs.length]; T.pid[r * n + c] = p++; }
    for (const c of o.cols || []) for (let r = 0; r < n; r++) { T.board[r * n + c] = cs[r % cs.length]; T.pid[r * n + c] = p++; }
    return C.clearStep(T, !!o.last, o.chain || 1);
  }
  // Quanto o Avarento da partida T dá agora, e com quantas moedas ele sobe. O valor sai da própria conta da jogada, não de uma cópia da regra
  function avarento(T) {
    const mult = moedas => { const Z = JSON.parse(JSON.stringify(T)); Z.coins = moedas; const st = jogada(Z, { rows: [C.CONFIG.size - 1] }), p = st.parts.find(q => q.relic >= 0 && Z.relics[q.relic].id === 'avarento'); return p ? p.v : 0; };
    const agora = mult(T.coins); for (let m = T.coins + 1; m <= T.coins + 20; m++) { const v = mult(m); if (v > agora) return { agora, moedas: m, depois: v }; } return { agora, moedas: null, depois: agora };
  }

  // ==================== Dicas ao abrir uma fase ====================
  // Uma só por fase, da mais urgente pra menos: a regra do chefe, a regra da região, e por último o que a pessoa carrega.
  // O que não coube agora aparece na fase seguinte. vistas: { id: 1 } das que já foram mostradas
  const ordem = S => [S.boss && (S.boss === 'guardiao' ? 'guardiao' : 'boss'), S.cristal != null && 'cristal', S.bloco > 0 && 'bloco', (S.items || []).length > 0 && 'mochila'].filter(Boolean);
  const dica = (S, vistas) => ordem(S).find(id => !vistas[id]) || null;

  const Apoio = { naOrigem, altura, jogada, avarento, ordem, dica };
  if (node) module.exports = Apoio; else root.Apoio = Apoio;
})(typeof globalThis !== 'undefined' ? globalThis : this);
