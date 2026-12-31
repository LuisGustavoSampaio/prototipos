// As ferramentas de desenho do mapa: formas simples em pixels da arte, em canvas pequenos que a tela amplia sem borrar.
// Metade veio da prévia "Vale das Peças" (oval, chanfro, ladrilho), metade do jogo (o bloco do tabuleiro).
// Tudo sai no papel da vez: chame papel(ctx) antes de desenhar.
(function (root) {
  'use strict';
  const LINHA = '#061113', AMARELO = '#ffc53d', VERDE = '#34d399';
  const CORES = ['#ff6b57', '#ffc53d', '#34d399', '#4fb3ff', '#b48cff'];   // as mesmas do tabuleiro
  const R = Math.round, entre = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), entra = f => { f = entre(f); return f * f * (3 - 2 * f); }, vai = (a, b, k) => a + (b - a) * k;

  // ---------- Cores ----------
  const memo = new Map();
  function mix(a, b, t) {
    t = R(entre(t) * 100) / 100; const k = a + b + t; let v = memo.get(k);
    if (!v) { const A = parseInt(a.slice(1, 7), 16), B = parseInt(b.slice(1, 7), 16), f = s => R(((A >> s) & 255) + (((B >> s) & 255) - ((A >> s) & 255)) * t) << s; v = '#' + (f(16) | f(8) | f(0)).toString(16).padStart(6, '0'); memo.set(k, v); }
    return v;
  }
  const claro = (c, t) => mix(c, '#ffffff', t), escuro = (c, t) => mix(c, '#000000', t);
  // cor de uma altura, numa escala [[altura, cor], ...]
  function escala(y, cores) { let i = 1; while (i < cores.length - 1 && y > cores[i][0]) i++; return mix(cores[i - 1][1], cores[i][1], (y - cores[i - 1][0]) / (cores[i][0] - cores[i - 1][0])); }
  const numero = c => { const v = parseInt(c.slice(1, 7), 16); return ((v & 255) << 16 | v & 0xff00 | v >> 16 | 0xff000000) >>> 0; };   // pra escrever direto na memória da imagem

  // ---------- Papel e formas ----------
  let g = null; const papel = ctx => { const antes = g; g = ctx; return antes; };
  // mole: a folha fica na memória comum, e não na placa de vídeo. É o jeito de quem desenha milhares de coisinhas numa folha só: cada uma sai na hora, em vez de
  // todas esperarem numa fila que trava a tela no fim
  function folha(w, h, c, mole) { c = c || document.createElement('canvas'); c.width = Math.max(1, R(w)); c.height = Math.max(1, R(h)); const x = c.getContext('2d', mole ? { willReadFrequently: true } : undefined); x.imageSmoothingEnabled = false; return { c, g: x, w: c.width, h: c.height }; }
  const xy = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), R(w), R(h)); };
  const ponto = (x, y, c) => xy(x, y, 1, 1, c);
  function oval(x, y, rx, ry, c) { for (let i = -ry; i <= ry; i++) { const a = R(rx * Math.sqrt(Math.max(0, 1 - i * i / ((ry + .5) ** 2)))); xy(x - a, y + i, 2 * a + 1, 1, c); } }
  // retângulo com os cantos cortados
  function chanfro(x, y, w, h, r, c) { xy(x + r, y, w - 2 * r, h, c); xy(x, y + r, w, h - 2 * r, c); for (let i = 1; i < r; i++) { xy(x + r - i, y + i, w - 2 * r + i * 2, 1, c); xy(x + r - i, y + h - 1 - i, w - r * 2 + 2 * i, 1, c); } }
  const estrela = (x, y, c, s = 1) => { xy(x - s, y, s * 2 + 1, 1, c); xy(x, y - s, 1, s * 2 + 1, c); ponto(x, y, '#fffdea'); };
  // ladrilho da prévia: p = [contorno, sombra, meio, luz]
  function ladrilho(x, y, w, p) { const [d, b, m, h] = p; xy(x, y, w, w, d); xy(x + 1, y + 1, w - 2, w - 2, b); xy(x + 1, y + 1, w - 3, w - 3, m); xy(x + 1, y + 1, w - 2, 1, h); xy(x + 1, y + 2, 1, w - 4, h); if (w >= 8) xy(x + 2, y + 2, 2, 1, '#ffffffaa'); }
  // desenho em letras: cada letra é uma cor
  function letras(x, y, linhas, cores, vira) { linhas.forEach((l, j) => { if (vira) l = [...l].reverse().join(''); for (let i = 0; i < l.length;) { const ch = l[i]; let n = 1; while (l[i + n] === ch) n++; if (cores[ch]) xy(x + i, y + j, n, 1, cores[ch]); i += n; } }); }

  // ---------- O bloco do tabuleiro ----------
  // A mesma receita do jogo: sombra embaixo e à direita, luz em cima e à esquerda, brilho em escadinha. Pode ser esticado: é assim que ele vira tábua
  function bloco(x, y, w, h, cor) {
    x = R(x); y = R(y); w = Math.max(2, R(w)); h = Math.max(2, R(h));
    xy(x - 1, y - 1, w + 2, h + 2, LINHA); xy(x, y, w, h, cor);
    if (h > 6 && w > 6) { xy(x + 1, y + h - 2, w - 2, 1, escuro(cor, .12)); xy(x + w - 2, y + 1, 1, h - 2, escuro(cor, .12)); }
    xy(x, y + h - 1, w, 1, escuro(cor, .34)); xy(x + w - 1, y, 1, h, escuro(cor, .34));
    xy(x, y, w, 1, claro(cor, .45)); xy(x, y, 1, h, claro(cor, .45));
    if (h > 6 && w > 6) { xy(x + 2, y + 2, 2, 1, claro(cor, .8)); xy(x + 1, y + 3, 2, 1, claro(cor, .45)); }
  }
  const prontos = new Map();   // blocos quadrados já desenhados, pra carimbar muitos por quadro
  function carimbo(x, y, cor, s) { const k = cor + s; let F = prontos.get(k); if (!F) { F = folha(s + 2, s + 2); const antes = papel(F.g); bloco(1, 1, s, s, cor); papel(antes); prontos.set(k, F); } g.drawImage(F.c, R(x) - 1, R(y) - 1); }

  // ---------- Luz ----------
  // clarão redondo. A cor leva a força nas duas últimas letras (#rrggbbaa). Fica pronto na memória: criar um degradê por quadro é caro
  const luzes = new Map();
  function halo(x, y, s, c) {
    s = Math.max(2, R(s)); const k = c + s; let F = luzes.get(k);
    if (!F) { F = folha(s * 2, s * 2); const a = F.g.createRadialGradient(s, s, 0, s, s, s); a.addColorStop(0, c); a.addColorStop(1, c.slice(0, 7) + '00'); F.g.fillStyle = a; F.g.fillRect(0, 0, s * 2, s * 2); if (luzes.size > 400) luzes.clear(); luzes.set(k, F); }
    g.drawImage(F.c, R(x) - s, R(y) - s);
  }

  // ---------- Sorte ----------
  // sorteio com semente: o mesmo mundo toda vez. É o gerador da prévia, pra as árvores nascerem nos mesmos lugares
  function dado(semente) { let s = semente >>> 0; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; r.rola = (a, b) => a + Math.floor(r() * (b - a + 1)); r.pega = l => l[r.rola(0, l.length - 1)]; return r; }

  root.Tinta = { LINHA, AMARELO, VERDE, CORES, R, entre, entra, vai, mix, claro, escuro, escala, numero, papel, folha, xy, ponto, oval, chanfro, estrela, ladrilho, letras, bloco, carimbo, halo, dado };
})(typeof globalThis !== 'undefined' ? globalThis : this);
