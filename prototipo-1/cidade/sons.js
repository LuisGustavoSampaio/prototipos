// Os sons da Cidade Suspensa, com os mesmos instrumentos do jogo (tone, noise, sweep: veja Sfx no index.html).
// O desabamento é uma escada: cada etapa da cascata soa um degrau acima da anterior, com o mesmo baque de pedra embaixo.
(function (root) {
  'use strict';
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  root.CidadeSons = {
    // antes da queda: a madeira range. a.m: quantos blocos estão pra cair
    cdRange: ({ tone, sweep }, t, a) => { const v = Math.min(1, .45 + a.m / 30); tone(196, t, 0.1, 'sawtooth', 0.34 * v, 150); tone(262, t + 0.045, 0.08, 'sawtooth', 0.28 * v, 185); sweep(t, 0.13, 0.55 * v, 'bandpass', 700, 380, 2.2); },
    // uma peça chega no chão. Quanto maior e de mais alto, mais grave. a.m: blocos, a.d: quantas casas caiu, a.i: a ordem
    cdBaque: ({ tone, noise }, t, a) => { const p = Math.min(1, (a.m * .5 + a.d) / 9), f = 190 - 105 * p; tone(f, t, 0.1 + 0.12 * p, 'triangle', 0.5 + 0.45 * p, f * .38); noise(t, 0.05 + 0.08 * p, 0.3 + 0.35 * p, 1500 - 800 * p); if (p > .55) tone(58, t, 0.2, 'sine', 0.55, 40); },
    // a queda fechou outra linha. a.n: que etapa é (2, 3, 4...)
    cdDesaba: ({ tone, noise, sweep, semi }, t, a) => { const n = Math.min(6, a.n - 2) * 3; tone(82, t, 0.4, 'sine', 0.8, 40); sweep(t, 0.4, 0.42, 'lowpass', 900, 180, 0.7); noise(t + 0.02, 0.16, 0.4, 700); [0, 7, 12, 16].forEach((q, i) => tone(semi(294, n + q), t + 0.04 + i * 0.045, 0.16, 'triangle', 0.26)); tone(semi(588, n + 12), t + 0.22, 0.12, 'square', 0.07); },
    // não sobrou nada em cima do tabuleiro
    cdVazio: ({ tone, noise, sweep, semi }, t) => { tone(65, t, 0.7, 'sine', 0.95, 34); noise(t, 0.24, 0.5, 520); sweep(t + 0.08, 0.7, 0.2, 'highpass', 1800, 6200, 0.6); [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => tone(semi(392, n), t + 0.1 + i * 0.05, 0.32, 'triangle', 0.22)); },
    // o Carregador: ele avisa com um suspiro grave, a cidade escorrega, e tudo encosta
    cdVem: ({ tone, sweep }, t) => { tone(98, t, 0.34, 'triangle', 0.55, 78); tone(147, t + 0.05, 0.28, 'sine', 0.25, 117); sweep(t, 0.36, 0.2, 'bandpass', 520, 240, 1); },
    cdOmbro: ({ tone, noise, sweep }, t, a) => { const d = a.d || .3; tone(70, t, d + 0.12, 'sawtooth', 0.26, 52); sweep(t, d + 0.04, 0.5, 'bandpass', a.lado > 0 ? 380 : 900, a.lado > 0 ? 1000 : 340, 0.9); noise(t, d * .7, 0.22, 520); },
    cdEncosta: ({ tone, noise, semi }, t, a) => { const l = Math.min(8, a.l || 1); for (let i = 0; i < l; i++) { tone(semi(165, PENTA[i]), t + i * 0.016, 0.07, 'triangle', 0.42, semi(96, PENTA[i])); } noise(t, 0.08, 0.5, 1100); tone(62, t, 0.18, 'sine', 0.6, 42); },
    // ele segurou firme pra não derrubar ninguém
    cdSegura: ({ tone, sweep }, t) => { [0, 0.09, 0.18].forEach((d, i) => tone(110 + i * 12, t + d, 0.08, 'sawtooth', 0.36, 98 + i * 12)); sweep(t, 0.26, 0.28, 'bandpass', 300, 620, 1.4); tone(392, t + 0.28, 0.14, 'triangle', 0.22); },
    // a troca fechou linha: ele solta o ar, e três notas sobem como um peso saindo das costas. a.n: quantas linhas
    cdAlivio: ({ tone, sweep, semi }, t, a) => { sweep(t, 0.55, 0.42, 'bandpass', 1300, 340, 0.8); tone(220, t, 0.42, 'triangle', 0.32, 165); [0, 5, 9, 12, 17].slice(0, 2 + Math.min(3, a.n || 1)).forEach((n, i) => tone(semi(392, n), t + 0.16 + i * 0.075, 0.22, 'triangle', 0.28)); tone(65, t + 0.1, 0.22, 'sine', 0.5, 48); },
    // Fragilidade: o estilhaço que fechou a linha tilinta. a.n: quantos foram
    estilhaco: ({ tone, sweep, semi }, t, a) => { sweep(t, 0.05, 0.42, 'highpass', 4400, 2600, 1); const n = 2 + Math.min(4, a.n || 1); for (let i = 0; i < n; i++) { tone(semi(1318.5, PENTA[i]), t + 0.02 + i * 0.045, 0.16, 'triangle', 0.2); tone(semi(2637, PENTA[i]), t + 0.02 + i * 0.045, 0.06, 'sine', 0.11); } },
    // a Casa Torta reconhece a Fragilidade: a madeira estala baixinho
    cdEstala: ({ tone, sweep }, t) => { [0, 0.07, 0.19].forEach((d, i) => { sweep(t + d, 0.03, 0.34 - i * 0.06, 'highpass', 2600 + i * 500, 1900); tone(210 - i * 26, t + d, 0.07, 'sawtooth', 0.2, 120); }); },
    cdEspia: ({ tone }, t) => { tone(740, t, 0.05, 'triangle', 0.14); tone(988, t + 0.05, 0.07, 'triangle', 0.12); },
    // o fim: ele solta o ar, senta, e a cidade pousa
    cdSuspiro: ({ tone, sweep }, t) => { sweep(t, 1.1, 0.26, 'bandpass', 900, 260, 0.8); tone(196, t, 1, 'triangle', 0.28, 131); tone(294, t + 0.1, 0.8, 'sine', 0.14, 196); },
    cdPousa: ({ tone, noise, semi }, t) => { tone(52, t, 0.8, 'sine', 1, 32); tone(110, t, 0.4, 'triangle', 0.9, 44); noise(t, 0.5, 0.7, 480); [0, 4, 7, 11, 14, 19].forEach((n, i) => tone(semi(261.6, n), t + 0.16 + i * 0.08, 0.7, 'triangle', 0.18)); },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
