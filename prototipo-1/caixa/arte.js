// Os três materiais em pixel art. A cor do bloco é sempre a de verdade: o material é textura, brilho ou um brotinho por cima dela, nunca outra cor.
// Dois tamanhos: 11×11 no tabuleiro e no dedo (a Areia já assentada é mais discreta), 5×5 na mão, onde o bloco tem de 6 a 9 pixels de jogo.
//   Areia    fosca e granulada, sem o brilho dos outros blocos
//   Espelho  moldura clara e um risco de luz na diagonal
//   Semente  a ponta tem um broto pra fora do bloco, apontando a casa em que vai crescer. Uma folha por crescimento que falta
(function (root) {
  'use strict';
  const Mat = root.Materiais, C = root.Core;
  const COR = { d: 'rgba(0,0,0,.42)', D: 'rgba(0,0,0,.24)', l: 'rgba(255,255,255,.62)', L: 'rgba(255,255,255,.34)', w: '#ffffff', p: '#e4f6ff', P: 'rgba(228,246,255,.72)', k: '#08240f', g: '#7ddc3c', G: '#3f9b2a', y: '#e8ffb0', f: '#fff3f8', F: '#ff8fc4', o: '#ffd23f' };
  const DESENHOS = {
    areia: ['..d...l..d.', 'd...d....l.', '..l...D....', '....d....d.', 'l.D...l....', '...d....D..', '.d....d...l', '....l....d.', '.D.d...d...', 'd.....l..D.', '..d.D....d.'],
    areiaB: ['...........', '.D.....D...', '....l......', '.......D...', '..D......l.', '.....D.....', '.l......D..', '...D.......', '......l..D.', '.D.........', '....D......'],   // já no tabuleiro: o mesmo grão, mais quieto. Com muitos blocos juntos, quem manda é a cor
    areiaP: ['.d..l', '...d.', 'd.l..', '...D.', '.d..d'],
    espelho: ['ppppppppppp', 'p.......ll.', 'p......lll.', 'p.....lll..', 'p....lll..L', 'p...lll..L.', 'p..lll..L..', 'p.lll..L...', 'plll..L....', 'pll..L.....', 'p.........P'],
    espelhoP: ['pp.ll', 'p.ll.', '.ll..', 'll..L', 'l..LP'],
    caule: ['.....G.....', '.....G.....', '.....G.....', '...ggG.....', '...gGG.....', '.....G.....', '.....Ggg...', '.....GGg...', '.....G.....', '.....G.....', '.....G.....'],
    cauleP: ['..G..', '.gG..', '..G..', '..Gg.', '..G..'],
  };
  // O broto mora em cima do bloco da ponta: 11 de largura, com o pé encostado no topo do bloco
  const BROTOS = {
    3: ['....kkk....', '...kygk....', '...kgGk....', '.kkkGk.kkk.', 'kygkGkkygk.', 'kggGkGkggGk', '.kkGGkGGkk.', '...kkGkk...', '....kGk....'],
    2: ['...........', '...........', '...........', '.kkk...kkk.', 'kygGk.kygGk', 'kgggGkGgggk', '.kkGGkGGkk.', '...kkGkk...', '....kGk....'],
    1: ['...........', '...........', '...........', '......kkk..', '.....kygGk.', '....kGgggk.', '....kGGkk..', '....kGk....', '....kGk....'],
    0: ['...kkkkk...', '..kffFffk..', '.kffFFFffk.', '.kFFkokFFk.', '.kffFFFffk.', '..kffFffk..', '...kkkkk...', '....kGk....', '....kGk....'],
  };
  const BROTOS_P = { 3: ['..k..', '.kgk.', 'kgkgk', '.kGk.'], 2: ['.....', 'kk.kk', 'kgkgk', '.kGk.'], 1: ['.....', '...kk', '..kgk', '.kGk.'], 0: ['.kkk.', 'kfFfk', 'kFoFk', '.kkk.'] };

  // faixas de uma cor só por linha, pra ficar leve
  const rects = (linhas, x0 = 0, y0 = 0) => { let r = ''; linhas.forEach((l, y) => { for (let x = 0, n; x < l.length; x += n) { for (n = 1; l[x + n] === l[x];) n++; if (COR[l[x]]) r += '<rect x="' + (x + x0) + '" y="' + (y + y0) + '" width="' + n + '" height="1" fill="' + COR[l[x]] + '"/>'; } }); return r; };
  const svg = (w, h, dentro, op = '') => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges"' + op + '>' + dentro + '</svg>';
  const uri = l => 'url("data:image/svg+xml,' + encodeURIComponent(svg(l[0].length, l.length, rects(l))) + '")';
  // As texturas viram variáveis de estilo, uma vez só: caixa.css usa pelo nome
  function veste(alvo) {
    for (const k in DESENHOS) alvo.setProperty('--tx-' + k, uri(DESENHOS[k])); for (const k in BROTOS) { alvo.setProperty('--br-' + k, uri(BROTOS[k])); alvo.setProperty('--brp-' + k, uri(BROTOS_P[k])); }
  }

  // ---------- Que classe cada bloco tem ----------
  const classe = v => v === Mat.AREIA ? ' mt areia' : v === Mat.CAULE ? ' mt caule' : v >= Mat.FLOR ? ' mt ponta b' + Mat.faltaCrescer(v) : '';
  // de uma peça na mão ou no dedo: a mesma coisa que ela vai ser no tabuleiro. Devolve (linha, coluna) => classe
  function daPeca(p) {
    if (!p || !p.m) return () => ''; if (p.m !== 'semente') return () => ' mt ' + p.m;
    const [r, c] = Mat.pontaDe(C.SHAPES[p.s]); return (y, x) => y === r && x === c ? ' mt ponta b' + Mat.CRESCE : ' mt caule';
  }

  // ---------- Uma peça desenhada sozinha ----------
  // Pra cartas, lista e laboratório. u: quanto mede um pixel do desenho. cor: a do bloco (sem cor de verdade, ela é creme: a cor só sai no sorteio)
  function peca(s, m, o = {}) {
    const L = C.SHAPES[s], T = 12, w = L[0].length * T - 1, sobe = m === 'semente' ? 9 : 0, h = L.length * T - 1, cor = o.cor || '#e9dfc7', f = daPeca({ s, m }), d = (x, y, a, b, c) => '<rect x="' + x + '" y="' + y + '" width="' + a + '" height="' + b + '" fill="' + c + '"/>'; let r = '', topo = '';
    L.forEach((l, y) => [...l].forEach((ch, x) => {
      if (ch !== 'X') return; const X = x * T, Y = sobe + y * T, k = f(y, x); r += d(X, Y, 11, 11, '#061113') + d(X, Y, 11, 11, cor);
      if (m === 'areia') r += d(X, Y, 11, 1, 'rgba(255,255,255,.35)') + d(X, Y + 10, 11, 1, 'rgba(0,0,0,.3)') + rects(DESENHOS.areia, X, Y);
      else r += d(X, Y, 11, 1, 'rgba(255,255,255,.45)') + d(X, Y, 1, 11, 'rgba(255,255,255,.45)') + d(X, Y + 10, 11, 1, 'rgba(0,0,0,.34)') + d(X + 10, Y, 1, 11, 'rgba(0,0,0,.34)') + (m === 'espelho' ? rects(DESENHOS.espelho, X, Y) : m === 'semente' ? (k.includes('ponta') ? '' : rects(DESENHOS.caule, X, Y)) : '');
      if (k.includes('ponta')) topo = rects(BROTOS[Mat.CRESCE], X, Y - 8);
    }));
    const u = o.u || 2; return svg(w, h + sobe, r + topo, ' width="' + w * u + '" height="' + (h + sobe) * u + '" class="cxpeca" aria-hidden="true"');
  }
  // o símbolo de cada material, sozinho: 13×13
  const SIMBOLO = {
    areia: ['...kkkkkkk...', '..kooooooyk..', '..kkkkkkkkk..', '...koooook...', '....koook....', '.....kok.....', '.....kok.....', '....k.o.k....', '...k..o..k...', '...k.ooo.k...', '..kkkkkkkkk..', '..kooooooyk..', '...kkkkkkk...'],
    espelho: ['...kkkkkkk...', '..kpppppppk..', '.kp......lpk.', '.kp.....l.pk.', '.kp....l..pk.', '.kp...l..lpk.', '.kp..l..l.pk.', '.kp.l..l..pk.', '..kpppppppk..', '...kkkkkkk...', '.....kPk.....', '.....kPk.....', '......k......'],
    semente: ['....kkk......', '...kygk......', '...kgGk......', '.kkkGk.kkk...', 'kygkGkkygk...', 'kggGkGkggGk..', '.kkGGkGGkk...', '...kkGkk.....', '....kGk......', '..kkkkkkk....', '.kooooooyk...', '..kooooyk....', '...kkkkk.....'],
  };
  const FUNDO = { areia: '#e8b45a', espelho: '#cfeeff', semente: '#a8e860' };   // a cor de aviso de cada um: moldura, etiqueta e pó. Nunca a cor do bloco
  const simbolo = (m, u = 2) => svg(13, 13, rects(SIMBOLO[m]), ' width="' + 13 * u + '" height="' + 13 * u + '" class="cxsimbolo" aria-hidden="true"');
  // a caixinha que aparece ao lado do contador de peças
  const CAIXA = { k: '#061113', t: '#d59a52', T: '#8f5c2c', l: '#f3c98a', a: '#ff6b57', b: '#4fb3ff', c: '#34d399' }, CAIXINHA = ['..aa.bbb.cc..', '..aa.bbb.cc..', 'kkkkkkkkkkkkk', 'kllllllllllTk', 'ktttttttttTTk', 'ktkkkkkkkkkTk', 'kttttttttttTk', 'kttttttttttTk', 'kTTTTTTTTTTTk', 'kkkkkkkkkkkkk'];
  const caixinha = (u = 2) => { let r = ''; CAIXINHA.forEach((l, y) => [...l].forEach((ch, x) => { if (CAIXA[ch]) r += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + CAIXA[ch] + '"/>'; })); return svg(13, 10, r, ' width="' + 13 * u + '" height="' + 10 * u + '" aria-hidden="true"'); };

  // o zê da planta que está esperando
  const ZE = ['kkkkkkk', 'kgggggk', 'kkkkgkk', '.kkgkk.', 'kkgkkkk', 'kgggggk', 'kkkkkkk'], ze = u => svg(7, 7, rects(ZE), ' width="' + 7 * u + '" height="' + 7 * u + '" aria-hidden="true"');

  root.CaixaArte = { ze, veste, classe, daPeca, peca, simbolo, caixinha, FUNDO, COR, DESENHOS, BROTOS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
