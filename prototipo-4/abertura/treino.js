// ---------- O treino: o Fred conduz, e o jogo que roda no monitor é o do protótipo 1 (pasta jogo/) ----------
const Treino = (() => {
  const { R, liso, marca } = Px;
  // cada exercício é uma fase curtinha, com a meta do tamanho da jogada. pecas: [forma, cor, linha, coluna].
  // alvo: onde a peça tem que entrar. Sem alvo, joga livre até a meta
  const PASSOS = [
    { meta: 80, ja: true, pecas: [['XXX', 'r', 7, 0], ['XX', 'y', 7, 6]], mao: [['XXX', 'b']], alvo: [7, 3], fala: 'Arraste a peça até o espaço vazio.', feito: 'Linha completa some e vira ponto.' },
    { meta: 80, pecas: [['X/X/X', 'g', 5, 4], ['X/X/X', 'b', 2, 4], ['XX', 'y', 7, 5], ['XX/XX', 'r', 6, 2]], mao: [['X/X', 'y']], alvo: [0, 4], fala: 'Com coluna é a mesma coisa.' },
    { meta: 320, pecas: [['XXX', 'g', 7, 0], ['XXX', 'b', 7, 5], ['XX', 'y', 6, 0], ['X', 'r', 6, 2], ['XXX', 'r', 6, 5], ['XXX/X..', 'y', 4, 0], ['.X/XX', 'b', 4, 6]], mao: [['XX/XX', 'g']], alvo: [6, 3], fala: 'Agora feche duas de uma vez.', feito: 'Duas juntas valem em dobro.' },
    { meta: 200, dica: [1, [6, 3]], pecas: [['XXX', 'r', 7, 0], ['XXX', 'g', 7, 5], ['XX', 'y', 6, 0], ['X', 'b', 6, 2], ['XX', 'b', 6, 5], ['X/X', 'g', 4, 1], ['XX', 'r', 5, 5]], mao: [['XX', 'b'], ['XX/XX', 'y'], ['X/X', 'r']], fala: 'Sua vez. Bata a meta com três peças.', feito: 'Meta batida. Amanhã ela aumenta.' },
  ], ERROU = 'Aí não. Preste atenção.', PERDEU = 'Não deu. De novo.';

  let quadro = null, J = null, som = true, agora = 0, ligou = -9, fila = [], pintado = '', passo = 0, vez = 0, fala = null, fim = false, ativo = false;
  const depois = (s, f) => { const v = vez; fila.push({ em: agora + s, f: () => { if (v === vez) f(); } }); }, diz = t => { if (!fala || fala.texto !== t) fala = { texto: t, em: agora }; }, P = () => PASSOS[passo], limpo = f => { const v = vez; J.limpa().then(() => { if (v === vez) f(); }); };

  // o jogo carrega escondido enquanto a pessoa ainda está na tela inicial. Se a internet falhar, tenta de novo
  function carrega(el) {
    let vezes = 0; const pede = () => { el.src = 'jogo/index.html?v=21' + (vezes ? '&r=' + vezes : ''); }; quadro = el;
    el.addEventListener('load', () => { J = null; try { J = el.contentWindow.Jogo || null; } catch (e) {} if (!J) { if (vezes++ < 6) setTimeout(pede, 1200 * vezes); return; } J.som(som); if (ativo && !fim) abre(passo); if (esperando) { const f = esperando; esperando = null; f(J); } }); pede();
  }
  // chama f assim que o jogo estiver carregado
  let esperando = null; function quando(f) { if (J) f(J); else esperando = f; }
  function abre(i, calma) { passo = i; diz(P().fala); if (J) { J.ouve({ soltou, errou, acertou, perdeu }); J.monta(P(), calma); } }
  function comeca(de = 0) { vez++; ativo = true; fila = []; ligou = agora; fim = false; fala = null; passo = de; diz(P().fala); if (quadro) { quadro.hidden = false; quadro.classList.remove('acende', 'apaga'); void quadro.offsetWidth; quadro.classList.add('acende'); } pintado = ''; depois(.02, () => abre(de, 620)); }
  function dorme() { vez++; ativo = false; fila = []; fala = null; fim = false; esperando = null; pintado = ''; }
  function para() { dorme(); if (quadro) quadro.hidden = true; if (J) J.limpa(); }

  // ---- o que o jogo avisa
  function soltou() { if (P().alvo && (P().feito || (fala && fala.texto === ERROU))) diz(P().feito || P().fala); }
  function errou() { const i = passo; diz(ERROU); depois(2.2, () => { if (passo === i && fala.texto === ERROU) diz(PASSOS[i].fala); }); }
  function acertou() { if (passo === PASSOS.length - 1) { diz(P().feito); depois(1.7, () => limpo(() => { fim = true; J.fecha(); })); } else depois(P().feito ? .5 : .1, () => limpo(() => abre(passo + 1))); }
  function perdeu() { diz(PERDEU); depois(1.5, () => limpo(() => abre(passo))); }

  // ---- a tela acesa por trás do jogo
  function pinta(g, dt) {
    agora += dt; const ja = fila.filter(q => q.em <= agora); fila = fila.filter(q => q.em > agora); for (const q of ja) q.f(); const W = g.canvas.width, H = g.canvas.height, t = agora - ligou; if (pintado === W + 'x' + H) return; if (t > .6) pintado = W + 'x' + H; R(g, 0, 0, W, H, '#071014'); if (t < .5) { const l = Math.round(72 * (1 - liso(.05, .4, t)) * Math.max(W / 152, H / 160)); if (l > 2) marca(g, Math.round(W / 2 - l / 2), Math.round(H / 2 - l / 2), l, '#8fd8c4'); } const v = liso(.2, .55, t); if (v > 0) for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) R(g, x, y, 8, 8, ((x + y) >> 3) & 1 ? '#0f2427' : '#12292d', v);
  }
  // a mesma tela já acesa, pros dias de trabalho
  function fundo(g) { const W = g.canvas.width, H = g.canvas.height; for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) R(g, x, y, 8, 8, ((x + y) >> 3) & 1 ? '#0f2427' : '#12292d'); }
  // o vidro: cantos arredondados, linhas de varredura bem leves e a moldura bege do monitor
  function vidro(g) {
    pintado = '';
    const W = g.canvas.width, H = g.canvas.height, im = g.createImageData(W, H), d = im.data, m = 2, raio = 11; for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k += 4) { const a = Math.min(x, W - 1 - x) - m, b = Math.min(y, H - 1 - y) - m, dentro = a >= 0 && b >= 0 && !(a < raio && b < raio && Math.hypot(raio - a, raio - b) > raio); let c; if (!dentro) { c = a < 0 || b < 0 ? (y < m ? [222, 214, 192, 255] : y >= H - m ? [140, 132, 112, 255] : [188, 180, 156, 255]) : [60, 56, 46, 255]; } else { const r = Math.pow(Math.abs(x / W - .5) * 2, 6) + Math.pow(Math.abs(y / H - .5) * 2, 8); c = [2, 8, 10, Math.min(110, (y % 3 === 0 ? 15 : 0) + r * 46)]; } d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = c[3]; } g.putImageData(im, 0, 0);
  }
  return { carrega, comeca, para, dorme, quando, pinta, fundo, vidro, som(v) { som = v; if (J) J.som(v); }, acorda() { if (J) J.acorda(); }, foca() { if (quadro) quadro.contentWindow.focus(); }, get fala() { return fala; }, get agora() { return agora; }, get fim() { return fim; }, get livre() { return !!J && J.livre; }, get passo() { return passo; }, get jogo() { return J; } };
})();
