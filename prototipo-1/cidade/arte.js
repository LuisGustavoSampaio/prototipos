// Os desenhos da Cidade fora do mapa: as construções em miniatura (no painel e no laboratório) e a cara do Carregador no alto do tabuleiro.
// Tudo vira SVG em texto, sem guardar nada: quem chama põe onde quiser.
(function (root) {
  'use strict';
  const CORES = ['#ff6b57', '#ffc53d', '#34d399', '#4fb3ff', '#b48cff'], LINHA = '#061113';
  const svg = (w, h, u, corpo, cls = '') => '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 ' + w + ' ' + h + '" width="' + w * u + '" height="' + h * u + '" shape-rendering="crispEdges" aria-hidden="true">' + corpo + '</svg>', ret = (x, y, w, h, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>';

  // O tabuleiro com que a fase começa: casas são 64 números (-1 vazio), pid diz de que peça é cada uma. u: quantos px da tela vale um pixel do desenho
  // (cada casa tem 5). Blocos da mesma peça se juntam, então dá pra ler onde uma acaba e a outra começa
  // o.torta: a Casa Torta pende pro lado, um pixel por andar, com moldura e tudo
  function mini(casas, pid, u = 1, o = {}) {
    const s = 5, n = 8, pende = y => o.torta ? 7 - y : 0; let r = ''; for (let y = 0; y < n; y++) r += ret(pende(y), y ? 1 + y * s : 0, n * s + 2, s + (y ? 0 : 1) + (y === 7 ? 1 : 0), LINHA) + ret(1 + pende(y), 1 + y * s, n * s, s, '#0f2427'); for (let y = 0; y < n; y++) for (let x = (y & 1); x < n; x += 2) r += ret(1 + x * s + pende(y), 1 + y * s, s, s, '#132c30');
    const junto = (k, q) => q >= 0 && q < 64 && casas[q] >= 0 && pid[q] === pid[k]; for (let k = 0; k < 64; k++) { if (casas[k] < 0) continue; const x = 1 + (k & 7) * s + pende(k >> 3), y = 1 + (k >> 3) * s, c = o.cor || CORES[casas[k]], d = (k & 7) < 7 && junto(k, k + 1), b = junto(k, k + 8), e = (k & 7) && junto(k, k - 1), a = junto(k, k - 8); r += ret(x, y, s, s, LINHA) + ret(x, y, d ? s : s - 1, b ? s : s - 1, c); if (!a) r += ret(x, y, d ? s : s - 1, 1, 'rgba(255,255,255,.5)'); if (!e) r += ret(x, y, 1, b ? s : s - 1, 'rgba(255,255,255,.3)'); if (!b) r += ret(x, y + s - 2, d ? s : s - 1, 1, 'rgba(0,0,0,.28)'); }
    // No Veio, o cristal marca uma casa até quando há minério ali. O contorno separa a gema do bloco.
    if (Number.isInteger(o.cristal) && o.cristal >= 0 && o.cristal < n * n) {
      const linha = o.cristal >> 3, x = 1 + (o.cristal & 7) * s + pende(linha), y = 1 + linha * s;
      r += ret(x + 2, y, 1, 5, LINHA) + ret(x + 1, y + 1, 3, 3, LINHA) + ret(x, y + 2, 5, 1, LINHA);
      r += ret(x + 2, y + 1, 1, 1, '#e8ffff') + ret(x + 1, y + 2, 3, 1, '#64f8ff') + ret(x + 2, y + 3, 1, 1, '#20b9de');
    }
    return svg(n * s + 2 + pende(0), n * s + 2, u, r, 'mini8' + (o.cls ? ' ' + o.cls : ''));
  }
  // A mesma coisa a partir da planta, com cores fixas (pra lista do laboratório, onde não há partida nenhuma)
  function daPlanta(planta) { const C = root.Cidade, casas = new Array(64).fill(-1), pid = new Array(64).fill(0); let n = 0; const sorte = () => .3; C.PREDIOS.__v = { planta }; const S = { n: 8, numColors: 4, board: casas, pid, nextPid: 0 }; C.monta(S, '__v', { sorte }); delete C.PREDIOS.__v; void n; return { casas, pid }; }

  // A cara dele, com um pedaço da laje em cima. lado: pra onde vai a próxima troca. vem: é na próxima peça (ele já está se virando). segurou: fez força
  const ROSTO = ['....kkkkkkkkkkkkkkkk....', '..kkgggggggggggggggGkk..', '.kttttttttttttttttttTTk.', '..kkkkkkkkkkkkkkkkkkkk..', '...kkmmkqqqqqqqqkmmkk...', '...kmmkqqqqqqqqqqkmmk...', '...kmmkqwwwqqwwwqkmmk...', '...kmmkqwpwqqwpwqkmmk...', '....kmkqqqqqqqqqqkmk....', '....kmkqqqkkkkqqqkmk....', '.....kkqqqqqqqqqqkk.....', '.......kkkkkkkkkk.......'];
  const COR = { k: '#0b1416', g: '#a9cf74', G: '#7fae5e', t: '#b98a6b', T: '#8a5a5c', m: '#a3747a', q: '#e8b98a', w: '#fffaf0', p: '#3a1f2c', s: '#7fd6ff', r: '#e2574c', v: '#f59a8a' };
  // o quanto o peso aperta (o.peso): 2 = no começo, com a testa franzida e uma gota de suor; 1 = no meio; 0 = quase lá, já sorrindo. alivio: soltou o ar
  const HUMOR = { 2: { 5: '...kmmkqkqqqqqqkqkmmk.s.', 6: '...kmmkqwkqqqqkwqkmmk.ss', 9: '....kmkqqkwkwkkqqkmk....' }, 1: {}, 0: { 9: '....kmkqkqqqqqqkqkmk....', 10: '.....kkqqkkkkkkqqkk.....' }, alivio: { 6: '...kmmkqqkqqqkqqqkmmk...', 7: '...kmmkqkqkqkqkqqkmmk...', 8: '....kmkvvqqqqqqvvkmk....', 9: '....kmkqqkkkkkkqqkmk....', 10: '.....kkqqkrrrrkqqkk.....' } };
  function rosto(o = {}) {
    const l = ROSTO.slice(), d = o.vem ? o.lado : 0, novo = o.peso != null, H = novo ? HUMOR[o.alivio ? 'alivio' : o.peso] : {}; for (const y in H) l[y] = H[y]; if (o.alivio) { /* de olhos fechados não olha pra lado nenhum */ } else if (o.segurou) { l[6] = '...kmmkqkkkqqkkkqkmmk...'; l[7] = '...kmmkqqqqqqqqqqkmmk...'; } else if (o.vem) { const p = d > 0 ? 'wwp' : 'pww'; l[7] = '...kmmkq' + p + 'qq' + p + 'qkmmk...'; }
    let r = '', laje = ''; l.forEach((f, y) => { const dx = y < 4 ? d : 0; [...f].forEach((ch, x) => { if (COR[ch]) { if (y < 4) laje += ret(x + dx, y, 1, 1, COR[ch]); else r += ret(x, y, 1, 1, COR[ch]); } }); });
    return svg(24, 12, 2, novo ? r + '<g class="laje">' + laje + '</g>' : laje + r, 'cara' + (novo && !o.alivio && o.peso === 2 ? ' pesa' : ''));
  }
  // três setas pro lado da próxima troca
  function setas(lado, n = 3) { let r = ''; for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { const d = 3 - Math.abs(3 - j), x = i * 5 + (lado > 0 ? d : 3 - d); r += '<rect class="s' + (lado > 0 ? i : n - 1 - i) + '" x="' + x + '" y="' + j + '" width="2" height="1"/>'; } return svg(n * 5 + 1, 7, 2, r, 'setas'); }

  // o convite pra espiar: um olho, na mão em que ele vai trocar
  const OLHO = ['....kkkkk....', '..kkwwwwwkk..', '.kwwwbbbwwwk.', 'kwwwbbpbbwwwk', '.kwwwbbbwwwk.', '..kkwwwwwkk..', '....kkkkk....'], OCOR = { k: '#0b1416', w: '#fffaf0', b: '#ffb36b', p: '#3a1f2c' };
  const olho = () => { let r = ''; OLHO.forEach((f, y) => [...f].forEach((ch, x) => { if (OCOR[ch]) r += ret(x, y, 1, 1, OCOR[ch]); })); return svg(13, 7, 2, r, 'olho'); };

  // um desenho do jogo (linhas de letras e a cor de cada letra) em miniatura
  const pinta = (linhas, cores, u, cls) => { let r = ''; linhas.forEach((f, y) => [...f].forEach((ch, x) => { if (cores[ch]) r += ret(x, y, 1, 1, cores[ch]); })); return svg(linhas[0].length, linhas.length, u, r, cls); };

  // Os dois telhados separados pela rua, sobre uma plataforma suspensa. Quando a coluna fecha, as janelas acendem.
  const distrito = aceso => pinta([
    '......k.............', '.....krk.......k....', '....krrrk.....krk...', '...krrrrrk...krrrk..',
    '..krrrrrrrk.krrrrrk.', '...kpppppk...kpppk..', '...kpwpwpk...kpwpk..', '...kpppppk...kpppk..',
    '.kkkkkkkkkkkkkkkkkkk', '..gtttttttttttttttg.', '.....gggggggggggg...', '........gggg........',
  ], { k: LINHA, r: aceso ? '#ffb64e' : '#b48cff', p: '#ffdfb1', w: aceso ? '#fff782' : '#78567e', t: '#68e0d7', g: '#40768a' }, 2, 'cara bairro');

  root.CidadeArte = { mini, daPlanta, rosto, distrito, setas, olho, pinta, CORES };
})(typeof globalThis !== 'undefined' ? globalThis : this);
