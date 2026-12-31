// Os sons do menu e da Oficina do Bob, com os mesmos instrumentos dos sons do jogo (veja Sfx no index.html). Curtos e baixos: são pra ouvir centenas de vezes.
// t é a hora de tocar, a são os dados que a tela mandou. Nada aqui toca sozinho: sempre vem de um toque da pessoa.
(function (root) {
  'use strict';
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  root.MenuSons = {
    // o botão: desce, volta, e o grande tem peso
    meAperta: ({ tone, sweep }, t, a) => { if (a.forte) { tone(150, t, 0.09, 'triangle', 0.8, 62); sweep(t, 0.05, 0.4, 'lowpass', 1100, 700); } else { tone(210, t, 0.05, 'triangle', 0.42, 120); sweep(t, 0.02, 0.14, 'highpass', 3200, 3200); } },
    meSolta: ({ tone }, t) => tone(560, t, 0.045, 'triangle', 0.24, 820),
    // sair pra aventura: sobe três degraus, com um tombo grave embaixo
    meVai: ({ tone, sweep, semi }, t) => { [0, 7, 12].forEach((n, i) => tone(semi(523.25, n), t + i * 0.045, 0.12, 'square', 0.12)); tone(131, t, 0.16, 'triangle', 0.55, 65); sweep(t + 0.02, 0.22, 0.12, 'bandpass', 700, 3600, 1.1); },
    meAbre: ({ tone, sweep }, t) => { tone(392, t, 0.06, 'triangle', 0.28); tone(587, t + 0.045, 0.1, 'triangle', 0.24); sweep(t, 0.09, 0.08, 'bandpass', 900, 2600, 1.2); },
    meFecha: ({ tone }, t) => { tone(587, t, 0.05, 'triangle', 0.24); tone(392, t + 0.045, 0.09, 'triangle', 0.22); },
    meLiga: ({ tone }, t, a) => { tone(523, t, 0.04, 'square', 0.08); tone(a.v ? 784 : 392, t + 0.04, 0.06, 'square', 0.08); },
    meEnche: ({ tone, semi }, t, a) => tone(semi(196, (a.k || 0) * 14), t, 0.05, 'triangle', 0.22),
    // a mesa: a nota é a da música do jogo naquele instante. a.f: a nota, em hertz   a.v: a força
    meNota: ({ tone }, t, a) => { const v = a.v || 1; tone(a.f, t, 0.42, 'triangle', 0.3 * v); tone(a.f * 2, t, 0.2, 'square', 0.04 * v); },
    meLinha: ({ tone, sweep, semi }, t, a) => { sweep(t, 0.09, 0.32, 'lowpass', 2600, 1200); const b = semi(a.f || 523.25, a.n > 1 ? 5 : 0); [0, 4, 7, 12].forEach((n, i) => tone(semi(b, n), t + 0.03 + i * 0.035, 0.14, 'square', 0.1)); },
    mePulo: ({ tone, semi }, t, a) => { const n = PENTA[(a.n || 0) % 8]; tone(semi(440, n), t, 0.09, 'square', 0.09, semi(440, n + 7)); },
    mePuxa: ({ tone }, t) => tone(300, t, 0.05, 'triangle', 0.22, 420),
    meCristal: ({ tone, semi }, t, a) => { const f = semi(1046.5, PENTA[(a.n || 0) % 8]); tone(f, t, 0.8, 'sine', 0.2); tone(f * 2.01, t, 0.4, 'sine', 0.07); },
    meJanela: ({ tone, sweep }, t) => { sweep(t, 0.16, 0.18, 'bandpass', 500, 2400, 1); tone(330, t + 0.05, 0.12, 'triangle', 0.16); },
    // a linha vira ponte e o Farol responde
    mePonte: ({ tone, semi }, t, a) => { const f = semi(392, PENTA[(a.i || 0) % 9]); tone(f, t, 0.3, 'triangle', 0.26); tone(f * 2, t, 0.18, 'sine', 0.1); },
    meFarol: ({ tone, semi }, t) => [0, 7, 12, 16].forEach((n, i) => tone(semi(392, n), t + i * 0.06, 0.6, 'sine', 0.17)),
    // a Oficina: a porta de enrolar, a sineta, as gavetas e as coisas no balcão
    ofPorta: ({ sweep, tone }, t, a) => { sweep(t, 0.14, 0.3, 'bandpass', a.sobe ? 380 : 900, a.sobe ? 900 : 380, 1.4); if (!a.sobe) tone(120, t + 0.12, 0.07, 'triangle', 0.5, 70); },
    ofSino: ({ tone }, t) => [1, 2.76, 5.4].forEach((m, i) => tone(1175 * m, t, [0.9, 0.4, 0.18][i], 'sine', [0.26, 0.09, 0.05][i])),
    ofGaveta: ({ tone, noise, semi }, t, a) => { noise(t, 0.03, 0.12, 1200); tone(semi(330, PENTA[(a.i || 0) % 7]), t, 0.05, 'triangle', 0.24); },
    ofMostra: ({ tone, semi }, t, a) => { const l = { comum: [0, 4], rara: [0, 5, 9], epica: [0, 4, 7, 12], lendaria: [0, 4, 7, 11, 16] }[a.r] || [0, 7]; tone(150, t, 0.05, 'triangle', 0.4, 95); l.forEach((n, i) => tone(semi(587.33, n), t + 0.02 + i * 0.038, 0.11, 'triangle', 0.24)); },
    ofSegredo: ({ tone }, t) => { tone(233, t, 0.16, 'sine', 0.36, 175); tone(349, t + 0.06, 0.16, 'sine', 0.14, 262); },
    ofNovo: ({ tone, semi }, t) => [0, 4, 7, 12, 16].forEach((n, i) => tone(semi(659, n), t + i * 0.05, i === 4 ? 0.3 : 0.1, 'square', 0.1)),
    ofLate: ({ tone, sweep }, t, a) => { for (let i = 0; i < (a.n || 2); i++) { const u = t + i * 0.17; tone(430, u, 0.1, 'sawtooth', 0.2, 235); tone(215, u, 0.08, 'square', 0.12, 130); sweep(u, 0.04, 0.12, 'bandpass', 1500, 900, 1); } },
    ofFunga: ({ sweep }, t) => { for (let i = 0; i < 3; i++) sweep(t + i * 0.11, 0.06, 0.12, 'bandpass', 1900, 2600, 3); },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
