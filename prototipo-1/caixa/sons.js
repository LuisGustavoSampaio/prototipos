// Os sons da Caixa de Peças, com os mesmos instrumentos do jogo (tone, noise, sweep: veja Sfx no index.html).
// Cada material tem um timbre só dele: a Areia é chiado e grãos de madeira, o Espelho é vidro, a Semente é uma corda que sobe.
(function (root) {
  'use strict';
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
  root.CaixaSons = {
    // a areia corre por a.d segundos; cada grão que assenta é uma nota, sempre subindo
    cAreia: ({ sweep }, t, a) => { sweep(t, a.d + 0.08, 0.34, 'bandpass', 3600, 1300, 0.6); sweep(t, a.d * 0.8, 0.12, 'highpass', 5200, 3000, 0.7); },
    cGrao: ({ tone, noise, semi }, t, a) => { tone(semi(330, PENTA[Math.min(9, a.i)]), t, 0.055, 'triangle', 0.5, semi(210, PENTA[Math.min(9, a.i)])); noise(t, 0.028, 0.26, 3000); },
    // o vidro: um risco pra cima, e a cópia encaixa com a mesma pancada da peça, uma quinta acima
    cEspelho: ({ tone, sweep }, t) => { sweep(t, 0.1, 0.16, 'highpass', 2600, 7600, 0.9); tone(1568, t, 0.2, 'sine', 0.2); tone(2349, t + 0.035, 0.24, 'sine', 0.12); },
    cReflexo: ({ tone, noise }, t) => { tone(262, t, 0.1, 'triangle', 0.7, 118); noise(t, 0.04, 0.3, 1800); tone(1175, t + 0.01, 0.16, 'triangle', 0.2); tone(1760, t + 0.05, 0.2, 'sine', 0.13); },
    // a planta: terra, e depois uma nota a mais por bloco que cresce. a.n: 0, 1 ou 2
    cPlanta: ({ tone, noise, sweep }, t) => { tone(150, t, 0.09, 'sine', 0.6, 80); noise(t, 0.06, 0.24, 700); sweep(t + 0.04, 0.09, 0.14, 'bandpass', 1800, 3200, 1.1); },
    cBroto: ({ tone, sweep, semi }, t, a) => { const n = [0, 4, 7][a.n] || 0; tone(semi(392, n), t, 0.1, 'triangle', 0.42, semi(523.25, n)); tone(semi(784, n), t + 0.05, 0.09, 'triangle', 0.18); sweep(t, 0.07, 0.13, 'bandpass', 1500, 3000, 1.2); },
    cFlor: ({ tone, semi }, t) => [0, 4, 7, 12, 16].forEach((n, i) => tone(semi(784, n), t + i * 0.045, 0.16, 'sine', 0.2)),
    // a planta que espera: dois toques graves e macios, como quem se ajeita
    cEspera: ({ tone }, t) => { tone(294, t, 0.13, 'sine', 0.22, 262); tone(247, t + 0.17, 0.2, 'sine', 0.18, 208); },
    // pegar a peça já soa como ela
    cPega: ({ tone, noise, sweep }, t, a) => { if (a.m === 'areia') sweep(t, 0.1, 0.24, 'bandpass', 3000, 1900, 0.8); else if (a.m === 'espelho') { tone(1760, t, 0.12, 'sine', 0.16); tone(2637, t + 0.02, 0.1, 'sine', 0.07); } else { sweep(t, 0.08, 0.2, 'bandpass', 1500, 2900, 1.1); tone(659, t, 0.05, 'triangle', 0.14, 784); } },
    // uma peça sua chegou na mão
    cChega: ({ tone, sweep }, t, a) => { if (a.m === 'areia') { sweep(t, 0.16, 0.16, 'bandpass', 2600, 1500, 0.8); tone(494, t + 0.03, 0.12, 'triangle', 0.22); tone(740, t + 0.1, 0.14, 'triangle', 0.16); } else if (a.m === 'espelho') { tone(1318, t, 0.14, 'sine', 0.18); tone(1976, t + 0.07, 0.2, 'sine', 0.12); } else { tone(523.25, t, 0.08, 'triangle', 0.24, 659); tone(784, t + 0.08, 0.14, 'triangle', 0.2); } },
    // a Caixa abre, uma peça entra nela
    cAbre: ({ tone, noise, sweep }, t) => { tone(196, t, 0.07, 'triangle', 0.5, 262); noise(t, 0.04, 0.3, 1200); sweep(t + 0.04, 0.16, 0.18, 'bandpass', 700, 2600, 1); [523.25, 659.25, 783.99].forEach((f, i) => tone(f, t + 0.1 + i * 0.05, 0.08, 'triangle', 0.2)); },
    cEscolhe: ({ tone }, t, a) => { const f = { areia: 494, espelho: 740, semente: 587 }[a.m] || 587; tone(f, t, 0.06, 'triangle', 0.3); tone(f * 1.5, t + 0.05, 0.1, 'triangle', 0.22); },
    // a peça comum recebendo o material. a.i: a primeira ou a segunda da carta, que soa um tom acima
    cVira: ({ tone, noise, sweep, semi }, t, a) => {
      const n = a.i ? 4 : 0; if (a.m === 'areia') { sweep(t, 0.3, 0.3, 'bandpass', 4200, 1400, 0.7); [0, 1, 2, 3].forEach(q => tone(semi(523, n - q * 3), t + 0.05 + q * 0.055, 0.05, 'triangle', 0.24, semi(392, n - q * 3))); noise(t + 0.27, 0.04, 0.28, 1400); }
      else if (a.m === 'espelho') { sweep(t, 0.13, 0.16, 'highpass', 2400, 7000, 0.9); tone(semi(1318.5, n), t + 0.12, 0.26, 'sine', 0.24); tone(semi(1975.5, n), t + 0.15, 0.3, 'sine', 0.15); tone(semi(2637, n), t + 0.19, 0.22, 'sine', 0.08); }
      else { [0, 4, 7, 12].forEach((q, i) => tone(semi(392, n + q), t + i * 0.065, 0.09, 'triangle', 0.36, semi(415, n + q))); sweep(t + 0.24, 0.1, 0.18, 'bandpass', 1600, 3400, 1.2); }
    },
    // ela cai dentro da Caixa: madeira, e uma nota que sobe na segunda
    cGuarda: ({ tone, noise, semi }, t, a) => { const n = a && a.i ? 5 : 0; tone(170, t, 0.11, 'triangle', 0.8, 74); noise(t, 0.05, 0.4, 1000); tone(semi(659.25, n), t + 0.03, 0.12, 'triangle', 0.26); tone(semi(987.77, n), t + 0.075, 0.14, 'triangle', 0.18); },
    // os pontos que vieram por causa da peça
    cCredito: ({ tone, semi }, t, a) => { const f = { areia: 494, espelho: 740, semente: 587 }[a.m] || 587; [0, 7, 12].forEach((n, i) => tone(semi(f, n), t + i * 0.045, 0.09, 'square', 0.13)); },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
