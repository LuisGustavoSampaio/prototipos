// ---------- A sala do segundo andar: 252×60 de fundo e 252×60 de frente. As duas versões do prédio usam este desenho ----------
const Sala = (() => {
  const { mix, tela, R, degrade, marca, luz, bob } = Px, CO = { r: '#ff6b57', y: '#ffc53d', g: '#34d399', b: '#4fb3ff' };
  let c, g, fixo, ult = -1;
  // o trabalho não acaba nunca: quatro peças, duas linhas, tudo de novo
  const PASSO = 1.05, VOLTA = 4 * PASSO + 1.1, PC = [['r', [[0, 0], [0, 1], [0, 2], [0, 3]], 0, 7], ['y', [[0, 4], [0, 5], [1, 4], [1, 5]], 0, 6], ['b', [[0, 6], [0, 7], [1, 6], [1, 7]], 0, 6], ['g', [[0, 0], [0, 1], [0, 2], [0, 3]], 0, 7]];
  function tabuleiro(t) { const u = t % VOLTA, m = Array.from({ length: 8 }, () => Array(8).fill(null)), bota = (k, y) => PC[k][1].forEach(([r, x]) => { if (r + y >= 0 && r + y < 8) m[r + y][x] = PC[k][0]; }); let bate = 9, pisca = -1;
    for (let k = 0; k < 4; k++) { const v = u - k * PASSO - (k === 3 ? .5 : 0); if (v < 0) break; const y = Math.min(PC[k][3], Math.floor(v / .72 * PC[k][3])); bota(k, y); if (v >= .72) bate = Math.min(bate, v - .72); if (k === 2 && v > .8) { if (v < 1.0) pisca = 7; else { m[7] = m[6]; m[6] = Array(8).fill(null); } } if (k === 3) { const cheia = v > .8; m[7] = ['g', 'g', 'g', 'g', 'y', 'y', 'b', 'b'].map((x, i) => i < 4 ? (v >= .72 ? 'g' : null) : x); if (cheia) pisca = v < 1.0 ? 7 : -2; } }
    if (pisca === -2) m[7] = Array(8).fill(null); return { m, bate, pisca }; }
  function pintaFixo() {
    const [f, k] = tela(252, 120); fixo = f; degrade(k, 0, 0, 252, 60, ['#d2dab0', '#bcc79a', '#97a37f'], 5); R(k, 0, 0, 252, 5, '#5c6753'); for (let x = 8; x < 252; x += 40) { R(k, x, 2, 26, 3, '#fdffe9'); R(k, x + 1, 5, 24, 1, '#f3f7d6'); } for (let x = 20; x < 252; x += 40) R(k, x + 20, 5, 1, 32, '#a9b58e');
    // prateleiras com caixas nas cores dos blocos
    for (const [x0, s] of [[14, 0], [204, 3]]) for (let j = 0; j < 2; j++) { R(k, x0, 20 + j * 11, 36, 1, '#5d6650'); for (let i = 0; i < 5; i++) { const q = ['#c95f4b', '#c99a3a', '#3f9a72', '#4a86b8'][(i * 3 + j + s) % 4], h = 5 + (i * 7 + j * 3) % 3; R(k, x0 + 1 + i * 7, 20 + j * 11 - h, 6, h, q); R(k, x0 + 1 + i * 7, 20 + j * 11 - h, 6, 1, mix(q, '#ffffff', .35)); } }
    // quadro da empresa e relógio
    R(k, 164, 10, 22, 22, '#3a453a'); R(k, 165, 11, 20, 20, '#ebe5d6'); marca(k, 170, 14, 10, '#2f5f73'); R(k, 169, 27, 12, 1, '#8d8775'); R(k, 72, 10, 11, 11, '#3a453a'); R(k, 73, 11, 9, 9, '#fbf8ee'); R(k, 77, 12, 1, 4, '#1d2426'); R(k, 74, 15, 4, 1, '#1d2426');
    // divisórias
    R(k, 0, 38, 252, 22, '#7b8869'); R(k, 0, 38, 252, 1, '#a5b18b'); R(k, 0, 39, 252, 1, '#5d684f'); for (let x = 2; x < 252; x += 31) R(k, x, 38, 1, 22, '#626e54');
  }
  function pinta(t) {
    if (!c) { [c, g] = tela(252, 120); pintaFixo(); } const n = Math.floor(t * 12); if (n === ult) return c; ult = n; t = n / 12; const j = tabuleiro(t), bate = j.bate < .17 ? 1 : 0; g.clearRect(0, 0, 252, 120); g.drawImage(fixo, 0, 0);
    // os colegas: todos iguais, todos no mesmo ritmo que o Bob
    for (const x of [22, 58, 194, 230]) { const y = 27 + bate; R(g, x - 9, y + 2, 9, 9, '#2b332c'); R(g, x - 8, y + 3, 7, 6, '#8fd0ea'); R(g, x - 7, y + 6, 5, 2, '#3f6f86'); R(g, x + 1, y, 7, 7, '#39453b'); R(g, x + 2, y - 1, 5, 1, '#39453b'); R(g, x - 2, y + 8, 13, 5, '#39453b'); }
    for (const x of [22, 58, 194, 230]) { R(g, x - 11, 38, 24, 22, '#7b8869'); R(g, x - 11, 38, 24, 1, '#a5b18b'); R(g, x - 11, 39, 24, 1, '#5d684f'); }
    // frente: cadeira, Bob, computador e mesa
    const f = 60; g.save(); g.translate(-3, 0); R(g, 98, f + 19, 36, 28, '#2a3338'); R(g, 99, f + 18, 34, 1, '#46545c'); R(g, 98, f + 19, 1, 26, '#46545c'); const cara = t % 3.4 > 3.22 ? 'piscando' : 'normal'; g.drawImage(bob(cara), 100, f + 14 + bate);
    for (let i = 0; i < 6; i++) { R(g, 110 + i * .8, f + 36 + i + bate, 1, 1, '#2f5f73'); R(g, 121 - i * .8, f + 36 + i + bate, 1, 1, '#2f5f73'); } R(g, 113, f + 41 + bate, 6, 6, '#e6e0d0'); R(g, 113, f + 41 + bate, 6, 2, '#2f5f73');
    R(g, 130, f + 15, 27, 25, '#c9c2ac'); R(g, 130, f + 15, 27, 1, '#efe9d6'); R(g, 156, f + 15, 1, 25, '#8d8775'); R(g, 130, f + 39, 27, 1, '#7c7665'); R(g, 139, f + 40, 9, 3, '#a8a28e'); R(g, 135, f + 43, 17, 2, '#b8b29d'); R(g, 133, f + 18, 21, 19, '#071014'); j.m.forEach((l, r) => l.forEach((q, x) => { R(g, 135 + x * 2, f + 20 + r * 2, 2, 2, r === j.pisca && q ? '#ffffff' : q ? CO[q] : (r + x) % 2 ? '#10232a' : '#0c1c22'); if (q && r !== j.pisca) R(g, 135 + x * 2, f + 20 + r * 2, 1, 1, mix(CO[q], '#ffffff', .4)); })); g.restore();
    R(g, 82, f + 45, 90, 15, '#6e4a30'); R(g, 82, f + 45, 90, 1, '#b07c50'); R(g, 82, f + 46, 90, 1, '#8a5f3e'); R(g, 82, f + 49, 90, 1, '#4a3222'); for (const x of [96, 126, 156]) R(g, x, f + 50, 1, 10, '#523726'); R(g, 86, f + 41, 11, 4, '#ebe5d6'); R(g, 86, f + 43, 11, 1, '#c2bba8'); R(g, 87, f + 40, 11, 1, '#fffaf0'); R(g, 161, f + 40, 5, 5, '#c95f4b'); R(g, 166, f + 41, 1, 3, '#c95f4b'); R(g, 161, f + 40, 5, 1, '#3a1f18'); for (let i = 0; i < 4; i++) { const y = 37 - ((t * 5 + i * 2) % 8); R(g, 163 + Math.round(Math.sin(y * .8)), f + y, 1, 1, '#ffffff', .35); }
    return c;
  }
  return { pinta, tabuleiro };
})();
