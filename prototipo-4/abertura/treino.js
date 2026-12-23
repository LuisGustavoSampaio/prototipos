// ---------- O treino: o jogo dentro do monitor. Mesmas regras do protótipo 1: linha ou coluna cheia some,
// o que fica sem apoio cai inteiro, e a jogada vale Fichas × Mult ----------
const Treino = (() => {
  const { mix, tela, R, sorte, acaso, liso, entre, luz, marca, escreve, mapa } = Px, N = 8;
  const CO = { r: '#ff6b57', y: '#ffc53d', g: '#34d399', b: '#4fb3ff' };

  // ================= as regras =================
  const forma = s => s.split('/').flatMap((l, r) => [...l].flatMap((q, c) => q === 'X' ? [[r, c]] : [])), medida = s => { const l = s.split('/'); return [l.length, Math.max(...l.map(q => q.length))]; };
  let tab = [], dono = [], prox = 0;   // a cor de cada casa e de que peça ela veio
  const limpaTab = () => { tab = Array(N * N).fill(null); dono = Array(N * N).fill(0); prox = 0; };
  const casas = (s, r, c) => forma(s).map(([a, b]) => [r + a, c + b]);
  const cabe = (s, r, c) => casas(s, r, c).every(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !tab[a * N + b]);
  const bota = (s, k, r, c) => { prox++; return casas(s, r, c).map(([a, b]) => { const i = a * N + b; tab[i] = k; dono[i] = prox; return i; }); };
  function cheias(t) { const l = []; for (let i = 0; i < N; i++) { const h = [], v = []; for (let j = 0; j < N; j++) { h.push(i * N + j); v.push(j * N + i); } if (h.every(k => t[k])) l.push(h); if (v.every(k => t[k])) l.push(v); } return l; }
  // blocos da mesma peça que se tocam caem juntos, uma casa de cada vez, até encostar
  function corpos() { const visto = new Set(), l = []; for (let k = 0; k < N * N; k++) { if (!tab[k] || visto.has(k)) continue; const c = [], p = [k]; visto.add(k); while (p.length) { const q = p.pop(), r = q / N | 0, x = q % N; c.push(q); for (const v of [r > 0 ? q - N : -1, r < N - 1 ? q + N : -1, x > 0 ? q - 1 : -1, x < N - 1 ? q + 1 : -1]) if (v >= 0 && !visto.has(v) && tab[v] && dono[v] === dono[q]) { visto.add(v); p.push(v); } } l.push(c); } return l; }
  function cai() {
    const m = Array(N * N).fill(0); let mexeu = true, trava = 0; while (mexeu && trava++ < N * 4) { mexeu = false; for (const c of corpos().sort((a, b) => Math.max(...b) - Math.max(...a))) { const s = new Set(c); if (!c.every(k => k + N < N * N && (!tab[k + N] || s.has(k + N)))) continue; const v = c.map(k => [tab[k], dono[k], m[k]]); c.forEach(k => { tab[k] = null; dono[k] = 0; m[k] = 0; }); c.forEach((k, i) => { tab[k + N] = v[i][0]; dono[k + N] = v[i][1]; m[k + N] = v[i][2] + 1; }); mexeu = true; } } return m;
  }
  // quanto vale fechar estas linhas: 10 Fichas por bloco; Mult sobe com linhas juntas, combo, cadeia e linha de uma cor só
  function valor(linhas, combo, cadeia) { const ks = new Set(linhas.flat()), so = linhas.filter(l => l.every(k => tab[k] === tab[l[0]])).length; const fichas = ks.size * 10, mult = 1 + (linhas.length - 1) + (combo - 1) + (cadeia - 1) + so * 2; return { ks, fichas, mult, pontos: fichas * mult }; }

  // ================= os exercícios =================
  // pecas: [forma, cor, linha, coluna]. alvo: onde a peça tem que entrar. Sem alvo, joga livre até a meta
  const PASSOS = [
    { pecas: [['XXX', 'r', 7, 0], ['XX', 'y', 7, 6]], mao: [['XXX', 'b']], alvo: [7, 3], fala: 'Arraste a peça até o espaço vazio.', feito: 'Linha completa some e vira ponto.' },
    { pecas: [['X/X/X', 'g', 5, 4], ['X/X/X', 'b', 2, 4], ['XX', 'y', 7, 5], ['XX/XX', 'r', 6, 2]], mao: [['X/X', 'y']], alvo: [0, 4], fala: 'Com coluna é a mesma coisa.' },
    { pecas: [['XXX', 'g', 7, 0], ['XXX', 'b', 7, 5], ['XX', 'y', 6, 0], ['X', 'r', 6, 2], ['XXX', 'r', 6, 5], ['XXX/X..', 'y', 4, 0], ['.X/XX', 'b', 4, 6]], mao: [['XX/XX', 'g']], alvo: [6, 3], fala: 'Agora feche duas de uma vez.', feito: 'Duas juntas valem em dobro.' },
    { meta: 200, pecas: [['XXX', 'r', 7, 0], ['XXX', 'g', 7, 5], ['XX', 'y', 6, 0], ['X', 'b', 6, 2], ['XX', 'b', 6, 5], ['X/X', 'g', 4, 1], ['XX', 'r', 5, 5]], mao: [['XX', 'b'], ['XX/XX', 'y'], ['X/X/X', 'r']], fala: 'Essa é a meta. Você tem três peças.', feito: 'Meta batida. Amanhã ela aumenta.' },
  ], ERROU = 'Aí não. Preste atenção.', PERDEU = 'Não deu. De novo.';

  // ================= estado =================
  let W = 0, H = 0, L = null, fundo, crt, blocos = {}, agora = 0, fila = [], ligou = -9, passo = 0, mao = [], fala = null, combo = 0, desde = 0, soma = 0, conta = null, some = null, quedas = null, entra = null, sai = null, pousou = null, faiscas = [], letreiros = [], pega = null, volta = null, livre = false, erros = 0, mexeu = 0, fim = false, brilho = 0, som = {};
  const toca = (n, ...a) => som[n] && som[n](...a), depois = (s, f) => fila.push({ em: agora + s, f }), diz = t => { fala = { texto: t, em: agora }; };

  function comeca() { agora = 0; fila = []; ligou = 0; passo = 0; fim = false; soma = 0; mao = []; fala = null; faiscas = []; letreiros = []; pega = volta = some = quedas = entra = sai = pousou = null; livre = false; limpaTab(); conta = null; toca('liga'); diz(PASSOS[0].fala); depois(.95, () => abre(0)); }
  // monta um exercício: as peças caem no lugar, uma depois da outra
  function abre(i) {
    passo = i; const p = PASSOS[i]; limpaTab(); entra = {}; quedas = sai = null; combo = desde = 0; erros = 0; conta = { fichas: 0, mult: 0, pontos: 0, em: -9 }; soma = 0; mao = []; if (!fala || fala.texto !== p.fala) diz(p.fala); [...p.pecas].sort((a, b) => b[2] - a[2]).forEach(([s, k, r, c], j) => { for (const q of bota(s, k, r, c)) entra[q] = agora + j * .07; depois(j * .07 + .24, () => toca('monta', j)); });
    const t = p.pecas.length * .07 + .34; depois(t, () => { entra = null; mao = p.mao.map(([s, k]) => ({ s, k, em: agora })); toca('chega'); livre = true; mexeu = agora; });
  }
  function acerta() { livre = false; const p = PASSOS[passo]; if (p.meta) diz(p.feito); depois(p.meta ? 2.6 : p.feito ? 1.5 : .9, () => { if (passo === PASSOS.length - 1) return termina(); sai = agora; toca('varre'); depois(.42, () => abre(passo + 1)); }); }
  function termina() { sai = agora; toca('varre'); depois(.5, () => { limpaTab(); sai = null; fim = true; brilho = agora; toca('fim'); }); }

  function jogou(i, r, c) {
    const p = mao[i]; mao[i] = null; const ks = bota(p.s, p.k, r, c); pousou = { ks, em: agora }; toca('solta', ks.length); livre = false; const q = PASSOS[passo]; if (q.alvo && (q.feito || fala.texto === ERROU)) diz(q.feito || q.fala); resolve(1);
  }
  function resolve(cadeia) {
    const l = cheias(tab), p = PASSOS[passo]; if (!l.length) {
      if (cadeia === 1) { desde++; if (desde >= 3) combo = 0; } if (p.meta) { if (soma >= p.meta) { brilho = agora; toca('meta'); return acerta(); } if (!mao.some(Boolean) || !mao.some(m => m && Array.from({ length: 64 }, (_, k) => cabe(m.s, k >> 3, k & 7)).some(Boolean))) { diz(PERDEU); toca('erro'); return depois(1.7, () => { sai = agora; toca('varre'); depois(.42, () => abre(passo)); }); } livre = true; return; } return acerta();
    }
    combo++; desde = 0; const v = valor(l, combo, cadeia), ordem = new Map(); l.forEach(q => q.forEach((k, j) => { if (!ordem.has(k) || ordem.get(k) > j) ordem.set(k, j); })); some = { em: agora + .2, ordem }; if (cadeia === 1) conta = { fichas: 0, mult: 0, pontos: 0, em: agora }; const antes = conta.pontos; conta.fichas = 0; conta.mult = 1; toca('cheia');
    const porVez = [...ordem.values()].reduce((a, j) => { a[j] = (a[j] || 0) + 1; return a; }, []); porVez.forEach((n, j) => depois(.2 + j * .045, () => { conta.fichas += n * 10; conta.em = agora; toca('estoura', j); for (const [k, o] of ordem) if (o === j) estilhaca(k); }));
    depois(.64, () => { for (const k of ordem.keys()) { tab[k] = null; dono[k] = 0; } some = null; const m = cai(); if (m.some(Boolean)) { quedas = { em: agora, m }; const d = Math.max(...m); depois(.11 * Math.sqrt(d) + .1, () => { quedas = null; toca('caiu', d); }); } });
    depois(.78, () => { conta.mult = v.mult; conta.emM = agora; if (v.mult > 1) toca('mult', v.mult); }); depois(v.mult > 1 ? 1.2 : 1.0, () => { conta.pontos = antes + v.pontos; conta.emP = agora; soma += v.pontos; toca('total'); }); depois(v.mult > 1 ? 1.65 : 1.45, () => resolve(cadeia + 1));
  }
  function estilhaca(k) { const x = L.bx + (k & 7) * L.c + L.c / 2, y = L.by + (k >> 3) * L.c + L.c / 2, cor = CO[tab[k]]; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + acaso(k, i) * 1.2, v = 26 + acaso(k, i, 2) * 46; faiscas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 26, cor: i % 3 ? cor : '#ffffff', em: agora, dura: .34 + acaso(k, i, 3) * .3, t: i % 2 ? 1 : 2 }); } letreiros.push({ x, y: y - 2, s: '+10', em: agora }); }

  // ================= a tela do monitor =================
  // espaço: o pedaço da tela que sobra entre os botões e a fala do Fred, em pontos do desenho
  function arruma(w, h, e0) {
    const mg = 4, e = { x: Math.max(e0.x, mg), y: e0.y, w: Math.min(e0.x + e0.w, w - mg) - Math.max(e0.x, mg), h: e0.h }; if (L && W === w && H === h && JSON.stringify(L.e) === JSON.stringify(e)) return; if (pega) larga(); W = w; H = h;
    // de cima pra baixo: treino ou meta, a conta, o tabuleiro e a mão. O que sobra de altura vai pra mão, que é onde o dedo pega
    const hc = 21, maos = (c, k) => Math.round(c * k) * 3 + 8, alto = (c, k) => 10 + 3 + hc + 4 + c * 8 + 8 + 6 + maos(c, k); let c = 26; for (; c > 7; c--) if (c * 8 + 8 <= e.w && alto(c, .5) <= e.h) break; let k = .5; while (k < .84 && alto(c, k + .04) <= e.h) k += .04;
    const b = c * 8 + 8, lt = Math.min(e.w, Math.max(b, 150)), y = e.y + Math.round((e.h - alto(c, k)) / 2), x = e.x + Math.round((e.w - lt) / 2), l = Math.floor((lt - 18) / 3); L = { e, c, b, mini: Math.round(c * k), n: c - (c > 15 ? 2 : 1), x: e.x + Math.round((e.w - b) / 2), y: y + 17 + hc, cab: [x, y, lt, 10], caixas: [0, 1, 2].map(i => [x + i * (l + 9), y + 13, l, hc]) };
    L.mao = [x, L.y + b + 6, lt, maos(c, k)]; L.bx = L.x + 4; L.by = L.y + 4; blocos = {}; pintaFundo(); fazVidro();
  }
  const caixa = (g, [x, y, w, h], cor, claro, escuro) => { R(g, x - 1, y - 1, w + 2, h + 2, '#050d10'); R(g, x, y, w, h, cor); R(g, x, y, w, 1, claro); R(g, x, y, 1, h, claro); R(g, x, y + h - 1, w, 1, escuro); R(g, x + w - 1, y, 1, h, escuro); };
  function pintaFundo() {
    let g;[fundo, g] = tela(W, H); for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) R(g, x, y, 8, 8, ((x + y) >> 3) & 1 ? '#0c1d22' : '#0f2429'); const { x, y, b, c, bx, by, n } = L; R(g, x - 1, y - 1, b + 2, b + 4, '#050d10'); R(g, x, y, b, b, '#17343b'); R(g, x, y, b, 1, '#3a6b75'); R(g, x, y, 1, b, '#2c5660'); R(g, x + b - 1, y, 1, b, '#0d2228'); R(g, x, y + b - 1, b, 1, '#0d2228'); R(g, x, y + b, b, 2, '#081519');
    for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) { const X = bx + q * c, Y = by + r * c; R(g, X, Y, n, n, '#1f424a'); R(g, X, Y, n, 1, '#142e34'); R(g, X, Y, 1, n, '#183840'); R(g, X, Y + n - 1, n, 1, '#295560'); }
  }
  // o vidro: cantos arredondados, linhas de varredura e a moldura bege do monitor
  function fazVidro() {
    let g;[crt, g] = tela(W, H); const im = g.createImageData(W, H), d = im.data, m = W < 170 ? 2 : 4, raio = 13; for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k += 4) { const a = Math.min(x, W - 1 - x) - m, b = Math.min(y, H - 1 - y) - m, dentro = a >= 0 && b >= 0 && !(a < raio && b < raio && Math.hypot(raio - a, raio - b) > raio); let c; if (!dentro) { const q = Math.min(x, y, W - 1 - x, H - 1 - y); c = a < -1 || b < -1 || q < m - 1 ? [188, 180, 156, 255] : [120, 113, 95, 255]; if (y < m && y < x && y < W - 1 - x) c = [222, 214, 192, 255]; if (y >= H - m) c = [140, 132, 112, 255]; if (a >= 0 && b >= 0) c = [60, 56, 46, 255]; } else { const r = Math.pow(Math.abs(x / W - .5) * 2, 4) + Math.pow(Math.abs(y / H - .5) * 2, 4); c = [2, 8, 10, Math.min(150, (y % 3 === 0 ? 26 : 0) + r * 70)]; } d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = c[3]; } g.putImageData(im, 0, 0);
  }
  // bloco em relevo com o brilho no canto, como no protótipo 1
  function bloco(k, n) { const q = k + n; if (blocos[q]) return blocos[q]; const [c, g] = tela(n, n), b = CO[k], e = n > 10 ? 2 : 1; R(g, 0, 0, n, n, mix(b, '#0a1014', .55)); R(g, 0, 0, n, n - 1, b); R(g, 0, 0, n, e, mix(b, '#ffffff', .42)); R(g, 0, 0, 1, n - 1, mix(b, '#ffffff', .28)); R(g, n - e, e, e, n - 1 - e, mix(b, '#141015', .34)); R(g, 1, n - 1 - e, n - 1, e, mix(b, '#141015', .34)); if (n > 8) { R(g, e + 1, e + 1, n > 13 ? 4 : 3, 1, '#ffffff', .85); R(g, e + 1, e + 2, n > 13 ? 2 : 1, 1, '#ffffff', .85); } else R(g, 1, 1, 1, 1, '#ffffff', .8); return blocos[q] = c; }
  const peca = (g, s, k, x, y, c, n) => { for (const [a, b] of forma(s)) g.drawImage(bloco(k, n), Math.round(x + b * c), Math.round(y + a * c)); };
  const vaga = i => { const [x, y, w, h] = L.mao, t = PASSOS[passo].mao.length, l = Math.floor((w - (t - 1) * 3) / t); return [x + i * (l + 3), y, l, h]; };
  const naMao = i => { const [, , w, h] = vaga(i); return Math.min(L.mini, ...PASSOS[passo].mao.map(([s]) => { const [a, b] = medida(s); return Math.min(Math.floor((w - 4) / b), Math.floor((h - 4) / a)); })); };
  const PATA = mapa(['.....kkk...kkk.....', '....kwwwk.kwwwk....', '..kkkwwwk.kwwwkkk..', '.kwwkwwwwkwwwwkwwk.', 'kwwwkwwwwkwwwwkwwwk', 'kwwwkwwwwkwwwwkwwwk', 'kwwwkwwwwkwwwwkwwwk', 'kwwwwwwwwwwwwwwwwwk', 'kswwwwwwwwwwwwwwwsk', 'kswwwwwwwwwwwwwwwsk', '.kswwwwwwwwwwwwwsk.', '.kkswwwwwwwwwwwskk.', '..kkswwwwwwwwwskk..', '...kswwwwwwwwwsk...', '...kswwwwwwwwwsk...', '...ksgwwwwwwwgsk...', '...kssgwwwwwgssk...', '...kgsggwwwggsgk...'], { k: '#1d1a1c', w: '#f4f0e6', s: '#d3cbbd', g: '#a9adb3' });

  function numeros(g) {
    const [x, y, w] = L.cab, p = PASSOS[passo]; if (p.meta && !fim) { escreve(g, 'META', x, y + 1, '#8fb0b6', true); escreve(g, String(p.meta), x + 27, y + 1, '#f4f0e6', true); const a = x + 49, l = w - 49, q = Math.min(1, soma / p.meta), pisca = agora - brilho < 1.6 && soma >= p.meta && Math.floor(agora * 8) % 2; R(g, a, y, l, 9, '#050d10'); R(g, a + 1, y + 1, l - 2, 7, '#0a171b'); R(g, a + 1, y + 1, Math.round((l - 2) * q), 7, pisca ? '#fff3cf' : '#ffc53d'); R(g, a + 1, y + 1, Math.round((l - 2) * q), 1, '#ffe39a'); }
    else { escreve(g, 'TREINO', x, y + 1, '#8fb0b6', true); for (let i = 0; i < PASSOS.length; i++) { const a = x + w - (PASSOS.length - i) * 11 + 2; R(g, a, y, 9, 9, '#050d10'); R(g, a + 1, y + 1, 7, 7, i < passo || fim ? '#34d399' : i === passo ? '#ffc53d' : '#1f424a'); } }
    const v = conta || { fichas: 0, mult: 0, pontos: 0 }, T = [['FICHAS', v.fichas, '#ffc53d', v.em], ['MULT', v.mult, '#ff6b57', v.emM], ['PONTOS', v.pontos, '#f4f0e6', v.emP]]; T.forEach(([n, q, cor, em], i) => {
      const [a, b, l, h] = L.caixas[i], on = q > 0, k = on ? cor : mix(cor, '#17343b', .62), salto = agora - em < .09 ? 1 : 0, t = on ? mix(cor, '#0a0d10', .80) : mix(cor, '#0a0d10', .72), gr = l >= 39; caixa(g, [a - salto, b - salto, l + salto * 2, h + salto * 2], salto ? mix(k, '#ffffff', .4) : k, mix(k, '#ffffff', .35), mix(k, '#0a0d10', .35)); escreve(g, n, a + l / 2, b + (gr ? 3 : 4), t, gr, 1, .5); escreve(g, String(q), a + l / 2, b + 12, t, true, 1, .5); if (i) escreve(g, i === 1 ? '×' : '=', a - 6, b + (h >> 1) - 2, '#f4f0e6');
    });
  }

  function onde(m, x, y) { // a casa mais perto de onde a peça está; no exercício guiado só vale o lugar certo
    const [a, b] = medida(m.s), p = PASSOS[passo], r = (y - L.by) / L.c, c = (x - L.bx) / L.c; if (p.alvo) return Math.hypot(r - p.alvo[0], c - p.alvo[1]) < 1.5 ? p.alvo : null; let melhor = null, d0 = 1.15; for (let i = 0; i <= N - a; i++) for (let j = 0; j <= N - b; j++) { const d = Math.hypot(r - i, c - j); if (d < d0 && cabe(m.s, i, j)) { d0 = d; melhor = [i, j]; } } return melhor;
  }
  function alvoAceso(g) { const p = PASSOS[passo]; if (!p.alvo || !livre || (pega && pega.cai)) return; const m = p.mao[0], a = .5 + .5 * Math.sin((agora - mexeu) * 5); for (const [r, c] of casas(m[0], ...p.alvo)) { const x = L.bx + c * L.c, y = L.by + r * L.c, n = L.n; R(g, x, y, n, n, CO[m[1]], .14 + a * .20); const k = mix(CO[m[1]], '#ffffff', .35); R(g, x, y, n, 1, k, .45 + a * .5); R(g, x, y + n - 1, n, 1, k, .45 + a * .5); R(g, x, y, 1, n, k, .45 + a * .5); R(g, x + n - 1, y, 1, n, k, .45 + a * .5); } }

  function tabuleiro(g) {
    const { bx, by, c, n } = L; g.save(); g.beginPath(); g.rect(bx - 2, by - 2, c * 8 + 3, c * 8 + 3); g.clip(); const acesas = new Set(); if (pega && pega.cai) { const t = tab.slice(); for (const [a, b] of casas(pega.m.s, ...pega.cai)) t[a * N + b] = pega.m.k; for (const l of cheias(t)) for (const k of l) acesas.add(k); }
    for (let k = 0; k < N * N; k++) { if (!tab[k]) continue; const r = k >> 3, q = k & 7; let x = bx + q * c, y = by + r * c; if (entra) { const t = (agora - entra[k]) / .24; if (t < 0) continue; if (t < 1) y -= (r + 3) * c * (1 - t * t); } if (quedas && quedas.m[k]) { const t = Math.min(1, (agora - quedas.em) / (.11 * Math.sqrt(quedas.m[k]))); y -= quedas.m[k] * c * (1 - t * t); } if (sai !== null) { const t = agora - sai - q * .02; if (t > 0) y += t * t * 1500; }
      if (some && some.ordem.has(k)) { const t = agora - some.em - some.ordem.get(k) * .045; if (t > .1) continue; if (t > 0) { const z = Math.round(n * (1 - t / .1) / 2) * 2; R(g, x + (n - z) / 2, y + (n - z) / 2, z, z, '#ffffff'); continue; } g.drawImage(bloco(tab[k], n), Math.round(x), Math.round(y)); R(g, x, y, n, n, '#ffffff', Math.floor((agora - some.em) * 22) % 2 ? .75 : .25); continue; }
      const caiu = pousou && pousou.ks.includes(k) ? agora - pousou.em : 9; if (caiu < .07) y += 1; g.drawImage(bloco(tab[k], n), Math.round(x), Math.round(y)); if (caiu < .12) R(g, x, y, n, n, '#ffffff', .45 * (1 - caiu / .12)); if (acesas.has(k)) R(g, x, y, n, n, '#ffffff', .22 + .16 * Math.sin(agora * 12)); }
    if (pega && pega.cai) for (const [a, b] of casas(pega.m.s, ...pega.cai)) { g.globalAlpha = .55; g.drawImage(bloco(pega.m.k, n), bx + b * c, by + a * c); g.globalAlpha = 1; } g.restore();
  }
  function maoDele(g) {
    if (fim) return; const p = PASSOS[passo]; for (let i = 0; i < p.mao.length; i++) { const [x, y, w, h] = vaga(i); R(g, x - 1, y - 1, w + 2, h + 2, '#050d10'); R(g, x, y, w, h, '#0b1a1e'); R(g, x, y, w, 1, '#2c5660'); R(g, x, y, 1, h, '#1d3f47'); R(g, x + w - 1, y, 1, h, '#17343b'); R(g, x, y + h - 1, w, 1, '#17343b'); const m = mao[i]; if (!m || (pega && pega.i === i) || (volta && volta.i === i)) continue; const [a, b] = medida(m.s), q = naMao(i), t = Math.min(1, (agora - m.em - i * .08) / .16); if (t <= 0) continue; const pula = livre && agora - mexeu > .6 && !pega && Math.floor((agora * 2.4 + i * .5) % 4) === 0 ? 1 : 0, X = x + (w - b * q) / 2, Y = y + (h - a * q) / 2 - pula + (1 - t) * 6; g.globalAlpha = t; peca(g, m.s, m.k, X, Y, q, q > 7 ? q - 1 : q); g.globalAlpha = 1; }
  }
  // a pata do Bob mostra o caminho até a pessoa pegar a peça
  function pata(g) {
    const p = PASSOS[passo]; if (!livre || pega || volta || !mao[0] || (passo && !erros && agora - mexeu < 5) || agora - mexeu < .5) return; const alvo = p.alvo || [6, 3], [x, y, w, h] = vaga(p.alvo ? 0 : 1), m = p.mao[p.alvo ? 0 : 1], [a, b] = medida(m[0]), t = (agora - mexeu - .5) % 2.5, x0 = x + w / 2, y0 = y + h / 2, x1 = L.bx + (alvo[1] + b / 2) * L.c, y1 = L.by + (alvo[0] + a / 2) * L.c, q = liso(.45, 1.45, t), X = entre(x0, x1, q), Y = entre(y0, y1, q) - Math.sin(q * Math.PI) * 8, v = Math.min(1, t / .15) * (1 - liso(1.95, 2.3, t)); if (v <= 0) return; if (t > .4 && t < 1.95) { g.globalAlpha = v * .8; peca(g, m[0], m[1], X - b * L.c / 2, Y - a * L.c / 2, L.c, L.n); } g.globalAlpha = v; g.drawImage(PATA, Math.round(X - 9), Math.round(Y + 1 + (t > .3 && t < 1.7 ? 0 : 2))); g.globalAlpha = 1;
  }

  // ================= dedo, mouse e teclado =================
  const naVaga = (x, y) => PASSOS[passo].mao.findIndex((_, i) => { const [a, b, w, h] = vaga(i); return mao[i] && x >= a - 3 && x <= a + w + 3 && y >= b - 4 && y <= b + h + 6; });
  function segura(i, x, y, dedo) { const m = mao[i], [a, b] = medida(m.s); pega = { i, m, dedo, w: b * L.c, h: a * L.c, cai: null, em: agora, q: naMao(i), x0: x, y0: y, andou: false }; const [vx, vy, vw, vh] = vaga(i); pega.x = vx + vw / 2 - pega.w / 2; pega.y = vy + vh / 2 - pega.h / 2; volta = null; mira(x, y); mexeu = agora; toca('pega'); }
  function mira(x, y) { if (Math.hypot(x - pega.x0, y - pega.y0) > L.c * .6) pega.andou = true; pega.ax = x - pega.w / 2; pega.ay = y - pega.h / 2 - (pega.dedo ? pega.h / 2 + L.c * .9 : 0); const antes = pega.cai && pega.cai.join(); pega.cai = pega.andou ? onde(pega.m, pega.ax, pega.ay) : null; if (pega.cai && pega.cai.join() !== antes) toca('passa'); }
  function baixa(x, y, dedo) { if (!livre || pega) return false; const i = naVaga(x, y); if (i < 0) return false; segura(i, x, y, dedo); return true; }
  function move(x, y) { if (pega && !pega.tecla) mira(x, y); }
  function solta() {
    if (!pega) return; const { i, m, cai: c } = pega, noTab = pega.ay + pega.h > L.by && pega.ay < L.by + 8 * L.c && pega.ax + pega.w > L.bx && pega.ax < L.bx + 8 * L.c; const p = pega; pega = null; mexeu = agora; if (c) return jogou(i, ...c); volta = { i, m, x: p.x, y: p.y, em: agora }; toca('volta'); depois(.2, () => { volta = null; }); if (!p.tecla && !p.andou) { erros++; return; } if (noTab && PASSOS[passo].alvo) { erros++; toca('erro'); diz(ERROU); const f = PASSOS[passo].fala, n = passo; depois(2.2, () => { if (passo === n && livre && fala.texto === ERROU) diz(f); }); }
  }
  const larga = () => { if (pega) { pega.cai = null; pega.ay = 9999; const p = pega; pega = null; volta = { i: p.i, m: p.m, x: p.x, y: p.y, em: agora }; depois(.2, () => { volta = null; }); } };
  function tecla(k) {
    const D = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[k]; if (!livre) return !!D; if (/^[1-3]$/.test(k) && mao[+k - 1]) { if (pega) larga(); volta = null; pegaTecla(+k - 1); return true; } if (D) { if (!pega) pegaTecla(mao.findIndex(Boolean)); else if (pega.tecla) { const [a, b] = medida(pega.m.s); pega.r = Math.max(0, Math.min(N - a, pega.r + D[0])); pega.c = Math.max(0, Math.min(N - b, pega.c + D[1])); naTecla(); } return true; }
    if ((k === 'Enter' || k === ' ') && pega && pega.tecla) { solta(); return true; } if (k === 'Escape' && pega) { larga(); return true; } return false;
  }
  function pegaTecla(i) { const m = mao[i], [a, b] = medida(m.s); pega = { i, m, tecla: true, r: Math.max(0, 5 - a), c: Math.floor((N - b) / 2), w: b * L.c, h: a * L.c }; naTecla(); pega.x = pega.ax; pega.y = pega.ay; mexeu = agora; toca('pega'); }
  function naTecla() { pega.ax = L.bx + pega.c * L.c; pega.ay = L.by + pega.r * L.c; const p = PASSOS[passo], a = p.alvo; pega.cai = a ? (a[0] === pega.r && a[1] === pega.c ? a : null) : cabe(pega.m.s, pega.r, pega.c) ? [pega.r, pega.c] : null; toca('passa'); }

  // ================= o quadro =================
  function pinta(g, dt) {
    agora += dt; for (let i = 0; i < 60; i++) { const k = fila.findIndex(q => q.em <= agora); if (k < 0) break; let m = k; fila.forEach((q, j) => { if (q.em <= agora && q.em < fila[m].em) m = j; }); const [q] = fila.splice(m, 1); q.f(); }
    const t = agora - ligou; R(g, 0, 0, W, H, '#071014'); if (t < .5) { const l = Math.round(72 * (1 - liso(.05, .4, t)) * Math.max(W / 152, H / 160)); if (l > 2) marca(g, Math.round(W / 2 - l / 2), Math.round(H / 2 - l / 2), l, '#8fd8c4'); }
    // a tela acende do meio pra fora
    const ab = liso(.3, .75, t); if (ab > 0) { const h2 = Math.round(H * ab / 2) * 2, y0 = (H - h2) / 2; g.save(); g.beginPath(); g.rect(0, y0, W, h2); g.clip(); g.drawImage(fundo, 0, 0); if (!fim) { numeros(g); maoDele(g); } if (!fim) alvoAceso(g); tabuleiro(g); if (fim) fecho(g);
      for (const f of faiscas) { const u = agora - f.em; R(g, f.x + f.vx * u, f.y + f.vy * u + 160 * u * u, f.t, f.t, f.cor, Math.max(0, 1 - u / f.dura)); } faiscas = faiscas.filter(f => agora - f.em < f.dura); for (const l of letreiros) { const u = (agora - l.em) / .6; escreve(g, l.s, l.x, l.y - u * 9, u < .7 ? '#fff3cf' : '#c9b88a', false, 1, .5); } letreiros = letreiros.filter(l => agora - l.em < .6);
      if (volta) { const u = liso(0, .2, agora - volta.em), [x, y, w, h] = vaga(volta.i), [a, b] = medida(volta.m.s), q = naMao(volta.i), c = Math.round(entre(L.c, q, u)); peca(g, volta.m.s, volta.m.k, entre(volta.x, x + (w - b * q) / 2, u), entre(volta.y, y + (h - a * q) / 2, u), c, Math.max(3, c - 1)); }
      if (pega) { const k = Math.min(1, dt * 30); pega.x += (pega.ax - pega.x) * k; pega.y += (pega.ay - pega.y) * k; const z = pega.q ? Math.round(entre(pega.q, L.c, liso(0, .11, agora - pega.em))) : L.c, X = pega.x + pega.w * (1 - z / L.c) / 2, Y = pega.y + pega.h * (1 - z / L.c) / 2 - (pega.tecla ? 2 : 0), n = Math.max(3, z - (L.c - L.n)); for (const [a, b] of forma(pega.m.s)) R(g, X + b * z + 2, Y + a * z + 3, n, n, '#02080a', .4); peca(g, pega.m.s, pega.m.k, X, Y, z, n); } pata(g); g.restore(); if (ab < 1) { R(g, 0, y0, W, 1, '#dffaf0', .8); R(g, 0, y0 + h2 - 1, W, 1, '#dffaf0', .8); } }
    g.globalAlpha = liso(.1, .6, t); g.drawImage(crt, 0, 0); g.globalAlpha = 1;
  }
  // o fecho: treino concluído
  function fecho(g) {
    const t = agora - brilho, { x, y, b, c } = L, m = x + b / 2, k = y + b / 2; luz(g, m, k - 14, Math.round(b * .42), '#34d399', .30); const l = Math.round(b * .26); marca(g, Math.round(m - l / 2), Math.round(k - 14 - l / 2 - (t < .12 ? 2 : 0)), l, '#f4f0e6'); escreve(g, 'TREINO', m, k + l / 2 - 4, '#ffc53d', true, 1, .5); escreve(g, 'CONCLUÍDO', m, k + l / 2 + 8, '#f4f0e6', true, 1, .5); for (let i = 0; i < 26; i++) { const u = (t * .5 + i * .137) % 1.4, a = acaso(i, 3) * b; if (u < 1 && t < 6) R(g, x + a + Math.sin(u * 6 + i) * 3, y + 5 + u * (b - 12), 2, 2, Object.values(CO)[i % 4], 1 - u); }
  }
  return { arruma, comeca, pinta, baixa, move, solta, larga, tecla, sons: s => { som = s; }, get fala() { return fala; }, get agora() { return agora; }, get fim() { return fim; }, get livre() { return livre; }, get segurando() { return !!pega; }, emCima: (x, y) => livre && !!L && naVaga(x, y) >= 0, get lugar() { return L; }, _: { PASSOS, forma, cabe, bota, cheias, valor, cai, abre, limpaTab, get tab() { return tab; }, get mao() { return mao; }, get soma() { return soma; }, get passo() { return passo; } } };
})();
