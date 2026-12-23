// ---------- Cena 1: o quarto do Bob, no alto do prédio do Bar do Nelson. Noite, chuva e conta atrasada ----------
const Quarto = (() => {
  const { mix, tela, R, sorte, acaso, seg, liso, entre, freia, degrade, tons, veu, luz, linha, poli, disco, escreve, poe, bob } = Px;
  const LQ = 156, AQ = 80, LAJE = 10;                         // o quarto por dentro e a grossura da laje
  let W = 0, H = 0, cx = 0, yq = 0, SOBE = 0, ceu, predio, quarto, veuAceso, veuEscuro, topoP = 0;

  function prepara(w, h) { if (w === W && h === H) return; W = w; H = h; cx = W >> 1; yq = Math.round(H / 2 - 44); SOBE = Math.round(H * .6); ceu = fazCeu(); predio = fazPredio(); quarto = quarto || fazQuarto(); veuAceso = veuAceso || fazVeuAceso(); veuEscuro = veuEscuro || fazVeuEscuro(); }

  // ---- lá fora: noite fechada, cidade molhada e, bem longe, a chaminé da fábrica
  function fazCeu() {
    const ex = Math.ceil(SOBE * .5), h = H + ex, [c, g] = tela(W, h), q = sorte(5), base = Math.round(yq + ex + 34);
    degrade(g, 0, 0, W, base, ['#070b18', '#0c1226', '#141d38', '#22304f', '#3a4463', '#5a5468'], 7); R(g, 0, base, W, h, '#0c1120');
    // nuvens pesadas, em camadas
    for (let n = 0; n < 9; n++) { const y = base * (.06 + n * .085), l = 60 + q() * 90, x = q() * (W + 80) - 40; for (let k = 0; k < 7; k++) { const w2 = l * (.35 + q() * .4), a = x + (q() - .5) * l, b = y + (q() - .5) * 10; disco(g, a, b, w2 * .5, 4 + q() * 5, mix('#0a0f20', '#2b3550', n / 9), .5); disco(g, a + 4, b + 3, w2 * .42, 3 + q() * 3, mix('#121a30', '#3d4663', n / 9), .4); } }
    // prédios em três distâncias
    const fila = (min, max, cor, claro, jan, l0, l1, corJ) => { for (let x = -4; x < W + 4;) { const l = Math.round(l0 + q() * (l1 - l0)), a = Math.round(min + q() * q() * (max - min)), y = base - a, tipo = q(); R(g, x, y, l, a + 60, cor); R(g, x, y, l, 1, claro); R(g, x, y, 1, a + 60, claro); if (tipo < .25 && l > 8) { R(g, x + 2, y - 4, l - 5, 4, cor); R(g, x + 2, y - 4, l - 5, 1, claro); } else if (tipo < .45) R(g, x + (l >> 1), y - 7, 1, 7, cor); else if (tipo < .55) { R(g, x + 2, y - 5, 5, 5, cor); R(g, x + 1, y - 6, 7, 1, claro); } for (let j = y + 3; j < base + 40; j += 4) for (let i = x + 2; i < x + l - 2; i += 3) if (q() < jan) R(g, i, j, 1, 2, corJ[q() * corJ.length | 0]); x += l + (q() < .2 ? 2 : 0); } };
    fila(26, 74, '#2a3350', '#38426280'.slice(0, 7), .10, 8, 15, ['#8c7f7a', '#6f7488']);
    // a fábrica, longe: dente de serra, duas chaminés
    const fx = Math.round(cx + Math.min(56, W * .32)), fy = base - 40; for (let k = 0; k < 4; k++) for (let i = 0; i < 11; i++) R(g, fx - 22 + k * 11 + i, fy - Math.round((1 - i / 11) * 7), 1, 60, '#141a30'); R(g, fx + 10, fy - 40, 6, 44, '#141a30'); R(g, fx + 19, fy - 32, 5, 36, '#141a30'); R(g, fx + 9, fy - 41, 8, 2, '#1f2742'); R(g, fx + 18, fy - 33, 7, 2, '#1f2742'); c.fumo = [fx + 13, fy - 42];
    fila(14, 46, '#182039', '#263052', .16, 9, 18, ['#e8b765', '#c98f4c', '#8fa9c9']); fila(4, 24, '#0e1426', '#1a2340', .2, 10, 20, ['#ffcf7a', '#e8a955', '#9fd0e8']);
    return Object.assign(c, { ex });
  }

  // ---- o prédio cortado ao meio: laje, caixa d'água, os vizinhos e o bar embaixo
  function fazPredio() {
    topoP = 62; const h = H - yq + topoP + SOBE + 8, [c, g] = tela(W, h), X = x => cx + x, Y = y => y + topoP, q = sorte(11), M = '#0a0d18', M2 = '#151a2b', B = '#2a3148';
    const e0 = -LQ / 2 - 8 - 78, e1 = LQ / 2 + 8 + 78;         // até onde vai o prédio pros lados
    // paredes e lajes: um bloco escuro só, com tijolo aparecendo no corte
    R(g, X(e0 - 8), Y(-LAJE), e1 - e0 + 16, h, M); for (let y = -LAJE; y < h; y += 3) for (let x = e0 - 8; x < e1 + 8; x += 7) if (q() < .5) R(g, X(x + ((y / 3) & 1 ? 3 : 0)), Y(y), 5, 2, q() < .3 ? '#1b2135' : M2);
    // cobertura: manta, água parada, mureta
    R(g, X(e0 - 12), Y(-LAJE - 3), e1 - e0 + 24, 4, '#2b334b'); R(g, X(e0 - 12), Y(-LAJE - 3), e1 - e0 + 24, 1, '#6f7ea3'); for (let i = 0; i < 26; i++) R(g, X(e0 + q() * (e1 - e0)), Y(-LAJE - 3), 4 + q() * 10, 1, '#a9b9da'); for (const x of [e0 - 12, e1 + 4]) { R(g, X(x), Y(-LAJE - 12), 8, 10, '#1b2136'); R(g, X(x - 1), Y(-LAJE - 13), 10, 2, '#55628a'); }
    // caixa d'água azul, como em todo telhado daqui
    const cy = Y(-LAJE - 3); { const x = X(-62); R(g, x - 13, cy - 7, 2, 7, '#20263b'); R(g, x + 11, cy - 7, 2, 7, '#20263b'); R(g, x - 16, cy - 8, 32, 2, '#3a4360'); tons(g, x - 14, cy - 26, 28, 18, ['#0e1c3a', '#152f59', '#1d447d', '#2c5f9e', '#6a93c8'], (a, b) => { const l = 14 - (17 - b) * .08; if (Math.abs(a - 13.5) > l) return null; return 2.6 - (a - 6) * .11 + (b % 6 === 0 ? -.9 : 0); }, true); tons(g, x - 15, cy - 31, 30, 5, ['#152f59', '#1d447d', '#2c5f9e', '#7fa6d6'], (a, b) => Math.abs(a - 14.5) > 6 + b * 2.4 ? null : 2.6 - a * .07 + (b === 0 ? .8 : 0), true); R(g, x - 15, cy - 26, 30, 1, '#0f2347'); R(g, x + 14, cy - 12, 5, 1, '#55628a'); R(g, x + 18, cy - 12, 1, 12, '#55628a'); }
    // antena e varal esquecido na chuva
    { const x = X(58); R(g, x, cy - 34, 1, 34, '#56628a'); for (const [j, l] of [[32, 8], [28, 7], [24, 6], [20, 5]]) R(g, x - l, cy - j, l * 2 + 1, 1, '#6f7ea3'); linha(g, x, cy - 26, x + 13, cy, '#2b334b'); const v0 = X(-34), v1 = X(30); R(g, v0, cy - 17, 1, 17, '#3a4360'); R(g, v1, cy - 17, 1, 17, '#3a4360'); for (let i = 0; i <= v1 - v0; i++) R(g, v0 + i, cy - 16 + Math.round(Math.sin(i / (v1 - v0) * 3.14) * 3), 1, 1, '#55628a'); R(g, v0 + 12, cy - 14, 9, 8, '#7a4a52'); R(g, v0 + 10, cy - 14, 13, 3, '#7a4a52'); R(g, v0 + 12, cy - 7, 9, 1, '#51303a'); R(g, v0 + 34, cy - 13, 3, 6, '#8d93a8'); R(g, v0 + 34, cy - 8, 5, 2, '#8d93a8'); R(g, v0 + 44, cy - 14, 6, 9, '#3f6480'); R(g, v0 + 46, cy - 9, 2, 4, '#0c1226'); }
    // o vazio do quarto do Bob: quem pinta é a cena
    R(g, X(-LQ / 2), Y(0), LQ, AQ, '#0b0e1a');
    // vizinho da esquerda: tevê ligada, sofá e um barrigudo satisfeito
    { const x = X(e0), y = Y(0); tons(g, x, y, 78, AQ, ['#0c1224', '#121b36', '#1b2a4f', '#2a4272', '#3f649a'], (a, b) => b > 62 ? 1.1 - (b - 62) * .05 + Math.exp(-Math.pow((a - 14) / 26, 2)) * 1.4 : .5 + Math.exp(-(Math.pow((a - 10) / 34, 2) + Math.pow((b - 44) / 30, 2))) * 3 - (a % 13 === 0 ? .4 : 0)); R(g, x + 4, y + 40, 20, 16, '#060914'); R(g, x + 6, y + 42, 16, 12, '#a9d2f2'); R(g, x + 3, y + 56, 24, 9, '#1a1626'); R(g, x + 3, y + 56, 24, 1, '#3d4f78'); R(g, x + 44, y + 42, 30, 25, '#2c2036'); R(g, x + 42, y + 50, 6, 17, '#3b2b47'); R(g, x + 42, y + 50, 6, 1, '#7a86b4'); R(g, x + 70, y + 48, 8, 19, '#251b2e'); disco(g, x + 57, y + 53, 8, 7, '#46527c'); disco(g, x + 56, y + 41, 4.4, 5, '#5a5f86'); R(g, x + 50, y + 57, 5, 12, '#1d2440'); R(g, x + 48, y + 67, 7, 3, '#121830'); R(g, x + 49, y + 47, 1, 11, '#8fb4e0'); R(g, x + 51, y + 38, 1, 6, '#8fb4e0'); R(g, x + 36, y + 14, 14, 11, '#0f1730'); R(g, x + 37, y + 15, 12, 9, '#2a4272'); }
    // vizinha da direita: abajur, poltrona e gato
    { const x = X(LQ / 2 + 8), y = Y(0); tons(g, x, y, 78, AQ, ['#160f18', '#2c1b20', '#4a2d28', '#71452f', '#a26a3b', '#d79a52'], (a, b) => b > 62 ? 1.2 + Math.exp(-Math.pow((a - 52) / 24, 2)) * 1.8 - (b - 62) * .04 : .6 + Math.exp(-(Math.pow((a - 52) / 30, 2) + Math.pow((b - 36) / 26, 2))) * 4 + ((a + b) % 9 === 0 ? .3 : 0)); R(g, x + 46, y + 26, 13, 8, '#ffd98a'); R(g, x + 48, y + 24, 9, 2, '#ffe9b4'); R(g, x + 52, y + 34, 1, 30, '#3a2520'); R(g, x + 48, y + 64, 9, 2, '#3a2520'); R(g, x + 16, y + 38, 24, 28, '#5a2f38'); R(g, x + 13, y + 48, 6, 18, '#6d3a42'); R(g, x + 38, y + 48, 6, 18, '#7d454a'); R(g, x + 38, y + 48, 6, 1, '#e0a060'); disco(g, x + 28, y + 52, 6.5, 8, '#8a6a86'); disco(g, x + 28, y + 40, 4, 4.4, '#c89472'); disco(g, x + 28, y + 36.5, 4.6, 3, '#d8d2cc'); disco(g, x + 31, y + 34, 2, 2, '#d8d2cc'); R(g, x + 24, y + 58, 10, 9, '#4b3850'); R(g, x + 27, y + 53, 6, 3, '#b8484a'); disco(g, x + 65, y + 63, 5, 3, '#1c1418'); disco(g, x + 61, y + 60, 2.4, 2.4, '#1c1418'); R(g, x + 59, y + 56, 1, 2, '#1c1418'); R(g, x + 62, y + 56, 1, 2, '#1c1418'); R(g, x + 69, y + 64, 6, 1, '#1c1418'); R(g, x + 10, y + 12, 16, 12, '#3a2520'); R(g, x + 12, y + 14, 12, 8, '#a26a3b'); }
    for (const x of [e0, LQ / 2 + 8]) R(g, X(x), Y(0), 78, AQ, '#080a16', .34);
    fazBar(g, X, Y, e0, e1, q); return c;
  }
  // o Bar do Nelson, no térreo: garrafa e latinha, que um dia vão parar na fábrica
  function fazBar(g, X, Y, e0, e1, q) {
    const y = Y(AQ + LAJE), l = e1 - e0, x = X(e0), al = 78; tons(g, x, y, l, al, ['#140b10', '#2a1517', '#4a241d', '#743c24', '#a8612f', '#dd9a45'], (a, b) => { const k = Math.min(...[-128, -70, -14, 42, 98, 150].map(p => Math.hypot((a - l / 2 - p) / 24, (b - 20) / 25))); return b > 62 ? 1.1 + Math.max(0, 1.4 - k * .5) : .8 + Math.max(0, 2.9 - k * 1.9) + (b % 9 === 0 ? -.4 : 0); });
    for (const j of [22, 40]) { R(g, x + 6, y + j, l - 12, 2, '#3a1d18'); R(g, x + 6, y + j, l - 12, 1, '#b9723a'); for (let i = 10; i < l - 14; i += 4 + (q() * 3 | 0)) { const k = ['#3f9a5c', '#8a4a22', '#c9892f', '#4a7fb0', '#b9402f', '#2f7a4c'][q() * 6 | 0], a = 7 + (q() * 5 | 0); R(g, x + i, y + j - a + 3, 3, a - 3, k); R(g, x + i + 1, y + j - a, 1, 3, k); R(g, x + i, y + j - a + 3, 1, a - 4, mix(k, '#ffffff', .4)); } }
    // o Nelson, secando copo: careca, bigode e avental
    { const x2 = X(56), y2 = y + 57, m = Elenco.massa(40, 44), P1 = ['#4a2a1c', '#7a4a30', '#a56c47', '#c98f62', '#e0ad84'], P2 = ['#5c5548', '#8f8672', '#bdb39b', '#ddd4bd', '#f1ead7'], P3 = ['#4a1512', '#742420', '#9c3530', '#bd4c42', '#d86c5c']; m.parte(Elenco.bola(20, 33, 9.5, 11), P2); m.parte(Elenco.so(Elenco.bola(20, 35, 9, 11), (i, j) => Math.abs(i - 20) < 5.5 && j > 27), P3); m.parte(Elenco.tubo(12, 28, 8, 35, 3, 2.6), P2); m.parte(Elenco.tubo(28, 28, 31, 34, 3, 2.6), P2); m.parte(Elenco.tubo(8, 35, 13, 32, 2.2, 2), P1); m.parte(Elenco.tubo(31, 34, 26, 31, 2.2, 2), P1); m.parte(Elenco.bola(20, 14, 6.6, 7.6), P1); m.P(16, 18, 9, 2, '#2a1814'); m.P(17, 13, 2, 1, '#1a0f0c'); m.P(22, 13, 2, 1, '#1a0f0c'); m.P(16, 11, 3, 1, '#2a1814'); m.P(22, 11, 3, 1, '#2a1814'); m.P(13, 28, 4, 6, '#cfe8ea'); m.P(13, 28, 1, 6, '#ffffff'); m.P(12, 32, 6, 2, '#efe9da'); poe(g, m.pronto(), x2 - 20, y2 - 43); }
    R(g, x, y + 56, l, 22, '#4a2418'); R(g, x, y + 56, l, 1, '#e0954a'); R(g, x, y + 57, l, 2, '#8a4a26'); for (let i = 10; i < l; i += 26) R(g, x + i, y + 60, 1, 18, '#2c140f'); for (const i of [-70, -28, 14]) { R(g, X(i), y + 62, 12, 3, '#8a2f2a'); R(g, X(i), y + 62, 12, 1, '#d2694a'); R(g, X(i) + 5, y + 65, 2, 13, '#1c0f10'); }
    // o bar fica na penumbra: a cena é do Bob. Só o letreiro escapa
    poe(g, veu(l, al, '#0a0712', (a, b) => .42 + Math.min(.3, Math.abs(a - l / 2) / l * .5) + (b > 40 ? .08 : 0), 10), x, y); const nx = X(0); R(g, nx - 50, y + 1, 100, 12, '#160c12'); R(g, nx - 50, y + 1, 100, 1, '#4b2b30'); escreve(g, 'BAR DO NELSON', nx, y + 4, '#ff9d6b', true, 1, .5);
    // calçada e rua molhada
    R(g, 0, y + al, W, 400, '#0b0f1c'); R(g, 0, y + al, W, 4, '#2a324a'); R(g, 0, y + al, W, 1, '#6a78a0'); for (let i = 0; i < 90; i++) { const a = q() * W, b = y + al + 7 + q() * 60, d = Math.abs(a - cx) / 90; R(g, a, b, 3 + q() * 12, 1, d < 1 ? '#5a2f2c' : '#1c2540', .8); }
  }

  // ---- o quarto, pintado como se fosse dia. A noite entra depois, num véu
  const JAN = [9, 11, 32, 32], PORTA = [111, 9, 31, 49], LAMP = [78, 23];
  function fazQuarto() {
    const [c, g] = tela(LQ, AQ), q = sorte(23);
    // papel de parede velho, com listra e florzinha, manchado de goteira
    tons(g, 0, 0, LQ, 60, ['#4d3a3c', '#6b5049', '#8a6a57', '#a78766', '#c2a47a', '#d8bf94'], (x, y) => { let v = 3.2 - y * .012; if (x % 12 < 5) v += .55; if (x % 12 === 8 && y % 10 === 4) v -= 1.2; if ((x % 12 === 7 || x % 12 === 9) && y % 10 === 5) v -= .7; const m = Math.hypot((x - 30) / 19, y / 17); if (m < 1) v -= .9 + (m > .82 ? .9 : 0); const n = Math.hypot((x - 150) / 13, (y - 60) / 18); if (n < 1) v -= .8; return v + (acaso(x >> 1, y >> 1, 4) - .5) * .5; });
    // onde o papel descolou aparece o reboco
    poli(g, [[52, 0], [68, 0], [64, 7], [66, 12], [58, 15], [55, 9]], '#9c9a86'); poli(g, [[58, 15], [66, 12], [68, 17], [61, 20]], '#e0cca4'); linha(g, 52, 0, 55, 9, '#5c4a44'); linha(g, 55, 9, 58, 15, '#5c4a44'); for (const [a, b, d, e] of [[96, 0, 99, 7], [99, 7, 96, 12], [96, 12, 100, 20], [99, 7, 104, 11]]) linha(g, a, b, d, e, '#5c463f');
    // rodapé e tábuas do chão
    R(g, 0, 56, LQ, 4, '#5b3b2e'); R(g, 0, 56, LQ, 1, '#93664a'); tons(g, 0, 60, LQ, 20, ['#3d271f', '#57382a', '#744d38', '#94674a', '#b58560'], (x, y) => { const f = y < 3 ? 0 : y < 7 ? 1 : y < 12 ? 2 : 3, ini = [0, 3, 7, 12][f]; if (y === ini) return .3; const t = Math.floor((x + f * 37) / 46); if ((x + f * 37) % 46 === 0) return .4; return 2.4 + (acaso(t, f, 3) - .5) * 1.3 + (acaso(x >> 3, y, 8) > .8 ? -.5 : 0); });
    // janela: a noite do lado de fora e uma cortina que já foi cortina
    const [jx, jy, jl, ja] = JAN; R(g, jx - 3, jy - 3, jl + 6, ja + 6, '#6b4a3a'); R(g, jx - 3, jy - 3, jl + 6, 1, '#b08763'); degrade(g, jx, jy, jl, ja, ['#16203c', '#24365f', '#43547f'], 5); for (let x = jx; x < jx + jl;) { const l = 4 + (q() * 5 | 0), a = 6 + (q() * 13 | 0); R(g, x, jy + ja - a, Math.min(l, jx + jl - x), a, '#121a33'); for (let j = 2; j < a - 1; j += 3) if (q() < .5) R(g, x + 1 + (q() * (l - 2) | 0), jy + ja - a + j, 1, 1, '#ffd27a'); x += l; }
    R(g, jx + jl / 2 - 1, jy, 2, ja, '#7d5945'); R(g, jx, jy + 13, jl, 2, '#7d5945'); R(g, jx - 5, jy + ja + 3, jl + 10, 3, '#8d674e'); R(g, jx - 5, jy + ja + 3, jl + 10, 1, '#c79c74'); R(g, jx - 6, jy - 6, jl + 14, 2, '#c9a24a'); for (let j = 0; j < 27; j++) { const l = 11 - (j > 20 ? (j - 20) * (1 + (j & 1)) : 0) + Math.round(Math.sin(j * .5)); R(g, jx + jl - 7, jy - 4 + j, Math.max(1, l), 1, j % 7 === 6 ? '#7a3f4d' : '#96505d'); R(g, jx + jl - 4, jy - 4 + j, 1, 1, '#7a3f4d'); } R(g, jx + 3, jy + ja - 3, 6, 6, '#b5653f'); R(g, jx + 3, jy + ja - 3, 6, 1, '#dd9266'); linha(g, jx + 6, jy + ja - 4, jx + 3, jy + ja - 9, '#5d6f45'); linha(g, jx + 6, jy + ja - 4, jx + 10, jy + ja - 7, '#5d6f45'); R(g, jx + 10, jy + ja - 7, 2, 2, '#7a7048');
    // foto torta e quadro de luz
    R(g, 47, 25, 11, 10, '#4a3226'); R(g, 48, 26, 9, 8, '#bfe0dd'); R(g, 48, 31, 9, 3, '#7ab06a'); R(g, 50, 28, 4, 4, '#f4f0e6'); R(g, 50, 29, 1, 2, '#5d626b'); R(g, 53, 29, 1, 2, '#5d626b'); R(g, 55, 31, 2, 2, '#e5513f'); R(g, 47, 24, 6, 1, '#6e4c3a');
    R(g, 96, 24, 10, 13, '#5a666b'); R(g, 97, 25, 8, 11, '#93a3a7'); R(g, 97, 25, 8, 1, '#c9d5d6'); R(g, 99, 30, 4, 4, '#3a4448'); R(g, 100, 31, 1, 3, '#e8e2d0'); R(g, 101, 13, 1, 11, '#5a666b'); R(g, 100, 0, 1, 14, '#5a666b');
    // porta com três trancas e olho mágico
    const [px, py, pl, pa] = PORTA; R(g, px - 3, py - 3, pl + 6, pa + 3, '#4b3026'); R(g, px - 3, py - 3, pl + 6, 1, '#9a6e50'); R(g, px, py, pl, pa, '#8a5c40'); R(g, px, py, pl, 1, '#b98660'); R(g, px, py, 1, pa, '#a5744f'); R(g, px + pl - 1, py, 1, pa, '#5f3d2c'); for (const [a, b, l, h] of [[4, 5, 10, 15], [17, 5, 10, 15], [4, 24, 10, 20], [17, 24, 10, 20]]) { R(g, px + a, py + b, l, h, '#774d36'); R(g, px + a, py + b, l, 1, '#5a3828'); R(g, px + a, py + b, 1, h, '#5a3828'); R(g, px + a + l - 1, py + b, 1, h, '#a5744f'); R(g, px + a, py + b + h - 1, l, 1, '#a5744f'); } R(g, px + 15, py + 9, 2, 2, '#e8c66a'); for (const j of [19, 27, 32]) { R(g, px + 1, py + j, 5, 3, '#c9a24a'); R(g, px + 1, py + j, 5, 1, '#f3d98a'); } R(g, px + 6, py + 20, 4, 1, '#c3ccd0'); R(g, px + 2, py + 24, 2, 2, '#f3d98a');
    // colchão no chão, travesseiro sem fronha, manta remendada
    R(g, 46, 66, 62, 8, '#1f1518', .5); R(g, 47, 61, 58, 10, '#d9d2c0'); R(g, 47, 61, 58, 1, '#f7f2e4'); R(g, 46, 62, 1, 8, '#b8b09c'); R(g, 105, 62, 1, 8, '#9d9583'); for (let x = 50; x < 104; x += 5) R(g, x, 62, 2, 9, '#8fa6bd'); R(g, 47, 70, 58, 1, '#8d8674'); R(g, 49, 57, 14, 6, '#efe9da'); R(g, 49, 57, 14, 1, '#ffffff'); R(g, 49, 62, 14, 1, '#b8b09c'); R(g, 86, 60, 20, 12, '#6b7f4f'); R(g, 86, 60, 20, 1, '#94a86f'); R(g, 90, 63, 6, 5, '#b8693f'); R(g, 98, 65, 5, 5, '#c9a24a'); for (let i = 0; i < 6; i += 2) { R(g, 90 + i, 62, 1, 1, '#f1e8cf'); R(g, 90 + i, 68, 1, 1, '#f1e8cf'); }
    // balde da goteira
    R(g, 24, 65, 13, 10, '#8fa3ab'); R(g, 23, 64, 15, 2, '#d3e0e4'); R(g, 25, 74, 11, 1, '#51626a'); R(g, 24, 66, 2, 8, '#c5d3d8'); R(g, 34, 66, 3, 8, '#6d8089'); R(g, 25, 65, 11, 1, '#4f7fa8');
    // pilha de conta velha ao lado do colchão
    for (let i = 0; i < 7; i++) { R(g, 139 - (i % 3), 74 - i * 2, 12, 2, ['#e9e2d0', '#d8cfb8', '#f3eee0'][i % 3]); R(g, 139 - (i % 3), 75 - i * 2, 12, 1, '#a89f8a'); } R(g, 141, 61, 3, 1, '#d0463a'); return c;
  }
  // tigela do Bob, na frente de tudo
  function tigela(g, x, y) { R(g, x, y, 16, 1, '#ff8a72'); R(g, x + 1, y + 1, 14, 1, '#4a1a18'); R(g, x + 1, y + 2, 14, 4, '#c9473d'); R(g, x + 1, y + 2, 2, 4, '#ef7763'); R(g, x + 2, y + 6, 12, 1, '#7a2420'); escreveMini(g, x + 5, y + 2); }
  function escreveMini(g, x, y) { for (const [i, j] of [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [3, 0], [3, 1], [3, 2], [4, 0], [4, 2], [5, 1], [7, 0], [7, 1], [7, 2], [8, 1], [8, 2]]) if (i !== 4 || j !== 1) R(g, x + i - 1, y + j, 1, 1, '#ffe6d8'); }

  // ---- os véus: com a lâmpada acesa, a sombra mora nos cantos; sem ela, sobra a janela e a fresta da porta
  const fazVeuAceso = () => { const c = veu(LQ, AQ, '#0a0c1c', (x, y) => { const d = Math.hypot((x - LAMP[0]) / 74, (y - LAMP[1] - 10) / 52), chao = y > 60 ? -.10 : 0; return Math.min(.86, Math.max(0, d * .92 - .10 + chao)); }, 9); return c; };
  const fazVeuEscuro = () => veu(LQ, AQ, '#050816', (x, y) => { let v = .93; const jan = Math.hypot((x - 25) / 30, (y - 27) / 26); if (jan < 1) v -= (1 - jan) * .55; if (y > 60) { const m = (x - 20 - (y - 60) * .9) / 15; if (Math.abs(m) < 1) v -= .16; } if (y > 58) { const l = 17 + (y - 58) * .55, d = Math.abs(x - 126.5) / l; if (d < 1) v -= (1 - d * d) * (.62 - (y - 58) * .018); } else { const d = Math.hypot((x - 126.5) / 22, (y - 60) / 12); if (d < 1) v -= (1 - d) * .4; } return v; }, 10);

  // ================= a cena =================
  // as cartas: quando entram e onde param. A pressa aumenta
  const CARTAS = [[3.5, 119, 69, 0], [4.2, 131, 72, 1], [4.62, 110, 74, 2], [4.92, 124, 76, 0], [5.12, 136, 67, 1], [5.28, 113, 67, 2], [5.42, 128, 65, 0], [5.54, 118, 78, 1]];
  const PINGO = 1.5, DESCE = 2.7, FIM = 5.75;                 // ritmo da goteira, fim da descida da câmera, fim do plano
  function carta(g, x, y, k) { R(g, x - 6, y, 13, 6, '#17101a', .4); R(g, x - 6, y - 1, 12, 6, ['#f1ead8', '#dfe8ee', '#f3e2a8'][k]); R(g, x - 6, y - 1, 12, 1, '#ffffff'); R(g, x - 6, y + 4, 12, 1, '#9a917c'); R(g, x - 4, y + 1, 5, 2, '#9fb6c4'); R(g, x + 2, y + 1, 3, 2, '#d0463a'); }

  // tempo de abertura: u < 0 é a tela inicial, parada no céu
  function fora(g, u, vida, desce) {
    const oy = Math.round((1 - desce) * SOBE), oc = Math.round((1 - desce) * ceu.ex); poe(g, ceu, 0, oc - ceu.ex);
    // fumaça da fábrica, ao longe, e a luz vermelha no alto
    const [fx, fy] = ceu.fumo; for (let i = 0; i < 8; i++) { const a = (vida * 3 + i * 6) % 48; disco(g, fx + a * .7, fy + oc - ceu.ex - a * .35, 2 + a * .11, 1.6 + a * .08, '#4a4f6a', .34 * (1 - a / 48)); } if (Math.floor(vida * 1.3) % 2) { R(g, fx - 1, fy + oc - ceu.ex, 2, 1, '#ff5a48'); luz(g, fx, fy + oc - ceu.ex, 6, '#ff5a48', .7); }
    // relâmpago: clareia a cidade inteira por dois quadros
    const r = Cinema.calmo ? 0 : relampago(u); if (r > 0) R(g, 0, 0, W, H, '#b9c8ff', r * .42);
    Cinema.chuva(g, vida, W, H, Math.round(W * .32), '#8fa6d8', .34, 210, .15, 4, 1); poe(g, predio, 0, yq - topoP + oy); if (r > 0) R(g, 0, yq - LAJE - 3 + oy, W, 1, '#ffffff', r);
    Cinema.respingos(g, vida, 0, yq - LAJE - 4 + oy, W, Math.round(W / 9), '#cfdcf8', 2);
    // o néon do bar falha de vez em quando
    const by = yq + AQ + LAJE + oy; if (by < H) { const on = !((vida * 1.7) % 5 < .12 || (vida * 1.7) % 5 > 4.86); if (!on) R(g, cx - 50, by + 2, 100, 11, '#160c12', .8); else luz(g, cx, by + 7, 34, '#ff7a4a', .22); }
    // tevê do vizinho
    const tv = .10 + .10 * acaso(Math.floor(vida * 7), 3) + .05 * Math.sin(vida * 3); R(g, cx - LQ / 2 - 8 - 78, yq + oy, 78, AQ, '#7fb6ff', tv);
    Cinema.chuva(g, vida, W, Math.max(0, yq - LAJE - 4 + oy), Math.round(W * .2), '#c3d3f6', .5, 330, .17, 6, 7); return oy;
  }
  const relampago = u => { for (const [t, f] of [[.55, 1], [.72, .6], [9.2, .8]]) { const d = u - t; if (d >= 0 && d < .16) return f * (1 - d / .16); } return 0; };

  // o quarto por dentro. e: { aceso (0 a 1), op do Bob, cartas até quando, pulo }
  function dentro(g, oy, vida, u, e) {
    const x0 = cx - LQ / 2, y0 = yq + oy; g.save(); g.beginPath(); g.rect(x0, y0, LQ, AQ); g.clip(); poe(g, quarto, x0, y0);
    // chuva escorrendo na vidraça
    const [jx, jy, jl, ja] = JAN; for (let i = 0; i < 9; i++) { const a = acaso(i, 1, 9) * jl, v = 9 + acaso(i, 2, 9) * 16, b = (acaso(i, 3, 9) * ja + vida * v) % ja; if (Math.abs(a - jl / 2) < 2 || a > jl - 8) continue; R(g, x0 + jx + a, y0 + jy + b, 1, 2, '#a9c0ea', .7); }
    // goteira: a gota engorda, cai e faz tlim no balde
    const f = (u + 90 * PINGO) % PINGO, gy = f < .32 ? 0 : Math.pow((f - .32) / .5, 2) * 63; if (f < .32) R(g, x0 + 30, y0, 1, 1 + Math.round(f * 6), '#bfe0f5'); else if (gy < 63) R(g, x0 + 30, y0 + gy, 1, 3, '#d8efff'); const s = f - .82; if (s > 0 && s < .26) for (const k of [-1, 1]) R(g, x0 + 30 + k * (1 + s * 16), y0 + 63 - Math.sin(s / .26 * 3.14) * 5, 1, 1, '#d8efff');
    if (e.bob) { R(g, x0 + LAMP[0] - 13, y0 + 66, 27, 2, '#3a2f3a', .5); Elenco.poeBob(g, x0 + LAMP[0], y0 + 67 + (e.dy || 0), e.bob); } tigela(g, x0 + 88, y0 + 71);
    for (const [t, x, y, k] of CARTAS) { const d = (e.cartas === undefined ? u : e.cartas) - t; if (d < 0) continue; const v = freia(Math.min(1, d / .34)); carta(g, x0 + entre(entre(118, 134, acaso(k, x)), x, v), y0 + entre(58, y, v), k); }
    if (e.panfleto !== undefined && e.panfleto > 0) { const v = freia(e.panfleto), x = x0 + entre(126, 120, v), y = y0 + entre(58, 71, v); R(g, x - 7, y, 15, 7, '#17101a', .5); R(g, x - 7, y - 1, 14, 7, '#ffd75a'); R(g, x - 7, y - 1, 14, 1, '#fff2b8'); R(g, x - 5, y + 1, 10, 1, '#b4481a'); R(g, x - 4, y + 3, 8, 1, '#7a4f0d'); }
    const a = e.aceso; if (a > 0) poe(g, veuAceso, x0, y0, 1); if (a < 1) poe(g, veuEscuro, x0, y0, 1 - a);
    // luz de quem ainda tem luz: lâmpada, quadro e fresta da porta
    const lx = x0 + LAMP[0], ly = y0 + LAMP[1]; R(g, lx, y0, 1, 17, a > .2 ? '#2a2226' : '#0d0f1c'); R(g, lx - 1, y0 + 16, 3, 4, a > .2 ? '#7a6a52' : '#141727'); R(g, lx - 2, y0 + 20, 5, 5, a > .2 ? '#ffe9ac' : '#1c2136'); R(g, lx - 1, y0 + 25, 3, 1, a > .2 ? '#ffe9ac' : '#1c2136'); if (a > .2) { R(g, lx - 1, y0 + 21, 2, 2, '#ffffff'); luz(g, lx, ly, 15, '#ffd890', .8, a); luz(g, lx, ly + 4, 46, '#ffb35a', .34, a); } else R(g, lx - 1, y0 + 21, 1, 2, '#3f4a72');
    R(g, x0 + 98, y0 + 27, 2, 1, a > .2 ? '#7dff9a' : '#1a2030'); const [px, py, pl, pa] = PORTA; R(g, x0 + px, y0 + py + pa, pl, 2, '#ffe2a0'); if (e.pes) for (const k of [-1, 1]) R(g, x0 + px + pl / 2 + k * 6 - 2 + e.pes, y0 + py + pa, 5, 2, '#3a2418'); luz(g, x0 + px + pl / 2, y0 + py + pa + 1, a > .2 ? 14 : 24, '#ffb96a', a > .2 ? .3 : .5);
    if (e.olhos) olhosNoEscuro(g, lx, y0 + 67 + (e.dy || 0), e.olhos); g.restore();
  }
  // só os olhos, como em desenho animado. o: { vx, vy, fecha }
  function olhosNoEscuro(g, x, y, o) { for (const l of [-1, 1]) { const X = Math.round(x + l * 4.5 - 2.5), Y = Math.round(y - 22); if (o.fecha) { R(g, X, Y + 2, 5, 1, '#c9d2ee'); continue; } R(g, X + 1, Y - 1, 3, 7, '#f7f9ff'); R(g, X, Y, 5, 5, '#f7f9ff'); R(g, X + 1 + (o.vx || 0), Y + 1 + (o.vy || 0), 3, 3, '#0b0e1c'); R(g, X + 1 + (o.vx || 0), Y + 1 + (o.vy || 0), 1, 1, '#ffffff'); } }

  // a câmera corta pra perto do quarto: tudo em dobro. Em pé não cabe o quarto inteiro, então ela enquadra o Bob e a porta
  function chega(g, f) { const largo = W >= 300, x = cx + (largo ? 0 : 17), y = H * (largo ? .42 : .45); g.save(); g.translate(Math.round(W / 2 - x * 2), Math.round(y - (yq + 40) * 2)); g.scale(2, 2); f(); g.restore(); }

  // primeiro plano: a câmera desce do céu até o quarto, e as cartas começam a chegar
  const CORTA = 3.3; function pinta(g, u, vida) {
    const desce = u <= 0 ? 0 : Cinema.calmo ? 1 : liso(.15, DESCE, u), olha = u > CARTAS[0][0] - .05, fome = u > 2.3 && !olha, op = { vx: olha || fome ? 1 : 0, vy: fome ? 1 : 0, olho: (u > 3.02 && u < 3.14) || (u > 4.0 && u < 4.1) ? 'fecha' : u > 4.9 ? 'susto' : 'normal' };
    const cena = () => dentro(g, fora(g, u, vida, desce), vida, u, { aceso: 1, bob: op, dy: u > 5 && Math.floor(u * 12) % 3 === 0 ? -1 : 0, pes: olha ? (Math.sin(u * 5) > 0 ? 1 : -1) : 0 }); if (u > CORTA) chega(g, cena); else cena(); Cinema.vinheta(g);
  }
  // segundo plano no quarto: a luz falha, cai, e sobram os olhos
  const CAI = 1.25, FALA = 2.35, PAPEL = 4.6, FIM2 = 6.0;
  function apagao(g, u, vida) {
    const falha = u > .45 && u < CAI ? (Math.floor(u * 17) % 3 === 0 ? .35 : 1) : u >= CAI ? 0 : 1, pisca = (u > CAI + .42 && u < CAI + .54) || (u > CAI + .72 && u < CAI + .84) || (u > 3.7 && u < 3.82) || (u > PAPEL + .74 && u < PAPEL + .84), ve = u > PAPEL;
    const op = u < CAI ? { vy: u > .5 ? -1 : 0, olho: u > .2 && u < .32 ? 'fecha' : 'normal' } : { vx: ve ? 1 : 0, boca: u > FALA && u < FALA + .9 ? 1 + Math.floor(u * 9) % 2 : 0 };
    chega(g, () => dentro(g, fora(g, 90, vida, 1), vida, u + 30.2, { aceso: falha, bob: op, cartas: 99, panfleto: seg(PAPEL, PAPEL + .5, u), pes: u > PAPEL - .5 && u < PAPEL + .3 ? 2 : 0, olhos: u >= CAI ? { vx: ve ? 1 : 0, vy: ve ? 1 : 0, fecha: pisca } : null })); Cinema.vinheta(g);
  }
  return { prepara, pinta, apagao, CARTAS, PINGO, FIM, CAI, FALA, PAPEL, FIM2 };
})();
