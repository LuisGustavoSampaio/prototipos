// ---------- As quatro noites da semana: a luz apaga, uma cena bem curta, a luz acende e já é o dia seguinte ----------
// k: segundos desde que a luz apagou. aceso: segundos desde que ela acendeu, ou -1 enquanto está escuro.
// Cada noite devolve o que a sala precisa saber (Fred.visita) e o que se desenha por cima: frente (antes do escuro) e brilho (depois dele)
const Noites = (() => {
  const { R, tela, mapa, liso, entre } = Px, X = 92, Y = 14;   // canto do desenho do Bob, em pontos da sala
  const poe = (g, [x, y, e], c) => g.drawImage(c, x, y, Math.round(c.width * e), Math.round(c.height * e));

  // ---- 1. segunda: dorme com a cabeça na mesa. A bolha do nariz estoura quando a luz acende
  let bolhas = null; function bolha(r) { bolhas = bolhas || []; if (bolhas[r]) return bolhas[r]; const n = r * 2 + 1, [c, g] = tela(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - r, y - r); if (d <= r + .2) R(g, x, y, 1, 1, d > r - .8 ? '#e4f8ff' : '#8fd0ea', d > r - .8 ? 1 : .55); } R(g, Math.max(0, r - 1), Math.max(0, r - 1), 1, 1, '#ffffff'); return bolhas[r] = c; }
  function dorme(k, aceso) {
    const escuro = aceso < 0, sopro = Math.sin((k - .55) * 4.2), desce = escuro ? Math.round(liso(.12, .5, k) * 10 + (k > .6 ? sopro * .7 : 0)) : aceso < .07 ? 5 : aceso < .20 ? -2 : 0;
    return { desce, cara: escuro && k > .22 ? 'piscando' : 'normal', tela: 'marca',
      frente(g, lugar) { if (escuro && k > .6) { const r = Math.round(2.4 + sopro * 1.5); poe(g, lugar(.5, X + 18, Y + 15 + desce - r), bolha(r)); } else if (!escuro && aceso < .16) for (let i = 0; i < 6; i++) { const a = i * 1.05, d = 3 + aceso * 34, [x, y, e] = lugar(.5, X + 20 + Math.cos(a) * d, Y + 22 + Math.sin(a) * d); R(g, x, y, e, e, '#e4f8ff'); } },
      brilho(g, lugar) { if (escuro) for (let i = 0; i < 4; i++) { const t = (k - .7 - i * .48) / 1.35; if (t <= 0 || t >= 1) continue; const n = t < .3 ? 3 : t < .65 ? 4 : 5, [x, y, e] = lugar(.5, X + 27 + t * 9 + Math.sin(t * 7 + i) * 1.6, Y + 8 - t * 24), c = '#dff4ff', a = t > .75 ? .45 : .95; R(g, x, y, n * e, e, c, a); R(g, x, y + (n - 1) * e, n * e, e, c, a); for (let j = 1; j < n - 1; j++) R(g, x + (n - 1 - j) * e, y + j * e, e, e, c, a); } } };
  }

  // ---- 2. terça: joga bola com o focinho. A luz acende e ele disfarça, com a bola parada na cabeça
  const PULOS = [[-.36, .56, 27, 0], [.20, .56, 27, 3], [.76, .56, 27, -3], [1.32, .56, 31, 2], [1.88, .26, 7, 0], [2.14, .15, 2, 0]];
  let pelota = null; function bola(k, aceso) {
    const escuro = aceso < 0, p = escuro ? PULOS.find(([a, d]) => k >= a && k < a + d) : null, f = p ? (k - p[0]) / p[1] : 0, alto = p ? 4 * p[2] * f * (1 - f) : 0, bateu = escuro && PULOS.some(([a, , h]) => h > 5 && k >= a && k < a + .07 && a > 0), desce = bateu ? 1 : 0;
    pelota = pelota || mapa(['...kkk...', '.kkrrrkk.', '.krllrrk.', 'krllrrrrk', 'krlrrrrRk', 'krrrrrRRk', '.krrrRRk.', '.kkRRRkk.', '...kkk...'], { k: '#1d1a1c', r: '#f2604d', R: '#b93a2c', l: '#ffd0c4' });
    return { desce, cara: escuro && k > .25 && k < 2.05 ? 'feliz' : 'normal', tela: 'marca', [escuro ? 'brilho' : 'frente'](g, lugar) { poe(g, lugar(.6, X + 11.5 + (p ? Math.sin(f * Math.PI) * p[3] : 0), Y - 6.5 + desce - alto), pelota); } };
  }

  // ---- 3. quarta: hora extra. O trabalho acelera e as canecas vão se empilhando
  const CHEGAM = [.32, .72, 1.10, 1.46, 1.80], TORTA = [1, -1, 1, 0, 2];
  function extra(k, aceso) {
    const escuro = aceso < 0; return { desce: escuro && Math.floor(k * 13) % 2 ? 1 : 0, cara: !escuro && aceso < .55 ? 'piscando' : escuro && k % .9 > .82 ? 'piscando' : 'normal', olha: escuro ? 1 : 0, rapido: escuro, tela: escuro ? undefined : 'marca',
      frente(g, lugar) { CHEGAM.forEach((t, i) => { const c = escuro ? k - t : 9; if (c < 0) return; const balanca = !escuro || c > .1 ? Math.round(Math.sin(k * 9 + i * .5) * i * .16) : 0; poe(g, lugar(.42, 122 + TORTA[i] + balanca, 30 - 13 * (i + 1) - Math.max(0, 1 - c / .09) * 7), Sala.canecaSo()); }); } };
  }

  // ---- 4. quinta: não consegue dormir por causa da avaliação. Dois olhos no escuro, e de repente quatro
  function insonia(k) {
    const olho = (g, lugar, d, x, y, w, h, px, py) => { const [a, b, e] = lugar(d, x, y); if (h < 2) return R(g, a, b + e, w * e, e, '#e9f6f2'); R(g, a + (h > 2 ? e : 0), b, (w - (h > 2 ? 2 : 0)) * e, h * e, '#f4fbf8'); R(g, a, b + (h > 2 ? e : 0), w * e, (h - (h > 2 ? 2 : 0)) * e, '#f4fbf8'); R(g, a + px * e, b + py * e, 2 * e, 2 * e, '#0b1014'); };
    return { escuro: 'breu', fred: { olha: 1 }, brilho(g, lugar) {
      if (k < .14) return; const susto = k > 1.72, fecha = (k > .92 && k < 1.02) || k < .22, p = susto ? 0 : k < .45 ? 1 : k < .68 ? 2 : k < .92 ? 0 : 1; for (const x of [101, 110]) olho(g, lugar, .66, x, susto ? 22 : 23, susto ? 6 : 5, fecha ? 1 : susto ? 6 : 5, susto ? 0 : p + (p > 1 ? 1 : 0), susto ? 2 : 2);
      if (k > 1.36) for (const x of [61, 69]) { olho(g, lugar, .5, x, 21, 6, k < 1.50 ? 1 : 4, 3, 1); if (k > 1.50) { const [a, b, e] = lugar(.5, x, 21); R(g, a, b, 6 * e, e, '#03060a'); } }
    } };
  }

  const CENAS = [dorme, bola, extra, insonia], DURA = [2.3, 2.35, 2.35, 2.35];
  // o que toca em cada noite, contado a partir da hora em que a luz apaga
  const SONS = S => [[[.62, () => S.ronco(0)], [1.36, () => S.ronco(1)], [2.02, () => S.ronco(0)], [DURA[0] + .02, S.estoura]], PULOS.slice(1).map(([a, , h]) => [a, () => S.quica(h / 31)]), [...Array.from({ length: 24 }, (_, i) => [.08 + i * .092, () => S.tecla(i)]), ...CHEGAM.map(t => [t + .08, S.pires])], [[.16, () => S.tique(0)], [.56, () => S.tique(1)], [.96, () => S.tique(0)], [1.36, S.olhos]]];
  return { quadro: (n, k, aceso) => Object.assign({ escuro: aceso < 0 ? 'monitor' : null }, CENAS[n](k, aceso)), dura: n => DURA[n], sons: (n, S) => SONS(S)[n] };
})();
