// ---------- O elevador: 200 botões na parede, mais o do térreo, e o Bob embaixo deles. É o mapa do jogo: só acende o botão do andar pra onde ele vai ----------
const Elevador = (() => {
  const { mix, bay, tela, R, liso, entre, luz, marca, linha, tons, escreve } = Px;
  const ACO = ['#2b363d', '#3d4b53', '#566870', '#73878d', '#94a8ab', '#b9cac9', '#dbe6e1'], TOPO = 200;
  // tudo é desenhado na metade do tamanho e ampliado 2×, como a sala do Bob
  let W = 0, H = 0, w = 0, h = 0, fundo = null, porta = null, tl, tg, P = 4, px = 0, py = 0, chao = 0, xb = 0, lado = false; const TE = 9;   // TE: a altura da fileira do térreo
  function prepara(a, b) { W = a; H = b; w = Math.ceil(a / 2); h = Math.ceil(b / 2); [tl, tg] = tela(w, h); fundo = porta = null; }

  function fazFundo() {
    const [c, g] = tela(w, h), m = w >> 1; P = h >= 162 ? 4 : 3; chao = h - 13; const y0 = P > 3 ? 29 : 27, sobra = chao - 30 - y0 - P * 20 - TE; lado = sobra < -2; px = lado ? w - 10 * P - 6 : m - 5 * P; xb = lado ? Math.max(0, px - 38) : m - 16; py = lado ? Math.max(26, chao - P * 20 - TE - 5) : y0 + Math.max(0, Math.round(sobra * .42));
    // aço escovado, mais claro embaixo da luz
    tons(g, 0, 0, w, chao, ACO, (x, y) => { const v = 4.4 - y / chao * 2.6 - Math.abs(x - m) / m * 1.1 + (x % 9 === 4 ? -.22 : 0); return v; });
    for (const x of [m - Math.round(w * .34), m + Math.round(w * .34)]) { R(g, x, 6, 1, chao - 6, ACO[0]); R(g, x + 1, 6, 1, chao - 6, ACO[5], .5); }
    // teto com a placa de luz e o rodapé
    R(g, 0, 0, w, 5, '#1b2429'); R(g, 6, 1, w - 12, 3, '#fdffe9'); R(g, 6, 4, w - 12, 1, '#dbe3c0'); luz(g, m, 3, Math.round(w * .55), '#f4f7d8', .30); R(g, 0, chao - 3, w, 3, ACO[0]); R(g, 0, chao - 3, w, 1, ACO[3]);
    // piso de borracha, com o brilho da placa
    tons(g, 0, chao, w, h - chao, ['#141b1f', '#1e282d', '#2b373c', '#3d4c50'], (x, y) => 1.6 - Math.abs(x - m) / m * 1.2 + (y === 0 ? 1.2 : 0) + ((x + y * 2) % 8 === 0 ? -.5 : 0));
    // corrimão dos dois lados do painel
    const yc = chao - 15; for (const [a, b] of lado ? [[0, xb - 1]] : [[0, m - 17], [m + 17, w]]) { R(g, a, yc, b - a, 3, ACO[1]); R(g, a, yc, b - a, 1, ACO[6]); R(g, a, yc + 3, b - a, 1, ACO[0], .5); } for (const x of lado ? [] : [m - 20, m + 18]) R(g, x, yc + 1, 2, 4, ACO[0]);
    // o painel: 10 colunas por 20 fileiras e, embaixo, o botão do térreo
    const lw = P * 10 + 5, lh = P * 20 + 5 + TE; R(g, px - 4, py - 4, lw + 2, lh + 2, '#0f161a', .55); R(g, px - 4, py - 4, lw + 1, lh + 1, ACO[5]); R(g, px - 3, py - 3, lw, lh, ACO[1]); R(g, px - 3, py - 3, lw - 1, lh - 1, '#2a343a'); for (let r = 0; r < 20; r++) for (let k = 0; k < 10; k++) { const x = px + k * P, y = py + r * P; R(g, x, y, P - 1, P - 1, '#7f9195'); R(g, x, y, P - 1, 1, '#a9b9ba'); }
    R(g, px, py + P * 20, P * 10 - 1, 1, '#1a2227'); tecla(g, '#7f9195', '#a9b9ba', '#1f292e');
    // ao lado do térreo: abre a porta, fecha a porta e o alarme
    const yt = py + P * 20 + 2, bot = (x, l, cor, claro) => { R(g, x, yt, l, 7, cor); R(g, x, yt, l, 1, claro); }, seta = (x, s) => { for (let i = 0; i < 3; i++) R(g, x + (s > 0 ? i : 2 - i), yt + 1 + i, 1, 5 - i * 2, '#1f292e'); };
    if (P > 3) { bot(px + 11, 9, '#7f9195', '#a9b9ba'); seta(px + 12, -1); seta(px + 16, 1); bot(px + 22, 9, '#7f9195', '#a9b9ba'); seta(px + 23, 1); seta(px + 27, -1); } bot(px + P * 10 - 7, 6, '#a83a30', '#e0705f'); R(g, px + P * 10 - 5, yt + 2, 2, 3, '#ffd9cf'); R(g, px + P * 10 - 6, yt + 4, 4, 1, '#ffd9cf');
    // o visor
    R(g, m - 15, 7, 30, 15, ACO[5]); R(g, m - 14, 8, 29, 14, ACO[0]); R(g, m - 13, 9, 27, 12, '#120d07'); return c;
  }
  // as duas folhas da porta, com o quadrado da empresa dividido no meio
  function fazPorta() {
    const [c, g] = tela(w, h), m = w >> 1; tons(g, 0, 0, w, h, ACO, (x, y) => { const d = Math.abs(x - m); return 3.2 - y / h * 1.5 + Math.sin(d * .16) * .55 + (x % 11 === 5 ? -.2 : 0); }); R(g, m - 1, 0, 1, h, ACO[0]); R(g, m, 0, 1, h, ACO[5]); R(g, m + 1, 0, 1, h, ACO[2]); for (const x of [0, w - 1]) R(g, x, 0, 1, h, ACO[0]);
    const l = 26, x = m - l / 2, y = Math.round(h * .42 - l / 2); marca(g, x + 1, y + 1, l, ACO[0]); marca(g, x, y, l, '#eef2ea'); R(g, m - 1, 0, 1, h, ACO[0]); return c;
  }
  // aberta: 0 fechada, 1 aberta. Serve de cortina entre uma cena e outra
  function portas(g, aberta) {
    if (aberta >= 1) return; porta = porta || fazPorta(); const m = w >> 1, d = Math.round((m + 2) * aberta), e = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(porta, 0, 0, m, h, -d * 2, 0, m * 2, h * 2); g.drawImage(porta, m, 0, w - m, h, (m + d) * 2, 0, (w - m) * 2, h * 2);
    if (d > 0) { R(g, (m - d) * 2, 0, 4, H, '#05080a', .45); R(g, (m + d) * 2 - 4, 0, 4, H, '#05080a', .45); } g.imageSmoothingEnabled = e;
  }
  const lugar = f => [px + (f - 1) % 10 * P, py + (19 - Math.floor((f - 1) / 10)) * P];
  const tecla = (g, cor, claro, letra) => { const y = py + P * 20 + 2; R(g, px, y, 9, 7, cor); R(g, px, y, 9, 1, claro); escreve(g, 'T', px + 3, y + 1, letra); };

  // a caixa de papelão de quem foi embora: a caneca, um papel e uma plantinha
  function caixa(g, x, y) {
    R(g, x + 3, y - 7, 1, 7, '#2f7a48'); R(g, x + 1, y - 9, 3, 3, '#3f9a5a'); R(g, x + 4, y - 8, 3, 2, '#6fc07a'); R(g, x + 2, y - 11, 2, 2, '#6fc07a'); R(g, x + 9, y - 6, 6, 6, '#f4efe0'); R(g, x + 10, y - 4, 4, 1, '#b8b09c'); R(g, x + 10, y - 2, 3, 1, '#b8b09c'); R(g, x + 17, y - 7, 7, 7, '#101317'); R(g, x + 17, y - 7, 7, 1, '#8d9aa5'); R(g, x + 17, y - 6, 1, 6, '#39434c'); marca(g, x + 19, y - 5, 4, '#ece6d7'); R(g, x + 24, y - 6, 2, 1, '#39434c'); R(g, x + 25, y - 5, 1, 2, '#39434c'); R(g, x + 24, y - 3, 2, 1, '#39434c');
    R(g, x - 1, y - 1, 28, 15, '#1d1a1c'); R(g, x, y, 26, 13, '#b98452'); R(g, x, y, 26, 2, '#d9a872'); R(g, x, y + 2, 26, 1, '#8a5c37'); R(g, x + 11, y, 4, 13, '#e6c18f'); R(g, x + 11, y, 1, 13, '#cfa270'); R(g, x + 22, y + 3, 4, 10, '#a06f42'); R(g, x + 3, y + 6, 6, 1, '#8a5c37'); marca(g, x + 18, y + 6, 5, '#7a4f2e');
  }

  // o notebook da firma, fechado, que vai pra casa na quarta
  function notebook(g, x, y) { R(g, x - 1, y - 1, 26, 17, '#1d1a1c'); R(g, x, y, 24, 15, '#aab4b8'); R(g, x, y, 24, 1, '#e3eaec'); R(g, x + 23, y + 1, 1, 14, '#7d878c'); R(g, x, y + 14, 24, 1, '#7d878c'); marca(g, x + 9, y + 4, 7, '#5b676c'); for (const X of [x + 1, x + 19]) { R(g, X - 1, y + 12, 6, 4, '#1d1a1c'); R(g, X, y + 12, 4, 3, '#f4f0e6'); R(g, X + 2, y + 13, 1, 2, '#a9adb3'); } }

  // q: { andar (com fração), destino, subindo (1, -1 ou 0), cara, olha, caixa, nota, pulo, salta (só ele), colegas ('juntos'), olham (pra onde eles olham), fred (a pose dele) }
  function pinta(g, q) {
    fundo = fundo || fazFundo(); const k = tg, m = w >> 1, f = Math.round(q.andar), v = q.vida || 0; k.drawImage(fundo, 0, 0);
    // só o botão do destino fica aceso
    if (q.destino < 1) { luz(k, px + 4, py + P * 20 + 5, 14, '#ffb02e', .85); tecla(k, '#ffd35c', '#fff3c4', '#6b3d08'); } else { const l = lugar(q.destino); luz(k, l[0] + 1, l[1] + 1, 11, '#ffb02e', .85); R(k, l[0], l[1], P - 1, P - 1, '#ffd35c'); R(k, l[0], l[1], P - 1, 1, '#fff3c4'); }
    // o visor: a seta e o número
    const n = f < 1 ? 'T' : String(f); escreve(k, n, m + (n.length > 1 ? 5 : 2), 11, '#ffb02e', true, 1, .5); if (q.subindo && Math.floor(v * 5) % 2 === 0) { const s = q.subindo > 0; for (let i = 0; i < 4; i++) R(k, m - 11 + (s ? 3 - i : i), 12 + i, 1 + (s ? i : 3 - i) * 2, 1, '#ffb02e'); }
    // a luz de cada andar passa pela fresta
    if (q.subindo) { const u = q.andar - Math.floor(q.andar), y = Math.round((q.subindo > 0 ? u : 1 - u) * (h + 30) - 15); for (let j = -5; j <= 5; j++) R(k, 0, y + j, w, 1, '#ffffff', .15 * (1 - Math.abs(j) / 6)); }
    // quem desce junto fica atrás do Bob: os colegas nos cantos ou o Fred do lado, todos com o reflexo no piso
    const pe = chao + 2 + (q.pulo || 0), poe = (c, x, y, base) => { k.globalAlpha = .16; k.save(); k.translate(0, base * 2 - 1); k.scale(1, -1); k.drawImage(c, x, y); k.restore(); k.globalAlpha = 1; k.drawImage(c, x, y); }, sombra = (x, l) => R(k, x - (l >> 1), chao + 1, l, 2, '#070a0c', .55);
    if (q.fred) { const c = Fred.figura(q.fred), x = w - 23; sombra(x + 1, 38); poe(c, x - 36, pe - 65, chao + 1); }
    const beira = Math.max(1, Math.min(6, (w - 66) >> 1)); if (q.colegas) for (const [x, vira] of lado ? [[w - 5, 1]] : [[beira, 1], [w - beira, 0]]) { const c = Colegas.figura({ olha: q.olham, vira }), y = pe - 65 - (q.colegas === 'juntos' && Math.floor(v * 1.5) % 2 ? 1 : 0); sombra(x, 26); poe(c, x - 36, y, chao + 1); }
    // o Bob
    const b = q.olha ? Sala.engravata(q.cara || 'normal', q.olha) : Sala.deGravata(q.cara || 'normal'), bx = q.fred && !lado ? Math.max(1, m - 41) : xb, by = pe - 30 - (q.salta || 0); sombra(bx + 16, 24); poe(b, bx, by, chao + 3); if (q.caixa) caixa(k, bx + 3, by + 20); if (q.nota) notebook(k, bx + 4, by + 17);
    g.imageSmoothingEnabled = false; g.drawImage(tl, 0, 0, w * 2, h * 2); Predio2D.vinheta(g);
  }
  return { prepara, pinta, portas, notebook };
})();
