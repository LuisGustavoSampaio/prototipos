// ---------- A contratação do Bob, em três planos: a entrevista, o contrato e o crachá ----------
const Contrato = (() => {
  const { mix, bay, tela, R, sorte, liso, entre, degrade, luz, marca, escreve, bob, linha } = Px;
  let W, H, pa, cr, cg, cx;
  const PC = { k: '#1d1a1c', w: '#f4f0e6', s: '#d3cbbd' }, PATA = ['........kkkk..kkkk........', '.......kwwwwkkwwwwk.......', '...kkk.kwwwwkkwwwwk.kkk...', '..kwwwkkwwwskkwwwskkwwwk..', '.kwwwwwkwwwskkwwwskwwwwwk.', '.kwwwwskwwwskkwwwskwwwwsk.', '.kwwwwskwwwwwwwwwwkwwwwsk.', '.kwwwwswwwwwwwwwwwwwwwssk.', '.kwwwwwwwwwwwwwwwwwwwwssk.', '..kwwwwwwwwwwwwwwwwwwssk..', '..kwwwwwwwwwwwwwwwwwwssk..', '...kwwwwwwwwwwwwwwwwssk...', '...kwwwwwwwwwwwwwwwwssk...', '....kwwwwwwwwwwwwwwssk....'];
  const A = 4.1, B = 3.3, C = 3.2, CORTE = A + B + 2.3, ABRE = .95;      // o corte pro prédio acontece por dentro do quadrado do crachá
  function prepara(w, h) { W = w; H = h; cx = W >> 1;
    // parede de painéis, a mesma do crachá das telas
    const p = tela(W, H); pa = p[0]; degrade(p[1], 0, 0, W, H, ['#141b1f', '#26313a', '#1a2328', '#101619'], 6); for (let x = (cx % 26) - 26; x < W; x += 26) { R(p[1], x, 0, 1, H, '#0d1316'); R(p[1], x + 1, 0, 1, H, '#2b373f'); }
    // folha do contrato
    const [c, g] = tela(88, 122); cr = c; const q = sorte(9); R(g, 0, 0, 88, 122, '#ebe5d6'); R(g, 0, 0, 88, 1, '#ffffff'); R(g, 87, 0, 1, 122, '#c2bba8'); R(g, 0, 121, 88, 1, '#b3ac99'); for (let i = 0; i < 70; i++) R(g, 2 + q() * 84, 2 + q() * 118, 1, 1, '#ddd6c4'); marca(g, 8, 8, 11, '#2f5f73', '#ebe5d6'); escreve(g, 'CONTRATO', 25, 10, '#1d2426', true); R(g, 8, 23, 72, 1, '#a39d8c');
    for (let y = 28; y < 88; y += 3) { let x = 8; while (x < 78) { const w = Math.min(2 + q() * 8 | 0, 80 - x); if (y > 82 && x > 44) break; R(g, x, y, w, 1, y % 15 === 13 ? '#5b6568' : '#9a9584'); x += w + 2; } }
    R(g, 8, 108, 44, 1, '#1d2426'); linha(g, 8, 101, 12, 105, '#1d2426'); linha(g, 12, 101, 8, 105, '#1d2426');
  }

  // 1. a entrevista: a gente vê pelo ombro de quem contrata
  function entrevista(g, u) {
    const y0 = Math.round(H / 2 - 12), dx = Math.round(entre(3, -2, u / A)); g.drawImage(pa, 0, 0);
    // janela: o prédio já está lá fora, esperando
    const jw = Math.min(W - 26, 150), jx = cx - (jw >> 1), jy = y0 - 92, jh = 72; R(g, jx - 3, jy - 3, jw + 6, jh + 6, '#0a0e10'); if (!entrevista.c || entrevista.w !== jw) { const [c, k] = tela(jw + 8, jh); entrevista.c = c; entrevista.w = jw; degrade(k, 0, 0, jw + 8, jh, ['#143765', '#2f74ae', '#86bcd2', '#f0cda0'], 6); const q = sorte(5); for (let x = 0; x < jw + 8;) { const w = 7 + q() * 9 | 0, h = 12 + q() * 26 | 0, b = mix('#3f6688', '#6f97b3', q()); R(k, x, jh - h, w, h, b); R(k, x, jh - h, w, 1, mix(b, '#ffffff', .3)); for (let j = jh - h + 3; j < jh; j += 4) for (let i = x + 2; i < x + w - 1; i += 3) if (q() < .3) R(k, i, j, 1, 2, '#f7dfa0'); x += w + 1; } const tx = Math.round(jw * 2 / 3) + 9; R(k, tx, 13, 20, jh, '#17459a'); for (let y = 16; y < jh; y += 3) for (let i = 0; i < 6; i++) R(k, tx + 1 + i * 3, y, 2, 2, q() < .1 ? '#e3e9bd' : mix('#1c59bd', '#58b0ee', Math.abs(Math.sin(i * .9 + y * .05)) * .8)); R(k, tx, 13, 1, jh, '#7db4ec'); R(k, tx + 19, 13, 1, jh, '#0a2352'); marca(k, tx + 6, 3, 9, '#f4f0e6'); }
    g.drawImage(entrevista.c, 4 - dx, 0, jw, jh, jx, jy, jw, jh); for (let i = 1; i < 3; i++) R(g, jx + Math.round(jw * i / 3), jy, 2, jh, '#0a0e10'); R(g, jx, jy, jw, 6, '#39464d'); for (let i = 0; i < 3; i++) R(g, jx, jy + 1 + i * 2, jw, 1, '#55656e'); luz(g, cx, jy + jh, 62, '#7fb4d8', .20); R(g, jx - 5, jy + jh + 3, jw + 10, 3, '#46545c');
    // chão e poltrona, grande demais pra ele
    const ch = y0 + 52; R(g, 0, ch, W, H - ch, '#12191c'); R(g, 0, ch, W, 1, '#2f3b42'); const px = cx - 27 + dx, py = y0 - 14; R(g, px + 2, py, 50, 54, '#39272a'); R(g, px, py + 3, 54, 50, '#39272a'); R(g, px + 4, py + 1, 46, 1, '#7a5552'); R(g, px + 1, py + 4, 1, 44, '#5a3d3d'); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) R(g, px + 10 + i * 11, py + 8 + j * 10, 2, 2, '#241719'); R(g, px - 5, py + 30, 9, 24, '#46302f'); R(g, px + 50, py + 30, 9, 24, '#46302f'); R(g, px - 5, py + 30, 9, 1, '#86605a'); R(g, px + 50, py + 30, 9, 1, '#86605a');
    const sim = u > 2.15 && u < 2.75 ? Math.round(Math.abs(Math.sin((u - 2.15) * 10.5)) * 3) : 0, cara = (u > 1.0 && u < 1.16) || (u > 1.75 && u < 1.9) ? 'piscando' : u > 3.05 ? 'feliz' : 'normal'; g.drawImage(bob(cara), cx - 16 + dx, y0 + 8 + sim); luz(g, cx + dx, y0 + 18, 44, '#dff0f6', .22);
    // mesa com a papelada e a luminária
    const my = y0 + 38, mw = Math.min(W + 4, 176), mx = cx - (mw >> 1) + dx * 2; R(g, mx, my, mw, 13, '#6e4a30'); R(g, mx, my, mw, 1, '#b07c50'); R(g, mx, my + 12, mw, 1, '#3a2719'); R(g, mx + 3, my + 13, mw - 6, H, '#4a3222'); for (let x = mx + 22; x < mx + mw - 6; x += 30) R(g, x, my + 14, 1, H, '#38251a'); R(g, cx - 12 + dx * 2, my + 3, 24, 7, '#ebe5d6'); R(g, cx - 12 + dx * 2, my + 9, 24, 1, '#b3ac99'); for (let i = 0; i < 2; i++) R(g, cx - 9 + dx * 2, my + 5 + i * 2, 17, 1, '#a39d8c'); R(g, cx + 15 + dx * 2, my + 5, 9, 1, '#1d2426'); const lx = mx + 14; R(g, lx, my + 1, 10, 2, '#24313a'); R(g, lx + 4, my - 15, 2, 17, '#24313a'); R(g, lx - 1, my - 20, 13, 6, '#2f5f73'); R(g, lx - 1, my - 20, 13, 1, '#6fa3b8'); R(g, lx + 1, my - 14, 9, 1, '#ffe9b0'); luz(g, lx + 5, my - 10, 25, '#ff9a3c', .62);
    // quem contrata: só as costas
    const fala = (u > .35 && u < 1.7) || (u > 3.0 && u < 3.5), hx = cx + 40 - dx * 2, hy = y0 + 34 + (fala && Math.floor(u * 8) % 2 ? 1 : 0), k = '#0a0e11', b = '#46596a'; R(g, hx - 12, hy + 4, 25, 26, k); R(g, hx - 10, hy, 21, 34, k); R(g, hx - 7, hy - 2, 15, 3, k); R(g, hx - 15, hy + 13, 4, 8, k); R(g, hx + 12, hy + 13, 4, 8, k); R(g, hx - 7, hy + 32, 15, 10, '#11181c'); R(g, hx - 8, hy + 39, 17, 3, '#cfd6d6'); R(g, hx - 36, hy + 47, 74, H, k); R(g, hx - 30, hy + 43, 62, 5, k); R(g, hx - 20, hy + 41, 42, 3, k); R(g, hx - 13, hy + 4, 1, 9, b); R(g, hx - 11, hy, 1, 4, b); R(g, hx - 7, hy - 3, 13, 1, b); R(g, hx - 16, hy + 13, 1, 7, b); R(g, hx - 37, hy + 48, 1, 60, b); R(g, hx - 31, hy + 43, 1, 4, b); R(g, hx - 30, hy + 42, 9, 1, b);
  }

  // 2. o contrato, visto de cima
  function contrato(g, u) {
    let tr = 0; if (u > 2.12 && u < 2.42) tr = Math.round(Math.sin((u - 2.12) * 70) * 3 * (1 - (u - 2.12) / .3)); for (let y = 0; y < H; y++) R(g, 0, y, W, 1, mix('#2a1f18', '#3a2a20', (Math.sin(y * .35) + 1) / 2 * .7)); for (let x = (cx % 43) - 43; x < W; x += 43) R(g, x, 0, 1, H, '#1a130e'); luz(g, cx, H / 2 - 20, 92, '#ffd9a8', .20);
    const x = cx - 44, y = Math.round(H / 2 - 76 + 40 * Math.pow(1 - Math.min(1, u / .3), 2)) + tr; R(g, x + 3, y + 4, 88, 122, '#120d0a', .8); g.drawImage(cr, x, y);
    // a assinatura do Bob
    const ax = x + 30, ay = y + 101; if (u > 1.12) { const c = '#1f3f5c'; R(g, ax - 5, ay - 1, 11, 7, c); R(g, ax - 4, ay - 2, 9, 1, c); R(g, ax - 4, ay + 6, 9, 1, c); for (const [i, j] of [[-7, -7], [-3, -10], [2, -10], [6, -7]]) { R(g, ax + i, ay + j, 3, 4, c); } R(g, ax - 2, ay + 1, 2, 1, '#ebe5d6'); R(g, ax + 2, ay + 4, 1, 1, '#ebe5d6'); }
    if (u > .35 && u < 1.95) { const d = u < 1.0 ? 1 - liso(.35, 1.0, u) : liso(1.35, 1.95, u), py = ay - 9 + Math.round(d * (H - ay + 34)) - (u > 1.0 && u < 1.12 ? 2 : 0); R(g, ax - 9, py + 10, 24, H, '#0d0a08', .35); PATA.forEach((l, j) => [...l].forEach((q, i) => PC[q] && R(g, ax - 13 + i, py + j, 1, 1, PC[q])));
      for (let y = PATA.length; py + y < H; y++) { const tufo = y % 23 === 4 ? [1, 0] : y % 31 === 9 ? [0, 1] : [0, 0]; R(g, ax - 9 - tufo[0], py + y, 1, 1, PC.k); R(g, ax - 8 - tufo[0], py + y, 16 + tufo[0] + tufo[1], 1, PC.w); R(g, ax + 6 + tufo[1], py + y, 2, 1, PC.s); R(g, ax + 8 + tufo[1], py + y, 1, 1, PC.k); }
      // a mancha cinza que ele tem no pelo
      [[27, 5, 6], [28, 3, 9], [29, 2, 11], [30, 2, 12], [31, 1, 13], [32, 1, 13], [33, 1, 12], [34, 1, 12], [35, 2, 10], [36, 2, 9], [37, 3, 6]].forEach(([y, i, w], n) => { R(g, ax - 9 + i, py + y, w, 1, '#a9adb3'); if (n > 1 && n < 9) R(g, ax - 9 + i, py + y, w - 5, 1, '#5d626b'); }); }
    // o carimbo
    if (u > 1.8) { const d = u < 2.12 ? 1 - liso(1.8, 2.12, u) : liso(2.3, 2.75, u), sx = x + 46, sy = y + 72; if (u > 2.12) { if (!contrato.s) { const [c, k] = tela(74, 34); contrato.s = c; const [d2, k2] = tela(74, 19), v = '#1f7a55'; R(k2, 0, 0, 74, 19, v); R(k2, 2, 2, 70, 15, '#ebe5d6'); escreve(k2, 'CONTRATADO', 37, 6, v, true, 1, .5); const q = sorte(3); for (let i = 0; i < 26; i++) R(k2, q() * 74, q() * 19, 1, 1, '#ebe5d6'); for (let i = 0; i < 74; i++) k.drawImage(d2, i, 0, 1, 19, i, 9 - Math.round(i * .122), 1, 19); } g.drawImage(contrato.s, sx - 40, sy - 16); }
      if (d < 1) { const k = Math.round(d * -170), e = Math.round(d * 30); R(g, sx - 38 + e, sy - 12 + k, 80, 24, '#120d0a', .5 * (1 - d)); R(g, sx - 40 + e, sy - 18 + k, 80, 22, '#5a3524'); R(g, sx - 40 + e, sy - 18 + k, 80, 2, '#a86b46'); R(g, sx - 40 + e, sy + 1 + k, 80, 4, '#1b2a2c'); R(g, sx - 9 + e, sy - 44 + k, 18, 27, '#7a4a32'); R(g, sx - 13 + e, sy - 56 + k, 26, 15, '#8f5a3d'); R(g, sx - 13 + e, sy - 56 + k, 26, 2, '#c98a63'); R(g, sx - 9 + e, sy - 42 + k, 2, 24, '#b57a56'); } }
  }

  // 3. o crachá: o mesmo das telas, agora com a foto dele
  const bx = () => cx - 34, by = () => Math.max(26, Math.round(H * .13));
  function cracha(g, u) {
    g.drawImage(pa, 0, 0); luz(g, cx, 30, 80, '#cfe0e6', .30); const cai = u < .45 ? -150 * Math.pow(1 - u / .45, 2) : -Math.round(Math.abs(Math.sin((u - .45) * 9)) * 7 * Math.max(0, 1 - (u - .45) / .7)), ang = Math.sin(u * 4.6) * .055 * Math.max(0, 1 - u / 2.3), x = bx(), y = by();
    if (!cracha.c) cracha.c = tela(96, 180); const [c, k] = cracha.c; k.clearRect(0, 0, 96, 180); const X = 14, Y = 44; for (let j = 0; j < Y; j++) { R(k, X + 25 + j * .16, j, 4, 1, '#2f5f73'); R(k, X + 40 - j * .16, j, 4, 1, '#264e5f'); } R(k, X + 29, Y - 4, 10, 6, '#8f9a9d'); R(k, X + 31, Y - 2, 6, 2, '#11171a');
    R(k, X + 2, Y + 3, 68, 92, '#0b0f11', .8); R(k, X, Y, 68, 92, '#e6e0d0'); R(k, X, Y, 68, 1, '#fffaf0'); R(k, X + 67, Y, 1, 92, '#b3ad9c'); R(k, X, Y + 91, 68, 1, '#a39d8c'); R(k, X, Y, 68, 17, '#2f5f73'); marca(k, X + 6, Y + 4, 9, '#e6e0d0', '#2f5f73'); R(k, X + 20, Y + 6, 22, 2, '#a9c7d2'); R(k, X + 20, Y + 10, 14, 2, '#7ea5b3');
    R(k, X + 7, Y + 23, 30, 34, '#a9a493'); R(k, X + 8, Y + 24, 28, 32, '#c7c1b0'); if (u > .95) { R(k, X + 8, Y + 24, 28, 32, '#8fb6c4'); R(k, X + 8, Y + 44, 28, 12, '#7aa3b3'); k.drawImage(bob('normal'), 2, 0, 28, 32, X + 8, Y + 24, 28, 32); } else { linha(k, X + 8, Y + 55, X + 35, Y + 24, '#a9a493'); linha(k, X + 8, Y + 24, X + 35, Y + 55, '#a9a493'); } if (u > .85 && u < 1.08) R(k, X + 8, Y + 24, 28, 32, '#ffffff', 1 - (u - .85) / .23);
    const n = Math.floor((u - 1.15) * 16); if (n > 0) { escreve(k, 'BOB'.slice(0, n), X + 42, Y + 26, '#1d2426', true); } if (n > 4) escreve(k, 'ANDAR', X + 42, Y + 40, '#5b6568'); if (n > 6) escreve(k, '2', X + 42, Y + 48, '#1d2426', false, 2); if (n > 3) escreve(k, 'ESTAGIARIO'.slice(0, n - 3), X + 7, Y + 63, '#2f5f73'); const q = sorte(8); for (let i = 0; i < 26; i++) R(k, X + 7 + i * 2, Y + 74, q() < .4 ? 2 : 1, 11, '#2f3a3d');
    for (let j = 0; j < 180; j++) g.drawImage(c, 0, j, 96, 1, x - X + Math.round((j - 10) * ang), y - Y + Math.round(cai) + j, 96, 1);
  }
  // o quadrado do crachá cresce, e por dentro dele já se vê o prédio
  function abertura(u) { const e = Math.pow(liso(0, ABRE, u) * .55 + (u / ABRE) * .45, 2.3), L = Math.max(W, H) * 1.7; return { x: bx() + 10.5 + (cx - bx() - 10.5) * Math.min(1, u / ABRE), y: by() + 8.5 + (H * .45 - by() - 8.5) * Math.min(1, u / ABRE), l: entre(5, L, e), b: entre(2, L * .16, e) }; }
  function pinta(g, t) { if (t < A) entrevista(g, t); else if (t < A + B) contrato(g, t - A); else cracha(g, t - A - B); }
  return { prepara, pinta, abertura, A, B, C, CORTE, ABRE };
})();
