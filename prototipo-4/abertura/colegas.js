// ---------- Os colegas: todos iguais, sem rosto, de paletó e gravata azul. Fazem tudo juntos, no mesmo ritmo ----------
// Grandes no elevador e no banco do fretado (na mesma massa de modelar do Fred), pequenos no saguão
const Colegas = (() => {
  const { mapa, tela, R } = Px, { LW, LH, MEIO, bola, tubo, junta, parte, ponto: P, contorna } = Fred.massa;
  const TERNO = ['#101822', '#1c2938', '#28394c', '#36495e', '#4f6880'], PELE = ['#2c3e4d', '#46606f', '#5b768b', '#7391a6', '#96b2c3'], SAPATO = ['#07090d', '#0f141b', '#1c2530', '#33424f', '#5a6f7e'], COURO = ['#2a1810', '#4a2c1c', '#6b4230', '#8a5a40', '#b07a58'];

  // p: olha ('cima' ergue o queixo pro visor do elevador), senta, pende (a cabeça cai pro lado, de sono), vira (a maleta do outro lado)
  function desenha(p) {
    const d = new Array(LW * LH).fill(null), x = MEIO, cima = p.olha === 'cima' ? 1 : 0, t = p.pende || 0, hx = x + t * 4, hy = 13 + Math.abs(t) * 3 - cima;
    if (p.senta) {
      for (const s of [-1, 1]) { parte(d, tubo(x + s * 7.2, 54, x + s * 6.8, 65, 4, 3.3), TERNO); parte(d, bola(x + s * 7.4, 68.4, 4.8, 2.5), SAPATO); }
      for (const s of [-1, 1]) parte(d, bola(x + s * 7, 50.6, 6, 5.4), TERNO, .5);
    } else for (const s of [-1, 1]) { parte(d, tubo(x + s * 4.6, 44, x + s * 5, 60, 4.7, 3.6), TERNO); parte(d, bola(x + s * 5.8, 62.4, 5, 2.4), SAPATO); }
    // pescoço e tronco
    parte(d, tubo(x + t * 1.5, 19, x, 26, 2.8, 3.4), PELE, -.5); parte(d, junta(bola(x, 32, 11.2, 7.6), tubo(x, 33, x, 43.5, 10, 8.6)), TERNO, .2);
    // camisa, gravata igual à do Bob, lapelas e o crachá da firma
    for (let j = 0; j < 9; j++) { const l = Math.max(1, 7 - j * .75); P(d, x - l / 2, 25 + j, Math.round(l), 1, j < 1 ? '#ffffff' : '#e3eaee'); } P(d, x - 1, 25, 3, 2, '#173f7a'); P(d, x - 1, 25, 2, 1, '#86c0ff'); for (let j = 0; j < 10; j++) { const l = j < 7 ? 3 : j < 9 ? 2 : 1; P(d, x - 1 + (l === 1 ? 1 : 0), 27 + j, l, 1, '#2b6cc4'); P(d, x - 1, 27 + j, 1, 1, j < 9 ? '#4f8fe0' : '#2b6cc4'); if (l === 3) P(d, x + 1, 27 + j, 1, 1, '#173f7a'); }
    for (let j = 0; j < 9; j++) { P(d, x - 5 + Math.round(j * .45), 25 + j, 2, 1, TERNO[4]); P(d, x + 5 - Math.round(j * .45), 25 + j, 1, 1, TERNO[1]); } P(d, x, 38, 1, 5, TERNO[0]); P(d, x + 1, 40, 1, 1, TERNO[4]); P(d, x + 5, 31, 4, 5, '#0e1620'); P(d, x + 5, 31, 3, 4, '#f7f3e6'); P(d, x + 5, 31, 3, 1, '#2f8a9c'); P(d, x + 5, 33, 1, 1, '#5b768b');
    // braços: em pé, ao longo do corpo; sentado, as mãos em cima da maleta
    const maleta = p.vira ? -1 : 1; if (p.senta) {
      for (const s of [-1, 1]) { parte(d, tubo(x + s * 10.4, 29, x + s * 11.4, 39, 3.5, 3.2), TERNO); parte(d, tubo(x + s * 11.4, 38, x + s * 7, 42, 3.1, 2.7), TERNO, .3); }
      P(d, x - 9, 41, 19, 9, COURO[1]); P(d, x - 9, 41, 18, 8, COURO[2]); P(d, x - 9, 41, 18, 1, COURO[4]); P(d, x - 9, 45, 18, 1, COURO[1]); P(d, x - 1, 44, 3, 3, '#d9a93f'); P(d, x, 45, 1, 1, '#7a5518'); for (const s of [-1, 1]) parte(d, bola(x + .5 + s * 6, 41.4, 2.6, 2.1), PELE, .2);
    } else {
      const mx = x + maleta * 13.6; P(d, mx - 6, 50, 13, 9, COURO[1]); P(d, mx - 6, 50, 12, 8, COURO[2]); P(d, mx - 6, 50, 12, 1, COURO[4]); P(d, mx - 6, 53, 12, 1, COURO[1]); P(d, mx - 1, 52, 2, 2, '#d9a93f'); P(d, mx - 2, 48, 5, 1, COURO[1]); P(d, mx - 3, 49, 1, 1, COURO[1]); P(d, mx + 3, 49, 1, 1, COURO[1]);
      for (const s of [-1, 1]) { parte(d, tubo(x + s * 10.4, 29, x + s * 12, 38, 3.5, 3.2), TERNO, s < 0 ? .3 : 0); parte(d, tubo(x + s * 12, 38, x + s * 12.6, 45, 3.1, 2.7), TERNO, s < 0 ? .3 : 0); parte(d, bola(x + s * 12.8, 47, 2.6, 2.6), PELE, .2); }
    }
    // cabeça lisa, sem rosto, com o cabelo repartido e o fone da firma
    parte(d, bola(hx - 6.2, hy + 1.6, 1.8, 2.6), PELE); parte(d, bola(hx + 6.2, hy + 1.6, 1.8, 2.6), PELE); parte(d, bola(hx, hy + .4, 6.6, 8.2), PELE, .1);
    const alt = cima ? 4 : 6; for (let j = 0; j < alt; j++) { const y = hy - 8 + j, l = Math.sqrt(Math.max(0, 1 - Math.pow((y - hy - .4) / 8.9, 2))) * 7.2; P(d, hx - l, y, Math.round(l * 2), 1, '#1b2832'); } P(d, hx - 3, hy - 7, 4, 1, '#46617a'); P(d, hx - 5, hy - 6, 3, 1, '#2f4559'); P(d, hx + 2, hy - 8 + alt, 4, 1, '#1b2832'); P(d, hx - 7, hy - 4 + (cima ? -1 : 0), 1, 5, '#1b2832'); P(d, hx + 6, hy - 4 + (cima ? -1 : 0), 1, 5, '#1b2832');
    if (cima) P(d, hx - 3, hy + 7, 6, 1, PELE[1]); return contorna(d);
  }
  const album = {}, figura = (p = {}) => { const k = JSON.stringify(p); return album[k] || (album[k] = desenha(p)); };

  // ================= pequenos, do tamanho do Bob da rua: de costas, andando pro fretado =================
  const COR = { k: '#0d131a', h: '#1b2832', H: '#33485a', p: '#5b768b', P: '#8aa8bb', t: '#28394c', T: '#41586f', s: '#1c2938', w: '#e9eef1', m: '#6b4230', M: '#a06f4e', g: '#7d878c', c: '#c68763', C: '#e3a880', b: '#5a4a43', B: '#7a675d', W: '#eef2f6', V: '#c3cdd8', f: '#372c2c', F: '#4b3d3b' };
  const TRONCO = ['...kkkk....', '..kHhhhk...', '..khhhhk...', '..khhhhk...', '..kphhpk...', '...kppk....', '..kwwwwk...', '.kTttttsk..', 'kTtttttssk.', 'kTtttttssk.', 'kTtttttssk.', 'kTkttttksk.', 'kTkttttksk.', 'kpkttttkpk.', '.kkttttkMmk', '..ktttsmmmk'], PASSOS = [['..kttssmmmk', '..ktkkskkk.', '..ktk.ksk..', '..ktk.ksk..', '..kkk.kkk..'], ['..kttssmmmk', '..ktkkskkk.', '..ktk.ksk..', '..kkk.ksk..', '......kkk..'], ['..kttssmmmk', '..ktkkskkk.', '..ktk.ksk..', '..ktk.kkk..', '..kkk......']];
  // o Fred de costas: a careca, o cabelo dos lados e a camisa esticada
  const FRED = ['....kkkkk....', '...kCCCCck...', '..kbCCCccbk..', '..kbCCCccbk..', '..kbBcccbbk..', '...kccccck...', '..kWWWWWVk...', '.kWWWWWWVVk..', 'kWWWWWWWWVVk.', 'kWWkWWWWWkVk.', 'kCkWWWWWWVkck', 'kCkWWWWWVVkck', '.kkWWWWWVVkk.', '..kFFFFFffk..'], PERNAS = [['..kFFFkfffk..', '..kFFk.kffk..', '..kkkk.kkkk..'], ['..kFFFkfffk..', '..kFFk.kkkk..', '..kkkk.......'], ['..kFFFkfffk..', '..kkkk.kffk..', '.......kkkk..']];
  const costas = f => album['c' + f] || (album['c' + f] = mapa([...TRONCO, ...PASSOS[f]], COR)), fred = f => album['f' + f] || (album['f' + f] = mapa([...FRED, ...PERNAS[f]], COR));
  // o Bob de costas com o notebook debaixo do braço
  const comNota = img => { const k = album.nota || (album.nota = new Map()); if (k.has(img)) return k.get(img); const [c, g] = tela(img.width + 4, img.height); g.drawImage(img, 0, 0); R(g, 8, 7, 6, 5, '#1d1a1c'); R(g, 9, 8, 5, 3, '#aab4b8'); R(g, 9, 8, 5, 1, '#e3eaec'); R(g, 11, 9, 1, 1, '#5b676c'); k.set(img, c); return c; };
  // o que cada cena vai usar, uma pose por quadro
  const FILA = [{ olha: 'cima' }, { olha: 'cima', vira: 1 }, {}, { vira: 1 }, { senta: 1 }, { senta: 1, pende: 1 }, { senta: 1, pende: -1 }]; let feitas = 0; const aquece = () => { if (feitas < FILA.length) { figura(FILA[feitas++]); return true; } return false; };
  return { figura, costas, fred, comNota, aquece };
})();
