// ---------- A sala do segundo andar: 252×60 de fundo e 252×60 de frente. As duas versões do prédio usam este desenho ----------
const Sala = (() => {
  const { mix, tela, R, degrade, marca, luz, bob } = Px, CO = { r: '#ff6b57', y: '#ffc53d', g: '#34d399', b: '#4fb3ff' };
  let c, g, fixo, ult = -1;
  // o trabalho não acaba nunca: quatro peças, duas linhas, tudo de novo
  const PASSO = 1.05, VOLTA = 4 * PASSO + 1.1, PC = [['r', [[0, 0], [0, 1], [0, 2], [0, 3]], 0, 7], ['y', [[0, 4], [0, 5], [1, 4], [1, 5]], 0, 6], ['b', [[0, 6], [0, 7], [1, 6], [1, 7]], 0, 6], ['g', [[0, 0], [0, 1], [0, 2], [0, 3]], 0, 7]];
  function tabuleiro(t) { const u = t % VOLTA, m = Array.from({ length: 8 }, () => Array(8).fill(null)), bota = (k, y) => PC[k][1].forEach(([r, x]) => { if (r + y >= 0 && r + y < 8) m[r + y][x] = PC[k][0]; }); let bate = 9, pisca = -1;
    for (let k = 0; k < 4; k++) { const v = u - k * PASSO - (k === 3 ? .5 : 0); if (v < 0) break; const y = Math.min(PC[k][3], Math.floor(v / .72 * PC[k][3])); bota(k, y); if (v >= .72) bate = Math.min(bate, v - .72); if (k === 2 && v > .8) { if (v < 1.0) pisca = 7; else { m[7] = m[6]; m[6] = Array(8).fill(null); } } if (k === 3) { const cheia = v > .8; m[7] = ['g', 'g', 'g', 'g', 'y', 'y', 'b', 'b'].map((x, i) => i < 4 ? (v >= .72 ? 'g' : null) : x); if (cheia) pisca = v < 1.0 ? 7 : -2; } }
    if (pisca === -2) m[7] = Array(8).fill(null); return { m, bate, pisca }; }
  function pintaFixo() { const [f, k] = tela(252, 120); fixo = f; parede(k); divisoria(k); }
  function parede(k) {
    degrade(k, 0, 0, 252, 60, ['#d2dab0', '#bcc79a', '#97a37f'], 5); R(k, 0, 0, 252, 5, '#5c6753'); for (let x = 8; x < 252; x += 40) { R(k, x, 2, 26, 3, '#fdffe9'); R(k, x + 1, 5, 24, 1, '#f3f7d6'); } for (let x = 20; x < 252; x += 40) R(k, x + 20, 5, 1, 32, '#a9b58e');
    // prateleiras com caixas nas cores dos blocos
    for (const [x0, s] of [[14, 0], [204, 3]]) for (let j = 0; j < 2; j++) { R(k, x0, 20 + j * 11, 36, 1, '#5d6650'); for (let i = 0; i < 5; i++) { const q = ['#c95f4b', '#c99a3a', '#3f9a72', '#4a86b8'][(i * 3 + j + s) % 4], h = 5 + (i * 7 + j * 3) % 3; R(k, x0 + 1 + i * 7, 20 + j * 11 - h, 6, h, q); R(k, x0 + 1 + i * 7, 20 + j * 11 - h, 6, 1, mix(q, '#ffffff', .35)); } }
    // quadro da empresa e relógio
    R(k, 174, 10, 22, 22, '#3a453a'); R(k, 175, 11, 20, 20, '#ebe5d6'); marca(k, 180, 14, 10, '#2f5f73'); R(k, 179, 27, 12, 1, '#8d8775'); R(k, 62, 10, 11, 11, '#3a453a'); R(k, 63, 11, 9, 9, '#fbf8ee'); R(k, 67, 12, 1, 4, '#1d2426'); R(k, 64, 15, 4, 1, '#1d2426');
  }
  function divisoria(k) {
    R(k, 0, 38, 252, 22, '#7b8869'); R(k, 0, 38, 252, 1, '#a5b18b'); R(k, 0, 39, 252, 1, '#5d684f'); for (let x = 2; x < 252; x += 31) R(k, x, 38, 1, 22, '#626e54');
  }
  // os colegas: todos iguais, todos no mesmo ritmo que o Bob
  function colegas(g, bate) {
    for (const x of [22, 58, 194, 230]) { const y = 27 + bate; R(g, x - 9, y + 2, 9, 9, '#2b332c'); R(g, x - 8, y + 3, 7, 6, '#8fd0ea'); R(g, x - 7, y + 6, 5, 2, '#3f6f86'); R(g, x + 1, y, 7, 7, '#39453b'); R(g, x + 2, y - 1, 5, 1, '#39453b'); R(g, x - 2, y + 8, 13, 5, '#39453b'); }
    for (const x of [22, 58, 194, 230]) { R(g, x - 11, 38, 24, 22, '#7b8869'); R(g, x - 11, 38, 24, 1, '#a5b18b'); R(g, x - 11, 39, 24, 1, '#5d684f'); }
  }
  function eleMesmo(g, f, t, bate) {
    R(g, 99, f + 19, 29, 28, '#2a3338'); R(g, 100, f + 18, 27, 1, '#46545c'); R(g, 99, f + 19, 1, 26, '#46545c'); const cara = t % 3.4 > 3.22 ? 'piscando' : 'normal'; g.drawImage(bob(cara), 100, f + 14 + bate);
    // contratado, agora de gravata: a ponta chega um quadro depois do corpo
    const y = f + 36 + bate, b = tabuleiro(t).bate, ponta = b < .085 ? -1 : b >= .17 && b < .26 ? 1 : 0, V = '#2b6cc4', E = '#173f7a', L = '#86c0ff';
    for (const [x, j, l] of [[110, 0, 4], [111, 1, 3], [112, 2, 2], [118, 0, 4], [118, 1, 3], [118, 2, 2]]) R(g, x, y + j, l, 1, j === 0 ? '#ffffff' : '#c3d0d4');
    for (const [x, j, l] of [[114, 0, 4], [114, 1, 4], [115, 2, 2]]) { R(g, x, y + j, l, 1, j === 2 ? E : V); if (j < 2) R(g, x + l - 1, y + j, 1, 1, E); } R(g, 114, y, 2, 1, L);
    for (const [x, j, l] of [[114, 3, 4], [114, 4, 4], [113, 5, 6], [113, 6, 6], [114, 7, 4], [115, 8, 2]]) { R(g, x, y + j + ponta, l, 1, V); R(g, x + l - 1, y + j + ponta, 1, 1, E); } for (const [x, j] of [[114, 6], [115, 5], [116, 4]]) R(g, x, y + j + ponta, 1, 1, L);
  }
  // o monitor fica em cima do gabinete deitado, à direita da caneca
  function computador(g, f, j) {
    R(g, 137, f + 34, 24, 11, '#b8b19b'); R(g, 137, f + 34, 24, 1, '#e3dcc6'); R(g, 137, f + 35, 1, 9, '#cfc8b2'); R(g, 160, f + 34, 1, 11, '#8d8775'); R(g, 137, f + 44, 24, 1, '#6f6959'); R(g, 140, f + 37, 11, 1, '#4b473c'); R(g, 140, f + 38, 11, 1, '#d6cfb9'); R(g, 153, f + 37, 2, 1, '#34d399'); for (let i = 0; i < 7; i++) R(g, 140 + i * 2, f + 41, 1, 2, '#8d8775'); R(g, 139, f + 33, 20, 1, '#6f6959');
    const y = f + 8; R(g, 137, y, 23, 25, '#c9c2ac'); R(g, 137, y, 23, 1, '#efe9d6'); R(g, 137, y + 1, 1, 23, '#dcd5bf'); R(g, 159, y, 1, 25, '#8d8775'); R(g, 137, y + 24, 23, 1, '#7c7665'); R(g, 139, y + 2, 19, 20, '#071014'); j.m.forEach((l, r) => l.forEach((q, x) => { R(g, 140 + x * 2, y + 4 + r * 2, 2, 2, r === j.pisca && q ? '#ffffff' : q ? CO[q] : (r + x) % 2 ? '#10232a' : '#0c1c22'); if (q && r !== j.pisca) R(g, 140 + x * 2, y + 4 + r * 2, 1, 1, mix(CO[q], '#ffffff', .4)); }));
  }
  function mesa(g, f) {
    R(g, 78, f + 45, 94, 15, '#6e4a30'); R(g, 78, f + 45, 94, 1, '#b07c50'); R(g, 78, f + 46, 94, 1, '#8a5f3e'); R(g, 78, f + 49, 94, 1, '#4a3222'); for (const x of [94, 125, 156]) R(g, x, f + 50, 1, 10, '#523726'); R(g, 81, f + 41, 11, 4, '#ebe5d6'); R(g, 81, f + 43, 11, 1, '#c2bba8'); R(g, 82, f + 40, 10, 1, '#fffaf0');
  }
  // a caneca preta da firma, com o quadrado da empresa: fica entre o Bob e o computador, com a alça virada pra ele
  function caneca(g, f, t) {
    const x = 125, y = f + 30, P = '#101317', C = '#39434c', M = '#5d6974', B = '#8d9aa5', L = '#c9d4dc';
    R(g, x - 3, y + 5, 3, 1, B); R(g, x - 3, y + 6, 3, 1, P); R(g, x - 3, y + 6, 1, 6, P); R(g, x - 3, y + 7, 1, 3, M); R(g, x - 3, y + 11, 3, 1, P); R(g, x - 2, y + 12, 2, 1, C);
    R(g, x, y + 1, 11, 14, P); R(g, x + 1, y, 9, 1, B); R(g, x, y + 1, 1, 2, B); R(g, x + 10, y + 1, 1, 2, B); R(g, x + 1, y + 1, 9, 1, '#3b2013'); R(g, x + 2, y + 1, 4, 1, '#8a5a38'); R(g, x + 1, y + 2, 9, 1, B); R(g, x + 2, y + 2, 3, 1, L);
    // luz da sala no esmalte preto
    R(g, x, y + 3, 1, 11, C); R(g, x + 1, y + 4, 1, 9, M); R(g, x + 10, y + 3, 1, 11, C); R(g, x + 1, y + 14, 9, 1, C); marca(g, x + 4, y + 5, 5, '#ece6d7');
    // fumacinha: dois fios que ondulam pra cima, contra a parede
    for (let k = 0; k < 2; k++) for (let i = 0; i < 11; i++) R(g, x + 3 + k * 4 + Math.round(Math.sin(i * .62 - t * 3.4 + k * 2.2) * 1.3), y - 2 - i, 1, 1, '#ffffff', Math.ceil((1 - i / 11) * 4) * .17);
  }
  // quem chega pra trabalhar: 11 pontos de altura, dois passos (os mesmos da versão 2D)
  function gente(g) { for (const p of [0, 1]) { const x = 12 * p + 4, y = 251, q = (a, b, w, h, c) => R(g, x + a, y - b, w, h, c); q(0, 10, 3, 3, '#caa07a'); q(0, 10, 3, 1, '#231d1c'); q(-1, 7, 5, 5, '#22314a'); q(1, 7, 1, 3, '#e6e0d0'); q(-p, 2, 1, 3, '#141d2c'); q(2 + p, 2, 1, 3, '#141d2c'); q(4, 4, 3, 2, '#6b4a34'); } }
  // quatro folhas de 252×60, uma embaixo da outra: parede, colegas, Bob, mesa. A versão 3D põe cada uma numa profundidade
  let cam, cg, ultC = -1; function camadas(t) {
    if (!cam) [cam, cg] = tela(256, 256); const n = Math.floor(t * 12); if (n === ultC) return null; ultC = n; t = n / 12; const j = tabuleiro(t), bate = j.bate < .17 ? 1 : 0; cg.clearRect(0, 0, 256, 256); parede(cg);
    const em = (y, f) => { cg.save(); cg.beginPath(); cg.rect(0, y, 252, 60); cg.clip(); cg.translate(0, y); f(); cg.restore(); };
    em(60, () => { divisoria(cg); colegas(cg, bate); }); em(120, () => { cg.translate(-8, 0); eleMesmo(cg, 0, t, bate); }); em(180, () => { computador(cg, 0, j); mesa(cg, 0); caneca(cg, 0, t); }); gente(cg); return cam;
  }
  function pinta(t) {
    if (!c) { [c, g] = tela(252, 120); pintaFixo(); } const n = Math.floor(t * 12); if (n === ult) return c; ult = n; t = n / 12; const j = tabuleiro(t), bate = j.bate < .17 ? 1 : 0; g.clearRect(0, 0, 252, 120); g.drawImage(fixo, 0, 0);
    colegas(g, bate); g.save(); g.translate(-8, 0); eleMesmo(g, 60, t, bate); g.restore(); computador(g, 60, j); mesa(g, 60); caneca(g, 60, t);
    return c;
  }
  return { pinta, camadas, tabuleiro };
})();
