// A demonstração: um tabuleirinho que mostra uma peça fazendo o que ela faz, e a linha que isso fecha. As regras são as de verdade (materiais.js):
// se uma delas mudar, a demonstração muda junto. Com movimento reduzido, fica parada no resultado.
//
//   prepara(canvas, forma, material)   devolve { dura, desenha(t), inicio(), fim() }: uma cena pronta pra ser tocada naquele canvas
//   roda([cenas], aoTrocar)            toca uma depois da outra, em volta. aoTrocar(i) avisa qual começou. Devolve quem para
//   ajusta(canvas, largura)            o maior tamanho que cabe, em pixels inteiros da tela
(function (root) {
  'use strict';
  const Mat = root.Materiais, C = root.Core, N = 8, ALTO = 6, T = 9, PASSO = T + 1, FUNDO = '#0d2023', CASA = '#1a3a3f', LARGO = N * PASSO + 1, ALTURA = ALTO * PASSO + 1, CINZA = 9, PEDRA = 8, MEU = 0;
  const CORES = { [MEU]: ['#f1e6cc', '#fffaf0', '#b9a986'], [CINZA]: ['#6f8583', '#93a9a6', '#4d605e'], [PEDRA]: ['#9db8c9', '#c7dbe6', '#6f8796'] };

  // Monta o tabuleiro em volta da peça: o buraco tem sempre o tamanho exato do que o material vai fazer, então a linha fecha
  function cena(s, m) {
    const d = C.DIMS[s], cel = C.CELLS[s], S = { n: N, board: new Array(64).fill(-1), pid: new Array(64).fill(0), mat: new Array(64).fill(0), nextPid: 50 }, poe = (r, c, v = CINZA) => { const k = r * N + c; if (r < 0 || S.board[k] !== -1) return; S.board[k] = v; S.pid[k] = 100 + k; }, foto = () => ({ b: S.board.slice(), m: S.mat.slice() }), cheias = () => Array.from({ length: N }, (_, r) => r).filter(r => S.board.slice(r * N, r * N + N).every(v => v !== -1));
    let r0 = N - ALTO, c0 = 0; const minhas = () => cel.map(([a, b]) => (r0 + a) * N + c0 + b);
    if (m === 'areia') {   // o fundo é torto: cada coluna tem a altura que falta
      c0 = Math.floor((N - d.w) / 2); for (let c = 0; c < N; c++) { const meus = cel.filter(([, x]) => x + c0 === c).length; for (let q = 0; q < 3 - meus; q++) poe(N - 1 - q, c); }
    } else if (m === 'espelho') {   // o mesmo buraco dos dois lados
      r0 = N - d.h; const furo = new Set([...minhas(), ...Mat.reflete(N, minhas())]); for (let r = r0; r < N; r++) for (let c = 0; c < N; c++) if (!furo.has(r * N + c)) poe(r, c);
    } else {   // a planta sobe por dentro e fecha a fileira lá de cima
      c0 = Math.max(1, Math.floor((5 - d.w) / 2)); r0 = N - d.h; const [pr, pc] = Mat.pontaDe(C.SHAPES[s]), alvo = r0 + pr - Mat.CRESCE; for (let c = 0; c < N; c++) if (c !== c0 + pc) poe(alvo, c); for (let r = alvo; r < N; r++) { poe(r, 0); poe(r, N - 1); }
    }
    const ks = minhas(), antes = foto(); for (const k of ks) { S.board[k] = MEU; S.pid[k] = 50; } S.nextPid = 60; Mat.poe(S, ks, m); const encaixe = foto(), X = Mat.pousa(S, ks, { m, c: MEU }), depois = foto(), cresce = [], soltas = [];
    // cada peça que chega faz a planta crescer mais uma vez
    if (m === 'semente') for (let q = 0; q < Mat.CRESCE; q++) { if (q) { const col = N - 1 - q, r = [...Array(N).keys()].reverse().find(r => S.board[r * N + col] === -1); poe(r, col, PEDRA); soltas.push(r * N + col); } Mat.cresce(S); cresce.push(foto()); }
    return { ks, antes, encaixe, X, depois, cresce, soltas, cheias: cheias() };
  }

  function bloco(g, x, y, v, mat, m) {
    const [c, l, e] = CORES[v] || CORES[MEU]; g.fillStyle = c; g.fillRect(x, y, T, T); g.fillStyle = l; g.fillRect(x, y, T, 1); if (mat !== Mat.AREIA) g.fillRect(x, y, 1, T); g.fillStyle = e; g.fillRect(x, y + T - 1, T, 1); if (mat !== Mat.AREIA) g.fillRect(x + T - 1, y, 1, T);
    if (mat === Mat.AREIA) { g.fillStyle = '#8f7b52'; for (const [a, b] of [[2, 2], [6, 3], [4, 5], [1, 6], [7, 6]]) g.fillRect(x + a, y + b, 1, 1); }
    if (m === 'espelho' && v === MEU) { g.fillStyle = '#5fa9c9'; for (let q = 0; q < 5; q++) g.fillRect(x + 6 - q, y + 2 + q, 1, 1); }
    if (mat >= Mat.CAULE && v === MEU) { g.fillStyle = '#3f9b2a'; g.fillRect(x + 4, y, 1, T); if (mat < Mat.FLOR) g.fillRect(x + 5, y + 4, 2, 1); }
  }
  function broto(g, x, y, falta) { g.fillStyle = '#2f7d22'; g.fillRect(x + 4, y - 3, 1, 3); if (!falta) { g.fillStyle = '#ff8fc4'; g.fillRect(x + 3, y - 6, 3, 3); g.fillStyle = '#ffd23f'; g.fillRect(x + 4, y - 5, 1, 1); return; } g.fillStyle = '#7ddc3c'; g.fillRect(x + 2, y - 4, 2, 1); g.fillRect(x + 5, y - 4, 2, 1); if (falta > 2) g.fillRect(x + 4, y - 5, 1, 1); }
  // onde a planta ainda vai chegar: só o contorno, mais fraco quanto mais longe. O bloco que já nasceu é cheio, então os dois não se confundem
  function vaga(g, x, y, longe) { g.fillStyle = '#a8e860'; g.globalAlpha = longe > 1 ? .42 : .85; g.fillRect(x, y, T, 1); g.fillRect(x, y + T - 1, T, 1); g.fillRect(x, y + 1, 1, T - 2); g.fillRect(x + T - 1, y + 1, 1, T - 2); g.globalAlpha = 1; }

  const CHEGA = 560;   // a peça desce e encaixa
  function prepara(cv, s, m) {
    const g = cv.getContext('2d'), Q = cena(s, m), y0 = N - ALTO; cv.width = LARGO; cv.height = ALTURA; const xy = k => [1 + (k % N) * PASSO, 1 + (((k / N) | 0) - y0) * PASSO], fila = r => [1, 1 + (r - y0) * PASSO];
    const fundo = () => { g.fillStyle = FUNDO; g.fillRect(0, 0, LARGO, ALTURA); g.fillStyle = CASA; for (let r = 0; r < ALTO; r++) for (let c = 0; c < N; c++) g.fillRect(1 + c * PASSO, 1 + r * PASSO, T, T); };
    const pinta = (f, o = {}) => { f.b.forEach((v, k) => { if (v < 0 || (o.menos && o.menos.has(k))) return; const [x, y] = xy(k); if (y < -T) return; bloco(g, x, y + (o.dy ? o.dy(k) : 0), v, f.m[k], m); }); if (m === 'semente' && !o.semBroto) f.m.forEach((v, k) => { if (v < Mat.FLOR || f.b[k] < 0 || (o.menos && o.menos.has(k))) return; const [x, y] = xy(k); broto(g, x, y, Mat.faltaCrescer(v)); }); };
    const peca = (dy, a) => { g.globalAlpha = a; for (const k of Q.ks) { const [x, y] = xy(k); bloco(g, x, y + dy, MEU, Q.encaixe.m[k], m); } if (m === 'semente') { const p = Q.ks.find(k => Q.encaixe.m[k] >= Mat.FLOR), [x, y] = xy(p); broto(g, x, y + dy, Mat.CRESCE); } g.globalAlpha = 1; };
    const brilho = (ks, a) => { g.fillStyle = 'rgba(255,255,255,' + a + ')'; for (const k of ks) { const [x, y] = xy(k); g.fillRect(x, y, T, T); } };
    // as fileiras cheias acendem e somem. q: tempo desde que fecharam
    const linhas = (f, q) => { if (q < 0 || !Q.cheias.length) return pinta(f); const some = new Set(q < 200 ? [] : Q.cheias.flatMap(r => Array.from({ length: N }, (_, c) => r * N + c))); pinta(f, { menos: some }); for (const r of Q.cheias) { const [x, y] = fila(r); if (q < 200) { g.fillStyle = 'rgba(255,255,255,' + (q < 90 ? .9 : .55) + ')'; g.fillRect(x, y, N * PASSO - 1, T); } else if (q < 620) { g.fillStyle = q < 400 ? '#ffffff' : '#93a9a6'; for (let c = 0; c < N; c++) { const v = (q - 200) / 1000, a = (c - 3.5) * 9 + (c % 2 ? 4 : -4); g.fillRect(Math.round(x + c * PASSO + 4 + a * v), Math.round(y + 3 - 34 * v + 130 * v * v + (c % 3) * 2), 2, 2); } } } };
    const queda = new Map(Q.X.andou.map((a, i) => [a.k, { d: a.d * PASSO, t: i * 45, ms: 90 + 60 * Math.sqrt(a.d) }])), fimQueda = Math.max(0, ...[...queda.values()].map(a => a.t + a.ms)), copia = new Set(Q.X.reflexo);
    // semente: quando cada bloco nasce. O primeiro logo depois de encaixar; os outros, quando a peça de pedra chega no chão
    const NASCE = [170, 960, 1680], CAI = 200, fecha = m === 'areia' ? fimQueda + 170 : m === 'espelho' ? 520 : NASCE[Mat.CRESCE - 1] + 330, dura = CHEGA + fecha + (m === 'semente' ? 1000 : 900);
    function desenha(t) {
      fundo(); if (t < CHEGA) { pinta(Q.antes); const k = Math.min(1, t / 380), dy = Math.round((1 - k) * (1 - k) * -16) - (t < 430 ? 3 : 0); return peca(dy, .5 + .5 * k); }
      const q = t - CHEGA;
      if (m === 'areia') { if (q < fimQueda) return pinta(Q.depois, { dy: k => { const a = queda.get(k); if (!a) return 0; const z = Math.max(0, Math.min(1, (q - a.t) / a.ms)); return Math.round(-a.d * (1 - z * z)); } }); return linhas(Q.depois, q - fecha); }
      if (m === 'espelho') { if (q >= fecha) return linhas(Q.depois, q - fecha); pinta(Q.depois, { menos: q < 130 ? copia : null }); if (q < 210) { g.fillStyle = 'rgba(207,238,255,' + (q < 105 ? .95 : .5) + ')'; g.fillRect(LARGO >> 1, 0, 1, ALTURA); } if (q >= 130 && q < 270) brilho(copia, .75); return; }
      const i = NASCE.filter(x => q >= x).length - 1, f = i < 0 ? Q.encaixe : Q.cresce[i]; if (q >= fecha) return linhas(Q.cresce[Q.cresce.length - 1], q - fecha);
      // com o contorno em cima, o broto só atrapalharia
      const p = f.m.findIndex(v => v >= Mat.FLOR); pinta(f, { semBroto: i >= 0 && Mat.cresceAinda(f.m[p]) }); if (i >= 0) { for (let j = 1; j <= Mat.faltaCrescer(f.m[p]); j++) { const [x, y] = xy(p - j * N); vaga(g, x, y, j); } if (q - NASCE[i] < 130) brilho([p], .8); }
      const cai = NASCE.findIndex((x, j) => j && q >= x - CAI && q < x); if (cai > 0) { const k = Q.soltas[cai - 1], [x, y] = xy(k), z = (q - (NASCE[cai] - CAI)) / CAI; bloco(g, x, Math.round(y - (1 - z * z) * 44), PEDRA, 0, m); }
    }
    return { cv, dura, desenha, inicio: () => { fundo(); pinta(Q.antes); peca(-3, .55); }, fim: () => { fundo(); pinta(Q.cresce.length ? Q.cresce[Q.cresce.length - 1] : Q.depois); } };
  }
  // quando a vez de uma acaba, o canvas dela já fica pronto pra próxima peça que ele vai mostrar
  function roda(l, aoTrocar = () => {}) {
    let vivo = true, i = 0, t0 = 0; const quadro = agora => { if (!vivo) return; const P = l[i]; if (!P.cv.isConnected) return; if (!t0) { t0 = agora; aoTrocar(i); } const t = agora - t0; if (t >= P.dura) { for (let j = 1; j <= l.length; j++) { const Q = l[(i + j) % l.length]; if (Q.cv === P.cv) { Q.inicio(); break; } } i = (i + 1) % l.length; t0 = 0; } else P.desenha(t); requestAnimationFrame(quadro); };
    requestAnimationFrame(quadro); return () => { vivo = false; };
  }
  // em pixels inteiros da tela: 3 num celular de 3×, 1,5 num de 2×. Assim nenhum ponto do desenho sai mais gordo que o vizinho
  function ajusta(cv, larg, alto = 1e4) { const d = root.devicePixelRatio || 1, u = Math.max(1, Math.floor(Math.min(larg / LARGO, alto / ALTURA) * d)) / d; cv.style.width = LARGO * u + 'px'; cv.style.height = ALTURA * u + 'px'; return u; }
  // a de sempre: uma peça só, num canvas que já tem tamanho
  function toca(cv, s, m, parado) { const P = prepara(cv, s, m); if (parado) { P.fim(); return () => {}; } return roda([P]); }
  root.CaixaDemo = { prepara, roda, ajusta, toca, cena, LARGO, ALTURA };
})(typeof globalThis !== 'undefined' ? globalThis : this);
