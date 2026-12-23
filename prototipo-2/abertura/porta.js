// ---------- Cena 2: rente ao chão, na porta do quarto. As contas entram pela fresta e, no escuro, entra a vaga ----------
const Porta = (() => {
  const { mix, tela, R, sorte, acaso, seg, liso, entre, freia, degrade, tons, veu, luz, poli, disco, escreve, poe, deita, tremor } = Px;
  let W = 0, H = 0, cx = 0, yd = 0, lp = 0, cam, zd = 0, k0 = 1, claro, escuro, envelopes, folheto, monte, montados = -1, breu;

  function prepara(w, h) {
    if (w === W && h === H) return; W = w; H = h; cx = W >> 1; yd = Math.round(H * .3); lp = Math.round(Math.min(W * .84, 190));
    // câmera olhando pra baixo: a linha do horizonte fica acima da tela, então o papel no chão dá pra ler
    const s0 = lp / .9, alto = H * .65 / s0; zd = alto / .55; cam = { f: s0 * zd, alto, hy: yd - H * .65, cx }; k0 = Math.min(92, W * .54) / 80 / (cam.f / (zd * .66));
    claro = fazChao(true); escuro = fazChao(false); montados = -1; breu = null; envelopes = envelopes || [0, 1, 2, 3, 4].map(fazEnvelope); folheto = folheto || cartaz();
  }

  // ---- porta, parede e tábuas, com a luz já pintada: acesa vem da lâmpada atrás da câmera; apagada, só da fresta
  function fazChao(ac) {
    const [c, g] = tela(W, H), q = sorte(17), x0 = cx - (lp >> 1), x1 = x0 + lp;
    // parede e rodapé
    tons(g, 0, 0, W, yd, ['#2c2126', '#48363a', '#6b5049', '#8d6e5b', '#a98a69'], (x, y) => 2.5 + (x % 34 < 14 ? .5 : 0) - Math.abs(x - cx) / W * 1.6 - (y / yd) * .4 + (acaso(x >> 1, y >> 1, 5) - .5) * .4); R(g, 0, yd - 16, W, 16, '#553628'); R(g, 0, yd - 16, W, 1, '#8f6246'); R(g, 0, yd - 13, W, 1, '#3a241c'); R(g, 0, yd - 2, W, 2, '#24161a');
    // batente e folha da porta
    R(g, x0 - 9, 0, lp + 18, yd, '#3d2720'); R(g, x0 - 9, 0, 2, yd, '#7a5340'); R(g, x1 + 7, 0, 2, yd, '#2a1a17'); R(g, x0 - 2, 0, 2, yd, '#1a0f10'); tons(g, x0, 0, lp, yd - 6, ['#2f1c17', '#4c2f24', '#6b4432', '#875a41', '#a37353'], (x, y) => 2.3 + Math.sin(x * .9 + Math.sin(y * .06 + x * .05) * 2) * .28 - x / lp * .5 + (acaso(x, y >> 3, 2) > .9 ? -.5 : 0));
    // almofadas da porta e chapa de metal amassada no pé
    const ch = Math.round(Math.min(26, yd * .3)), yc = yd - 6 - ch, pw = Math.round(lp * .36); for (const X of [x0 + Math.round(lp * .1), x1 - Math.round(lp * .1) - pw]) { R(g, X, 0, pw, yc - 9, '#5b3a2b'); R(g, X, 0, 2, yc - 9, '#33201a'); R(g, X + pw - 2, 0, 2, yc - 9, '#a37353'); R(g, X, yc - 11, pw, 2, '#a37353'); R(g, X + 5, 0, pw - 10, yc - 16, '#6b4432'); R(g, X + 5, yc - 17, pw - 10, 1, '#33201a'); }
    tons(g, x0 + 3, yc, lp - 6, ch, ['#343b40', '#525c62', '#76838a', '#a3b1b5', '#d5dfe0'], (x, y) => 2.1 + Math.sin(x * .11 + 1) * .7 - y / ch * .5 + (y === 0 ? 1.6 : 0) + (acaso(x >> 3, y >> 1, 4) > .86 ? .7 : 0) - (y === ch - 1 ? 1.4 : 0), true); for (let x = x0 + 8; x < x1 - 8; x += 20) { R(g, x, yc + 3, 2, 2, '#2a3034'); R(g, x, yc + 3, 1, 1, '#e8efef'); R(g, x, yd - 11, 2, 2, '#2a3034'); R(g, x, yd - 11, 1, 1, '#e8efef'); }
    // tábuas do chão correndo pra dentro da porta
    const L = .155; tons(g, 0, yd, W, H - yd, ['#1c1114', '#321f1c', '#4f3327', '#6f4a34', '#8f6444', '#b08358'], (x, y) => { const z = cam.alto * cam.f / (y + .5 + yd - cam.hy), X = (x + .5 - cx) * z / cam.f, t = Math.floor(X / L), u = X / L - t, fio = 1.1 * z / cam.f / L; if (u < fio) return .15; if (u < fio * 2.2) return 3.9; const s = Math.floor((z + acaso(t, 1) * 3) / 1.3), jun = Math.abs(((z + acaso(t, 1) * 3) / 1.3) % 1) < .012; if (jun) return .3; return 2.7 + (acaso(t, s, 6) - .5) * 1.2 + Math.sin(X * 90 + Math.sin(z * 7 + t) * 2) * .22 + (acaso(Math.floor(X * 160), Math.floor(z * 14), 8) > .84 ? -.55 : 0); });
    // luz
    if (ac) poe(g, veu(W, H, '#0a0a18', (x, y) => { const d = Math.hypot((x - cx) / (W * .75), (y - H * .72) / (H * .72)); return Math.max(.12, d * .85 - .05); }, 10), 0, 0);
    else { poe(g, veu(W, H, '#040612', (x, y) => { const p = y - yd; let v = .95; if (p >= 0) { const meia = lp * .47 * (1 + p / (H * .7)), l = 1 - Math.max(0, Math.abs(x - cx) - meia) / 26; if (l > 0) v -= Math.min(1, l) * .74 * Math.exp(-p / (H * .42)); } else v -= .16 * Math.exp(p / 26) * (Math.abs(x - cx) < lp / 2 ? 1 : .2); return v; }, 12), 0, 0); }
    return c;
  }

  // ---- os envelopes: 80×50, com remetente, endereço e o carimbo que ninguém quer ver
  function fazEnvelope(i) {
    const [papel, faixa, nome] = [['#efe6cf', '#e2a42c', 'LUZ'], ['#dfe9ee', '#3b84bd', 'ÁGUA'], ['#f4f0e4', '#6a7d5b', 'ALUGUEL'], ['#dcc193', '#a55a34', 'RAÇÃO'], ['#7d2526', '#4d1416', 'BANCO']][i], w = 80, h = 50, [c, g] = tela(w, h), esc = i === 4;
    R(g, 0, 0, w, h, papel); for (let k = 0; k < 90; k++) R(g, acaso(k, 1, i) * w, acaso(k, 2, i) * h, 2, 1, mix(papel, acaso(k, 3, i) > .5 ? '#ffffff' : '#7a6a55', .16)); R(g, 0, 0, w, 1, mix(papel, '#ffffff', .6)); R(g, 0, 0, 1, h, mix(papel, '#ffffff', .4)); R(g, w - 1, 0, 1, h, mix(papel, '#000000', .3)); R(g, 0, h - 1, w, 1, mix(papel, '#000000', .4)); R(g, 1, 1, w - 2, 13, faixa); R(g, 1, 13, w - 2, 1, mix(faixa, '#000000', .3)); escreve(g, nome, 17, 4, '#fff8e6', true);
    const I = { 0: () => poli(g, [[8, 2], [12, 2], [10, 6], [13, 6], [6, 13], [8, 8], [5, 8]], '#fff3c0'), 1: () => { disco(g, 8.5, 8.5, 3, 3, '#e4f5ff'); poli(g, [[8.5, 2], [11.5, 8], [5.5, 8]], '#e4f5ff'); }, 2: () => { poli(g, [[8.5, 2], [14, 7], [3, 7]], '#fbf7ea'); R(g, 5, 7, 7, 5, '#fbf7ea'); R(g, 8, 9, 2, 3, '#6a7d5b'); }, 3: () => { R(g, 6, 6, 6, 3, '#fbf7ea'); for (const [a, b] of [[5, 5], [5, 9], [12, 5], [12, 9]]) R(g, a - 1, b - 1, 3, 3, '#fbf7ea'); }, 4: () => { poli(g, [[8.5, 2], [15, 6], [2, 6]], '#f1d9a0'); for (const a of [4, 8, 12]) R(g, a, 6, 2, 4, '#f1d9a0'); R(g, 3, 10, 12, 2, '#f1d9a0'); } }; I[i]();
    if (esc) { escreve(g, 'ÚLTIMO', 40, 22, '#ffe9c4', true, 1, .5); escreve(g, 'AVISO', 40, 34, '#ffe9c4', true, 1, .5); R(g, 6, 18, 68, 1, '#b5553f'); R(g, 6, 44, 68, 1, '#b5553f'); return c; }
    // janela do endereço e carimbo torto
    R(g, 6, 18, 30, 11, '#a9c3cd'); R(g, 6, 18, 30, 1, '#7d949c'); escreve(g, 'BOB', 9, 21, '#23303a'); R(g, 22, 22, 11, 1, '#5c7078'); R(g, 9, 27, 22, 1, '#5c7078'); for (let x = 42; x < 74; x += 2) R(g, x, 19, 1, 6, '#3a3230'); const [t, k] = tela(56, 20), v = '#cf2f28'; R(k, 0, 0, 56, 2, v); R(k, 0, 14, 56, 2, v); R(k, 0, 0, 2, 16, v); R(k, 54, 0, 2, 16, v); escreve(k, 'VENCIDO', 28, 4, v, true, 1, .5); for (let n = 0; n < 34; n++) k.clearRect(acaso(n, 1, 40 + i) * 56 | 0, acaso(n, 2, 40 + i) * 18 | 0, 1, 1); for (let x = 0; x < 56; x++) g.drawImage(t, x, 0, 1, 20, 13 + x, 31 - Math.round((x - 28) * (i % 2 ? .07 : -.08)), 1, 20); return c;
  }

  // ---- o cartaz da vaga: 120×168. A fábrica do desenho é a que existe na cabeça de quem fez o cartaz
  function cartaz() {
    const w = 120, h = 168, [c, g] = tela(w, h), P = '#f3e4b4'; R(g, 0, 0, w, h, P); for (let k = 0; k < 420; k++) R(g, acaso(k, 1, 2) * w, acaso(k, 2, 2) * h, 1 + acaso(k, 4, 2) * 2, 1, acaso(k, 3, 2) > .5 ? '#fbf0cb' : '#e6d49c');
    R(g, 0, 0, w, 39, '#c8412b'); R(g, 0, 38, w, 1, '#8f2a1c'); R(g, 0, 0, w, 1, '#ea7257'); escreve(g, 'VAGA', 62, 8, '#7e2215', true, 4, .5); escreve(g, 'VAGA', 60, 6, '#fff4cf', true, 4, .5);
    quadro(g, 8, 44, 104, 56); escreve(g, 'RECIBLOCO', 60, 106, '#2b2320', true, 2, .5); escreve(g, 'FUNÇÃO: EMPILHAR', 60, 126, '#c8412b', true, 1, .5); escreve(g, 'NÃO PRECISA EXPERIÊNCIA', 60, 140, '#5d5141', false, 1, .5);
    // tirinhas com telefone: ninguém levou nenhuma
    for (let x = 2; x < 118; x += 1) if (x % 3) R(g, x, 148, 1, 1, '#a99767'); for (let i = 0; i < 10; i++) { const x = i * 12; if (i) R(g, x, 149, 1, 19, '#9c8a5c'); for (let j = 0; j < 14; j++) if (acaso(i * 0 + 3, j, 5) > .25) R(g, x + 4, 151 + j, 5, 1, j % 3 === 2 ? P : '#6b5c43'); }
    // dobras do papel
    for (let x = 0; x < w; x++) { R(g, x, 84, 1, 1, '#ffffff', .35); R(g, x, 85, 1, 1, '#6b5433', .28); } for (let y = 0; y < 148; y++) { R(g, 60, y, 1, 1, '#ffffff', .22); R(g, 61, y, 1, 1, '#6b5433', .20); } R(g, 0, 0, 1, h, '#fff8dc', .6); R(g, w - 1, 0, 1, h, '#7a6238', .6); R(g, 0, h - 1, w, 1, '#7a6238', .6); return c;
  }
  // a fábrica dos sonhos: céu azul, árvore, caminhão novo e o letreiro inteiro
  function quadro(g, x, y, w, h) {
    R(g, x - 1, y - 1, w + 2, h + 2, '#2b2320'); degrade(g, x, y, w, h - 12, ['#4fb0dc', '#8ad2ea', '#d6f1ee'], 4); disco(g, x + 15, y + 11, 6, 6, '#ffe37a'); disco(g, x + 15, y + 11, 4, 4, '#fff6c4'); for (const [a, b, l] of [[32, 8, 16], [78, 13, 18]]) { R(g, x + a, y + b, l, 3, '#ffffff'); R(g, x + a + 3, y + b - 2, l * .5, 2, '#ffffff'); }
    for (let i = 0; i < w; i++) { const a = 7 + Math.sin(i * .09) * 3 + Math.sin(i * .21) * 1.5; R(g, x + i, y + h - 12 - a, 1, a, '#5fae6a'); } R(g, x, y + h - 12, w, 12, '#8fa3a5'); R(g, x, y + h - 12, w, 1, '#dbe7e4'); for (let i = 4; i < w; i += 12) R(g, x + i, y + h - 5, 6, 1, '#ffd75a');
    const F = x + 24, b = y + h - 12, T = '#cf6a45'; R(g, F + 47, b - 38, 5, 20, T); R(g, F + 47, b - 33, 5, 2, '#fbf3e0'); R(g, F, b - 21, 58, 21, T); for (let j = 0; j < 21; j += 3) R(g, F, b - 21 + j, 58, 1, '#b5563a'); for (let k = 0; k < 4; k++) for (let i = 0; i < 14.5; i++) { const a = Math.round((1 - i / 14.5) * 7); R(g, F + k * 14.5 + i, b - 21 - a, 1, a + 1, '#466f7c'); R(g, F + k * 14.5 + i, b - 21 - a, 1, 1, '#a9d3da'); } R(g, F + 3, b - 13, 52, 13, '#33505a'); R(g, F + 2, b - 14, 54, 1, '#ffd75a'); for (let i = 0; i < 4; i++) R(g, F + 6 + i * 13, b - 11, 8, 5, '#ffe9a6'); for (let i = 0; i < 6; i++) R(g, F + 6 + i * 8, b - 4, 5, 3, Cinema.COR[i % 4]);
    R(g, F + 6, b - 36, 38, 8, '#1b2528'); for (let i = 0; i < 9; i++) R(g, F + 8 + i * 4, b - 34, 3, 4, '#ffe08a'); for (const a of [4, 13, 88, 97]) { R(g, x + a + 1, b - 5, 2, 5, '#6b4a34'); disco(g, x + a + 2, b - 9, 4, 5, '#3f9a55'); disco(g, x + a + 1, b - 11, 2, 2, '#7ccf77'); }
    R(g, F + 62, b - 7, 7, 6, '#2fae78'); R(g, F + 64, b - 6, 4, 2, '#d8f4f7'); for (const a of [63, 68]) R(g, F + a, b - 2, 2, 2, '#1d1a1c');
  }

  // ================= as contas entrando =================
  // [quando, qual, x, z (em pedaços da distância até a porta), ângulo]
  const CONTAS = [[.18, 0, -.24, .82, .22], [.72, 1, .26, .76, -.26], [1.22, 2, -.2, .62, -.12], [1.66, 3, .22, .575, .2], [2.2, 4, 0, .60, -.05]], FIM = 3.55;
  function solta(g, fig, X, Z, ang, k, som, luzf) { deita(g, som, cam, X + .012 * zd, Z - .012 * zd, ang, k, 1); deita(g, fig, cam, X, Z, ang, k, luzf); }
  const sombras = new Map(), sombra = f => { let s = sombras.get(f); if (!s) { s = Px.vulto(f, '#0a0508'); sombras.set(f, s); } return s; };
  const espalha = () => Math.min(1, W / 230);                // em pé, tudo fica mais perto do meio

  // onde cada envelope está, d segundos depois de aparecer na fresta
  function lanca(g, n, d, luzf) { const [, i, X, Z, a] = CONTAS[n], v = freia(Math.min(1, d / .46)), X1 = X * lp / cam.f * zd * espalha(); solta(g, envelopes[i], entre(X1 * .3, X1, v), entre(zd * 1.12, Z * zd, v), a + (1 - v) * (i % 2 ? -.7 : .7), k0 * (i === 4 ? 1.12 : 1), sombra(envelopes[i]), luzf); }
  // os que já pararam ficam guardados numa figura só
  function parados(n) { if (montados === n) return monte; const [c, g] = tela(W, H); poe(g, claro, 0, 0); for (let i = 0; i < n; i++) lanca(g, i, 9, i === 4 ? 1.05 : .96); montados = n; return monte = c; }

  function pinta(g, u, vida) {
    const n = CONTAS.filter(([t]) => u - t >= .46).length, [tx, ty] = Cinema.calmo ? [0, 0] : tremor(u - CONTAS[4][0] - .3, 3, .3); g.save(); g.translate(tx, ty); poe(g, parados(n), 0, 0);
    for (let i = n; i < CONTAS.length; i++) { const d = u - CONTAS[i][0]; if (d < 0) break; lanca(g, i, d, i === 4 ? 1.05 : .96); tampa(g, d); } fresta(g, u, 1); g.restore(); Cinema.vinheta(g);
  }
  // enquanto o papel passa por baixo, a porta continua na frente dele
  function tampa(g, d) { if (d < .3) g.drawImage(claro, 0, 0, W, yd - 6, 0, 0, W, yd - 6); }
  // a fresta acesa e a sombra dos pés de quem entrega
  function fresta(g, u, f) { const x0 = cx - (lp >> 1); R(g, x0, yd - 6, lp, 6, '#ffdf9a'); R(g, x0, yd - 4, lp, 3, '#fff6d8'); const p = Math.round(Math.sin(u * 3.2) * 3); for (const k of [-1, 1]) R(g, cx + k * lp * .13 - lp * .07 + p * k * .5 + p, yd - 6, lp * .14, 6, '#4a2c1c'); for (let i = 0; i < 9; i++) R(g, x0, yd + i * 2, lp, 2, '#ffc878', (.34 - i * .036) * f); luz(g, cx, yd - 2, Math.round(lp * .4), '#ffb35a', .3 * f); }

  // ================= no escuro, entra a vaga =================
  const FIM2 = 1.75; function vaga(g, u, vida) {
    if (!breu) { const [c, k] = tela(W, H); poe(k, escuro, 0, 0); CONTAS.forEach(([, , , Z], i) => lanca(k, i, 9, Math.exp(-(1 - Z) * 4.2) * .62)); breu = c; } poe(g, breu, 0, 0);
    const v = freia(seg(.12, 1.0, u)), Z = entre(zd * 1.3, zd * .60, v), a = (1 - v) * -.5, e = k0 * .74; if (u > .12) { solta(g, folheto, 0, Z, a, e, sombra(folheto), z => .52 + .55 * Math.exp(-Math.abs(zd - z) * 2.4 / zd)); if (v < .75) g.drawImage(escuro, 0, 0, W, yd - 6, 0, 0, W, yd - 6); }
    fresta2(g, u); Cinema.poeira(g, vida, cx - lp * .5, yd - 4, lp, H * .5, 22, '#ffe2a8', .55, 6); Cinema.vinheta(g);
  }
  function fresta2(g, u) { const x0 = cx - (lp >> 1); R(g, x0, yd - 6, lp, 6, '#ffdf9a'); R(g, x0, yd - 4, lp, 3, '#fff6d8'); const s = liso(.9, 1.5, u); for (const k of [-1, 1]) R(g, cx + k * lp * .13 - lp * .07 + s * lp * .8, yd - 6, Math.max(0, Math.min(lp * .14, x0 + lp - (cx + k * lp * .13 - lp * .07 + s * lp * .8))), 6, '#4a2c1c'); luz(g, cx, yd - 2, Math.round(lp * .55), '#ffb35a', .5); }
  return { prepara, pinta, vaga, cartaz: () => folheto = folheto || cartaz(), CONTAS, FIM, FIM2 };
})();
