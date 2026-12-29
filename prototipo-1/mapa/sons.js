// Os sons do mapa, feitos com os mesmos instrumentos dos sons do jogo (tone, noise, sweep: veja Sfx no index.html).
// t é a hora de tocar, a são os dados que a tela mandou.
(function (root) {
  'use strict';
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];   // cinco notas que sempre combinam: a escada do caminho
  root.MapaSons = {
    // tocar num lugar do mapa
    mToque: ({ tone, sweep, semi }, t, a) => { tone(semi(330, a.n || 0), t, 0.08, 'triangle', 0.5, semi(210, a.n || 0)); sweep(t, 0.03, 0.18, 'bandpass', 2400, 1700, 1.3); },
    mAbre: ({ tone }, t) => { tone(587, t, 0.05, 'triangle', 0.16); tone(880, t + 0.045, 0.08, 'triangle', 0.15); },
    mFecha: ({ tone }, t) => tone(440, t, 0.07, 'triangle', 0.18, 294),
    mPulo: ({ tone }, t, a) => tone(a.alto ? 392 : 294, t, a.alto ? 0.14 : 0.09, 'square', 0.1, a.alto ? 880 : 494),
// andar: passo de terra, e passo oco quando é em cima da ponte
    mPasso: ({ tone, noise }, t, a) => { if (a.madeira) { tone(a.i & 1 ? 262 : 233, t, 0.055, 'triangle', 0.42, 140); noise(t, 0.02, 0.14, 1900); } else { tone(a.i & 1 ? 122 : 108, t, 0.06, 'triangle', 0.36, 58); noise(t, 0.03, 0.1, 720); } },
    // a ponte: cada tábua que cai é uma nota mais aguda que a anterior, com a batida da madeira embaixo. A última fecha o acorde
    mTabua: ({ tone, noise, semi }, t, a) => { const n = PENTA[a.i % PENTA.length]; tone(semi(392, n), t, 0.09, 'square', 0.13); tone(semi(196, n), t, 0.1, 'triangle', 0.5, semi(150, n)); noise(t, 0.03, 0.22, 1300); },
    mPonte: ({ tone, sweep, semi }, t) => { [0, 7, 12, 16, 19].forEach((n, i) => tone(semi(523.25, n), t + i * 0.035, 0.24, 'triangle', 0.22)); sweep(t, 0.4, 0.16, 'highpass', 2200, 5200, 0.7); },
    // chegar numa parada: a pancada de encaixe do tabuleiro, com um acorde em cima
    mEncaixe: ({ tone, noise, semi }, t) => { tone(175, t, 0.13, 'triangle', 0.9, 66); tone(85, t, 0.13, 'sine', 0.5, 58); noise(t, 0.07, 0.55, 950); [0, 7, 12, 16].forEach((n, i) => tone(semi(523.25, n), t + 0.035 + i * 0.042, 0.14, 'triangle', 0.24)); },
    mAcende: ({ tone, semi }, t, a) => tone(semi(784, PENTA[a.i % 8]), t, 0.05, 'triangle', 0.13),
    mLiga: ({ tone, sweep, semi }, t, a) => { sweep(t, 0.16, 0.2, 'bandpass', 400, 2600, 1.4); tone(semi(523.25, a.n || 0), t + 0.02, 0.15, 'triangle', 0.28); tone(semi(783.99, a.n || 0), t + 0.08, 0.2, 'triangle', 0.22); },
    mFeito: ({ tone, semi }, t) => [0, 4, 7, 12].forEach((n, i) => tone(semi(659.25, n), t + i * 0.05, 0.13, 'triangle', 0.27)),
    // o caminho que ficou pra trás
    mRui: ({ tone, noise }, t) => { noise(t, 0.32, 0.4, 480); tone(140, t, 0.26, 'triangle', 0.45, 48); tone(98, t + 0.12, 0.2, 'triangle', 0.3, 44); },
    // grave demais some no alto-falante do celular: por isso o ronco tem uma camada mais alta
    mRonco: ({ tone, sweep }, t, a) => { const v = a.alto ? 1.4 : 1; tone(74, t, 0.5, 'sawtooth', 0.32 * v, 44); tone(148, t + 0.02, 0.4, 'sawtooth', 0.15 * v, 82); tone(222, t + 0.03, 0.3, 'square', 0.05 * v, 118); sweep(t, 0.42, 0.5 * v, 'bandpass', 420, 160, 1.2); },
    mQueda: ({ tone, noise, sweep, semi }, t) => { tone(96, t, 0.55, 'triangle', 1, 30); noise(t, 0.45, 0.9, 900); sweep(t + 0.05, 0.6, 0.35, 'highpass', 3200, 900, 0.7); [0, 7, 12, 16, 19].forEach((n, i) => tone(semi(392, n), t + 0.12 + i * 0.06, 0.3, 'square', 0.12)); },
    // o cristal: quebra numa nota limpa e o eco dela volta duas vezes, cada vez mais longe
    mEco: ({ tone, sweep, semi }, t) => { [0, 0.11, 0.22].forEach((d, i) => { const v = [0.34, 0.17, 0.08][i]; tone(semi(1046.5, 0), t + d, 0.16, 'triangle', v); tone(semi(1046.5, 7), t + d + 0.03, 0.14, 'triangle', v * 0.7); }); sweep(t, 0.09, 0.2, 'highpass', 5200, 3400, 0.8); },
    mCristal: ({ tone, semi }, t) => [0, 5, 12].forEach((n, i) => tone(semi(880, n), t + i * 0.05, 0.12, 'triangle', 0.2)),
    // falta um só na armadura do Guardião. Duas notas que ficam no ar
    mUltimo: ({ tone, semi }, t) => { [0, 5, 12].forEach((n, i) => tone(semi(880, n), t + i * 0.05, 0.12, 'triangle', 0.2)); [0, 0.2].forEach(d => { tone(semi(440, 1), t + 0.2 + d, 0.16, 'square', 0.07); tone(semi(440, 7), t + 0.2 + d, 0.16, 'triangle', 0.16); }); },
    // a armadura estoura: o baque embaixo, o vidro em cima, e os cacos caindo
    mArmadura: ({ tone, noise, sweep, semi }, t) => { tone(110, t, 0.5, 'triangle', 1, 34); noise(t, 0.3, 0.9, 1500); sweep(t, 0.34, 0.55, 'highpass', 2600, 6800, 0.7); [19, 16, 12, 9, 7, 4, 2].forEach((n, i) => tone(semi(1318, n), t + 0.05 + i * 0.042, 0.11, 'triangle', 0.22 - i * 0.02)); [0, 7, 12].forEach((n, i) => tone(semi(523.25, n), t + 0.34 + i * 0.05, 0.3, 'triangle', 0.26)); },
    // a bigorna: três marteladas que sobem, e o ferro cantando
    mForja: ({ tone, noise, semi }, t) => [0, 0.15, 0.3].forEach((d, i) => { noise(t + d, 0.05, 0.4, 3200); tone(semi(622, i * 4), t + d, 0.22, 'square', 0.1); tone(semi(1244, i * 4), t + d, 0.3, 'triangle', 0.2); }),
    mBau: ({ tone, sweep, semi }, t) => { tone(110, t, 0.16, 'sawtooth', 0.18, 165); [0, 4, 7, 12, 16].forEach((n, i) => tone(semi(523.25, n), t + 0.1 + i * 0.05, 0.16, 'triangle', 0.24)); sweep(t + 0.08, 0.3, 0.12, 'highpass', 2600, 5600, 0.7); },
    mCortina: ({ sweep }, t, a) => sweep(t, 0.26, 0.2, 'bandpass', a.abre ? 2400 : 480, a.abre ? 560 : 2600, 1.1),
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
