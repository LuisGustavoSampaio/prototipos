// Bobinho, o mascote: sprite 32×32 desenhado em código.
// Os mesmos dados da página do mascote. Só desenha; não sabe nada do jogo.
(function (root) {
  'use strict';
  // Paleta: cada letra é uma cor
  const PAL = {
    k: '#1d1a1c', w: '#f4f0e6', s: '#d3cbbd', g: '#a9adb3', G: '#5d626b', D: '#3c4048',
    c: '#ecd9bf', t: '#d6a77c', T: '#a8764f', e: '#121016', h: '#ffffff', n: '#24202a',
    N: '#6a6070', p: '#ff8fa3', P: '#e0667f', b: '#4fb3ff', r: '#f2a28f',
  };

  // Metade esquerda (16 colunas); a direita é o espelho
  const HALF = [
    '................',
    '................',
    '...........kkkkk',
    '.........kkwwwww',
    '.......kkwwggwww',
    '......kwwgggwwwt',
    '.....kwwggwwwwtt',
    '....kGGwwwcccctt',
    '...kGGGGccctttct',
    '...kGDGGcttttttt',
    '..kGGDGGttteettc',
    '..kGDGgGtteheetc',
    '..kGDGgGtteeeetc',
    '..kGDGgGttteetcc',
    '..kGDGGGtcwwccnN',
    '..kGDGgGtwwwwcnn',
    '..kGDGgswwwwwkwk',
    '..kGDGgswwwwwwkw',
    '..kGDGGGswwwwwww',
    '..kGDGgGsssswwww',
    '..kGDGgGwwwwssww',
    '..kGDGgGwwwwwsww',
    '...kGDGkwwwwwwww',
    '....kkkkswwwwwww',
    '.......kswwswwww',
    '......kkswwwwwww',
    '.....kwwwwwwkwsw',
    '....kwwwwwwwkssw',
    '....kwwwwwwwkkkk',
    '....kwgwgwgwk...',
    '.....kkkkkkk....',
    '................',
  ];
  const BASE = HALF.map(r => [...(r + [...r].reverse().join(''))]);
  // Rabo peludo enrolado do lado, branco com uma faixa cinza (só de um lado)
  const TAIL = [
    [1, 19, 'k'],
    [0, 20, 'k'], [1, 20, 'w'],
    [0, 21, 'k'], [1, 21, 'w'],
    [0, 22, 'k'], [1, 22, 'w'], [2, 22, 'w'],
    [0, 23, 'k'], [1, 23, 'w'], [2, 23, 'g'], [3, 23, 'w'],
    [0, 24, 'k'], [1, 24, 's'], [2, 24, 'G'], [3, 24, 'g'], [4, 24, 'w'], [5, 24, 'w'], [6, 24, 'k'],
    [1, 25, 'k'], [2, 25, 's'], [3, 25, 'G'], [4, 25, 'g'], [5, 25, 'w'],
    [2, 26, 'k'], [3, 26, 'k'], [4, 26, 'k'],
  ];
  for (const [x, y, ch] of TAIL) BASE[y][x] = ch;

  // Mudanças por expressão: [x, y, cor]; sym() espelha pro outro lado do rosto
  const sym = list => list.flatMap(([x, y, ch]) => [[x, y, ch], [31 - x, y, ch]]);
  const eyesTan = sym([10, 11, 12, 13].flatMap(x => [[x, 10, 't'], [x, 11, 't'], [x, 12, 't'], [x, 13, 't']]));
  const FACES = {
    normal: [],
    piscando: [...eyesTan, ...sym([[10, 12, 'e'], [11, 12, 'e'], [12, 12, 'e'], [13, 12, 'e']])],
    // Como na foto da praia: olhos espremidos, sorriso aberto e a língua pra fora
    feliz: [
      ...eyesTan, ...sym([[10, 12, 'e'], [11, 11, 'e'], [12, 11, 'e'], [13, 12, 'e'], [9, 14, 'r']]),
      ...[12, 13, 14, 15, 16, 17, 18, 19].flatMap(x => [16, 17, 18, 19, 20, 21].map(y => [x, y, 'w'])),
      ...[12, 13, 14, 15, 16, 17, 18, 19].map(x => [x, 16, 'k']),
      [12, 17, 'k'], [13, 17, 'P'], [14, 17, 'p'], [15, 17, 'p'], [16, 17, 'p'], [17, 17, 'p'], [18, 17, 'P'], [19, 17, 'k'],
      [13, 18, 'k'], [14, 18, 'p'], [15, 18, 'p'], [16, 18, 'p'], [17, 18, 'p'], [18, 18, 'k'],
      [13, 19, 'k'], [14, 19, 'p'], [15, 19, 'P'], [16, 19, 'P'], [17, 19, 'p'], [18, 19, 'k'],
      [14, 20, 'k'], [15, 20, 'p'], [16, 20, 'p'], [17, 20, 'k'],
      [15, 21, 'k'], [16, 21, 'k'],
    ],
    // Como na foto do secador: olhos meio fechados e a língua lambendo o focinho
    lambendo: [
      ...eyesTan, ...sym([[10, 11, 'T'], [11, 11, 'T'], [12, 11, 'T'], [13, 11, 'T'], [10, 12, 'e'], [11, 12, 'e'], [12, 12, 'e'], [13, 12, 'e'], [11, 13, 'e'], [12, 13, 'e'], [9, 14, 'r']]),
      [13, 16, 'w'], [14, 16, 'k'], [15, 16, 'k'], [16, 16, 'k'], [14, 17, 'w'],
      [18, 13, 'k'], [18, 14, 'p'], [19, 14, 'k'], [18, 15, 'P'], [19, 15, 'k'],
      [17, 16, 'p'], [18, 16, 'p'], [19, 16, 'k'], [18, 17, 'k'],
    ],
    triste: [
      ...sym([[13, 8, 'k'], [12, 9, 'k'], [11, 9, 'k'], [11, 10, 'T'], [12, 10, 'T']]),
      [10, 14, 'b'], [10, 15, 'b'],
      ...sym([[13, 16, 'w'], [14, 16, 'w'], [15, 16, 'k'], [13, 17, 'w'], [14, 17, 'k'], [15, 17, 'w']]),
    ],
  };

  function grid(face) {
    const g = BASE.map(r => r.slice());
    for (const [x, y, ch] of FACES[face]) g[y][x] = ch;
    return g;
  }
  // Desenha juntando pixels vizinhos da mesma cor numa linha
  function svg(face, cls) {
    const g = grid(face);
    let r = '';
    g.forEach((row, y) => {
      for (let x = 0; x < 32;) {
        const ch = row[x];
        let w = 1;
        while (x + w < 32 && row[x + w] === ch) w++;
        if (PAL[ch]) r += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="1" fill="' + PAL[ch] + '"/>';
        x += w;
      }
    });
    return '<svg class="' + (cls || '') + '" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>';
  }

  root.Bob = { svg, faces: Object.keys(FACES) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
