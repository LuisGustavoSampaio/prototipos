// A Oficina do Bob: o alto da tela da Coleção. O balcão é a vitrine: o que a pessoa toca na estante aparece em cima dele, na luz da luminária, e o Bob olha.
// Aqui mora só o cenário (a parede, a luz, o balcão e o Bob). A estante, os textos e as gavetas são de colecao.js.
//
// O lugar muda com a pessoa: o varal ganha uma luz acesa a cada tanto que ela descobre, e as lembranças das viagens vão parando nas pontas do balcão.
(function (root) {
  'use strict';
  const T = root.Tinta, Arte = root.MenuArte, { R, entre, entra, mix, folha, papel, xy, ponto, oval, chanfro, halo, dado, CORES } = T, sen = Math.sin, abs = Math.abs, K = '#0b1416';
  const M = { p: ['#1b3b40', '#214950', '#2a5a60', '#16313a'], m: ['#2a1410', '#4d2618', '#74402a', '#9a5a34', '#c17c4a', '#e8ad72', '#ffd9a0'] };   // p: a parede, no verde do jogo. m: a madeira
  const LUZES = 9;   // quantas lâmpadas tem o varal

  // ---------- O Bob de perto ----------
  const B = {}; function fazBob() {
    if (B.corpo) return; const tan = '#d6a77c', K0 = '#1d1a1c', g = Arte.gradeDoBob('normal'), so = (g, f) => g.map((l, y) => l.map((c, x) => f(x, y, c) ? c : '')), doRabo = (x, y) => (y >= 19 && x < 2) || (y >= 22 && x < 3) || (y >= 23 && x < 4), daOrelha = (x, y, c) => (x <= 7 || x >= 24) && y >= 7 && y <= 23 && !!c && !doRabo(x, y);   // o rabo fica atrás do balcão
    const cabeca = cara => { const q = Arte.gradeDoBob(cara).map((l, y) => l.map((c, x) => (y > 23 && x < 5) || doRabo(x, y) || daOrelha(x, y, c) ? '' : c)); for (let y = 8; y < 23; y++) for (const [x, v] of [[7, 8], [24, 23]]) if (q[y][v]) q[y][x] = K0; if (cara === 'normal') for (let y = 9; y < 15; y++) for (const x of [10, 11, 12, 13, 18, 19, 20, 21]) if (['#121016', '#ffffff'].includes(q[y][x])) q[y][x] = tan; return Arte.peluda(Arte.triplica(q), 7); };
    B.corpo = {}; for (const c of ['normal', 'piscando', 'feliz', 'lambendo', 'triste']) B.corpo[c] = cabeca(c); const orelha = lado => Arte.peluda(Arte.triplica(so(g, (x, y, c) => daOrelha(x, y, c) && (lado < 0 ? x < 16 : x >= 16))), 11); B.e = orelha(-1); B.d = orelha(1);
  }
  // uma orelha, linha por linha. k: 0 caída, 1 levantada
  function orelha(g, F, x, y, lado, k) { for (let j = 18; j < 74; j++) { const f = Math.max(0, (j - 24) / 48), dx = lado * R(k * f * f * 15 + k * f * 5), dy = -R(k * f * 26); g.drawImage(F.c, 0, j, 96, 1, x + dx, y + j + dy, 96, 1); } }
  function pintaBob(g, x, y, o) {   // x: o meio, y: o topo da cabeça
    const F = B.corpo[o.cara] || B.corpo.normal, X = R(x) - 48, Y = R(y) - 6; g.drawImage(F.c, X, Y); orelha(g, B.e, X, Y, -1, o.oe || 0); orelha(g, B.d, X, Y, 1, o.od || 0);
    if (o.cara === 'normal') { const [a, b] = o.olha || [0, 0]; for (const s of [-1, 1]) { const ex = X + 48 + s * 12 + (s < 0 ? -1 : 0) + R(a), ey = Y + 36 + R(b); oval(ex, ey, 6, 6, '#121016'); oval(ex - 2, ey - 2, 1, 1, '#ffffff'); xy(ex - 3, ey - 3, 4, 3, '#ffffff'); xy(ex + 2, ey + 2, 2, 2, '#6d6a78'); } }
  }
  const pata = (x, y, k = 0) => { x = R(x); y = R(y); chanfro(x - 10, y - 7 - k, 20, 11 + k, 4, '#1d1a1c'); chanfro(x - 9, y - 6 - k, 18, 9 + k, 3, '#f4f0e6'); xy(x - 8, y + 1, 16, 1, '#d3cbbd'); for (const a of [-4, 3]) xy(x + a, y - 1, 1, 4, '#a9a294'); xy(x - 6, y - 5 - k, 7, 1, '#ffffff'); };

  // ---------- O que ele faz ----------
  // Cada gesto é uma linha do tempo curta: f(k, o) mexe na pose, com k de 0 a 1. som: [nome, dados], só quando a pessoa tocou nele
  const GESTOS = {
    late: { ms: 620, f: (k, o) => { const b = k < .22 || (k > .3 && k < .54); o.cara = b ? 'feliz' : 'normal'; o.dy = b ? -3 : 0; o.oe = o.od = b ? .35 : .1; }, som: ['ofLate', { n: 2 }] },
    orelhas: { ms: 900, f: (k, o) => { const s = Math.max(0, sen(k * Math.PI * 4)); o.oe = k < .5 ? s : 0; o.od = k >= .5 ? s : 0; o.dx = k < .5 ? -1 : 1; }, som: ['ofFunga'] },
    lambe: { ms: 900, f: (k, o) => { o.cara = 'lambendo'; o.dy = R(sen(k * Math.PI * 2)); }, som: ['ofFunga'] },
    pula: { ms: 700, f: (k, o) => { o.cara = 'feliz'; o.dy = -abs(R(sen(k * Math.PI * 2) * 7)); o.oe = o.od = abs(sen(k * Math.PI * 2)) * .8; }, som: ['ofLate', { n: 1 }] },
    gosta: { ms: 760, f: (k, o) => { o.cara = k > .12 && k < .82 ? 'feliz' : 'normal'; o.oe = o.od = sen(Math.min(1, k * 1.6) * Math.PI) * .55; o.dy = -R(sen(Math.min(1, k * 2) * Math.PI) * 3); } },
    // não sabe o que é: levanta uma orelha e estica o pescoço
    curioso: { ms: 1300, f: (k, o) => { const e = Math.min(1, k * 5) * Math.min(1, (1 - k) * 5); o.od = .75 * e; o.dx = R(3 * e); o.dy = -R(2 * e); o.olha = [3, k > .5 ? 1 : 2]; } },
    // chefe: ele se esconde atrás do balcão e espia
    medo: { ms: 1900, f: (k, o) => { const e = k < .1 ? k / .1 : k < .72 ? 1 : 1 - (k - .72) / .28; o.dy = R(38 * e); o.olha = [3, k < .5 ? 1 : 0]; o.oe = o.od = .12 * e; o.dx = k < .5 ? R(sen(k * 60) * .8) : 0; } },
  }, RODA = ['late', 'orelhas', 'lambe', 'pula'];

  // J: { tela: o canvas, som, vibra, reduz(), quanto(): de 0 a 1, quanto da Coleção já foi descoberto, lembrancas(): ['cristal', 'casinha'...] }
  root.OficinaCena = function (J) {
    const tela = J.tela, g0 = tela.getContext('2d', { alpha: false }); let P = { p: 2 }, W = 0, H = 0, G = {}, C = {}, vivo = false, raf = 0, lento = 0, t = 0, antes = 0, bob = { g: '', t: 0, n: 0 }, alvo = [2, 2], balanco = 0, acendeu = 0, chegou = 0, ativo = 0;
    const calmo = () => J.reduz(), agora = () => performance.now();

    function monta(p) {   // p: { larg, alto: em pixels da tela, p: o pixel da arte, topo: quanto a barra do aparelho come em cima }
      P = p; W = Math.ceil(p.larg / p.p); H = Math.ceil(p.alto / p.p); if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; } tela.style.width = W * p.p + 'px'; tela.style.height = H * p.p + 'px'; g0.imageSmoothingEnabled = false; fazBob(); C = {}; const topo = R(p.topo / p.p);
      G = { topo, yT: H - 11, xBob: R(W * .25), xItem: R(W * .72) }; G.yBob = G.yT - 60; G.lum = { x: G.xItem, y: topo + Math.max(19, R((G.yT - topo) * .22)) }; fundo(); balcao(); return { itemX: G.xItem * p.p, itemPe: (G.yT + 5) * p.p, itemAlto: (G.yT + 2 - G.lum.y - 13) * p.p, itemLarg: Math.min(W - G.xItem - 4, G.xItem - G.xBob - 42) * 2 * p.p };
    }
    function fundo() {
      const F = C.fundo = folha(W, H), a = papel(F.g), S = dado(6); for (let x = 0; x < W; x += 13) { const n = (x / 13) % 3; xy(x, 0, 13, H, n === 1 ? M.p[1] : mix(M.p[0], M.p[1], n ? .6 : .15)); xy(x, 0, 1, H, M.p[3]); xy(x + 1, 0, 1, H, mix(M.p[1], M.p[2], .5)); for (let i = 0; i < 6; i++) xy(x + S.rola(3, 10), S.rola(8, G.yT), 1, S.rola(4, 16), n === 1 ? M.p[0] : M.p[3]); }
      for (let y = G.yT - 34; y < G.yT + 2; y++) { const k = (y - G.yT + 34) / 36; for (let x = 0; x < W; x++) if (Arte.BAYER[(y & 3) * 4 + (x & 3)] < k * .8) ponto(x, y, '#12282d'); }
      const topo = G.topo; xy(0, 0, W, topo + 6, M.m[0]); xy(0, 0, W, topo + 4, M.m[2]); for (let i = 0; i < 22; i++) xy(S.rola(0, W), S.rola(0, topo + 3), S.rola(8, 26), 1, S() < .5 ? M.m[1] : M.m[3]); xy(0, topo + 4, W, 1, M.m[3]);   // a viga do teto
      // a luz da luminária: um cone em degraus. Fica pronto aqui, e só entra quando ela acende
      const { x, y } = G.lum, Q = C.cone = folha(W, G.yT - y), im = Q.g.createImageData(Q.w, Q.h), px = im.data; for (let j = 0; j < Q.h; j++) { const l = 11 + j / Q.h * W * .3; for (let i = 0; i < Q.w; i++) { const f = abs(i - x) / l; if (f >= 1.05) continue; const v = (1 - f) * 1.5 * (1 - j / Q.h * .4), n = Math.floor(Math.min(1, v) * 5 + Arte.BAYER[(j & 3) * 4 + (i & 3)]) / 5; if (n <= 0) continue; const q = (j * Q.w + i) * 4; px[q] = 86 * n; px[q + 1] = 54 * n; px[q + 2] = 17 * n; px[q + 3] = 255; } } Q.g.putImageData(im, 0, 0); papel(a);
    }
    function balcao() {
      const F = C.balcao = folha(W, 14), a = papel(F.g), S = dado(2); xy(0, 0, W, 1, K); for (let j = 0; j < 13; j++) xy(0, 1 + j, W, 1, mix(M.m[5], M.m[4], j / 13)); for (let i = 0; i < 30; i++) { const j = S.rola(2, 11); xy(S.rola(-6, W), j, S.rola(8, 30), 1, S() < .5 ? mix(M.m[4], M.m[3], .4) : mix(M.m[5], M.m[6], .4)); } xy(0, 1, W, 1, M.m[6]); papel(a);
      // as lembranças: o cristal das Minas e a casinha da Cidade, uma em cada ponta
      const l = J.lembrancas(); C.lembra = []; if (l.includes('cristal')) { const Q = folha(20, 20), b = papel(Q.g); xy(3, 17, 14, 3, K); xy(4, 17, 12, 2, M.m[3]); root.Mina.lasca(6, 17, 5, 9, -2); root.Mina.lasca(14, 17, 5, 11, 2); root.Mina.lasca(10, 17, 6, 16, 0); papel(b); C.lembra.push({ F: Q, x: W - 20, y: G.yT - 16, brilha: 1 }); }
      if (l.includes('casinha')) { const Q = folha(20, 24), b = papel(Q.g); root.CidadeMundo.casa(10, 23, 13, 1, dado(3), { cor: 0, chamine: 1 }); papel(b); C.lembra.push({ F: Q, x: 1, y: G.yT - 20 }); }
    }
    // o varal: as lâmpadas acendem conforme a Coleção cresce
    function varal(g) {
      const n = R(J.quanto() * LUZES), y0 = G.topo + 6, em = f => y0 + 5 * (1 - Math.pow(2 * (f * 2 % 1) - 1, 2)); for (let x = 0; x < W; x++) ponto(x, R(em(x / W)), '#0b1416');
      for (let i = 0; i < LUZES; i++) { const f = (i + .5) / LUZES, x = R(f * W), y = R(em(f)) + 1, liga = i < n && acendeu > .25 + i * .05, c = CORES[i % 4]; xy(x - 1, y, 3, 1, K); xy(x - 2, y + 1, 5, 4, K); xy(x - 1, y + 1, 3, 3, liga ? c : '#33484c'); if (liga) { ponto(x - 1, y + 1, '#ffffff'); halo(x, y + 2, 7, c + '66'); } }
    }
    function lampada(g) {
      const { x, y } = G.lum, X = R(x + balanco); for (let j = G.topo + 4; j < y - 5; j++) xy(x + R(balanco * (j - G.topo) / Math.max(1, y - G.topo)), j, 1, 1, K); xy(X - 2, y - 7, 5, 3, K); for (let j = 0; j < 8; j++) { const w = 4 + j; xy(X - w - 1, y - 4 + j, w * 2 + 3, 1, K); xy(X - w, y - 4 + j, w * 2 + 1, 1, j < 2 ? '#58d6a8' : '#2a9d7c'); xy(X - w, y - 4 + j, 3, 1, '#a7f3d0'); xy(X + w - 3, y - 4 + j, 3, 1, '#1a6b57'); } xy(X - 12, y + 4, 25, 1, K);
      if (acendeu > .3) { xy(X - 4, y + 4, 9, 3, '#fff3c0'); xy(X - 3, y + 7, 7, 1, '#ffe08a'); halo(X, y + 7, 20, '#ffdf8a88'); } else xy(X - 3, y + 4, 7, 3, '#4b6568');
    }
    function pinta() {
      const g = g0, quieto = calmo(); papel(g); g.drawImage(C.fundo.c, 0, 0); if (acendeu > .04) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, acendeu); g.drawImage(C.cone.c, 0, G.lum.y + 6); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } varal(g); lampada(g);
      const o = { cara: 'normal', dx: 0, dy: 0, oe: 0, od: 0, olha: alvo }; if (bob.g) { const Q = GESTOS[bob.g], k = quieto ? .35 : (t - bob.t) / Q.ms; if (k >= 1) bob.g = ''; else Q.f(k, o); if (quieto) { o.dx = 0; if (bob.g !== 'medo') o.dy = 0; } }
      if (!bob.g) { o.dy = quieto ? 0 : R(sen(t / 1300) * .8); if (!quieto && t % 4300 > 4160) o.cara = 'piscando'; if (!quieto && t % 11000 > 10700) o.od = .5 * sen((t % 11000 - 10700) / 300 * Math.PI); } o.dy += R((1 - entra(entre(chegou))) * 62); pintaBob(g, G.xBob + o.dx, G.yBob + o.dy, o);
      g.drawImage(C.balcao.c, 0, G.yT - 1); for (const q of C.lembra) { g.drawImage(q.F.c, q.x, q.y); if (q.brilha) halo(q.x + 10, q.y + 9, 12, '#3fe6d855'); } if (o.dy < 24) for (const s of [-1, 1]) pata(G.xBob + s * 24 + o.dx * .4, G.yT + 3);
      // enquanto a luz não acende, sobra a penumbra
      if (acendeu < .98) { g.globalAlpha = (1 - acendeu) * .6; g.fillStyle = '#050d14'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    }
    function quadro(n) {
      raf = 0; if (!vivo || document.hidden) return; const dt = antes ? Math.min(100, Math.max(0, n - antes)) : 16; antes = n; t += dt; acendeu = Math.min(1, acendeu + dt / 260); chegou = Math.min(1, chegou + dt / 300); balanco = sen(t / 1900) * .7; pinta(); if (chegou < 1 || acendeu < 1 || bob.g || agora() < ativo) raf = requestAnimationFrame(quadro); else lento = setTimeout(() => { lento = 0; if (!raf) raf = requestAnimationFrame(quadro); }, 90);
    }
    function acorda(ms = 500) { if (!vivo) return; if (calmo()) return pinta(); ativo = agora() + ms; if (lento) { clearTimeout(lento); lento = 0; } if (!raf) { antes = 0; raf = requestAnimationFrame(quadro); } }
    const fio = new AbortController(); document.addEventListener('visibilitychange', () => { if (vivo && !document.hidden) acorda(); }, { signal: fio.signal });   // cada visita monta uma cena nova: esta tem que ir embora inteira
    function gesto(nome) { bob.g = nome; bob.t = t; if (calmo()) { pinta(); clearTimeout(bob.fim); bob.fim = setTimeout(() => { bob.g = ''; if (vivo) pinta(); }, 700); } else acorda(); }
    return {
      monta, gesto, pinta, acorda, abre() { vivo = true; const q = calmo(); acendeu = q ? 1 : 0; chegou = q ? 1 : 0; bob.g = ''; if (q) pinta(); else acorda(700); }, fecha() { vivo = false; fio.abort(); cancelAnimationFrame(raf); clearTimeout(lento); raf = lento = 0; },
      // pra onde ele olha: [lado, altura]
      olha(a, b) { alvo = [a, b]; acorda(); },
      // tocar nele. Devolve se acertou
      toca(x, y) { x /= P.p; y /= P.p; if (abs(x - G.xBob) > 40 || y < G.yBob - 4) return false; if (bob.g && t - bob.t < 240 && !calmo()) return true; const n = RODA[bob.n++ % RODA.length], s = GESTOS[n].som; gesto(n); if (s) J.som(...s); J.vibra([8, 30, 8]); return true; },
      espia: () => ({ gesto: bob.g, acendeu, correndo: !!raf, W, H, luzes: R(J.quanto() * LUZES), lembrancas: C.lembra.length }),
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
