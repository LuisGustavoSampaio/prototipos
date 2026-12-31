// Os desenhos que o menu e a Oficina do Bob dividem: ícones, o bloquinho herói, a patinha, o Bob de perto e as ferramentas de pintar camadas.
(function (root) {
  'use strict';
  const T = root.Tinta, { R, folha, papel, xy } = T, K = '#061113';
  const svg = (linhas, cores, u = 2, cls = '') => { const w = Math.max(...linhas.map(l => l.length)); let r = ''; linhas.forEach((l, y) => { for (let x = 0; x < l.length;) { const c = l[x]; let n = 1; while (l[x + n] === c) n++; if (cores[c]) r += '<rect x="' + x + '" y="' + y + '" width="' + n + '" height="1" fill="' + cores[c] + '"/>'; x += n; } }); return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 ' + w + ' ' + linhas.length + '" width="' + w * u + '" height="' + linhas.length * u + '" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>'; };
  const prontas = new Map(), uma = (k, f) => { if (!prontas.has(k)) prontas.set(k, f()); return prontas.get(k); };
  // linhas de letras viram um canvas de 1 pixel por letra
  function deLinhas(linhas, cores, chave) { const faz = () => { const w = Math.max(...linhas.map(l => l.length)), F = folha(w, linhas.length), a = papel(F.g); T.letras(0, 0, linhas, cores); papel(a); return F; }; return chave ? uma(chave, faz) : faz(); }
  // um desenho em SVG do jogo (relíquia, item, broche, peça) vira uma folha, no pixel dele
  const numeros = 'x="(-?\\d+)" y="(-?\\d+)" width="(\\d+)" height="(\\d+)" fill="([^"]+)"';
  const deSvg = (chave, s) => uma('svg-' + chave, () => {
    const [, w, h] = /viewBox="0 0 (\d+) (\d+)"/.exec(s), F = folha(+w, +h), g = F.g; let m; const r = new RegExp('<rect ' + numeros, 'g'), p = /<path fill="([^"]+)" d="([^"]+)"/g; while ((m = r.exec(s))) { g.fillStyle = m[5]; g.fillRect(+m[1], +m[2], +m[3], +m[4]); }
    while ((m = p.exec(s))) { g.fillStyle = m[1]; for (const q of m[2].matchAll(/M(-?\d+) (-?\d+)h(\d+)/g)) g.fillRect(+q[1], +q[2], +q[3], 1); } return F;
  });
  // pinta por cima só do que já existe na folha
  function tinge(F, c, forca) { const g = F.g; g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = forca; g.fillStyle = c; g.setTransform(1, 0, 0, 1, 0, 0); g.fillRect(0, 0, F.w, F.h); g.restore(); return F; }
  const silhueta = (F, c) => { const S = folha(F.w, F.h); S.g.drawImage(F.c, 0, 0); return tinge(S, c, 1); };

  // ---------- Ícones ----------
  const W = '#f4f0e6', S = '#8fb0ad', C = { k: K, w: W, s: S, r: '#ff6b57', R: '#b83b2e', o: '#ffb3a3', y: '#ffc53d', Y: '#c98a1c', l: '#fff1b8', g: '#34d399', G: '#1f8f63', h: '#a7f3d0', b: '#4fb3ff', B: '#2b6fb0', u: '#a9dcff', d: '#c9852a', D: '#7a4a2a' };
  const quadro = (() => { const b = (x, y, m, l, s) => [[x, y, 7, 7, K], [x + 1, y + 1, 5, 5, m], [x + 1, y + 1, 5, 1, l], [x + 1, y + 1, 1, 5, l], [x + 1, y + 5, 5, 1, s], [x + 5, y + 1, 1, 5, s]], l = [...b(0, 0, '#ff6b57', '#ffb3a3', '#b83b2e'), ...b(7, 0, '#ffc53d', '#fff1b8', '#c98a1c'), ...b(0, 7, '#34d399', '#a7f3d0', '#1f8f63'), [7, 7, 7, 7, K], [8, 8, 5, 5, '#0e2226'], [10, 9, 2, 1, S], [11, 10, 1, 1, S], [10, 11, 1, 1, S]]; return '<svg viewBox="0 0 14 14" width="28" height="28" shape-rendering="crispEdges" aria-hidden="true">' + l.map(([x, y, w, h, c]) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>').join('') + '</svg>'; })();
  const Icones = {
    engrenagem: (u = 1.6) => svg(['......www......', '......www......', '..ww.wwwww.ww..', '..wwwwwwwwwww..', '...wwwwwwwww...', '..wwww...wwww..', 'wwwww.....wwwww', 'wwwww.....wwwww', 'wwwww.....wwwww', '..wwww...wwww..', '...wwwwwwwww...', '..wwwwwwwwwww..', '..ww.wwwww.ww..', '......www......', '......www......'], { w: W }, u),
    colecao: () => quadro,
    nova: (u = 2) => svg(['.kk.........', 'kwwk........', 'kwskkkkkk...', 'kwsorrrrrkk.', 'kwsorrrrrrrk', 'kwsrrrrrrRk.', 'kwsrrrRRRk..', 'kwskkkkkk...', 'kwsk........', 'kwsk........', 'kwsk........', 'kwsk........', 'kwskk.......', 'kDDDDk......', '.kkkk.......'], C, u),
    numeros: (u = 2) => svg(['.....kkkkk....', '.....klyyk....', '.....kyyYk....', 'kkkkkkkkkk....', 'kuuubkhggk....', 'kubbBkggGk....', 'kkkkkkkkkkkkkk', 'korrrkuubbkhgk', 'krrRRkbbBBkgGk', 'kkkkkkkkkkkkkk'], C, u),
    volta: (u = 2) => svg(['.....ww....', '....www....', '...www.....', '..wwwwwwwww', '.wwwwwwwwww', '..wwwwwwwww', '...www.....', '....www....', '.....ww....'], { w: W }, u),
    fechar: (u = 2) => svg(['ww.....ww', 'www...www', '.www.www.', '..wwwww..', '...www...', '..wwwww..', '.www.www.', 'www...www', 'ww.....ww'], { w: W }, u),
    aula: (u = 2) => svg(['..kkkkkkkk..', '.kwwwwwwwwk.', '.kwwkkkkwwk.', '.kwkwwwwkwk.', '.kwwwwwkwwk.', '.kwwwwkwwwk.', '.kwwwwkwwwk.', '.kwwwwwwwwk.', '.kwwwwkwwwk.', '.kwwwwwwwwk.', '..kkkkkkkk..'], C, u),
  };

  // ---------- O herói: o bloquinho amarelo do mapa ----------
  // No letreiro ele é a cedilha. modo: '' | 'pisca' | 'susto' | 'feliz'
  const HEROI = ['.kkkkkkkkk.', 'kaaaaaaaaok', 'kayyyyyyyok', 'kayeyyyeyok', 'kayeyyyeyok', 'kayeyyyeyok', 'kayyyyyyyok', 'kalyyyyylok', 'kooooooooOk', '.kkkkkkkkk.'], HC = { k: '#2a1524', a: '#fffb9e', y: '#ffd236', l: '#ffae58', o: '#f59a1c', O: '#ce5b14', e: '#342031' };
  const MODOS = { '': {}, pisca: { 3: 'kayyyyyyyok', 4: 'kayyyyyyyok' }, susto: { 2: 'kayeyyyeyok', 6: 'kayyyeyyyok' }, feliz: { 3: 'kayyyyyyyok', 4: 'kayeeyeeyok', 5: 'kayyyyyyyok', 6: 'kayyeeeyyok' } };
  const heroi = modo => { const m = MODOS[modo] || {}; return deLinhas(HEROI.map((l, y) => m[y] || l), HC, 'heroi-' + modo); };
  // a patinha do tutorial, que mostra como se arrasta
  const pata = () => deLinhas(['.....kkk...kkk.....', '....kwwwk.kwwwk....', '..kkkwwwk.kwwwkkk..', '.kwwkwwwwkwwwwkwwk.', 'kwwwkwwwwkwwwwkwwwk', 'kwwwkwwwwkwwwwkwwwk', 'kwwwkwwwwkwwwwkwwwk', 'kwwwwwwwwwwwwwwwwwk', 'kswwwwwwwwwwwwwwwsk', 'kswwwwwwwwwwwwwwwsk', '.kswwwwwwwwwwwwwsk.', '.kkswwwwwwwwwwwskk.', '..kkswwwwwwwwwskk..', '...kswwwwwwwwwsk...', '...kswwwwwwwwwsk...', '...ksgwwwwwwwgsk...', '...kssgwwwwwgssk...', '...kgsggwwwggsgk...'], { k: '#1d1a1c', w: '#f4f0e6', s: '#d3cbbd', g: '#a9adb3' }, 'pata');

  // ---------- O Bob de perto ----------
  // O mesmo desenho de 32 × 32 do jogo, triplicado com a regra que arredonda os degraus, em vez de quadradões, e com riscos de pelo
  const gradeDoBob = cara => { const g = Array.from({ length: 32 }, () => new Array(32).fill('')), re = /x="(\d+)" y="(\d+)" width="(\d+)" height="1" fill="([^"]+)"/g, s = root.Bob.svg(cara); let m; while ((m = re.exec(s))) for (let i = 0; i < +m[3]; i++) g[+m[2]][+m[1] + i] = m[4]; return g; };
  function triplica(g) {
    const h = g.length, w = g[0].length, o = Array.from({ length: h * 3 }, () => new Array(w * 3).fill('')), q = (x, y) => (y < 0 || x < 0 || y >= h || x >= w ? '' : g[y][x]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [a, b, c, d, e, f, i, j, k] = [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].map(([m, n]) => q(x + m, y + n)), s = [d === b && b !== f && d !== j, b === f && b !== d && f !== j, d === j && d !== b && j !== f, j === f && d !== j && b !== f];
      const r = [s[0] ? d : e, (s[0] && e !== c) || (s[1] && e !== a) ? b : e, s[1] ? f : e, (s[0] && e !== i) || (s[2] && e !== a) ? d : e, e, (s[1] && e !== k) || (s[3] && e !== c) ? f : e, s[2] ? d : e, (s[2] && e !== k) || (s[3] && e !== i) ? j : e, s[3] ? f : e]; for (let n = 0; n < 9; n++) o[y * 3 + Math.floor(n / 3)][x * 3 + n % 3] = r[n]; }
    return o;
  }
  const PELO = { '#f4f0e6': ['#e4dccd', '#ffffff'], '#d6a77c': ['#c79468', '#e6bd94'], '#ecd9bf': ['#dcc5a6', '#fbeedb'], '#5d626b': ['#4b5059', '#747a84'], '#a9adb3': ['#8f949c', '#c6c9ce'], '#3c4048': ['#2f323a', '#4e535d'], '#d3cbbd': ['#c2b8a8', '#e4ddd0'], '#a8764f': ['#96663f', '#bd8a61'] };
  function peluda(g, semente) {
    const h = g.length, w = g[0].length, F = folha(w, h), a = papel(F.g), D = T.dado(semente || 5), m = w / 2, igual = (x, y, c) => x >= 0 && y >= 0 && x < w && y < h && g[y][x] === c; g.forEach((l, y) => { for (let x = 0; x < w;) { const c = l[x]; let n = 1; while (x + n < w && l[x + n] === c) n++; if (c) xy(x, y, n, 1, c); x += n; } });
    for (let i = 0; i < w * h * .05; i++) { const x = D.rola(1, w - 2), y = D.rola(1, h - 6), c = g[y][x], p = PELO[c]; if (!p) continue; const n = D.rola(2, 5), t = p[D() < .62 ? 0 : 1], k = (x - m) / m * .5; let ok = true; for (let j = -1; j <= n; j++) if (!igual(R(x + k * j), y + j, c) || !igual(R(x + k * j) - 1, y + j, c) || !igual(R(x + k * j) + 1, y + j, c)) ok = false; if (ok) for (let j = 0; j < n; j++) xy(x + k * j, y + j, 1, 1, t); } papel(a); return F;
  }

  // ---------- Nuvens e degradês ----------
  function nuvem(w, D, cores) {   // cores: [sombra, meio, luz]
    const h = R(w * .42) + 6, F = folha(w + 4, h + 2), a = papel(F.g), n = Math.max(3, R(w / 11)), l = []; for (let i = 0; i < n; i++) { const f = i / (n - 1), r = Math.max(3, R((h * .3 + h * .26 * Math.sin(f * Math.PI)) * (.8 + D() * .35))); l.push([R(2 + r + f * (w - 2 * r)), h - R(r * .72) - 1, r]); }
    for (const [x, y, r] of l) T.oval(x, y + 1, r, R(r * .74), cores[0]); for (const [x, y, r] of l) T.oval(x, y - 1, r - 1, Math.max(1, R(r * .6)), cores[1]); for (const [x, y, r] of l) T.oval(x - R(r * .16), y - R(r * .3), Math.max(1, R(r * .62)), Math.max(1, R(r * .3)), cores[2]);
    F.g.clearRect(0, h - 1, w + 4, 4); xy(6, h - 2, w - 9, 1, cores[0]); papel(a); return F;
  }
  // poucas cores, com os degraus misturados em xadrez fino. faixas: [[0 a 1, cor]]. luz(x, y): quanto somar na posição
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  function degrade(F, x0, y0, w, h, faixas, n, luz) {
    const cores = Array.from({ length: n + 1 }, (_, i) => T.numero(T.escala(i / n, faixas))), im = F.g.createImageData(w, h), px = new Uint32Array(im.data.buffer);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = Math.max(0, Math.min(.9999, y / h + (luz ? luz(x, y) : 0))) * n, i = Math.floor(f); px[y * w + x] = cores[f - i > BAYER[(y & 3) * 4 + (x & 3)] ? i + 1 : i]; } F.g.putImageData(im, x0, y0);
  }
  root.MenuArte = { K, svg, uma, deLinhas, deSvg, tinge, silhueta, Icones, heroi, pata, gradeDoBob, triplica, peluda, nuvem, degrade, BAYER };
})(typeof globalThis !== 'undefined' ? globalThis : this);
