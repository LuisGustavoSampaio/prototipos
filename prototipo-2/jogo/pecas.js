// ---------- Os blocos do pátio: plástico, metal, vidro e papel, desenhados no tamanho exato da casa ----------
// São os mesmos materiais da abertura (Cinema.bloco), com mais detalhe porque aqui aparecem de perto.
// n é o lado do bloco em pontos do desenho. Cada ponto ocupa um número inteiro de pontos da tela, então nada sai borrado.
const Pecas = (() => {
  const { mix, tela, R, acaso, memo } = Px, COR = Cinema.COR;

  // as garrafas, da maior pra menor. tira: que linhas saem primeiro quando a casa é mais baixa
  const GARRAFAS = [
    { n: 17, tira: [6, 11, 3], d: ['....bbb....', '....wwS....', '....CCM....', '...LCCMM...', '..LCCCCMM..', '.LbCCCCCMS.', '.LbCCCCCMS.', '.DDDDDDDDd.', '.DwwDwwwDd.', '.DDDDDDDDd.', '.LbCCCCCMS.', '.LbCCCCCMS.', '.LCMCMCMMS.', '..SSSSSSS..'] },
    { n: 15, tira: [5, 9], d: ['...bbb...', '...wwS...', '...CCM...', '..LCCMM..', '.LbCCCMS.', '.LbCCCMS.', '.DDDDDDd.', '.DwwwwDd.', '.DDDDDDd.', '.LbCCCMS.', '.LCMCMMS.', '..SSSSS..'] },
    { n: 10, tira: [6], d: ['..bb..', '..CC..', '.LCCM.', 'LbCCCM', 'DDDDDd', 'DwwwDd', 'LbCCCM', 'LCMCMS'] },
    { n: 0, tira: [], d: ['.bb.', '.CC.', 'LCCM', 'DDDd', 'LCCM', 'LCMS'] },
  ];
  const bloco = memo((i, n) => {
    const [c, g] = tela(n, n), r = (x, y, w, h, k) => R(g, x, y, w, h, k), cor = COR[i], b = '#ffffff', p = '#1d0f14';
    const T = { luz: mix(cor, b, .62), cl: mix(cor, b, .36), md: mix(cor, b, .16), es: mix(cor, p, .26), fu: mix(cor, p, .46), so: mix(cor, p, .62) }, perto = n >= 15, m = perto ? 2 : 1, q = n - m * 2, X = (n - 1) / 2;
    // o corpo: luz de cima e da esquerda, sombra embaixo e à direita, em dois degraus quando cabe
    r(0, 0, n, n, cor); r(0, 0, n, 1, T.cl); r(0, 0, 1, n, T.cl); r(0, n - 1, n, 1, T.so); r(n - 1, 0, 1, n, T.fu); if (perto) { r(1, 1, n - 2, 1, T.md); r(1, 1, 1, n - 2, T.md); r(1, n - 2, n - 2, 1, T.es); r(n - 2, 1, 1, n - 2, T.es); r(0, 0, 2, 1, T.luz); r(0, 0, 1, 2, T.luz); }

    if (i === 0) { // garrafa PET: tampa, gargalo, rótulo e o brilho do lado
      const M = GARRAFAS.find(q => n >= q.n), K = { b, w: '#ffe2d2', L: T.luz, C: T.cl, M: T.md, S: T.es, D: T.fu, d: T.so }, l = M.d.slice(), alto = perto ? n - 4 : n - 2; for (const k of M.tira) if (l.length > alto) l.splice(l.indexOf(M.d[k]), 1); const x = Math.round((n - l[0].length) / 2), y = Math.round((n - l.length) / 2); if (perto) for (let j = 4; j < l.length; j++) r(x + 2, y + j + 1, l[0].length - 2, 1, T.es); l.forEach((L, j) => [...L].forEach((q, k) => K[q] && r(x + k, y + j, 1, 1, K[q])));
    }
    if (i === 1) { // chapa ondulada, com rebite nos cantos e um amassado
      const e = perto ? 3 : 2, a = m + (perto ? 1 : 1), z = n - m - 1; for (let y = a; y < z; y += e) { r(m, y, q, 1, T.luz); if (e > 2) r(m, y + 1, q, 1, T.cl); if (y + e - 1 < z + 1) r(m, y + e - 1, q, 1, T.es); }
      if (perto) { for (const [x, y] of [[m, m], [n - m - 2, m], [m, n - m - 2], [n - m - 2, n - m - 2]]) { r(x, y, 2, 2, T.so); r(x, y, 1, 1, '#fff6cf'); } const y = Math.round(n * .56), x = Math.round(n * .5); r(x, y, Math.round(q * .34), 1, T.fu); r(x + 1, y + 1, Math.round(q * .22), 1, T.luz); } else for (const [x, y] of [[1, 1], [n - 2, 1], [1, n - 2], [n - 2, n - 2]]) r(x, y, 1, 1, T.so);
    }
    if (i === 2) { // vidraça: fundo mais claro e dois reflexos atravessados
      const a = m + (perto ? 1 : 0), l = n - a * 2, z = n - a - 1, k = n - 1 - (perto ? 2 : 1); r(a, a, l, l, T.md); for (let y = a + 1; y < z; y++) for (let x = a + 1; x < z; x++) { const d = x + y - k, t = perto ? (d >= -2 && d <= 0 ? (d === -2 ? T.cl : b) : d === 3 || d === 4 ? T.cl : 0) : (d === 0 || (d === -1 && n > 10) ? (d ? T.luz : b) : d === 3 ? T.cl : 0); if (t) r(x, y, 1, 1, t); } r(a, a, l, 1, T.es); r(a, a, 1, l, T.es); r(a, z, l, 1, T.cl); r(z, a, 1, l, T.cl);
    }
    if (i === 3) { // fardo de papelão: folhas empilhadas e a cinta no meio
      const e = 3; for (let y = m, k = 0; y < n - m; y += e, k++) { r(m, y, q, 1, T.luz); r(m, y + 1, q, 1, T.md); if (y + 2 < n - m) r(m, y + 2, q, 1, T.es); if (perto) { const v = acaso(k, n, 5); r(m + 1 + v * 4, y + 1, 2 + v * 3, 1, T.cl); r(n - m - 1 - (k % 2), y, 1 + (k % 2), 2, T.es); } }
      const l = perto ? 3 : 2, x = Math.round(X - l / 2 + .5); r(x - 1, m - 1, 1, q + 2, T.fu); r(x, 0, l, n, '#efe4c6'); r(x + l - 1, 0, 1, n, '#bfae84'); r(x + l, m - 1, 1, q + 2, T.es); if (perto) { r(x, 0, 1, n, '#fffaea'); const y = Math.round(X) - 1; r(x - 2, y, l + 4, 3, T.so); r(x - 1, y, l + 2, 2, '#d8c79c'); r(x - 1, y, l + 2, 1, '#fffaea'); }
    }
    return c;
  });
  // vira fundo de CSS já no tamanho do aparelho (k pontos da tela por ponto do desenho), pra não depender de o navegador ampliar sem borrar
  const fundo = (c, k) => { const [t, g] = tela(c.width * k, c.height * k); g.drawImage(c, 0, 0, t.width, t.height); return 'url(' + t.toDataURL() + ')'; }, url = memo((i, n, k) => fundo(bloco(i, n), k));

  // a casa vazia: cimento queimado, com um pouco de sujeira. São quatro, pra não repetir
  const vaga = memo((v, n) => { const [c, g] = tela(n, n), F = '#223a40'; R(g, 0, 0, n, n, F); R(g, 0, 0, n, 1, '#13242a'); R(g, 0, 0, 1, n, '#13242a'); R(g, 1, 1, n - 1, 1, '#1b2f35'); R(g, 1, 1, 1, n - 1, '#1b2f35'); R(g, 1, n - 1, n - 1, 1, '#2f4c53'); R(g, n - 1, 1, 1, n - 1, '#2b464d'); for (let i = 0; i < 5; i++) { const x = 2 + acaso(i, v, 21) * (n - 5), y = 2 + acaso(i, v, 22) * (n - 4); R(g, x, y, 1 + acaso(i, v, 23) * 2, 1, acaso(i, v, 24) > .5 ? '#294349' : '#1d3238'); } return c; });
  return { COR, bloco, fundo, url, vaga };
})();
