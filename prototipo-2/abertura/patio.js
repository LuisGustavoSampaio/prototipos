// ---------- Cena 7: no pátio. Primeiro ele avisa que vai ensinar (daqui a história corta pro treino); na volta vêm o capacete,
// o salário, o banco batendo no portão e o destino da única chave ----------
const Patio = (() => {
  const { tela, R, acaso, seg, liso, entre, freia, arranca, arco, mola, tons, veu, luz, linha, poli, disco, poe, tremor } = Px;
  // os tempos: falas (F), capacete, pancadas no portão, chave no ar, gole
  const F1 = .35, TIRA = 1.0, POE = 1.75, F2 = 2.95, F3 = 4.55, LEVANTA = 6.55, F4 = 6.75, F5 = 9.0, BATE = [11.35, 11.68, 12.0], F6 = 12.3, F7 = 14.05, JOGA = 14.85, PEGA = 16.0, GOLE = 16.35, F8 = 18.0, FIM = 20.1, CORTE = 17.35, VOLTA = F8 + 1.25;
  // em: tela em pé, o formato principal. OX e BX: o lugar do Seu Osmar e do Bob. NB: quantos blocos de largura tem a pilha dele
  let OX = 19, BX = -22, NB = 2, em = true, W = 0, H = 0, e = 1, w = 0, h = 0, cx = 0, yf = 0, yb = 0, fundo;

  function prepara(L, A) {
    if (L === W && A === H) return; W = L; H = A; em = W < 284; OX = em ? 19 : 33; BX = em ? -22 : -30; NB = em ? 2 : 3; e = em ? 1 : 2; w = Math.ceil(W / e); h = Math.ceil(H / e); cx = w >> 1; yf = Math.round(e > 1 ? h * .945 : h * .775); yb = yf - 31;
    const [c, g] = tela(w, h), hy = Math.round(yf - (h > 200 ? 92 : 70)), v = Galpao.vista(w, h, { X: -1.2, Y: 3.1, Z: 3.5, f: Math.max(w * .62, h * .42), hy, luzes: [1, 1, .9, .7, .4, 0], semPatio: 1 }); poe(g, v, 0, 0); // o fundo fica mais escuro, pra cena ser deles
    poe(g, veu(w, h, '#0d0a12', (x, y) => .30 + Math.max(0, Math.hypot((x - cx) / (w * .62), (y - yf + 56) / (h * .6)) - .45) * .7 - (y > yf - 14 ? .1 : 0), 10), 0, 0); chaoPintado(g); fundo = c; fundo.vista = v;
  }
  // as marcas do pátio de 8 por 8, vistas de perto
  function chaoPintado(g) { const y0 = yf - 9; tons(g, 0, y0, w, h - y0, ['#1c1416', '#33241f', '#4f382c', '#6f4f3a', '#92694a'], (x, y) => 2.8 - Math.abs(x - cx) / w * 1.8 - y * .012 + (acaso(x >> 1, y, 3) - .5) * .6 + (y === 0 ? .8 : 0)); for (let i = -5; i <= 5; i++) { const a = cx + i * 30; for (let y = y0; y < h; y++) R(g, a + i * (y - y0) * .55, y, 1, 1, '#ffcb3d', i === -4 || i === 4 ? .75 : .28); } let y = y0 + 3, p = 8; while (y < h) { R(g, 0, y, w, 1, '#ffcb3d', .28); y += p; p *= 1.5; } }

  const fala = (u, a, n) => u >= a && u < a + n / 30, boca = u => 1 + Math.floor(u * 9) % 2 - (Math.floor(u * 9) % 3 === 0 ? 1 : 0);
  // cabeça do Seu Osmar e do Bob, em pontos da cena: é de uma pra outra que vão o capacete e a chave
  const capO = () => [cx + OX, yf - 89], capB = () => [cx + BX, yb - 25];

  function osmar(u) {
    const p = {}; if (fala(u, F1, 33) || fala(u, F3, 23) || fala(u, F5, 17) || fala(u, F7, 16) || fala(u, F8, 12)) p.boca = boca(u); p.olha = -1; const bate = BATE.some(t => u > t && u < t + .2), aflito = u > BATE[0] && u < F8 - .3;
    p.pisca = [.7, 3.7, 5.9, 8.5, 10.4, 17.3, 17.55].some(t => u > t && u < t + .12) ? 1 : 0; if (u > TIRA) p.careca = 1;
    if (u < TIRA) { const t = seg(TIRA - .4, TIRA, u); if (t > 0) { p.mE = [Math.round(entre(31, 36, t)), Math.round(entre(76, 22, freia(t)))]; p.mD = [Math.round(entre(65, 60, t)), Math.round(entre(76, 22, freia(t)))]; } }
    else if (u < POE + .35) { const t = liso(TIRA, POE, u), v = freia(seg(POE + .1, POE + .35, u)); p.mE = [Math.round(entre(entre(36, 72 - OX + BX, t), 31, v)), Math.round(entre(entre(22, 48, t) - arco(t) * 8, 76, v))]; p.mD = [Math.round(entre(entre(60, 89 - OX + BX, t), 65, v)), Math.round(entre(entre(22, 52, t) - arco(t) * 8, 76, v))]; }
    else if (u > F5 - .1 && u < BATE[0]) { const t = freia(seg(F5 - .1, F5 + .3, u)); p.mD = [Math.round(entre(65, 52, t)), Math.round(entre(76, 58, t))]; p.testa = 1; }  // mão no peito
    if (aflito) { p.susto = 1; p.testa = 1; if (u < F7) { p.mE = [26, 44]; p.mD = [70, 44]; p.dE = p.dD = 'aberta'; if (u < BATE[2]) p.olha = 1; } }
    if (u >= F7 && u < JOGA) { const t = seg(F7, F7 + .3, u); p.mD = [Math.round(entre(66, 74, t)), Math.round(entre(78, 40, freia(t)))]; if (t > .35) { p.dD = 'chave'; p.semChave = 1; } p.mE = [30, 72]; }
    if (u >= JOGA) { p.semChave = 1; const t = seg(JOGA, JOGA + .12, u), v = freia(seg(JOGA + .5, JOGA + .9, u)); p.mD = [Math.round(entre(entre(74, 50, t), 65, v)), Math.round(entre(entre(40, 46, t), 76, v))]; if (v < .3) p.dD = 'aberta'; }
    if (u >= F8 - .3 && u < F8 + 1.25) { p.testa = -1; p.pisca = u > F8 - .2 && u < F8 - .06 ? 1 : 0; } return { p, pulo: bate ? 2 : 0 };
  }
  function bob(u) {
    const o = { vx: 1 }; let dy = 0; if (u >= POE) { o.cap = u < LEVANTA ? 'baixo' : Math.round(entre(8, 0, mola(seg(LEVANTA, LEVANTA + .5, u)))); if (u < POE + .12) o.estica = [1.12, .84]; else if (u < POE + .22) o.estica = [.96, 1.05]; }
    if (fala(u, F2, 12) || fala(u, F4, 21)) o.boca = 1 + Math.floor(u * 10) % 2; if ([.55, 7.9, 10.0].some(t => u > t && u < t + .11)) o.olho = 'fecha'; if (u > F5 + .5 && u < BATE[0]) o.olho = 'brilha';
    if (u > BATE[0] && u < JOGA + .25) { o.olho = 'susto'; o.vx = u < BATE[2] + .2 ? -1 : 1; if (BATE.some(t => u > t && u < t + .14)) dy = 3; }
    if (u >= JOGA + .25 && u < PEGA) { o.olho = 'susto'; o.vy = -1; o.vx = u < JOGA + .75 ? 1 : 0; o.boca = u > PEGA - .5 ? 2 : 0; dy = u > PEGA - .18 ? 5 * seg(PEGA - .18, PEGA, u) : 0; }
    else if (u >= PEGA && u < GOLE) { o.olho = 'susto'; o.bochecha = 1; o.vx = 0; dy = 5 * (1 - arranca(seg(PEGA, PEGA + .14, u))); if (u > PEGA + .14 && u < PEGA + .24) o.estica = [1.1, .88]; }
    else if (u >= GOLE && u < GOLE + .3) { o.olho = 'fecha'; o.vx = 0; o.estica = [.93, 1.1]; } else if (u >= GOLE + .3 && u < CORTE) { o.cara = 'lambendo'; delete o.vx; } else if (u >= CORTE) { o.vx = u > VOLTA + .4 ? 0 : 1; o.olho = u > VOLTA + .52 && u < VOLTA + .64 ? 'fecha' : 'normal'; }
    return { o, dy };
  }

  // o capacete no ar, de uma cabeça pra outra
  function capaceteNoAr(g, u) { if (u < TIRA || u >= POE) return; const t = liso(TIRA, POE, u), [ax, ay] = capO(), [bx, by] = capB(), x = entre(ax, bx, t), y = entre(ay, by, t) - arco(t) * 14; poe(g, Elenco.capaceteBob(), x - 17, y - 11); }
  // a chave girando em câmera lenta, com rastro
  const CHAVE = ['.kkk....', 'kYyyk...', 'ky.ykkkk', 'kyyyyyyyk', '.kkkykyk.', '....kkkk.'];
  let figs; function chaveNoAr(g, u) { if (u < JOGA || u > PEGA) return; if (!figs) { const m = Px.mapa(CHAVE, { k: '#1d1a1c', y: '#f6c437', Y: '#fff0b0' }); figs = [0, 1, 2, 3].map(i => { const [c, q] = tela(11, 11); q.translate(5.5, 5.5); q.rotate(i * Math.PI / 2); q.drawImage(m, -4.5, -3); return c; }); } const em = t => { const v = Math.pow(t, .82), x = entre(cx + OX + 6, cx + BX + 1, v), y = entre(yf - 66, yb - 17, v * v) - arco(v) * (em ? 52 : 30); return [x, y]; }, t = seg(JOGA, PEGA, u); for (let i = 5; i > 0; i--) { const [x, y] = em(Math.max(0, t - i * .035)); R(g, x, y, 2, 2, '#ffe9a0', .5 - i * .08); } const [x, y] = em(t); poe(g, figs[Math.floor(t * 11) % 4], x - 5, y - 5); luz(g, x, y, 13, '#ffd75a', .55); if (Math.floor(u * 14) % 3 === 0) for (const [i, j] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) R(g, x + i, y + j, 1, 1, '#ffffff'); }

  // o fardo onde o Bob fica em cima
  function fardo(g) { const T = 16, l = T * NB, x = cx + BX - l / 2; R(g, x - 1, yf - 1, l + 3, 3, '#120c0c', .5); for (let j = 0; j < 2; j++) for (let i = 0; i < NB; i++) g.drawImage(Cinema.bloco([0, 3, 1, 2, 0, 3][i + j * 3]), 0, 0, 12, 12, x + i * T, yf - (j + 1) * T + 1, T, T); R(g, x, yf - 2 * T + 1, l, 1, '#ffffff', .3); for (const p of em ? [15] : [12, 34]) { R(g, x + p, yf - 2 * T + 1, 2, 2 * T, '#2b2320'); R(g, x + p, yf - 2 * T + 1, 1, 2 * T, '#6b5a50'); } }

  // ================= antes do treino: o aviso =================
  // E1 e E2: as falas. Ele ainda está de capacete, e o Bob ainda não tem a vaga
  const E1 = .4, E2 = 2.45, FIM0 = 4.6;
  function ensina(g, t, vida) {
    const o = { olha: -1, semChave: 0 }, b = { vx: 1, vy: 0 }; let dy = 0; if (fala(t, E1, 24) || fala(t, E2, 23)) o.boca = boca(t); o.pisca = [.9, 3.6].some(q => t > q && t < q + .12) ? 1 : 0;
    // o dedo de professor sobe, dá duas balançadas, e na segunda fala aponta pro Bob
    const s = Cinema.calmo ? 1 : freia(seg(E1 - .15, E1 + .2, t)); if (t < E2) { o.mE = [Math.round(entre(31, 32, s)), Math.round(entre(76, 46, s)) + (t > E1 + .3 && t < E1 + 1.1 && Math.floor(t * 7) % 2 ? 2 : 0)]; if (s > .5) o.dE = 'cima'; o.testa = 1; }
    else { const q = freia(seg(E2, E2 + .22, t)); o.mE = [Math.round(entre(32, 24, q)), Math.round(entre(46, 56, q))]; o.dE = q > .4 ? 'apontaE' : 'cima'; o.testa = t > E2 + .9 ? 1 : -1; }
    // o Bob presta atenção; quando ouve "vaga", o olho brilha e o rabo não para
    if ([.7, 2.1].some(q => t > q && t < q + .11)) b.olho = 'fecha'; if (t > E2 + .55) { b.olho = 'brilha'; dy = Math.abs(Math.sin((t - E2 - .55) * 9)) * 3; } if (fala(t, E1, 8)) b.vy = -1;
    const cena = () => mundo(g, 0, vida, { o: { p: o, pulo: 0 }, b: { o: b, dy } }); if (t < E2 || t > E2 + 1.25) Cinema.perto(g, 2, cx, yf - (em ? Math.round(h * .42) : h), 0, w, h, cena); else Cinema.perto(g, 3, cx + OX, yf - 80, .44, w, h, cena); Cinema.vinheta(g);
  }

  // ================= a cena =================
  // os closes: a conversa do salário, o gole e a cara do Seu Osmar. Quando as dívidas viram "nossas", os dois voltam a dividir a tela
  const CLOSE = [[F2 - .05, F3 - .05, 'bob'], [F3 - .05, LEVANTA - .05, 'osmar'], [LEVANTA - .05, F5 - .05, 'bob'], [PEGA, CORTE, 'bob'], [CORTE, VOLTA, 'osmar']];
  function pinta(g, u, vida) {
    const c = CLOSE.find(([de, ate]) => u >= de && u < ate), cena = () => mundo(g, u, vida); if (!c) Cinema.perto(g, 2, cx, yf - (em ? Math.round(h * .42) : h), 0, w, h, cena); else if (c[2] === 'bob') Cinema.perto(g, 3, cx + BX, yf - 51, .47, w, h, cena); else Cinema.perto(g, 3, cx + OX, yf - 80, .44, w, h, cena); Cinema.vinheta(g);
  }
  // eles: as poses prontas dos dois. Sem isso, valem as da cena do capacete em diante
  function mundo(g, u, vida, eles) {
    const ult = BATE.reduce((s, t) => u >= t ? t : s, -9), [tx, ty] = Cinema.calmo ? [0, 0] : tremor(u - ult, 2.4, .26); g.save(); g.translate(tx, ty); poe(g, fundo, 0, 0); const v = fundo.vista; g.save(); g.beginPath(); g.rect(0, 0, w, yf - 40); g.clip(); g.globalAlpha = .62; Galpao.esteira(g, v.cam, v.luzes, vida, u < BATE[0] || u > GOLE ? 1 : 0); g.restore(); Cinema.poeira(g, vida, 0, 0, w, yf - 6, Math.round(w / 6), '#ffe2a8', .55, 5);
    // banho de luz de cima
    poli(g, [[cx - 16, -2], [cx + 18, -2], [cx + 84, yf + 4], [cx - 80, yf + 4]], '#ffd48a', .055); poli(g, [[cx - 9, -2], [cx + 11, -2], [cx + 58, yf + 4], [cx - 54, yf + 4]], '#ffd48a', .06);
    const { p, pulo } = eles ? eles.o : osmar(u), b = eles ? eles.b : bob(u), O = cx + OX; disco(g, O, yf, 21, 2.6, '#120c0c', .5); Elenco.poeOsmar(g, O, yf - pulo, p); fardo(g); disco(g, cx + BX, yb, 15, 1.6, '#120c0c', .35); Elenco.poeBob(g, cx + BX, yb + 1 - b.dy, b.o); capaceteNoAr(g, u); chaveNoAr(g, u);
    // tonc, no capacete
    { const d = u - POE; if (d >= 0 && d < .26) { const [x, y] = capB(); for (const a of [-2.5, -1.9, -1.24, -.64]) linha(g, x + Math.cos(a) * (17 + d * 34), y + Math.sin(a) * (15 + d * 30), x + Math.cos(a) * (22 + d * 40), y + Math.sin(a) * (20 + d * 36), '#fff6d0', 1 - d / .26); } }
    // o gole: a chave descendo pela garganta
    { const d = u - GOLE; if (d >= 0 && d < .42) { const y = yb - 13 + d * 26; R(g, cx + BX - 3, y, 7, 4, '#ffffff', .85); R(g, cx + BX - 2, y + 4, 5, 1, '#c9c0b0'); } if (d > .5 && d < .95) for (const k of [-1, 1]) R(g, cx + BX + k * (17 + (d - .5) * 12), yb - 16, 3, 1, '#fff6d0', 1 - (d - .5) / .45); }
    // poeira caindo do teto a cada pancada, e a luz do banco pela fresta do portão
    for (const [n, t] of BATE.entries()) { const d = u - t; if (d >= 0 && d < 1.1) for (let i = 0; i < 14; i++) R(g, acaso(i, n, 3) * w, d * d * (60 + acaso(i, n, 4) * 90), 1, 2, '#d8b98a', .7 * (1 - d / 1.1)); }
    const frio = liso(BATE[0], BATE[0] + .3, u) * (1 - liso(FIM - .2, FIM, u)); if (frio > 0) { const pisca = .75 + .25 * Math.sin(vida * 9); poli(g, [[-2, yf - 84], [-2, yf - 40], [cx + 62, yf + 4], [cx - 30, yf + 4]], '#cfe4ff', .16 * frio * pisca); R(g, 0, 0, w, h, '#1b2c55', .14 * frio); }
    g.restore();
  }
  return { prepara, ensina, pinta, E1, E2, FIM0, F1, TIRA, POE, F2, F3, LEVANTA, F4, F5, BATE, F6, F7, JOGA, PEGA, GOLE, CORTE, F8, FIM };
})();
