// Os desenhos dos broches e da mochila grande. Cada letra é uma cor e "." é vazio, como nos outros desenhos do jogo.
(function (root) {
  'use strict';
  const CORES = { k: '#061113', w: '#f4f0e6', v: '#cfe9f2', l: '#fff1b8', y: '#ffc53d', Y: '#c98a1c', o: '#ffb3a3', r: '#ff6b57', R: '#b83b2e', h: '#a7f3d0', g: '#34d399', G: '#1f8f63', u: '#a9dcff', b: '#4fb3ff', B: '#2b6fb0', p: '#ff9fc0', P: '#ffc4d8', d: '#d9648f', n: '#ffdbe7', N: '#8f2f57', e: '#ff7fa8', s: '#5a1f3a', D: '#7a4a2a' };

  // Só o miolo de cada broche: a borda de metal e o contorno são postos em volta por esmalte().
  // Um broche novo precisa de um desenho aqui e de um em MINI, com o mesmo nome que ele tem em broches.js
  const MIOLO = {
    // um cofrinho com a moeda entrando
    poupador: [
      '.dd.DlyyYD.dd.',
      'dppdDlyyYDdppd',
      'dpnppssssppnpd',
      '.ppPPPPPPPppp.',
      '.pPPPPPPPPPpp.',
      'pPPkPPPPPPkppp',
      'pPPkPPPPPPkppd',
      'pPPPnnnnnnPppd',
      'pePnnNnnNnnped',
      'ppPnnNnnNnnppd',
      '.pPPnnnnnnppd.',
      '.dppPPPPPpppd.',
      '..ddppppppdd..',
      '....dddddd....',
    ],
    // duas linhas, uma encostada na outra
    dobradinha: [
      'oooooooooooo..',
      'orrrrrrrrrrR..',
      'orrrkrrkrrrR..',
      'orrrkrrkrrrR..',
      'orrrrkkrrrrR..',
      'rRRRRRRRRRRR..',
      '..............',
      '..uuuuuuuuuuub',
      '..ubbbbbbbbbbB',
      '..ubbbkbbkbbbB',
      '..ubbbkbbkbbbB',
      '..ubbbbkkbbbbB',
      '..bBBBBBBBBBBB',
    ],
    // blocos soltos caindo na água
    cascata: [
      '.uuuuuuuuuuuu.',
      'uubbbbbbbbbbbB',
      'ubboorbbbubbbB',
      'ubborrbbbubbbB',
      'ubbrRRbbllybbB',
      'ububbbbblyybbB',
      'ububhhgbyYYbbB',
      'ubbbhggbbbbubB',
      '.ubbgGGbbbbuB.',
      '.ubwwbbwwwbbB.',
      '..bwwwwwwwwB..',
      '...BvwwwwvB...',
      '....BvvvvB....',
      '.....BBBB.....',
    ],
  };
  // O broche na mochilinha da partida: 7 pixels de lado
  const MINI = {
    poupador: ['.kk.kk.', 'kpdkdpk', 'kpppppk', 'kpkpkpk', 'kPNPNPk', '.kpppk.', '..kkk..'],
    dobradinha: ['kkkkkk.', 'korrrk.', 'krrrRk.', 'kkkkkkk', '.kubbbk', '.kbbbBk', '.kkkkkk'],
    cascata: ['kkkkkkk', 'kurbbbk', 'kubbybk', 'kbgbbBk', '.kwwwk.', '..kwk..', '...k...'],
  };
  // A mesma mochila da partida, vista de perto. O broche fica no meio da aba (LUGAR)
  const LONA = { k: '#10151e', w: '#efe8ff', l: '#c9b6ff', m: '#a78cf2', b: '#8f73e6', c: '#7558cf', d: '#5c46a8', D: '#43327f', x: '#1a1430', y: '#ffce52', Y: '#fff0b0', a: '#fa9336', A: '#a8562a' };
  const MOCHILA = [
    '.......................kkkkkkkkkk.......................',
    '......................kllllllllldk......................',
    '.....................klccccccccccdk.....................',
    '.....................klccccccccccdk.....................',
    '....................klccckkkkkkcccdk....................',
    '....................klcck......kccdk....................',
    '....................klcck......kccdk....................',
    '...............kkkkkkkkkkkkkkkkkkkkkkkkkk...............',
    '............kkkllllllllllllllllllllllllllkkk............',
    '..........kklllllllllllllllllllllllllllllllckk..........',
    '.........klllllmmmmmmmmmmmmmmmmmmmmmmmmmmlllcck.........',
    '........klllwmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmwlcck........',
    '.......kllmwmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmwmcck.......',
    '.......kllmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmcck.......',
    '......kllmwmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmwmcck......',
    '......kllmwmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmwmcck......',
    '......kllmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmcck......',
    '......kllmwmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmwmcck......',
    '......kllmwmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmwmcck......',
    '......kllmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmcck......',
    '......kllmwmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmwmcck......',
    '......kllmwmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmwmcck......',
    '......kllmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmcck......',
    '......kllmwmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmwmcck......',
    '......kllmwmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmwmcck......',
    '......kllmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmcck......',
    '......kllmwmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmwmcck......',
    '..kkkkkllmwmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmwmcckkkkk..',
    '.kmmmDkclmmmmmkddkmmmmmmmmmmmmmmmmmmmmkddkmmmmmcckmmDDk.',
    'kmcccckkccmwmmkDDkwmwwmwwmwwmwwmwwmwwmkDDkwmwmcckkcccDDk',
    'kmcccckkcccccmkddkmmmmmmkkkkkkkkmmmmmmkddkmccccckkcccDDk',
    'kmcccckmkkcccckddkccccckYYYYYYaakccccckddkcccckkdkcccDDk',
    'kmkkkkkmddkkkckddkccccckYyyyyyaakccccckddkckkkdddkkkkkDk',
    'kmDDDDkmdddddkkddkkkkkkkYyyxxyaakkkkkkkddkkddddddkDDDDDk',
    'kmcccckmdddddkkkkkkddddkYyyxxyaakddddkkkkkkddddddkcccDDk',
    'kmcccckmdddddkYYYakddddkYyyAAyaakddddkYYYakddddddkcccDDk',
    'kmcccckmmbbbbkYxxakbbbbkaaaaaaaakbbbbkYxxakbbbdddkcccDDk',
    'kmcccckmmbbbbkaaaakkkkkkaaaaaaaakkkkkkaaaakbbbdddkcccDDk',
    'kmcccckmmbbbbkkkkkklllllkkkkkkkklllllkkkkkkbbbdddkcccDDk',
    'kmcccckmmbbbbkkDDkcccccccccccccccccccckDDkkbbbdddkcccDDk',
    'kmcccckmmbbbbkkddkmcmcmcmcmcmcmcmcmcmckddkkbbbdddkcccDDk',
    'kmcccckmmbbbbkkddkcccccccccccccccccccckddkkbbbdddkcccDDk',
    'kmcccckmmbbbbkkddkcccccccccccccccccccckddkkbbbdddkcccDDk',
    'kDcccckmmbbbbklcccccccccccccccccccccccccDDkbbbdddkcccDDk',
    'kDDccckmmbbbbklcccccccccccccccccccccccccDDkbbbdddkcccDDk',
    '.kDDDDkmmbbbbklcccccccccccccccccccccccccDDkbbbdddkDDDDk.',
    '..kDDDkmmbbbbkDcccccccccccccccccccccccccDDkbbbdddkDDDk..',
    '...kkkkdmbbbbkDDDDDDDDDDDDDDDDDDDDDDDDDDDDkbbbdddkkkk...',
    '......kdddbbbbkDDDDDDDDDDDDDDDDDDDDDDDDDDkbbbbdddk......',
    '.......kdddddddkkkkkkkkkkkkkkkkkkkkkkkkkkdddddddk.......',
    '.......kddddddddddddddddddddddddddddddddddddddddk.......',
    '........kkddddddddddddddddddddddddddddddddddddkk........',
    '..........kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..........',
    '........................................................',
  ];
  const LUGAR = { x: 28, y: 18 };

  const VIZ = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  // Borda de metal (clara em cima e à esquerda, escura embaixo e à direita) e contorno escuro por fora
  function esmalte(rows) {
    const w = Math.max(...rows.map(r => r.length)) + 4, h = rows.length + 4; let G = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (rows[y - 2] || '')[x - 2] || '.'));
    const tem = (y, x) => y >= 0 && x >= 0 && y < h && x < w && G[y][x] !== '.', volta = f => { G = G.map((r, y) => r.map((c, x) => c === '.' ? f(y, x) || '.' : c)); };
    volta((y, x) => { if (!VIZ.some(([a, b]) => tem(y + a, x + b))) return ''; const embaixo = tem(y + 1, x) || tem(y, x + 1) || tem(y + 1, x + 1), emcima = tem(y - 1, x) || tem(y, x - 1) || tem(y - 1, x - 1); return embaixo && !emcima ? 'l' : emcima && !embaixo ? 'Y' : 'y'; });
    volta((y, x) => VIZ.slice(0, 4).some(([a, b]) => tem(y + a, x + b)) ? 'k' : '');
    return G.map(r => r.join(''));
  }
  // --c e --l: quantas colunas e linhas o desenho tem. Quem usa decide quantos px vale cada pixel dele
  function desenha(rows, cores, cls) {
    const path = {}, w = Math.max(...rows.map(r => r.length));
    rows.forEach((row, y) => { for (let x = 0; x < row.length;) { const c = row[x]; let n = 1; while (row[x + n] === c) n++; if (cores[c]) path[c] = (path[c] || '') + 'M' + x + ' ' + y + 'h' + n + 'v1h-' + n + 'z'; x += n; } });
    return '<svg class="' + cls + '" style="--c:' + w + ';--l:' + rows.length + '" viewBox="0 0 ' + w + ' ' + rows.length + '" shape-rendering="crispEdges" aria-hidden="true">' + Object.keys(path).map(c => '<path fill="' + cores[c] + '" d="' + path[c] + '"/>').join('') + '</svg>';
  }
  const caixa = {}, uma = (k, f) => caixa[k] || (caixa[k] = f());   // cada desenho é montado uma vez só
  // A silhueta de quem ainda não foi ganho (ou saiu da prateleira pra mochila): o mesmo recorte, sem as cores nem o desenho de dentro
  const APAGADO = { k: '#0a1a1d', l: '#2b4d50', y: '#2b4d50', Y: '#2b4d50', b: '#1a3a3f' }, chapado = rows => rows.map(r => r.replace(/[^.]/g, 'b'));

  // A luz atrás da mochila: três rodas em degraus, no mesmo pixel que ela
  function luz() {
    const n = 76, roda = r => { let p = ''; for (let y = 0; y < n; y++) { const h = y - n / 2 + .5, m = Math.round(Math.sqrt(Math.max(0, r * r - h * h))); if (m) p += 'M' + (n / 2 - m) + ' ' + y + 'h' + 2 * m + 'v1h-' + 2 * m + 'z'; } return '<path fill="#a98bff" fill-opacity=".09" d="' + p + '"/>'; };
    return '<svg class="bluz" style="--c:' + n + ';--l:' + n + '" viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges" aria-hidden="true">' + [38, 31, 24].map(roda).join('') + '</svg>';
  }

  root.BrocheArte = {
    LUGAR, MOCHILA, luz,
    pino: id => uma('p' + id, () => desenha(esmalte(MIOLO[id]), CORES, 'bpino')),
    sombra: id => uma('s' + id, () => desenha(esmalte(chapado(MIOLO[id])), APAGADO, 'bpino')),
    alto: id => MIOLO[id].length + 4,   // quantas linhas o broche pronto tem, com a borda
    mini: id => uma('m' + id, () => desenha(MINI[id], CORES, 'bmini')),
    mochila: () => uma('mochila', () => desenha(MOCHILA, LONA, 'bmochila')),
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
