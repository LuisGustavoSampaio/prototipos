// A linha da primeira vitória vira o alicerce do monumento. Todo movimento depende
// do tempo da cena, inclusive partículas e moradores. Pular não muda o quadro final.
(function (root) {
  'use strict';
  const { CORES, R, entre, entra, vai, mix, claro, escuro, papel, folha, xy, ponto, chanfro, bloco, oval, estrela, halo, dado, letras } = root.Tinta;
  const { sin, cos, PI } = Math, W = 224, H = 360, X = 112, tinta = '#16152e', ouro = '#ffd65e';
  const curva = (t, a, b) => entra((t - a) / (b - a));

  // Restaura o pincel compartilhado com o mapa mesmo se houver uma troca de tela.
  function pinta(g, f) {
    const anterior = papel(g); g.save();
    try { g.imageSmoothingEnabled = false; f(); } finally { g.restore(); papel(anterior); }
  }

  // Uma rua de casinhas do Vale, em dois planos. As janelas têm seu próprio relógio.
  function casa(x, y, w, h, cor, telha, janelas, D) {
    const a = x - w / 2, b = y - h, topo = b - w / 2, lado = x < X ? -1 : 1;
    xy(a - 1, b, w + 2, h + 1, tinta); xy(a, b, w, h, cor);
    xy(a, b, w, 2, escuro(cor, .38)); xy(a + (lado > 0 ? w - 3 : 0), b, 3, h, escuro(cor, .28));
    for (let j = 0; j < w / 2; j++) xy(a + j, b - j - 1, w - j * 2, 1, cor);
    const tubo = x + lado * 6;
    xy(tubo - 2, topo - 1, 5, 9, tinta); xy(tubo - 1, topo, 3, 7, '#885567'); xy(tubo - 2, topo, 5, 1, '#efa381');
    for (let i = 0; i <= w / 2 + 2; i++) {
      const d = topo - 2 + i;
      xy(x - i - 1, d, 2 * i + 2, 2, tinta);
      for (const s of [-1, 1]) {
        const c = s === lado ? escuro(telha, .25) : telha;
        xy(s > 0 ? x + Math.max(0, i - 3) : x - i, d, Math.min(i, 3), 1, c);
        ponto(s > 0 ? x + i - 1 : x - i, d, claro(c, .42));
      }
      if (i >= 4) xy(x - i + 3, d, 2 * i - 6, 2, cor);
    }
    xy(a + 1, y - 1, w - 2, 1, escuro(cor, .4));
    for (const u of [a + 1, a + w - 2]) xy(u, b, 1, h, '#754053');
    xy(a, b + 3, w, 1, '#8d5058');
    for (let j = 5; j < h - 8; j += 3) {
      xy(a + 2 + (j % 4), b + j, 3, 1, claro(cor, .27));
      xy(a + w - 7 - (j % 3), b + j + 1, 4, 1, escuro(cor, .15));
    }
    xy(x - 2, y - 8, 5, 8, tinta); xy(x - 1, y - 7, 3, 7, '#573249'); ponto(x + 1, y - 4, ouro);
    for (const [u, v] of [[x, b - 1], [a + 3, y - 7], [a + w - 4, y - 7]]) {
      xy(u - 2, v - 2, 5, 6, tinta); xy(u - 1, v - 1, 3, 4, '#425275');
      const acende = 1.8 + Math.abs(x - X) / 88 + D() * 1.16;
      if (janelas && (h < 20 || v !== b - 1)) janelas.push([u, v, acende]);
    }
  }

  function vila(janelas) {
    const D = dado(481), F = folha(W, H);
    pinta(F.g, () => {
      // Grama entre a margem e a praça. A trilha vai escurecendo em primeiro plano.
      for (let i = 0; i < 180; i++) {
        const x = D.rola(0, W), y = R(187 + 11 * sin(x * PI / W) + D.rola(0, 8));
        oval(x, y, D.rola(4, 11), 5, D.pega(['#17454f', '#235157', '#254759']));
      }
      for (let j = 0; j < 168; j++) {
        const y = 193 + j, meio = R(31 + j * .33), f = entre((j - 24) / 85);
        xy(0, y, W, 1, mix('#235151', '#090e23', f));
        xy(X - meio, y, meio * 2, 1, mix('#a57580', '#10112a', f));
        if (j % 6 === 0) {
          for (let i = -meio; i < meio - 9; i += 12) xy(X + i + D.rola(0, 3), y, D.rola(6, 10), 2, mix('#c79c91', '#11132c', f));
        }
      }
      for (const lado of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          const x = X + lado * (47 + i * 16), y = 181 + D.rola(1, 8);
          casa(x, y, D.pega([18, 20]), D.rola(10, 16), D.pega(['#9c717f', '#bd817b', '#89718e']), '#924359', null, D);
        }
        casa(X + lado * 92, 196, 32, 22, '#cf8b76', '#cf4946', janelas, D);
        casa(X + lado * 61, 197, 26, 15, '#dca569', '#ac3c60', janelas, D);
        // Cordão de bandeirinhas entre os telhados.
        for (let k = 0; k <= 65; k++) {
          const x = X + lado * (44 + k), y = 141 + R(sin(k * PI / 65) * 9);
          ponto(x, y, '#483557');
          if (k % 8 === 4) for (let j = 0; j < 3; j++) xy(x - 2 + j, y + 1 + j, 5 - j * 2, 1, CORES[(k >> 3) % 4]);
        }
        xy(X + lado * 44, 139, 1, 54, tinta); xy(X + lado * 109, 139, 1, 54, tinta);
        for (const d of [44, 109]) estrela(X + lado * d, 139, ouro);
      }
      oval(X, 219, 98, 29, '#112438'); oval(X, 216, 97, 28, '#d6a58b');
      oval(X, 217, 94, 26, '#855975'); oval(X, 217, 90, 23, '#c08678');
      for (let i = 0; i < 210; i++) {
        const a = D() * 2 * PI, r = D() * .94;
        xy(X + cos(a) * r * 88, 217 + sin(a) * r * 22, D.rola(2, 6), 1, D.pega(['#e2a281', '#a57178', '#b3776f']));
      }
      // As juntas de pedra acompanham a curva do piso.
      for (let i = 0; i < 48; i++) {
        const a = i * PI / 24;
        xy(X + cos(a) * 92 - 1, 217 + sin(a) * 25, 2, 2, '#613e64');
      }
      oval(X, 224, 57, 6, '#845674');
      bloco(62, 219, 100, 6, '#836480'); bloco(66, 216, 92, 5, '#e7b784');
      xy(71, 206, 82, 11, tinta);
      for (let i = 0; i < 8; i++) xy(72 + i * 10, 207, 9, 9, '#3e304a');
      for (const s of [-1, 1]) {
        for (let i = 0; i < 66; i++) {
          const x = X + s * D.rola(79, 114), y = D.rola(232, 285), r = D.rola(4, 13);
          oval(x, y, r, r, D.pega(['#112b3c', '#163946', '#0d2239']));
          for (let k = 0; k < 4; k++) xy(x + D.rola(-4, 4), y - r, 3, 2, '#28605b');
          if (i % 4 === 0) estrela(x, y - r, D.pega(['#ff877c', '#ffbf5a']));
        }
        const a = X + s * 91;
        xy(a - 1, 181, 3, 38, tinta); xy(a - 4, 218, 9, 2, tinta);
        chanfro(a - 5, 179, 11, 15, 2, tinta); xy(a - 3, 183, 7, 7, '#7f463f');
        xy(a - 1, 176, 3, 4, tinta); xy(a - 4, 181, 9, 1, '#b87f5a');
        janelas.push([a, 186, s < 0 ? 2.12 : 2.36, true]);
      }
      for (let i = 0; i < 108; i++) xy(0, 252 + i, W, 1, '#090e23' + R(entre(i / 80) * 240).toString(16).padStart(2, '0'));
    });
    return F.c;
  }
  // Taça de ouro cinzelada. As alças ficam atrás da copa e a estrela é vazada na frente.
  function taca() {
    const F = folha(64, 64);
    pinta(F.g, () => {
      const metal = '#e59526', luz = '#fff4ac', bordo = '#783641';
      for (const a of [5, 42]) {
        for (const [d, c] of [[0, tinta], [1, metal], [2, ouro], [3, luz]]) chanfro(a + d, 13 + d, 17 - d * 2, 19 - d * 2, 5 - d, c);
        chanfro(a + 4, 17, 9, 10, 2, tinta); chanfro(a + 5, 18, 7, 8, 2, '#a6532e');
      }
      bloco(28, 35, 8, 14, metal); bloco(25, 40, 14, 3, ouro);
      bloco(23, 46, 18, 4, ouro); bloco(19, 50, 26, 6, '#ad5355');
      bloco(13, 55, 38, 5, '#5d3651'); bloco(9, 60, 46, 3, ouro);
      xy(26, 51, 12, 3, ouro); xy(27, 51, 4, 1, luz);
      for (let i = 0; i < 27; i++) {
        const w = 16 - R(13 * Math.pow(i / 26, 3)), y = i + 11;
        xy(31 - w, y, 2 * w + 2, 2, tinta); xy(32 - w, y, 2 * w, 1, bordo);
        xy(32 - w, y, 2 * w - 2, 1, metal);
        xy(32 - w, y, R(w * 1.55), 1, i < 3 ? '#f0aa2a' : '#ffda51');
        if (w > 8) xy(33 - w, y, 2, 1, luz);
      }
      bloco(14, 8, 36, 5, ouro); xy(15, 9, 30, 1, luz);
      letras(24, 15, [
        '.......bb.......','.......bb.......','......boob......','......boob......','.....boooob.....',
        'bbbbbboooobbbbbb','.boooooooooooob.','..boooooooooob..','...boooooooob...','....boooooob....',
        '....boooooob....','...boobbbboob...','...bbb....bbb...','...b........b...'
      ], { b: '#96422e', o: '#fffbe2' });
      for (const s of [-1, 1]) {
        // Dois ramos de louro enquadram o pedestal.
        for (let k = 0; k < 6; k++) {
          const x = R(32 + s * (16 + 9 * sin(k * .26))), y = 51 - k * 3;
          xy(x, y, 1, 3, '#c47630');
          for (let j = 0; j < 4; j++) {
            xy(x + s * j, y - j, 2, 2, ouro);
            xy(x - s * j, y - j - 1, 1, 2, luz);
          }
        }
      }
    });
    return F.c;
  }

  function moradores(t) {
    const gente = [[25, 216], [40, 222], [50, 233], [70, 239], [154, 239], [174, 233], [188, 221], [199, 213]];
    gente.forEach(([x, y], i) => {
      const f = curva(t, 2.48 + i % 4 * .16, 3.77 + i % 4 * .22);
      if (!f) return;
      const a = R(vai(X + (i < 4 ? -72 : 72), x, f)), b = R(vai(196, y, f));
      const salto = Math.max(0, sin((t - 3.67) * 7 + i * .6));
      const h = R(b - (f === 1 ? salto * 3 : Math.abs(sin(f * 12)) * 2));
      oval(a, b, 6, 1, '#764c67');
      const cor = CORES[(i + 4) % 5], pele = ['#ffc484', '#cf855c', '#ffe3b0'][i % 3];
      letras(a - 5, h - 13, [
        '...kkkkk...', '..kmmppmk..', '..kmmmmmk..', i % 3 ? '..kmssssk..' : '.kmmpppppk.',
        '..ksskskk..', '..ksssssk..', '...kkkkk...', '..kccccck..',
        '..kccclck..', '..kccclck..', '..kkkkkkk..', '...kk.kk...', '...kk.kk...'
      ], { k: tinta, s: pele, m: ['#673343','#3e2943','#fdad40'][i % 3], p: claro(cor, .58), c: cor, l: escuro(cor, .42) }, i >= 4);
      for (const d of [-1, 1]) {
        const j = h - (salto > .48 && f === 1 ? 8 : 5);
        xy(a + d * 5 - 1, j, 3, 3, tinta); ponto(a + d * 5, j + 1, pele);
      }
    });
  }

  function linha(g, t, cores) {
    for (let i = 0; i < 8; i++) {
      const cor = cores[i], u = t - .35 - i * .155;
      const pos = v => {
        const f = entre(v / .95), p = curva(f, 0, 1);
        return [vai(49 + i * 16, 72 + i * 10, p), vai(119, 207, f * f) - (26 + 3 * (i % 3)) * sin(PI * f) + (f ? 0 : sin(t * 4 + i * .7) * 2)];
      };
      const [x, y] = pos(u), n = 14 - R(5 * curva(u, .15, .89)), bateu = u - .95;
      if (u > 0 && bateu < .18) for (let j = 5; j > 0; j--) {
        const [a, b] = pos(u - j * .034);
        g.globalAlpha = .42 - j * .061;
        xy(a + j, b + j, 10 - j, 10 - j, cor);
      }
      g.globalAlpha = 1;
      if (bateu < 0) halo(x + n / 2, y + n / 2, 17, '#ffd18172');
      bloco(x, y, n, n, cor);
      if (bateu >= 0 && bateu < .27) {
        const f = bateu / .27;
        g.globalAlpha = 1 - f;
        xy(x, y, n, n, '#fff7b9');
        for (let j = -2; j <= 2; j++) estrela(x + 4 + j * f * 6, y - Math.abs(sin(PI * f)) * (10 - j * j), ouro);
      }
      g.globalAlpha = 1;
    }
  }

  function fogos(g, t) {
    for (const [hora, x, y, r, c] of [
      [3.65, 47, 102, 30, '#ffba48'], [4.18, 164, 91, 29, '#ff739c'],
      [5.18, 29, 113, 23, '#5be8ed'], [5.75, 188, 114, 26, '#ffde53'],
      [6.55, 66, 116, 19, '#ff8e6b'], [6.85, 155, 113, 22, '#b398ff']
    ]) {
      const u = t - hora;
      if (u < -.46 || u > 1.18) continue;
      if (u < 0) {
        const h = y + R(77 * (u / .46) ** 2);
        xy(x, h, 1, 8, '#ffd75b'); estrela(x, h, '#fff8c4'); continue;
      }
      halo(x, y, 32, '#ffad5a42');
      if (u < .1) estrela(x, y, '#fff0af', 4);
      for (let i = 0; i < 24; i++) {
        const a = i * PI / 12 + hora, d = i % 2 ? r : r * .64;
        for (let k = 0; k < 4; k++) {
          const f = Math.max(0, u - k * .042), reach = d * (1 - Math.exp(-4 * f));
          const px = x + cos(a) * reach, py = y + sin(a) * reach + f * f * 16;
          g.globalAlpha = entre((1.1 - u) * 1.8) * (1 - k * .21);
          if (!k && (i % 4 === 0) && u < .55) estrela(px, py, c);
          else ponto(px, py, !k ? '#fff9da' : c);
        }
      }
      g.globalAlpha = 1;
    }
  }
  function cidade() {
    const F = folha(W, H);
    pinta(F.g, () => {
      xy(0, 0, W, H, '#101438be');
      halo(X, 133, 116, '#7ca6ff8e');
      for (const s of [-1, 1]) {
        const D = dado(s + 703);
        for (let k = 0; k < 6; k++) {
          const x = X + s * (52 + k * 12);
          root.CidadeMundo.casa(x, 189 + D.rola(0, 17), 18, D.rola(3, 7), D, { cor: k % 4, chamine: true });
        }
      }
      xy(0, 0, W, 207, '#1715377d');
      oval(X, 209, 122, 22, '#10152b');
      oval(X, 206, 114, 20, '#35325a');
      oval(X, 204, 96, 15, '#6d5787');
    });
    return F.c;
  }

  // Plano mais fechado. A sombra corre por baixo da rocha antes de abrir os olhos.
  function noite(g, t, cidadeAoFundo) {
    const u = Math.max(0, t - 8.2), f = curva(u, .23, 1.58);
    g.drawImage(cidadeAoFundo, 0, 0);
    // Acorda sem o tremor aleatório nem a animação de sono.
    root.Cena.gigante(X, 204, 1000 * u, { parado: true, acordado: u > .45, olha: [X - 42 * sin(5 * u)], pouso: .12 });
    xy(0, 0, W, 207, '#1710332b');
    const D = dado(692);
    for (let x = 0; x < W; x++) {
      const y = R(220 + 3 * cos(x * .054) + D() * 2);
      xy(x, y, 1, H - y, '#080921');
      xy(x, y, 1, D.rola(3, 7), '#413462'); xy(x, y, 1, 2, '#9579a1');
    }
    halo(X, 233, 74, '#6511b54e');
    for (let i = 0; i < 30; i++) {
      const dx = D.rola(-80, 80), x = X + dx, y = 230 - (u * D.rola(14, 34) + D.rola(0, 22)) % 45;
      g.globalAlpha = f * entre((y - 190) / 30); xy(x, y, 1, 2, '#e490ff');
    }
    g.globalAlpha = 1;
    if (f) {
      oval(X, 235, R(f * 84), R(f * 18), '#030314');
      for (let i = 0; i < 16; i++) {
        const a = PI * i / 8;
        for (let j = 0; j < 18; j++) {
          const x = X + f * cos(a) * (63 + j * 1.6) + sin(u * 5 + j * .2 + i) * 5;
          const y = 235 + f * sin(a) * (10 + j * .75) + 2 * sin(j * .4 + i);
          xy(x, y, 2, f * (11 - j * .55), '#030314');
        }
      }
    }
    const abre = curva(u, 1.45, 1.89), q = R(abre * 4);
    if (abre) for (const s of [-1, 1]) {
      const x = X + s * 15;
      g.globalAlpha = abre;
      halo(x, 235, 21, '#b643ff96');
      for (let j = -9; j <= 9; j++) {
        const h = R(q * Math.sqrt(1 - (j / 9) ** 2)), y = 235 - R(j * .25);
        xy(x + s * j, y - h, 1, h * 2 + 1, '#ce6dff');
        if (h > 0) xy(x + s * j, y - h + 1, 1, h + 1, '#fff1ff');
      }
      if (q > 1) xy(x - 1, 235 - q, 3, q * 2, '#301259');
      g.globalAlpha = 1;
    }
  }

  function cria(canvas, cores) {
    const g = canvas.getContext('2d'), janelas = [], ruas = vila(janelas), premio = taca(), cidadeAoFundo = cidade();
    const fundo = root.ValeMenu(W, H, { my: 202, fimNome: 81, mx: 20, base: 245 }, true);
    const fila = Array.from({ length: 8 }, (_, i) => CORES[cores[i]] || ouro);
    return function desenha(t) {
      pinta(g, () => {
        g.drawImage(fundo.fundo.c, 0, 0);
        fundo.anim(g, t * 1000, false);
        if (t < 7.96) {
          fogos(g, t);
          g.drawImage(ruas, 0, 0);
          for (const [x, y, hora, poste] of janelas) if (t >= hora) {
            halo(x, y, poste ? 17 : 8, poste ? '#ffb8398a' : '#ffb84965');
            if (poste) xy(x - 3, y - 3, 7, 7, '#ffae43');
            xy(x - 1, y - 1, 3, 4, '#ffd855'); xy(x - 1, y - 1, 2, 2, '#ffffbf');
          }
          moradores(t);
          const f = curva(t, 2.45, 3.3);
          if (f > 0) {
            g.globalAlpha = f;
            halo(X, 177, 56, '#ffb83eaf');
            const h = R(64 * f);
            g.drawImage(premio, 0, 0, 64, h, X - 32, 206 - h, 64, h);
            g.globalAlpha = 1;
            if (f === 1) for (let k = 0; k < 9; k++) {
              const a = k * 2.3, brilho = R(2 + 2 * sin(6 * t + k * 3));
              if (brilho > 1) estrela(X + cos(a) * 32, 162 + sin(a) * 25, '#fff2ad', brilho - 1);
            }
          }
          linha(g, t, fila);
        } else noite(g, t, cidadeAoFundo);
        const escurece = t < 7.96 ? curva(t, 7.7, 7.96) : 1 - curva(t, 7.96, 8.22);
        if (escurece > 0) { g.globalAlpha = escurece; xy(0, 0, W, H, '#08091c'); }
      });
    };
  }
  root.Renascer = { cria };
})(globalThis);
