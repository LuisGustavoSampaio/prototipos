// ---------- A sala do segundo andar: quatro folhas de 252×60. O prédio põe cada uma numa distância ----------
const Sala = (() => {
  const { mix, tela, R, degrade, marca, luz, bob } = Px, CO = { r: '#ff6b57', y: '#ffc53d', g: '#34d399', b: '#4fb3ff' };
  // o trabalho não acaba nunca: quatro peças, duas linhas, tudo de novo
  const PASSO = 1.05, VOLTA = 4 * PASSO + 1.1, PC = [['r', [[0, 0], [0, 1], [0, 2], [0, 3]], 0, 7], ['y', [[0, 4], [0, 5], [1, 4], [1, 5]], 0, 6], ['b', [[0, 6], [0, 7], [1, 6], [1, 7]], 0, 6], ['g', [[0, 0], [0, 1], [0, 2], [0, 3]], 0, 7]];
  function tabuleiro(t) { const u = t % VOLTA, m = Array.from({ length: 8 }, () => Array(8).fill(null)), bota = (k, y) => PC[k][1].forEach(([r, x]) => { if (r + y >= 0 && r + y < 8) m[r + y][x] = PC[k][0]; }); let bate = 9, pisca = -1;
    for (let k = 0; k < 4; k++) { const v = u - k * PASSO - (k === 3 ? .5 : 0); if (v < 0) break; const y = Math.min(PC[k][3], Math.floor(v / .72 * PC[k][3])); bota(k, y); if (v >= .72) bate = Math.min(bate, v - .72); if (k === 2 && v > .8) { if (v < 1.0) pisca = 7; else { m[7] = m[6]; m[6] = Array(8).fill(null); } } if (k === 3) { const cheia = v > .8; m[7] = ['g', 'g', 'g', 'g', 'y', 'y', 'b', 'b'].map((x, i) => i < 4 ? (v >= .72 ? 'g' : null) : x); if (cheia) pisca = v < 1.0 ? 7 : -2; } }
    if (pisca === -2) m[7] = Array(8).fill(null); return { m, bate, pisca }; }
  function parede(k, hora) {
    degrade(k, 0, 0, 252, 60, ['#d2dab0', '#bcc79a', '#97a37f'], 5); R(k, 0, 0, 252, 5, '#5c6753'); for (let x = 8; x < 252; x += 40) { R(k, x, 2, 26, 3, '#fdffe9'); R(k, x + 1, 5, 24, 1, '#f3f7d6'); } for (let x = 20; x < 252; x += 40) R(k, x + 20, 5, 1, 32, '#a9b58e');
    // prateleiras com caixas nas cores dos blocos
    for (const [x0, s] of [[14, 0], [204, 3]]) for (let j = 0; j < 2; j++) { R(k, x0, 20 + j * 11, 36, 1, '#5d6650'); for (let i = 0; i < 5; i++) { const q = ['#c95f4b', '#c99a3a', '#3f9a72', '#4a86b8'][(i * 3 + j + s) % 4], h = 5 + (i * 7 + j * 3) % 3; R(k, x0 + 1 + i * 7, 20 + j * 11 - h, 6, h, q); R(k, x0 + 1 + i * 7, 20 + j * 11 - h, 6, 1, mix(q, '#ffffff', .35)); } }
    // quadro da empresa e relógio
    R(k, 174, 10, 22, 22, '#3a453a'); R(k, 175, 11, 20, 20, '#ebe5d6'); marca(k, 180, 14, 10, '#2f5f73'); R(k, 179, 27, 12, 1, '#8d8775'); R(k, 62, 10, 11, 11, '#3a453a'); R(k, 63, 11, 9, 9, '#fbf8ee'); R(k, 67, 12, 1, 4, '#1d2426'); if (hora) R(k, 67, 16, 1, 3, '#1d2426'); else R(k, 64, 15, 4, 1, '#1d2426');
  }
  function divisoria(k) {
    R(k, 0, 38, 252, 22, '#7b8869'); R(k, 0, 38, 252, 1, '#a5b18b'); R(k, 0, 39, 252, 1, '#5d684f'); for (let x = 2; x < 252; x += 31) R(k, x, 38, 1, 22, '#626e54');
  }
  // os colegas: todos iguais, todos no mesmo ritmo que o Bob
  // na saída, levantam ao mesmo tempo e vão embora em fila: saem é quanto já andaram
  function colegas(g, bate, vazio, saem) {
    if (!vazio) for (const x of [22, 58, 194, 230]) { const y = 27 + bate; R(g, x - 9, y + 2, 9, 9, '#2b332c'); R(g, x - 8, y + 3, 7, 6, saem === undefined ? '#8fd0ea' : '#46606a'); if (saem === undefined) R(g, x - 7, y + 6, 5, 2, '#3f6f86'); const X = x - (saem || 0), Y = saem === undefined ? y : 20 + (saem > 0 && Math.floor(saem / 7) % 2 ? 1 : 0); R(g, X + 1, Y, 7, 7, '#39453b'); R(g, X + 2, Y - 1, 5, 1, '#39453b'); if (saem === undefined) R(g, X - 2, Y + 8, 13, 5, '#39453b'); else { R(g, X + 3, Y + 7, 3, 1, '#39453b'); R(g, X - 1, Y + 8, 11, 12, '#39453b'); R(g, X, Y + 8, 1, 10, '#4a584c'); } }
    for (const x of [22, 58, 194, 230]) { R(g, x - 11, 38, 24, 22, '#7b8869'); R(g, x - 11, 38, 24, 1, '#a5b18b'); R(g, x - 11, 39, 24, 1, '#5d684f'); }
  }
  // o Bob olhando de lado: olhos, focinho e boca andam um ponto
  const virados = {}; function virado(cara, l) { if (!l) return bob(cara); const k = cara + l; if (virados[k]) return virados[k]; const b = bob(cara), [c, g] = tela(32, 32); g.drawImage(b, 0, 0); R(g, 9, 10, 1, 4, '#d6a77c'); R(g, 22, 10, 1, 4, '#d6a77c'); g.drawImage(b, 10, 10, 12, 9, 10 + l, 10, 12, 9); return virados[k] = c; }
  function gravata(g, X, y, ponta) {
    const V = '#2b6cc4', E = '#173f7a', L = '#86c0ff'; for (const [x, j, l] of [[10, 0, 4], [11, 1, 3], [12, 2, 2], [18, 0, 4], [18, 1, 3], [18, 2, 2]]) R(g, X + x, y + j, l, 1, j === 0 ? '#ffffff' : '#c3d0d4');
    for (const [x, j, l] of [[14, 0, 4], [14, 1, 4], [15, 2, 2]]) { R(g, X + x, y + j, l, 1, j === 2 ? E : V); if (j < 2) R(g, X + x + l - 1, y + j, 1, 1, E); } R(g, X + 14, y, 2, 1, L);
    for (const [x, j, l] of [[14, 3, 4], [14, 4, 4], [13, 5, 6], [13, 6, 6], [14, 7, 4], [15, 8, 2]]) { R(g, X + x, y + j + ponta, l, 1, V); R(g, X + x + l - 1, y + j + ponta, 1, 1, E); } for (const [x, j] of [[14, 6], [15, 5], [16, 4]]) R(g, X + x, y + j + ponta, 1, 1, L);
  }
  // o Bob em pé, de gravata, pra usar fora da mesa
  const prontos = {}; function deGravata(cara) { if (prontos[cara]) return prontos[cara]; const [c, g] = tela(32, 32); g.drawImage(bob(cara), 0, 0); gravata(g, 0, 22, 0); return prontos[cara] = c; }
  // o mesmo, olhando pro lado
  function engravata(cara, l) { const k = cara + l; if (prontos[k]) return prontos[k]; const [c, g] = tela(32, 32); g.drawImage(virado(cara, l), 0, 0); gravata(g, 0, 22, 0); return prontos[k] = c; }
  // foge: o Bob fora da cadeira, a quantos pontos dela
  function eleMesmo(g, f, t, bate, olha = 0, feicao, saiu, foge, nota) {
    R(g, 99, f + 19, 29, 28, '#2a3338'); R(g, 100, f + 18, 27, 1, '#46545c'); R(g, 99, f + 19, 1, 26, '#46545c'); if (saiu) return; const cara = feicao || (t % 3.4 > 3.22 ? 'piscando' : 'normal'); if (foge) { g.drawImage(engravata(cara, olha), 100 + foge[0], f + 14 + foge[1]); return; } if (nota) { g.drawImage(engravata(cara, olha), 100, f + 14); Elevador.notebook(g, 104, f + 30); return; } g.drawImage(virado(cara, olha), 100, f + 14 + bate);
    // contratado, agora de gravata: a ponta chega um quadro depois do corpo
    const b = tabuleiro(t).bate; gravata(g, 100, f + 36 + bate, b < .085 ? -1 : b >= .17 && b < .26 ? 1 : 0);
  }
  // o monitor fica em cima do gabinete deitado, à direita da caneca
  function computador(g, f, j, mostra) {
    R(g, 137, f + 34, 24, 11, '#b8b19b'); R(g, 137, f + 34, 24, 1, '#e3dcc6'); R(g, 137, f + 35, 1, 9, '#cfc8b2'); R(g, 160, f + 34, 1, 11, '#8d8775'); R(g, 137, f + 44, 24, 1, '#6f6959'); R(g, 140, f + 37, 11, 1, '#4b473c'); R(g, 140, f + 38, 11, 1, '#d6cfb9'); R(g, 153, f + 37, 2, 1, '#34d399'); for (let i = 0; i < 7; i++) R(g, 140 + i * 2, f + 41, 1, 2, '#8d8775'); R(g, 139, f + 33, 20, 1, '#6f6959');
    const y = f + 8; R(g, 137, y, 23, 25, '#c9c2ac'); R(g, 137, y, 23, 1, '#efe9d6'); R(g, 137, y + 1, 1, 23, '#dcd5bf'); R(g, 159, y, 1, 25, '#8d8775'); R(g, 137, y + 24, 23, 1, '#7c7665'); R(g, 139, y + 2, 19, 20, '#071014'); if (mostra) { if (mostra === 'marca') marca(g, 144, y + 7, 9, '#8fd8c4'); if (mostra === 'hora') Px.escreve(g, '18:00', 140, y + 10, '#8fd8c4'); return; } j.m.forEach((l, r) => l.forEach((q, x) => { R(g, 140 + x * 2, y + 4 + r * 2, 2, 2, r === j.pisca && q ? '#ffffff' : q ? CO[q] : (r + x) % 2 ? '#10232a' : '#0c1c22'); if (q && r !== j.pisca) R(g, 140 + x * 2, y + 4 + r * 2, 1, 1, mix(CO[q], '#ffffff', .4)); }));
  }
  function mesa(g, f) {
    R(g, 78, f + 45, 94, 15, '#6e4a30'); R(g, 78, f + 45, 94, 1, '#b07c50'); R(g, 78, f + 46, 94, 1, '#8a5f3e'); R(g, 78, f + 49, 94, 1, '#4a3222'); for (const x of [94, 125, 156]) R(g, x, f + 50, 1, 10, '#523726'); for (const x of [78, 156]) { R(g, x + 5, f + 53, 6, 1, '#c9a24a'); R(g, x + 5, f + 54, 6, 1, '#3c281b'); } R(g, 78, f + 59, 94, 1, '#2f1f15'); R(g, 81, f + 41, 11, 4, '#ebe5d6'); R(g, 81, f + 43, 11, 1, '#c2bba8'); R(g, 82, f + 40, 10, 1, '#fffaf0');
  }
  // a caneca preta da firma, com o quadrado da empresa: fica entre o Bob e o computador, com a alça virada pra ele
  function caneca(g, f, t) {
    const x = 125, y = f + 30, P = '#101317', C = '#39434c', M = '#5d6974', B = '#8d9aa5', L = '#c9d4dc';
    R(g, x - 3, y + 5, 3, 1, B); R(g, x - 3, y + 6, 3, 1, P); R(g, x - 3, y + 6, 1, 6, P); R(g, x - 3, y + 7, 1, 3, M); R(g, x - 3, y + 11, 3, 1, P); R(g, x - 2, y + 12, 2, 1, C);
    R(g, x, y + 1, 11, 14, P); R(g, x + 1, y, 9, 1, B); R(g, x, y + 1, 1, 2, B); R(g, x + 10, y + 1, 1, 2, B); R(g, x + 1, y + 1, 9, 1, '#3b2013'); R(g, x + 2, y + 1, 4, 1, '#8a5a38'); R(g, x + 1, y + 2, 9, 1, B); R(g, x + 2, y + 2, 3, 1, L);
    // luz da sala no esmalte preto
    R(g, x, y + 3, 1, 11, M); R(g, x + 10, y + 3, 1, 11, C); R(g, x + 1, y + 14, 9, 1, C); marca(g, x + 3, y + 6, 5, '#ece6d7');
    // fumacinha: dois fios que ondulam pra cima, contra a parede
    for (let k = 0; k < 2; k++) for (let i = 0; i < 11; i++) R(g, x + 3 + k * 4 + Math.round(Math.sin(i * .62 - t * 3.4 + k * 2.2) * 1.3), y - 2 - i, 1, 1, '#ffffff', Math.ceil((1 - i / 11) * 4) * .17);
  }
  // as folhas, uma embaixo da outra: parede, colegas, Bob, mesa
  // e: o que muda na cena do Fred. olha (-1, 0, 1), treme (0 ou 1), parado e o que o monitor mostra.
  // Fim do expediente: hora (o relógio marca seis), saem (os colegas indo embora), foge (o Bob fora da cadeira), nota (o notebook no colo dele), acesas (quantas fileiras de luz
  // ainda estão acesas, do nosso lado pro fundo) e vazio (todo mundo já foi embora, sobra a cadeira dele)
  let cam, cg, ultC = ''; function camadas(t, e = {}) {
    if (!cam) [cam, cg] = tela(252, 240); const n = Math.floor(t * 12), k = [n, e.olha, e.treme, e.parado, e.tela, e.cara, e.vazio, e.hora, e.saem, e.foge, e.acesas, e.nota].join(), breu = (y, ate) => { if (e.acesas > ate || e.acesas === undefined) return; cg.globalCompositeOperation = 'source-atop'; R(cg, 0, y, 252, 60, '#06101c', .64); cg.globalCompositeOperation = 'source-over'; }; if (k === ultC) return cam; ultC = k; t = n / 12; const j = tabuleiro(t), bate = !e.parado && j.bate < .17 ? 1 : 0, p = e.treme ? -1 : 0; cg.clearRect(0, 0, 252, 240); parede(cg, e.hora); breu(0, 3);
    const em = (y, f) => { cg.save(); cg.beginPath(); cg.rect(0, y, 252, 60); cg.clip(); cg.translate(0, y); f(); cg.restore(); };
    em(60, () => { divisoria(cg); colegas(cg, j.bate < .17 ? 1 : 0, e.vazio, e.saem); }); breu(60, 2); em(120, () => { cg.translate(-8, 0); eleMesmo(cg, 0, t, bate, e.olha, e.cara, e.vazio, e.foge, e.nota); }); breu(120, 1); em(180, () => { computador(cg, 0, j, e.tela); mesa(cg, 0); caneca(cg, p, t); if (p) { R(cg, 81, 40, 11, 5, '#f4efe0'); R(cg, 82, 39, 10, 1, '#fffaf0'); R(cg, 81, 43, 11, 1, '#c2bba8'); R(cg, 129, 26, 1, 2, '#8a5a38'); R(cg, 132, 27, 1, 1, '#8a5a38'); } }); breu(180, 1); return cam;
  }
  return { camadas, tabuleiro, deGravata, engravata, virado, caneca };
})();
