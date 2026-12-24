// ---------- O pátio: o jogo do protótipo 1 com a cara da Recibloco ----------
// As regras estão em core.js, cópia idêntica à do protótipo 1. Aqui está a tela dele: arrastar com ímã, prévia, conta em
// sequência, combo, cadeia e queda, com os mesmos tempos. O que muda é a roupa: Fichas são quilos, Mult é o preço do quilo,
// os pontos são reais, e quem limpa a linha é a prensa.
// Por enquanto só existe o treino. Loja, relíquias, melhorias, chefes, moedas e mochila continuam em core.js, sem uso aqui.
const Jogo = (() => {
  const C = Core, COLORS = Pecas.COR, $ = id => document.getElementById(id), root = document.documentElement.style, reduce = Cinema.calmo, hapEl = $('hap');
  const E = { palco: $('treino'), painel: $('painel'), board: $('board'), wrap: $('wrap'), hand: $('hand'), drag: $('drag'), calc: $('calc') };
  const num = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'), real = v => 'R$ ' + num(v), quilos = v => num(v) + ' kg', settings = { vib: true };
  let S = null, M = null, cell = 40, gap = 3, px = 3, inset = 12, busy = false, drag = null, marked = [], licoes = 5, ouvinte = {}, nitidez = 1;
  const ouve = (n, ...a) => { if (ouvinte[n]) ouvinte[n](...a); };

  // ---------- Tamanho: tudo em pontos do desenho, no mapa do cenário. px é quanto um ponto ocupa na tela ----------
  const poeEm = (el, x, y, w, h) => { el.style.left = x * px + 'px'; el.style.top = y * px + 'px'; el.style.width = w * px + 'px'; el.style.height = h * px + 'px'; };
  function size() {
    const w = E.palco.clientWidth, h = E.palco.clientHeight; if (!w || !h) return false;
    M = Cenario.mapa(w, h, licoes); px = gap = M.S; cell = M.N * px; inset = M.B * px; nitidez = Math.max(1, Math.round(px * (devicePixelRatio || 1)));
    root.setProperty('--px', px + 'px'); root.setProperty('--gap', gap + 'px'); root.setProperty('--cell', cell + 'px'); root.setProperty('--letra', Math.max(.7, Math.min(1.4, M.letra)));
    for (let i = 0; i < 4; i++) { root.setProperty('--t' + i, Pecas.url(i, M.N, nitidez)); }
    poeEm(E.painel, M.painel.x, M.painel.y, M.painel.w, M.painel.h); poeEm(E.wrap, M.mesa.x, M.mesa.y, M.mesa.w, M.mesa.h); poeEm(E.hand, M.mao.x + 3, M.mao.y + 6, M.mao.w - 6, M.mao.h - 12);
    Cenario.mede(M); fxSize(); return true;
  }

  // ---------- Som: os mesmos avisos e notas do protótipo 1, mais a pancada da prensa ----------
  const Sfx = (() => {
    let ctx = null, master = null;
    // a mesma mesa de som da abertura: um botão de mudo só, e no celular o som já entra liberado
    function init() { SomAbertura.liga(); const m = SomAbertura.mesa; if (!m) { ctx = null; return; } if (m.a !== ctx) { ctx = m.a; master = ctx.createGain(); master.gain.value = 0.42; master.connect(m.saida); } }
    function tone(freq, t0, dur, type, vol, slideTo) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(master);
      o.start(t0); o.stop(t0 + dur + 0.02);
    }
    function noise(t0, dur, vol, freq) {
      const len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t0);
    }
    // ruído com o filtro andando de f1 pra f2 (o "fuuum" do fogo)
    function sweep(t0, dur, vol, type, f1, f2, q) {
      const len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = buf; f.type = type; f.Q.value = q || 0.8;
      f.frequency.setValueAtTime(f1, t0); f.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.06, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(master); src.start(t0); src.stop(t0 + dur + 0.02);
    }
    const semi = (base, n) => base * Math.pow(2, n / 12);
    function play(name, a) {
      if (!ctx || ctx.state !== 'running' || E.palco.hidden) return;
      const t = ctx.currentTime + 0.01;
      try {
        if (name === 'pick') tone(740, t, 0.04, 'square', 0.12);
        else if (name === 'place') {
          // peso da peça (a.w): 0 = 1 bloco ... 4 = 6 blocos ou mais (3×3). Sem peso, o "tum" de sempre.
          const w = a && a.w != null ? a.w : -1;
          if (w === 0) { tone(1250, t, 0.035, 'square', 0.11, 820); sweep(t, 0.02, 0.25, 'highpass', 4000, 4000); }                                   // clique leve e agudo
          else if (w === 1) { tone(560, t, 0.05, 'triangle', 0.5, 320); sweep(t, 0.03, 0.35, 'bandpass', 2600, 2600, 1.2); }                          // encaixe curto
          else if (w === 2) { tone(270, t, 0.09, 'triangle', 0.7, 120); noise(t, 0.05, 0.45, 1500); }                                               // impacto intermediário
          else if (w === 3) { tone(175, t, 0.13, 'triangle', 0.85, 70); tone(85, t, 0.12, 'sine', 0.5, 60); noise(t, 0.07, 0.55, 950); }            // encorpado
          else if (w === 4) { tone(115, t, 0.22, 'triangle', 1, 40); tone(55, t, 0.24, 'sine', 0.8, 38); noise(t, 0.14, 0.7, 520); sweep(t + 0.06, 0.12, 0.25, 'bandpass', 1800, 1800, 1.2); } // pancada grave
          else { tone(190, t, 0.09, 'triangle', 0.8, 70); noise(t, 0.05, 0.35, 900); }
        }
        // a prensa: o ferro bate, o chão responde. a.n é quantas linhas foram de uma vez
        else if (name === 'prensa') { const f = Math.min(4, a.n); tone(98 - f * 6, t, 0.34 + f * 0.05, 'sawtooth', 1.15, 30); tone(150, t, 0.2, 'sine', 1.25, 42); noise(t, 0.2, 1 + f * 0.12, 760); [[430, .26], [632, .18], [899, .13], [1217, .09]].forEach(([h, v]) => tone(h, t, 0.13, 'square', v)); sweep(t + 0.16, 0.3, 0.34, 'highpass', 5200, 2600, 0.5); }
        else if (name === 'arma') { tone(210, t, 0.05, 'square', 0.12, 260); sweep(t, 0.05, 0.12, 'highpass', 3200, 3200); }
        else if (name === 'esteira') { for (let i = 0; i < 7; i++) sweep(t + i * 0.075, 0.05, 0.2, 'bandpass', 420 + (i % 2) * 90, 380, 2); tone(66, t, 0.56, 'sawtooth', 0.22, 58); }
        else if (name === 'miss') tone(150, t, 0.12, 'square', 0.15, 95);
        else if (name === 'tick') tone(1200, t, 0.014, 'square', 0.05);
        else if (name === 'boom') { tone(110, t, 0.22, 'triangle', 0.9, 40); noise(t, 0.18, 0.6, 700); }
        else if (name === 'combo') [0, 7, 12].forEach((n, i) => tone(semi(semi(659, Math.min(10, a.n * 2)), n), t + i * 0.04, 0.08, 'square', 0.22));
        else if (name === 'fall') { tone(150, t, 0.08, 'triangle', 0.55, 75); noise(t, 0.04, 0.25, 700); }
        // cada bônus da conta toca uma nota mais aguda que a anterior
        else if (name === 'hit') tone(semi(a.k === 'chips' ? 440 : 523.25, Math.min(24, a.step)), t, 0.07, 'square', 0.3);
        else if (name === 'fecha') { tone(659, t, 0.06, 'triangle', 0.34); tone(988, t + 0.055, 0.12, 'triangle', 0.3); }
        else if (name === 'slam') { tone(a.big ? 90 : 130, t, 0.22, 'triangle', 0.9, 40); noise(t, 0.12, a.big ? 0.8 : 0.5, 1600); }
        else if (name === 'coin') tone(1400 + (a.i % 6) * 80, t, 0.04, 'square', 0.12);
        else if (name === 'near') tone(880, t, 0.08, 'square', 0.2);
        else if (name === 'back') tone(420, t, 0.09, 'triangle', 0.3, 240);
        else if (name === 'clear') {
          // quanto maior o combo, mais aguda a sequência; mais linhas, mais notas
          const base = semi(523.25, Math.min(12, (a.combo - 1) * 2));
          const notes = [0, 4, 7, 12, 16, 19].slice(0, 2 + Math.min(4, a.lines));
          notes.forEach((n, i) => tone(semi(base, n), t + 0.05 + i * 0.05, 0.12, 'square', 0.28));
          if (a.mono) [24, 28, 31].forEach((n, i) => tone(semi(base, n), t + 0.05 + notes.length * 0.05 + i * 0.04, 0.1, 'triangle', 0.25));
        }
        else if (name === 'voa') sweep(t + a.d, 0.2, 0.2, 'bandpass', 700, 2400, 1.1);
        else if (name === 'deal') { tone(392, t, 0.05, 'triangle', 0.22); tone(523.25, t + 0.05, 0.06, 'triangle', 0.22); }
        else if (name === 'comboLost') { tone(440, t, 0.12, 'square', 0.2, 300); tone(300, t + 0.12, 0.3, 'triangle', 0.3, 110); noise(t + 0.1, 0.18, 0.45, 1500); }
        else if (name === 'comboWarn') { tone(494, t, 0.07, 'square', 0.2); tone(494, t + 0.12, 0.07, 'square', 0.2); }
        else if (name === 'fireOn') { sweep(t, 0.6, 0.75, 'bandpass', 220, 3200, 0.9); tone(110, t, 0.5, 'sawtooth', 0.12, 55); tone(660, t + 0.05, 0.5, 'sine', 0.16, 1320); tone(990, t + 0.12, 0.45, 'sine', 0.1, 1980); }
        else if (name === 'fireGrow') { sweep(t, 0.35, 0.4, 'bandpass', 500, 2600, 0.9); tone(880, t, 0.3, 'sine', 0.08, 1320); }
        else if (name === 'fireFlare') sweep(t, 0.16, 0.1 + a.v * 0.18, 'bandpass', 800, 1900, 1.2);
        else if (name === 'fireCrackle') sweep(t, 0.02 + Math.random() * 0.02, 0.03 + Math.random() * 0.05, 'highpass', 2200 + Math.random() * 2500, 2000, 0.7);
        else if (name === 'fireOut') { sweep(t, 0.8, 0.35, 'highpass', 4500, 1200, 0.6); tone(1320, t, 0.6, 'sine', 0.08, 440); }
        else if (name === 'won') [0, 4, 7, 12, 16].forEach((n, i) => tone(semi(392, n), t + i * 0.09, i === 4 ? 0.4 : 0.1, 'square', 0.26));
        else if (name === 'lost') [7, 4, 0, -5].forEach((n, i) => tone(semi(392, n), t + i * 0.15, 0.2, 'triangle', 0.32));
      } catch (e) {}
    }
    return { init, play };
  })();

  // ---------- Fogo fantasma ----------
  // No meio da conta, quando caixa + quilos × preço passa da meta, os dois mostradores pegam fogo na hora, como fornalha.
  // Quanto mais sobra, maior o fogo; 3× a meta ou mais ganha miolo branco. Apaga quando a jogada termina.
  const Fogo = (() => {
    const P = 3, U = 12;   // pixel do fogo, sobra pros lados, espaço acima (nada sai por baixo da caixa)
    const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    // ponta escura → fundo → corpo → claro → miolo → branco
    const PAL = {
      chips: ['#5c1a0c', '#b8400f', '#ee7a1c', '#ffb636', '#ffe795', '#ffffff'].map(hex),
      mult: ['#4a0d18', '#9e1f2c', '#e2453a', '#ff8450', '#ffd09a', '#ffffff'].map(hex)
    };
    function hash(x, y) { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    function vnoise(x, y) {
      const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    }
    // intensidade de uma chama: forte na base, pontas soltas em cima
    function flameI(x, y, ys, Hm, t, rise, seed) {
      const h = (ys - y) / Hm;
      if (h > 1.7) return -1;
      const hp = h > 0 ? h : 0, sway = Math.sin(t * 2.3 + y * 0.23 + seed) * 1.3 * hp;
      const n = 0.62 * vnoise((x + sway) * 0.3 + seed * 7, y * 0.2 + t * 2.4 * rise) + 0.38 * vnoise((x + sway) * 0.62 + seed * 3, y * 0.42 + t * 6 * rise);
      return 1.06 - h * 1.12 + (n - 0.5) * (0.3 + 1.1 * hp);
    }
    class Fire {
      constructor(box, pal, seed) {
        this.box = box; this.pal = pal; this.seed = seed;
        this.L = 0; this.Lt = 0; this.fl = 0; this.hot = false; this.sparks = []; this.dirty = true;
        this.c = document.createElement('canvas'); this.c.className = 'fire'; this.c.setAttribute('aria-hidden', 'true');
        box.appendChild(this.c); this.ctx = this.c.getContext('2d');
        if (window.ResizeObserver) new ResizeObserver(() => { this.dirty = true; }).observe(box);
      }
      size() {
        if (!this.dirty && this.img) return; this.dirty = false;
        const W = Math.max(8, Math.round(this.box.offsetWidth / px)), Hb = Math.max(6, Math.round(this.box.offsetHeight / px));
        if (W === this.W && Hb === this.Hb && this.S === px && this.img) return; this.S = px;
        this.W = W; this.Hb = Hb; this.cw = W + 2 * P; this.ch = U + Hb;
        this.c.width = this.cw; this.c.height = this.ch;
        const s = this.c.style, bw = px;   // a borda da caixa
        s.left = (-bw - P * px) + 'px'; s.top = (-bw - U * px) + 'px'; s.width = this.cw * px + 'px'; s.height = this.ch * px + 'px';
        this.img = this.ctx.createImageData(this.cw, this.ch);
      }
      set(level, hot) {
        const was = this.Lt; this.Lt = level; this.hot = hot;
        if (level > 0 && was === 0) { this.fl = 1.4; this.spark(22, 1.5); }
        else if (level > was + 0.04) { this.fl = Math.max(this.fl, 0.9); this.spark(10, 1.2); }
        if (level === 0 && was > 0) this.spark(26, 0.8, true);
      }
      flare(a) { if (this.Lt <= 0) return; this.fl = Math.min(1.6, this.fl + a); this.spark(Math.round(a * 9), 1 + a * 0.4); }
      // faíscas saem mais dos lados (onde a chama é alta) e um pouco de baixo
      spark(n, sp, out) {
        if (!this.W) return;
        for (let i = 0; i < n; i++) {
          const corner = Math.random() < 0.4, right = Math.random() < 0.5;
          const x = corner ? (right ? P + this.W - 1 : P) + (Math.random() - 0.5) * 3 : P + 1 + Math.random() * (this.W - 2);
          const y = U - 1 - Math.random() * (out ? 2 : 3 + this.L * 4);
          this.sparks.push({ x, y, vx: (Math.random() - 0.5) * 6 + (corner ? (right ? 2 : -2) : 0), vy: -(10 + Math.random() * 16) * sp, life: 0, max: (out ? 0.8 : 0.45) + Math.random() * 0.6, ph: Math.random() * 6 });
        }
      }
      clear() { this.L = 0; this.Lt = 0; this.fl = 0; this.sparks = []; }
      busy() { return this.L > 0.01 || this.Lt > 0 || this.sparks.length > 0 || this.fl > 0.02; }
      put(x, y, c, a = 255) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.cw || y >= this.ch) return; const o = (y * this.cw + x) * 4, d = this.img.data; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = a; }
      frame(t, dt) {
        this.size();
        this.L += (this.Lt - this.L) * Math.min(1, dt * (this.Lt > this.L ? 7 : 3.2));
        this.fl *= Math.exp(-dt * 3);
        this.img.data.fill(0);
        const { cw, ch, W, Hb, pal, seed } = this, L = this.L, fl = this.fl;
        if (L > 0.015) {
          // Línguas de fogo que nascem logo acima da caixa e sobem (mais altas nos cantos); nos lados a chama
          // nasce no meio da lateral e sobe por fora da caixa. Nada na borda, nada dentro e nada por baixo.
          const top = U, hot = this.hot || fl > 1.15, rise = 1 + fl * 0.7, boost = 1 + 0.35 * fl;
          const Hmax = U - 1.5, amp = (0.45 + 0.55 * L) * (this.hot ? 1.15 : 1);   // 3× a meta: chama mais alta e com miolo branco
          const sideBase = top + Math.max(2, Math.round(Hb * (0.15 + 0.55 * L)));   // quanto mais fogo, mais a chama desce pelos lados
          for (let x = 0; x < cw; x++) {
            const xi = x - P, out = xi < 0 ? -xi : xi > W - 1 ? xi - (W - 1) : 0;
            const de = out ? 0 : Math.min(xi, W - 1 - xi);
            const flick = 0.9 + 0.1 * Math.sin(t * 7.3 + x * 0.53 + seed);
            const tn = vnoise(x * 0.42 + seed * 5, t * 1.4), tongue = Math.min(1, Math.max(0, (tn - 0.28) / 0.45));   // línguas separadas, com espaço entre elas
            const corner = Math.exp(-(de * de) / (2 * 2.4 * 2.4));
            let H = Hmax * amp * (0.12 + 0.7 * tongue + 0.3 * corner) * boost * flick;
            const ysT = top + 0.6 - (1 - Math.max(tongue, corner)) * 1.6;            // base da língua (abaixo dela não acende)
            if (out) H = 0;                                                        // em cima, só na largura da caixa
            const tc = Math.max(tongue, corner), cap = tc > 0.7 ? 5 : tc > 0.45 ? 4 : tc > 0.25 ? 3 : 2;   // miolo claro só nas línguas fortes
            const sideCol = out ? out : de === 0 ? 0 : -1;                       // 0 = a própria borda da caixa
            const Hs = sideCol >= 0 ? (sideBase - top) + H * 0.85 : 0;
            for (let y = 0; y < ch; y++) {
              let I = -1;
              const yb = ysT - 1;                                                // a chama nasce acima da borda (a borda fica limpa)
              if (y < top && y <= yb + 0.4 && H > 0.5) I = flameI(x, y, yb, H, t, rise, seed) - 0.22 * (1 - tongue);   // entre as línguas a base é fraca
              // lados: por fora da caixa (a coluna colada nela é a mais forte), nunca em cima da borda
              if (sideCol >= 1 && sideCol <= 2 && y <= sideBase && Hs > 0.5) I = Math.max(I, flameI(x, y, sideBase + 0.5, Hs, t, rise, seed + 3) - (sideCol - 1) * 0.3);
              if (y >= top && sideCol < 1) I = -1;                               // nada na borda nem dentro da caixa
              if (y < 2) I -= (2 - y) * 0.3;                                     // nunca encosta no teto do canvas
              if (I < 0.17) continue;
              const k = Math.min(cap, I > 0.97 && hot ? 5 : I > 0.86 ? 4 : I > 0.68 ? 3 : I > 0.5 ? 2 : I > 0.33 ? 1 : 0);
              this.put(x, y, pal[k]);
            }
          }
          {   // tira pixel solto (que encosta em 1 vizinho ou nenhum); as faíscas vêm depois e não entram nisso
            const d = this.img.data, A = new Uint8Array(cw * ch);
            for (let i = 0; i < cw * ch; i++) A[i] = d[i * 4 + 3] > 0 ? 1 : 0;
            for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
              const i = y * cw + x; if (!A[i]) continue;
              const nb = (x > 0 && A[i - 1]) + (x < cw - 1 && A[i + 1]) + (y > 0 && A[i - cw]) + (y < ch - 1 && A[i + cw]);
              if (nb <= 1) d[i * 4 + 3] = 0;
            }
          }
          const rate = (L * 6 + fl * 20) * dt;
          if (Math.random() < rate % 1) this.spark(1, 1);
          for (let k = 1; k <= rate; k++) this.spark(1, 1);
        }
        this.sparks = this.sparks.filter(e => {
          e.life += dt; if (e.life >= e.max) return false;
          e.x += (e.vx + Math.sin(t * 6 + e.ph) * 4) * dt; e.y += e.vy * dt; e.vy *= Math.exp(-dt * 0.8);
          if (e.y < 0) return false;
          const k = e.life / e.max;
          if (k > 0.7 && Math.sin(t * 40 + e.ph) < 0) return true;      // pisca antes de sumir
          this.put(e.x, e.y, pal[k < 0.3 ? 4 : k < 0.6 ? 3 : 2]);
          return true;
        });
        this.ctx.putImageData(this.img, 0, 0);
        this.box.classList.toggle('burn', L > 0.05 || this.Lt > 0);
        return L;
      }
    }
    let fires = null, raf = 0, lastT = 0, crackleT = 0, lit = false;
    const all = () => fires ? [fires.chips, fires.mult] : [];
    function make() { if (!fires) fires = { chips: new Fire($('chipsBox'), PAL.chips, 1.3), mult: new Fire($('multBox'), PAL.mult, 4.7) }; }
    function loop(t) {
      const dt = Math.min(0.05, lastT ? (t - lastT) / 1000 : 0.016); lastT = t;
      const tt = t / 1000, L = Math.max(fires.chips.frame(tt, dt), fires.mult.frame(tt, dt));
      if (L > 0.05 && lit) { crackleT -= dt; if (crackleT <= 0) { Sfx.play('fireCrackle'); crackleT = 0.06 + Math.random() * (0.35 - L * 0.25); } }
      if (all().some(f => f.busy())) raf = requestAnimationFrame(loop);
      else { raf = 0; lastT = 0; all().forEach(f => f.frame(tt, 0)); }
    }
    const wake = () => { if (!raf) { lastT = 0; raf = requestAnimationFrame(loop); } };
    // run = o que já tem no caixa + quilos × preço de agora; which = o mostrador que acabou de receber bônus
    function check(run, which) {
      if (reduce || !S.target || run < S.target) return;
      make();
      const r = run / S.target, lv = 0.5 + 0.5 * Math.min(1, (r - 1) / 2), hot = r >= 3;
      if (!lit) {
        lit = true;
        fires.chips.set(lv, hot); fires.mult.set(lv, hot);
        Sfx.play('fireOn'); vibe([30, 30, 50]);
      } else {
        const grew = lv > fires.mult.Lt + 0.04;
        fires.chips.set(Math.max(lv, fires.chips.Lt), hot); fires.mult.set(Math.max(lv, fires.mult.Lt), hot);
        if (grew) Sfx.play('fireGrow');
        if (which && fires[which]) { fires[which].flare(0.5); Sfx.play('fireFlare', { v: 0.5 }); }
      }
      wake();
    }
    function slam() { if (!lit) return; fires.chips.flare(0.9); fires.mult.flare(0.9); Sfx.play('fireFlare', { v: 1 }); wake(); }
    function out(quiet) { if (!lit) return; lit = false; fires.chips.set(0, false); fires.mult.set(0, false); if (!quiet) Sfx.play('fireOut'); wake(); }
    function reset() { lit = false; all().forEach(f => f.clear()); if (fires) wake(); }
    return { check, slam, out, reset, isLit: () => lit };
  })();

  // ---------- Pedacinhos de pixel que voam quando um bloco estoura ----------
  const fxc = $('fxc'), fx = fxc.getContext('2d');
  let parts = [], fxRaf = 0, fxLast = 0, fxD = 1;
  // do tamanho que a camada tem na tela: no celular o innerWidth muda sozinho quando algo passa da borda
  function fxSize() {
    fxD = Math.min(2, window.devicePixelRatio || 1);
    fxc.width = Math.round((fxc.offsetWidth || innerWidth) * fxD); fxc.height = Math.round((fxc.offsetHeight || innerHeight) * fxD);
    fx.setTransform(fxD, 0, 0, fxD, 0, 0); fx.imageSmoothingEnabled = false;
  }
  function burst(x, y, color, n, power) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = (90 + Math.random() * 230) * power;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 170 * power, s: (Math.random() < 0.3 ? 3 : 2) * px, c: Math.random() < 0.22 ? '#ffffff' : color, life: 0.4 + Math.random() * 0.35, t: 0 });
    }
    acendeFx();
  }
  function acendeFx() { if (!fxRaf) { fxLast = 0; fxRaf = requestAnimationFrame(fxFrame); } }
  function fxFrame(t) {
    const dt = Math.min(0.05, (t - (fxLast || t)) / 1000) || 0.016; fxLast = t;
    fx.clearRect(0, 0, fxc.width / fxD, fxc.height / fxD);
    parts = parts.filter(p => {
      p.t += dt; if (p.t >= p.life) return false;
      if (p.t < 0) return true;   // ainda não é a vez dela
      p.vy += (p.g == null ? 1500 : p.g) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.brilho) {   // estrelinha: ponto, cruz, ponto
        const a = p.t / p.life, r = a < 0.18 || a > 0.82 ? 0 : a < 0.36 || a > 0.62 ? 1 : 2, q = p.s, x = Math.round(p.x - q / 2), y = Math.round(p.y - q / 2);
        fx.fillStyle = p.c; fx.fillRect(x - q * r, y, q * (2 * r + 1), q); fx.fillRect(x, y - q * r, q, q * (2 * r + 1));
        return true;
      }
      const sz = p.t > p.life * 0.65 ? Math.max(px, p.s - px) : p.s;
      fx.fillStyle = p.c; fx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
      return true;
    });
    fxRaf = parts.length ? requestAnimationFrame(fxFrame) : 0;
  }
  addEventListener('resize', fxSize);

  // ---------- Desenho ----------
  // vaga: quantos pontos de lado tem cada bloco da peça parada na esteira
  const forma = (p, extra) => { let h = ''; for (const row of C.SHAPES[p.s]) for (const ch of row) h += ch === 'X' ? '<i class="b"></i>' : '<i class="e"></i>'; return '<div class="peca" style="--t:var(--t' + p.c + ');grid-template-columns:repeat(' + C.DIMS[p.s].w + ',var(--m));' + (extra || '') + '">' + h + '</div>'; };
  function renderBoard(arr) {
    const b = arr || (S ? S.board : new Array(64).fill(-1));
    E.board.innerHTML = b.map(v => '<i class="casa ' + (v < 0 ? '' : 'b k' + v) + '"></i>').join('');
    marked = []; destaca();
  }
  function renderHand(fresh) {
    const lw = Math.floor((M.mao.w - 16) / 3), lh = M.mao.h - 14;
    E.hand.innerHTML = [0, 1, 2].map(i => {
      const p = S && S.status === 'play' ? S.hand[i] : null; if (!p) return '<div class="slot" data-i="' + i + '"></div>';
      const d = C.DIMS[p.s], n = Math.max(6, Math.min(Math.round(M.N * .74), Math.floor((lw + 1) / d.w) - 1, Math.floor((lh + 1) / d.h) - 1));
      return '<div class="slot' + (C.fits(S, p.s) ? '' : ' no') + (fresh ? ' new' : '') + '" data-i="' + i + '"><div class="mini">' + forma(p, '--m:' + n * px + 'px;--t:' + Pecas.url(p.c, n, nitidez)) + '</div></div>';
    }).join('');
    if (fresh && !reduce) Cenario.esteira(.62);
  }

  // ---------- Painel: a barra da meta ----------
  // enche a barra até v: a parte branca pula na hora e a cor vem atrás
  function setBar(v, instant) {
    const r = Math.min(1, v / S.target), w = r * 100 + '%', g = $('ghost'), f = $('fill');
    if (instant) g.style.transition = f.style.transition = 'none';
    g.style.width = w; f.style.width = w;
    if (instant) { void f.offsetWidth; g.style.transition = f.style.transition = ''; }
    const c = $('bar').classList; c.toggle('near', r >= 0.8 && r < 1 && S.status !== 'lost'); c.toggle('done', r >= 1); c.toggle('dead', S.status === 'lost' && r < 1);
    const m = $('miss'); m.className = r >= 1 ? 'ok' : S.status === 'lost' ? 'bad' : ''; m.textContent = r >= 1 ? 'Meta batida!' : S.status === 'lost' ? 'Faltaram ' + real(S.target - v) : 'Meta ' + real(S.target);
  }
  function renderHUD(novo) {
    const voando = Pontos.ocupado();   // tem dinheiro a caminho: o caixa espera ele pousar
    if (!voando) { banco = S.score; fixa($('score'), S.score, real); }
    setBar(voando ? banco : S.score, novo); paintCombo(C.comboLeft(S));
  }
  function renderAll(fresh) { renderBoard(); renderHand(fresh); renderHUD(true); }

  const contando = new WeakMap();   // qual contagem vale em cada número: a mais nova (ou um valor fixo) cancela a anterior
  function fixa(el, v, f = num) { contando.set(el, (contando.get(el) || 0) + 1); el.textContent = f(v); }
  function countTo(el, from, to, ms, fm = num) {
    if (reduce) { el.textContent = fm(to); return; }
    fixa(el, from, fm);
    const t0 = performance.now(), vez = contando.get(el);
    const f = t => { if (contando.get(el) !== vez) return; const k = Math.max(0, Math.min(1, (t - t0) / ms)), e = 1 - Math.pow(1 - k, 3); el.textContent = fm(Math.round(from + (to - from) * e)); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
    setTimeout(() => { if (contando.get(el) === vez) el.textContent = fm(to); }, ms + 60); // garante o valor final mesmo com a aba em segundo plano
  }
  function showCalc(ev) {
    $('chips').textContent = num(ev.chips); $('mult').textContent = num(ev.mult); $('eq').textContent = num(ev.points);
    fitNums(); E.calc.classList.remove('old');
  }

  // Diminui a fonte dos números que não cabem na caixa (pontuações grandes)
  function fitNums() {
    for (const id of ['chips', 'mult', 'eq']) {
      const el = $(id), box = el.parentElement;
      el.style.fontSize = ''; box.classList.remove('long');
      if (el.scrollWidth > el.clientWidth) box.classList.add('long');   // não cabe com o nome: o nome sai e o número fica grande
      for (let fs = parseFloat(getComputedStyle(el).fontSize); el.scrollWidth > el.clientWidth && fs > 14; fs -= 2) el.style.fontSize = fs - 2 + 'px';
    }
  }

  function resetCalc() {
    Pontos.zera();
    eqCool();
    Fogo.reset();
    $('chips').textContent = 0; $('mult').textContent = 0; $('eq').textContent = 0; fitNums();
    E.calc.classList.add('old');
  }

  // ---------- Combo ----------
  // Cada nível tem nome e cor. A borda do tabuleiro acende nessa cor e o selo no canto mostra ×N
  // e quantas peças ainda dá pra jogar sem limpar antes do combo acabar.
  const TIERS = [null, null,
    { word: 'COMBO', c: '#ffcb3d', t: 1 },
    { word: 'ÓTIMO!', c: '#ff9a3d', t: 2 },
    { word: 'INCRÍVEL!', c: '#ff7a5c', t: 3 },
    { word: 'INSANO!', c: '#ff5fa2', t: 4 },
    { word: 'LENDÁRIO!', c: '#b48cff', t: 5 }];
  const tierOf = n => n < 2 ? null : TIERS[Math.min(6, n)];
  let badgeN = 0;
  function placeBadge() {
    const b = E.wrap.querySelector('.cbadge'); if (!b) return;
    b.style.left = (E.board.offsetLeft + E.board.offsetWidth - b.offsetWidth + 2 * px) + 'px';
    b.style.top = (E.board.offsetTop - 6 * px) + 'px';
  }
  function paintCombo(left) {
    const T = S.status === 'play' ? tierOf(S.combo) : null;
    document.documentElement.style.setProperty('--tc', (tierOf(Math.max(2, S.combo)) || TIERS[2]).c);
    E.board.classList.remove('t1', 't2', 't3', 't4', 't5');
    let b = E.wrap.querySelector('.cbadge');
    if (!T) { if (b) b.remove(); badgeN = 0; return; }
    E.board.classList.add('t' + T.t);
    if (!b) { b = document.createElement('div'); b.className = 'cbadge'; b.setAttribute('aria-hidden', 'true'); E.wrap.appendChild(b); }
    const html = '<b>×' + S.combo + '</b><span>' + [0, 1, 2].map(i => '<em' + (i < left ? '' : ' class="off"') + '></em>').join('') + '</span>';
    if (b.innerHTML !== html) b.innerHTML = html;
    b.classList.toggle('warn', left === 1);
    if (S.combo > badgeN && !reduce) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
    badgeN = S.combo;
    placeBadge();
  }
  // a tela inteira treme a partir do ×3
  function shakeApp(power) {
    if (reduce || power <= 0) return;
    const app = E.palco, t0 = performance.now(), dur = 240 + power * 40, amp = Math.min(8, 2 + power * 1.5);
    const f = t => { const k = 1 - (t - t0) / dur; if (k <= 0) { app.style.translate = ''; return; } const a = amp * k * k; app.style.translate = Math.round((Math.random() * 2 - 1) * a) + 'px ' + Math.round((Math.random() * 2 - 1) * a) + 'px'; requestAnimationFrame(f); };
    requestAnimationFrame(f); setTimeout(() => { app.style.translate = ''; }, dur + 80);
  }
  function comboLostFX(was) {
    E.wrap.querySelectorAll('.cbanner').forEach(o => o.remove()); Pontos.tira();
    const b = document.createElement('div'); b.className = 'cbanner lost';
    b.style.top = E.board.offsetTop + E.board.offsetHeight * 0.35 + 'px'; b.style.fontSize = '36px';
    b.innerHTML = 'COMBO PERDIDO<small>chegou a ×' + was + '</small>';
    E.wrap.appendChild(b); setTimeout(() => b.remove(), 1150);
    const r = E.board.getBoundingClientRect();
    if (!reduce) ['#8fa3a1', '#ffffff'].forEach(c => burst(r.right - 14, r.top, c, 7, 0.8));
    vibe([30, 50, 30]);
  }

  // ---------- Número dos pontos no tabuleiro ----------
  // Nasce junto com o estouro, já com o valor dos blocos, e cresce a cada bônus da conta. Quanto maior a parte
  // da meta, maior e mais quente (as mesmas faixas do mostrador). No fim carimba o total e voa pro caixa,
  // que só começa a contar quando ele chega.
  const Pontos = (() => {
    const TAM = [1, 1.17, 1.4, 1.7, 1.7];   // tamanho em cada faixa (vezes o pixel do tabuleiro)
    const TOM = [['#ffffff', '#cfe2de'], ['#ffe067', '#ffb52e'], ['#ffb03a', '#f7762a'], ['#ff9160', '#ff4b4b'], ['#ffe04a', '#ff9a1f']];
    let n = null;
    const nitido = v => { const d = window.devicePixelRatio || 1; return Math.round(v * d) / d; };
    const faixa = (v, antes) => { const r = v / S.target; return antes < S.target && antes + v >= S.target ? 4 : r >= 0.75 ? 3 : r >= 0.45 ? 2 : r >= 0.2 ? 1 : 0; };
    const unidade = t => nitido(px * TAM[t]);
    const tira = () => { if (n) n.el.remove(); if (reduce) document.querySelectorAll('.ganho').forEach(o => o.remove()); n = null; };

    function monta(ev, antes) {
      tira();
      // fica fora do #app: não treme junto com a tela (dá pra ler) e passa na frente dos pedacinhos dos blocos
      const app = E.palco, treme = app.style.translate; app.style.translate = '';
      const w = E.wrap.getBoundingClientRect(); app.style.translate = treme;
      const st = cell + gap, B = E.board, bx = w.left + B.offsetLeft, by = w.top + B.offsetTop; let x = 0, y = 0;
      for (const k of ev.cleared) { x += k % S.n; y += Math.floor(k / S.n); }
      x = bx + x / ev.cleared.length * st + inset + cell / 2; y = by + y / ev.cleared.length * st + inset + cell / 2;
      const el = document.createElement('div'); el.className = 'ganho'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<div class="gnum"><span class="gcont"></span><span class="gface"></span></div><div class="gconta" hidden><b></b><s>×</s><em></em></div>';
      const d = window.devicePixelRatio || 1, v = Math.max(1, Math.round(px * 0.66 * d) / d);
      el.style.setProperty('--v', v + 'px');
      document.body.appendChild(el);
      // o lugar já sai certo pro número final: cabe com a conta embaixo e não encosta no aviso de combo
      const U = unidade(faixa(ev.points, antes)), cima = 8 * U, baixo = ev.mult > 1 ? 9 * U + 18 * v : 9 * U;
      const aviso = E.wrap.querySelector('.cbanner');
      if (aviso) { const m = w.top + parseFloat(aviso.style.top), h = aviso.offsetHeight / 2 + cima; if (Math.abs(y - m) < h) y = m + h; }
      y = Math.max(by + cima, Math.min(Math.min(by + B.offsetHeight + 2 * px, w.bottom) - baixo, y));
      n = { el, pn: el.querySelector('.gnum'), po: el.querySelector('.gcont'), pf: el.querySelector('.gface'), pc: el.querySelector('.gconta'), vv: v, x, y, a: bx + 2 * px, b: bx + B.offsetWidth - 2 * px, antes, v: 0, t: 0, u: 0, id: 0, txt: '' };
    }
    function centra() {
      const w = n.pf.offsetWidth - n.u, x = nitido(Math.max(n.a, Math.min(n.b - w, n.x - w / 2)));
      n.w = w; n.o = Math.max(0, Math.min(w, n.x - x)); n.ex = x; n.el.style.left = x + 'px'; n.el.style.top = nitido(n.y - 6 * n.u) + 'px';
      n.pn.style.transformOrigin = n.o + 'px ' + 6 * n.u + 'px';   // cresce a partir da linha que limpou
      if (!n.pc.hidden) {
        const c = n.pc.offsetWidth, meio = x + w / 2 - c / 2;
        n.pc.style.left = nitido(Math.max(n.a, Math.min(n.b - c, meio)) - x) + 'px'; n.pc.style.top = nitido(13 * n.u + 2 * n.vv) + 'px';
      }
    }
    // no susto do carimbo o número incha: até onde dá sem passar da borda da tela
    const cabe = f => Math.max(1.06, Math.min(f, (n.ex + n.o - 6) / Math.max(1, n.o + n.u), (innerWidth - 6 - n.ex - n.o) / Math.max(1, n.w - n.o + n.u)));
    function escreve(v) {
      const t = '+' + real(v); if (t === n.txt) return; n.txt = t;
      n.po.innerHTML = n.pf.innerHTML = [...t].map((c, j) => '<i style="--j:' + j + '">' + (c === ' ' ? '&nbsp;' : c) + '</i>').join('');
      centra();
    }
    // muda de cor e de tamanho; devolve a escala de onde a animação começa, pra não dar salto
    function esquenta(v) {
      const t = faixa(v, n.antes), u = unidade(t), k = n.u ? n.u / u : 1;
      n.t = t; n.el.classList.remove('h0', 'h1', 'h2', 'h3', 'h4'); n.el.classList.add('h' + t);
      if (u !== n.u) { n.u = u; n.el.style.setProperty('--u', u + 'px'); if (n.txt) centra(); }
      return k;
    }
    function conta(para, ms) {
      const m = n, de = m.v, id = ++m.id, t0 = performance.now(); m.v = para;
      if (skipScore) return escreve(para);
      const f = t => {
        if (m !== n || id !== m.id) return;
        const k = Math.min(1, (t - t0) / ms);
        escreve(k < 1 ? Math.max(10, Math.round((de + (para - de) * (1 - (1 - k) * (1 - k))) / 10) * 10) : para);
        if (k < 1) requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
      setTimeout(() => { if (m === n && id === m.id) escreve(para); }, ms + 50);
    }
    function poeConta(f, m, qual) {
      const p = n.pc, [b, , e] = p.children, novo = p.hidden;
      if (m <= 1) return;
      b.textContent = quilos(f); e.textContent = real(m); p.hidden = false; centra();
      if (reduce || skipScore) return;
      if (novo) p.animate([{ transform: 'translateY(-60%) scale(.6)', opacity: 0 }, { transform: 'translateY(8%) scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 170, easing: 'ease-out' });
      const alvo = qual === 'f' ? b : e;
      alvo.style.display = 'inline-block'; alvo.animate([{ transform: 'scale(1.5)', color: '#fff' }, { transform: 'scale(1)' }], { duration: 190, easing: 'cubic-bezier(.25,1.8,.5,1)' });
    }
    function clarao(ms) { const m = n; m.el.classList.add('gclaro'); setTimeout(() => m.el.classList.remove('gclaro'), ms); }
    // cada algarismo pula na sua vez, da esquerda pra direita
    function onda() {
      for (const camada of [n.po, n.pf]) [...camada.children].forEach((d, j) => d.animate([{ transform: 'none' }, { transform: 'translateY(' + -1.8 * n.u + 'px)', offset: 0.4 }, { transform: 'none' }], { duration: 170, delay: 60 + j * 24, easing: 'ease-out', fill: 'backwards' }));
    }
    // faíscas saem da borda do número pra fora; nas jogadas grandes, estrelinhas piscam em volta
    function faiscas(q, forca, estrelas, cores) {
      if (reduce) return;
      const r = n.pf.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, w = r.width / 2, h = r.height * 0.42, cs = cores || TOM[n.t];
      for (let i = 0; i < q; i++) {
        const a = (i + Math.random()) / q * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), v = (130 + Math.random() * 190) * forca;
        parts.push({ x: cx + c * w, y: cy + s * h, vx: c * v, vy: s * v - 50, g: 520, s: (Math.random() < 0.4 ? 2 : 1) * px + (px > 2 ? 0 : 1), c: cs[i % 2], life: 0.28 + Math.random() * 0.26, t: 0 });
      }
      for (let i = 0; i < (estrelas || 0); i++) {
        const lado = i % 4, a = 0.12 + Math.random() * 0.2;
        parts.push({ x: r.left + r.width * (lado === 0 || lado === 3 ? a : 1 - a), y: r.top + r.height * (lado < 2 ? 0.06 : 0.94), vx: 0, vy: 0, g: 0, brilho: true, s: px, c: '#ffffff', life: 0.42, t: -0.05 - i * 0.09 });
      }
      acendeFx();
    }

    // treme só na pancada (150 ms) e firma, pra dar pra ler
    function treme(a) {
      if (reduce) return;
      n.el.animate([[0, 0], [a, -a * 0.6], [-a, a * 0.5], [a * 0.6, a * 0.4], [-a * 0.3, 0], [0, 0]].map(([x, y]) => ({ transform: 'translate(' + nitido(x) + 'px,' + nitido(y) + 'px)' })), { duration: 150, easing: 'steps(5)' });
    }
    // chegou um bônus: o número salta pro valor novo na mesma hora da nota
    function soma(f, m, qual) {
      if (!n) return;
      const v = f * Math.max(1, m);
      if (m > 1) poeConta(f, m, qual);
      if (v === n.v) return;
      const k = esquenta(v); conta(v, 130); clarao(55);
      n.pn.animate([{ transform: 'scale(' + k + ')' }, { transform: 'scale(' + cabe(1.2) + ')', offset: 0.32 }, { transform: 'scale(.95)', offset: 0.68 }, { transform: 'scale(1)' }], { duration: 200, easing: 'ease-out' });
      if (n.t >= 2) treme(px * 0.7);
    }
    // movimento reduzido: o total já aparece pronto, com a conta embaixo, e some depois de um tempo
    function parado(ev, antes, ms) {
      monta(ev, antes); esquenta(ev.points); escreve(ev.points); poeConta(ev.chips, ev.mult, 'm');
      const m = n; n = null; setTimeout(() => m.el.remove(), ms);
    }
    // Quem só olha lê com calma. Quem pega outra peça não espera nada: o número vira o total, sai de cima do tabuleiro
    // com a conta junto, dá pra ler um instante e entra no placar.
    let fila = [];   // números que já mostram o total e estão a caminho do placar
    const com = (m, f) => { const a = n; n = m; try { return f(); } finally { n = a; } };
    const poe = m => { m.el.style.transform = 'translate(' + m.tx.toFixed(2) + 'px,' + m.ty.toFixed(2) + 'px) scale(' + m.ts.toFixed(3) + ')'; };
    // leva o número até (x, y, escala); um movimento novo toma o lugar do anterior
    function leva(m, x, y, s, ms, curva, cada) {
      const x0 = m.tx, y0 = m.ty, s0 = m.ts, t0 = performance.now(), vez = ++m.passo;
      return new Promise(ok => {
        let fim = false;
        const acaba = () => { if (fim) return; fim = true; const vale = vez === m.passo; if (vale) { m.tx = x; m.ty = y; m.ts = s; if (m.el.isConnected) poe(m); } ok(vale); };
        const f = t => {
          if (fim) return; if (vez !== m.passo || !m.el.isConnected) return acaba();
          const k = Math.min(1, Math.max(0, t - t0) / ms), [kx, ky, ks] = curva(k);
          m.tx = x0 + (x - x0) * kx; m.ty = y0 + (y - y0) * ky; m.ts = s0 + (s - s0) * ks; poe(m);
          if (cada) cada(k, t);
          if (k < 1) requestAnimationFrame(f); else acaba();
        };
        requestAnimationFrame(f); setTimeout(acaba, ms + 90);   // garante, mesmo com a aba em segundo plano
      });
    }
    function rola(m, para, ms) {
      const de = m.v, id = ++m.id, t0 = performance.now(); m.v = para;
      const f = t => { if (id !== m.id || !m.el.isConnected) return; const k = Math.min(1, Math.max(0, t - t0) / ms); com(m, () => escreve(k < 1 ? Math.max(10, Math.round((de + (para - de) * (1 - (1 - k) * (1 - k))) / 10) * 10) : para)); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f); setTimeout(() => { if (id === m.id && m.el.isConnected) com(m, () => escreve(para)); }, ms + 50);
    }
    function abre(ev, antes, f) {
      monta(ev, antes); const m = n;
      Object.assign(m, { fim: ev.endScore, total: 0, tx: 0, ty: 0, ts: 1, passo: 0 }); m.chegou = new Promise(r => { m.ok = r; });
      esquenta(f); escreve(10); conta(f, 170); m.v = f;
      m.pn.animate([{ transform: 'scale(.25)', opacity: 0 }, { transform: 'scale(1.3)', opacity: 1, offset: 0.42 }, { transform: 'scale(.93)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    }
    // onde o valor de um bônus entra: no lado da conta que ele muda
    const alvo = qual => !n ? null : n.pc.hidden ? n.pf : n.pc.children[qual === 'f' ? 0 : 2];
    // o total
    function carimba(ev) {
      if (!n) return;
      const k = esquenta(ev.points), t = n.t, combo = ev.combo >= 3 ? tierOf(ev.combo) : null;
      n.id++; n.v = ev.points; escreve(ev.points); n.total = performance.now();
      if (ev.mult > 1 && (n.pc.hidden || n.pc.textContent !== quilos(ev.chips) + '×' + real(ev.mult))) poeConta(ev.chips, ev.mult, 'm');
      const F = cabe(([1.28, 1.36, 1.46, 1.6, 1.6][t] + (combo ? 0.1 : 0)) * Math.max(k, 0.8));
      n.pn.animate([{ transform: 'scale(' + F + ')' }, { transform: 'scale(.9)', offset: 0.36 }, { transform: 'scale(1.05)', offset: 0.66 }, { transform: 'scale(1)' }], { duration: 260 + t * 20, easing: 'ease-out' });
      onda(); clarao(60);
      faiscas([7, 11, 17, 26, 26][t], [0.75, 0.9, 1.05, 1.25, 1.25][t], [0, 0, 2, 4, 5][t]);
      if (combo) faiscas(8 + 3 * Math.min(4, ev.combo - 2), 1.3, 0, [combo.c, '#ffffff']);
      if (t >= 2) { shakeBoard(px * (t === 2 ? 0.9 : 1.6), 190); treme(px * (t === 2 ? 1 : 1.4)); }
    }
    // quanto tempo o total fica parado pra quem está olhando
    const leitura = ev => (S.status !== 'play' ? 950 : ev.mult > 1 ? 580 : 360) + 45 * Math.max(0, n.txt.length - 4) + (n.t >= 3 ? 90 : 0);
    // ninguém tocou em nada: o número vai pro placar com calma
    function segue() { const m = n; if (!m) return Promise.resolve(); n = null; fila.push(m); return parte(m, 1); }
    // Cortaram a conta: o número vira o total na hora, com a conta certa. Se foi pra pegar outra peça, ele também sai
    // de cima do tabuleiro. Fica o bastante pra ler e entra no placar.
    const LER = 380, LER_MIN = 300;
    function recolhe(ev, antes) {
      const novo = !n; if (novo) { abre(ev, antes, ev.points); n.id++; }
      const m = n; m.pronto = m.total || performance.now() + (novo ? 0 : 120);
      if (!m.total) {
        m.total = performance.now(); esquenta(ev.points);
        if (novo) { m.v = ev.points; escreve(ev.points); } else rola(m, ev.points, 120);
        if (ev.mult > 1) { const [b, , e] = m.pc.children; b.textContent = quilos(ev.chips); e.textContent = real(ev.mult); m.pc.hidden = false; centra(); }
      }
      n = null; for (const o of fila) parte(o, 0.62);
      fila.push(m);
      const falta = m.pronto + LER - performance.now();
      if (falta < 60) return parte(m, 0.85);   // já deu pra ler: vai direto
      if (!novo) m.pn.animate([{ transform: 'scale(1.2)' }, { transform: 'scale(.96)', offset: 0.5 }, { transform: 'scale(1)' }], { duration: 200, easing: 'ease-out' });
      if (drag) encosta(m);
      m.alarme = setTimeout(() => parte(m, 0.85), Math.max(falta, 200));
      return m.chegou;
    }
    // encosta na borda de cima do tabuleiro: continua legível e não cobre nenhuma casa
    function encosta(m) {
      if (m.voando || m.encostou) return; m.encostou = true;
      const B = E.board.getBoundingClientRect(), u = m.u, pe = m.pc.hidden ? 12 * u : parseFloat(m.pc.style.top) + m.pc.offsetHeight, base = parseFloat(m.el.style.top) + m.ty + pe;
      // uma plaquinha atrás, pra não embolar com o painel
      const l = Math.min(0, m.pc.hidden ? 0 : parseFloat(m.pc.style.left)), r = Math.max(m.w, m.pc.hidden ? 0 : parseFloat(m.pc.style.left) + m.pc.offsetWidth), f = 2 * px, c = document.createElement('div');
      c.className = 'gplaca'; c.style.cssText = 'left:' + nitido(l - f) + 'px;top:' + nitido(-u) + 'px;width:' + nitido(r - l + 2 * f) + 'px;height:' + nitido(pe + u) + 'px'; m.el.prepend(c); m.placa = c;
      leva(m, m.tx, m.ty + Math.min(0, B.top + px - base), 1, 150, k => { const z = 1 - Math.pow(1 - k, 3); return [z, z, z]; });
    }
    function parte(m, q) {
      if (m.voando) return m.chegou; m.voando = true; clearTimeout(m.alarme);
      const a = m.pf.getBoundingClientRect(), b = $('score').getBoundingClientRect(), cs = TOM[m.t], dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
      const T = Math.max(260, Math.min(420, 210 + Math.hypot(dx, dy) * 0.38)) * q, reto = q < 0.8; let rastro = 0;   // reto: tem outro número chegando, sai sem tomar impulso
      m.el.style.transformOrigin = m.w / 2 + 'px ' + 6 * m.u + 'px';
      m.pc.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.7)' }], { duration: 100, fill: 'forwards' });
      if (m.placa) m.placa.remove();
      Sfx.play('voa', { d: 0 });
      leva(m, m.tx + dx, m.ty + dy, 0.42, T, k => { const s = k < 0.18 ? -0.15 * k / 0.18 : -0.15 + 1.15 * Math.pow((k - 0.18) / 0.82, 1.4); return reto ? [Math.pow(k, 1.7), Math.pow(k, 1.25), Math.pow(k, 1.3)] : [Math.pow(k, 1.5), k * k * (2.15 * k - 1.15), s]; }, (k, t) => {
        if (k < 0.2 || t - rastro < 24) return; rastro = t; const r = m.pf.getBoundingClientRect();
        for (let i = 0; i < 2; i++) parts.push({ x: r.left + Math.random() * r.width, y: r.top + Math.random() * r.height, vx: (Math.random() - 0.5) * 40, vy: 30 + Math.random() * 40, g: 160, s: (Math.random() < 0.5 ? 2 : 1) * px, c: cs[i], life: 0.26 + Math.random() * 0.14, t: 0 }); acendeFx();
      }).then(() => chega(m));
      return m.chegou;
    }
    // bateu no placar: só agora os pontos entram
    function chega(m) {
      if (m.pousou) return; m.pousou = true; fila = fila.filter(o => o !== m);
      const vivo = m.el.isConnected; m.el.remove(); m.ok(); if (!vivo) return;
      deposita(m.fim);
      const p = $('score'), r = p.getBoundingClientRect(), cs = TOM[m.t];
      burst(r.left + r.width / 2, r.top + r.height / 2, cs[0], 5 + m.t * 2, 0.8);
      p.animate([{ color: cs[0] }, { color: cs[0], offset: 0.5 }, { color: '#fff' }], { duration: 520 });
      p.animate([{ scale: 1.25 }, { scale: 1 }], { duration: 260, easing: 'cubic-bezier(.25,1.8,.5,1)' });
      $('bar').animate([{ transform: 'translateY(3px)' }, { transform: 'translateY(-1px)', offset: 0.6 }, { transform: 'none' }], { duration: 170, easing: 'steps(3)' });
      if (!drag) vibe(12);
      if (!fila.length) livrou();
    }
    const ocupado = () => !!n || fila.length > 0;
    // o que vem agora precisa do lugar. Pra uma previsão, o total ainda termina de ser lido; pra uma jogada nova, sai já
    function despacha(lendo) {
      for (const o of fila) {
        if (o.voando) continue;
        const falta = lendo ? o.pronto + LER_MIN - performance.now() : 0;
        clearTimeout(o.alarme); if (falta > 16) o.alarme = setTimeout(() => parte(o, 0.62), falta); else parte(o, 0.62);
      }
    }
    const abreCaminho = () => { for (const o of fila) encosta(o); };   // pegaram uma peça: o tabuleiro fica livre
    const zera = () => { tira(); for (const o of fila) { clearTimeout(o.alarme); o.el.remove(); } fila = []; };
    // é só enfeite: se der erro em algum aparelho, o número some e a partida segue
    const seguro = f => (...a) => { try { return f(...a); } catch (e) { console.error(e); zera(); } };
    return { parado: seguro(parado), soma: seguro(soma), tira, abre: seguro(abre), alvo: seguro(alvo), carimba: seguro(carimba), leitura: seguro(leitura), segue: seguro(segue), recolhe: seguro(recolhe), despacha: seguro(despacha), abreCaminho: seguro(abreCaminho), ocupado, zera };
  })();

  // ---------- Prévia ao arrastar ----------
  function clearMarks() {
    for (const [k, cls] of marked) {
      const el = E.board.children[k];
      if (!el) continue;
      el.classList.remove(cls);
      if (cls === 'g') el.style.removeProperty('--t');
    }
    marked = []; if (!prensando) guardaPlacas();
  }
  function mark(pv, color) {
    for (const k of pv.cells) { const el = E.board.children[k]; el.classList.add('g'); el.style.setProperty('--t', 'var(--t' + color + ')'); marked.push([k, 'g']); }
    for (const k of pv.cleared) { E.board.children[k].classList.add('hot'); marked.push([k, 'hot']); }
    if (pv.cleared.length) arma(pv);
  }

  // ---------- Ponto fantasma ----------
  // Simula a jogada numa cópia do estado (combo, cadeia, tudo) e mostra o resultado
  // nas contas e na barra, sem mexer no jogo de verdade. Só aparece quando a peça fecha linha.
  let pvSaved = null, pvKey = '';
  function forecast(i, r, c) {
    let T;
    try { T = structuredClone(S); } catch (e) { T = JSON.parse(JSON.stringify(S)); }
    const ev = C.place(T, i, r, c);
    return ev && ev.steps.length ? ev : null;
  }
  function showForecast(i, r, c, pv) {
    if (!pv || !pv.cleared.length || S.status !== 'play') return hideForecast();
    if (Pontos.ocupado()) { hideForecast(); prevEspera = [i, r, c, pv]; Pontos.despacha(true); return; }   // um resultado de cada vez
    const key = i + ':' + r + ':' + c;
    if (key === pvKey) return;
    const ev = forecast(i, r, c);
    if (!ev) return hideForecast();
    mostraConta(ev, key);
  }
  function mostraConta(ev, key) {
    Pontos.despacha();
    pvKey = key;
    if (!pvSaved) pvSaved = { chips: $('chips').textContent, mult: $('mult').textContent, eq: $('eq').textContent, old: E.calc.classList.contains('old'), miss: $('miss').textContent, missCls: $('miss').className, tot: $('totBox').className };
    const st = ev.steps[0], total = ev.points, T0 = S.target, cur = S.score, to = cur + total;
    $('chips').textContent = num(st.chips); $('mult').textContent = num(st.mult); $('eq').textContent = num(st.points); fitNums();
    E.calc.classList.remove('old'); E.calc.classList.add('pv');
    $('totBox').classList.remove('hot1', 'hot2', 'hot3', 'rainbow');
    // com cadeia, as caixas mostram a 1ª limpeza e a plaquinha mostra o total de todas
    tiraCadeia();
    if (ev.chain > 1) E.calc.insertAdjacentHTML('beforeend', '<b class="cad">Cadeia ×' + ev.chain + ': total ' + real(total) + '</b>');
    const a = Math.min(1, cur / T0), b = Math.min(1, to / T0), g = $('pv');
    g.style.left = a * 100 + '%'; g.style.width = Math.max(0, b - a) * 100 + '%';
    g.classList.toggle('win', to >= T0); g.hidden = false;
    const m = $('miss');
    m.className = to >= T0 ? 'ok' : ''; m.textContent = to >= T0 ? 'Bate a meta!' : 'Faltariam ' + real(T0 - to);
  }
  const tiraCadeia = () => E.calc.querySelectorAll('.cad').forEach(o => o.remove());
  // keepCalc: soltou a peça e vai pontuar; a conta de verdade toma o lugar dos números
  function hideForecast(keepCalc) {
    pvKey = ''; prevEspera = null;
    if (!pvSaved) return;
    const P = pvSaved; pvSaved = null; tiraCadeia();
    $('pv').hidden = true;
    E.calc.classList.remove('pv');
    $('miss').textContent = P.miss; $('miss').className = P.missCls;
    if (keepCalc) return;
    $('chips').textContent = P.chips; $('mult').textContent = P.mult; $('eq').textContent = P.eq;
    E.calc.classList.toggle('old', P.old); $('totBox').className = P.tot;
    fitNums();
  }

  // ---------- Arrastar ----------
  // A peça cresce saindo da esteira, segue o dedo com um pouco de peso, é puxada pra casa mais próxima onde cabe
  // (perdoa até uma casa), quica ao encaixar e volta pra esteira se errar. Com movimento reduzido ela só gruda no dedo.
  const LIFT = 1.1; // a peça fica 1,1 casa acima do dedo
  function buzz(ms) { if (!reduce) vibe(ms); }
  const stepPx = () => cell + gap;
  function setTarget() { drag.tx = drag.fx - drag.pw / 2; drag.ty = drag.fy - drag.ph / 2 - drag.lift; }
  function updatePreview() {
    if (busy && !(assenta && drag.mode !== 'a')) return;   // linha ainda estourando: sem sombra, pra ninguém soltar numa casa que vai mudar
    const rect = E.board.getBoundingClientRect(), st = stepPx();
    const fc = (drag.tx - rect.left - inset) / st, fr = (drag.ty - rect.top - inset) / st;
    let r = Math.round(fr), c = Math.round(fc), pv = C.preview(S, drag.p.s, r, c);
    if (drag.mode === 'c') {
      // não troca de casa por meio pixel: só muda quando o dedo andar de verdade
      if (drag.pv && Math.abs(fr - drag.r) < 0.7 && Math.abs(fc - drag.c) < 0.7) return;
      if (!pv) {
        // procura a casa mais próxima (até 1 casa de distância) onde a peça cabe
        let best = null, bd = 1.1;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const rr = Math.round(fr) + dr, cc = Math.round(fc) + dc, d = Math.hypot(fr - rr, fc - cc);
          if (d < bd) { const p2 = C.preview(S, drag.p.s, rr, cc); if (p2) { best = [rr, cc, p2]; bd = d; } }
        }
        if (best) [r, c, pv] = best;
      }
    }
    [r, c, pv] = mira(fr, fc, r, c, pv);
    if (r === drag.r && c === drag.c && !!pv === !!drag.pv) return;
    const changed = pv && (r !== drag.r || c !== drag.c);
    drag.r = r; drag.c = c; drag.pv = pv;
    clearMarks();
    if (pv) mark(pv, drag.p.c);
    showForecast(drag.i, r, c, pv);
    if (drag.mode === 'c' && changed) { Sfx.play('tick'); vibe(4); }
  }
  function paint() { E.drag.style.transform = 'translate3d(' + drag.x.toFixed(1) + 'px,' + drag.y.toFixed(1) + 'px,0) scale(' + drag.s.toFixed(3) + ')'; }

  let raf = 0, lastT = 0;
  function frame(t) {
    if (!drag) { raf = 0; return; }
    const dt = Math.min(0.05, (t - (lastT || t)) / 1000) || 0.016; lastT = t;
    const rect = E.board.getBoundingClientRect(), st = stepPx();
    const sx = rect.left + inset + drag.c * st, sy = rect.top + inset + drag.r * st;
    let tx = drag.tx, ty = drag.ty, ts = 1, k = 34;
    if (drag.phase === 'hold') {
      if (drag.mode === 'c' && drag.pv) { tx += (sx - tx) * 0.4; ty += (sy - ty) * 0.4; } // ímã visível
    } else if (drag.phase === 'drop') { tx = sx; ty = sy; k = 60; }
    else { tx = drag.mx; ty = drag.my; ts = drag.ms; k = 22; }
    const a = 1 - Math.exp(-k * dt);
    drag.x += (tx - drag.x) * a; drag.y += (ty - drag.y) * a;
    // escala com mola: passa um pouquinho do tamanho e volta (sensação de "peguei")
    const stiff = drag.phase === 'back' ? 500 : 900, damp = drag.phase === 'back' ? 40 : 30;
    drag.vs += ((ts - drag.s) * stiff - drag.vs * damp) * dt; drag.s += drag.vs * dt;
    paint();
    const dist = Math.hypot(tx - drag.x, ty - drag.y);
    if (drag.phase === 'drop' && !busy && (dist < 1.5 || t - drag.t1 > 120)) return finishDrop();
    if (drag.phase === 'back' && (dist < 2 || t - drag.t1 > 280)) return finishBack();
    raf = requestAnimationFrame(frame);
  }

  function endDrag() {
    if (!drag) return;
    clearMarks();
    hideForecast(drag.phase === 'drop' && drag.pv && drag.pv.cleared.length > 0);
    E.drag.hidden = true;
    E.drag.classList.remove('lift');
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    drag.slot.classList.remove('up');
    drag = null;
    if (!busy) E.hand.classList.remove('quiet');
    ouve('largou');
  }
  function finishDrop() { const { i, r, c, pv } = drag; endDrag(); doPlace(i, r, c, pv); }
  function finishBack() {
    const slot = drag.slot;
    endDrag();
    slot.classList.remove('back'); void slot.offsetWidth; slot.classList.add('back');
    setTimeout(() => slot.classList.remove('back'), 320);
  }
  // Garantia: se a animação travar (aba em segundo plano), a jogada termina mesmo assim
  function settle() { const d0 = drag; setTimeout(() => { if (!drag || drag !== d0) return; if (drag.phase !== 'drop') finishBack(); else if (busy) settle(); else finishDrop(); }, 400); }
  function release(phase) {
    E.drag.classList.remove('lift');
    drag.phase = phase;
    drag.t1 = performance.now();
    settle();
  }

  E.hand.addEventListener('pointerdown', e => {
    const slot = e.target.closest('.slot');
    if (!slot || drag || !S || S.status !== 'play' || (busy && !vaiLiberar)) return;
    pula();
    if (!S.hand[+slot.dataset.i]) return;
    startPiece(e, slot);
  });
  function startPiece(e, slot) {
    const i = +slot.dataset.i, p = S.hand[i];
    e.preventDefault();
    try { slot.setPointerCapture(e.pointerId); } catch (err) {}
    const d = C.DIMS[p.s], st = stepPx();
    const pw = d.w * st - gap, ph = d.h * st - gap;
    const mini = slot.querySelector('.peca'), mr = mini.getBoundingClientRect(), ms = (parseFloat(mini.style.getPropertyValue('--m')) + px) / st, mode = reduce ? 'a' : 'c';
    tk = null; ouve('pegou');
    E.hand.classList.add('quiet');
    drag = { i, p, slot, mode, id: e.pointerId, pw, ph, fx: e.clientX, fy: e.clientY, lift: e.pointerType === 'mouse' ? 0 : ph / 2 + cell * LIFT, r: null, c: null, pv: null, phase: 'hold', mx: mr.left, my: mr.top, ms, vs: 0 };
    E.drag.innerHTML = forma(p, '--m:var(--cell)');
    setTarget();
    Pontos.abreCaminho();
    if (mode === 'a') { drag.x = drag.tx; drag.y = drag.ty; drag.s = 1; }
    else { drag.x = mr.left; drag.y = mr.top; drag.s = ms; E.drag.classList.add('lift'); }
    E.drag.hidden = false;
    slot.classList.add('up');
    Sfx.init();
    Sfx.play('pick');
    buzz(8);
    updatePreview();
    paint();
    if (mode !== 'a') { lastT = 0; raf = requestAnimationFrame(frame); }
  }
  E.hand.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id || drag.phase !== 'hold') return;
    drag.fx = e.clientX; drag.fy = e.clientY;
    setTarget();
    updatePreview();
    if (drag.mode === 'a') { drag.x = drag.tx; drag.y = drag.ty; paint(); }
  });
  E.hand.addEventListener('pointerup', e => {
    if (!drag || e.pointerId !== drag.id || drag.phase !== 'hold') return;
    const { pv, i, r, c, mode } = drag;
    Sfx.init();
    if (mode === 'a') {
      endDrag();
      if (pv) doPlace(i, r, c);
      else {
        const b = E.board.getBoundingClientRect();
        if (e.clientX > b.left && e.clientX < b.right && e.clientY - (e.pointerType === 'mouse' ? 0 : cell) < b.bottom) Sfx.play('miss');
      }
      if (!pv) fora(e);
      return;
    }
    if (pv) { buzz(DROP_VIB[pieceWeight(pv.cells.length)]); release('drop'); }
    else { Sfx.play('back'); release('back'); fora(e); }
  });
  const cancelDrag = e => {
    if (!drag || e.pointerId !== drag.id || drag.phase !== 'hold') return;
    if (drag.mode === 'a') endDrag(); else release('back');
  };
  E.hand.addEventListener('pointercancel', cancelDrag);
  E.hand.addEventListener('lostpointercapture', cancelDrag);

  // ---------- Jogada ----------
  // 1 bloco = 0, 2 = 1, 3 = 2, 4 ou 5 = 3, 6 ou mais (3×3) = 4
  const pieceWeight = n => n <= 1 ? 0 : n === 2 ? 1 : n === 3 ? 2 : n <= 5 ? 3 : 4;
  const LAND_SQ = [0.04, 0.07, 0.1, 0.14, 0.2], LAND_DUR = [0.16, 0.18, 0.2, 0.24, 0.3], DROP_VIB = [6, 10, 16, 24, [32, 24, 20]];
  function doPlace(i, r, c, pv) {
    const before = S.board.slice(), prevScore = S.score;
    const ev = C.place(S, i, r, c);
    if (!ev) return;
    Pontos.despacha();
    jogou();
    // com limpeza, desenha primeiro o tabuleiro com as linhas cheias; a queda vem depois do estouro
    if (ev.steps.length) renderBoard(ev.steps[0].before);
    else renderBoard();
    // peso da peça: quanto mais blocos, mais grave o som, mais forte a vibração e mais ela amassa
    const w = pieceWeight(ev.placed.length);
    // estilos B e C: cada bloco que ficou no tabuleiro cai e amassa, com um atrasinho em diagonal
    if (pv && !reduce) for (const k of pv.cells) {
      if (ev.cleared.includes(k)) continue;
      const el = E.board.children[k], rr = Math.floor(k / S.n), cc = k % S.n;
      el.style.setProperty('--d', ((rr - r) + (cc - c)) * 0.025 + 's');
      el.style.setProperty('--sq', LAND_SQ[w]); el.style.setProperty('--ld', LAND_DUR[w] + 's');
      el.classList.add('land');
      // tira a marca depois do quique, senão ele repete quando a prévia acende e apaga esse bloco
      setTimeout(() => { el.classList.remove('land'); el.style.removeProperty('--d'); el.style.removeProperty('--sq'); el.style.removeProperty('--ld'); }, 500);
    }
    if (pv && !reduce) {
      // peças pesadas fazem o tabuleiro tremer pra baixo e soltam poeirinha embaixo
      if (w >= 3) { E.board.style.setProperty('--sh', (w === 4 ? px * 1.4 : px * 0.7) + 'px'); E.board.classList.remove('thud'); void E.board.offsetWidth; E.board.classList.add('thud'); setTimeout(() => E.board.classList.remove('thud'), 320); }
      if (w >= 2) {
        const bot = Math.max(...ev.placed.map(k => Math.floor(k / S.n)));
        ev.placed.filter(k => Math.floor(k / S.n) === bot && !ev.cleared.includes(k)).forEach(k => { const q = E.board.children[k].getBoundingClientRect(); burst(q.left + q.width / 2, q.bottom - 2, '#c9d6d4', w >= 4 ? 3 : w - 1, 0.4); });
      }
    }
    renderHand(ev.newHand);
    renderHUD();
    Sfx.play('place', { w });
    if (ev.newHand) setTimeout(() => Sfx.play('deal'), ev.cleared.length ? 380 : 120);
    if (ev.steps.length) {
      toca(ev, prevScore);
    } else {
      if (ev.comboLost) { E.calc.classList.add('old'); Sfx.play('comboLost'); comboLostFX(ev.combo); }
      else { E.calc.classList.add('old'); if (S.combo > 1 && C.comboLeft(S) === 1) { Sfx.play('comboWarn'); vibe([15, 40, 15]); } }
      after();
    }
  }

  // ---------- A prensa ----------
  // Duas placas zebradas por linha. Quando a peça vai fechar a linha elas já encostam nas beiradas (armam). Ao soltar,
  // os blocos acendem, as placas batem, a linha vira uma tira e some soltando pedacinhos. A tremida cresce com o combo.
  function vibe(ms) { if (!settings.vib) return; try { if (navigator.vibrate) navigator.vibrate(ms); else if (hapEl) hapEl.click(); } catch (e) {} } // iPhone: o interruptor nativo dá um toquinho
  function shakeBoard(amp, dur) {
    if (!amp || reduce) return;
    const t0 = performance.now();
    const f = t => {
      const k = 1 - (t - t0) / dur;
      if (k <= 0) { E.board.style.translate = ''; return; }
      const a = amp * k * k;
      E.board.style.translate = Math.round((Math.random() * 2 - 1) * a) + 'px ' + Math.round((Math.random() * 2 - 1) * a) + 'px';
      const bd = E.wrap.querySelector('.cbadge'); if (bd) bd.style.translate = E.board.style.translate;
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
    setTimeout(() => { E.board.style.translate = ''; const bd = E.wrap.querySelector('.cbadge'); if (bd) bd.style.translate = ''; }, dur + 50);
  }
  const GROSSA = 5;   // espessura da placa, em pontos do desenho
  const placaURL = Px.memo((l, emPe, k) => { const [c, g] = Px.tela(emPe ? GROSSA : l, emPe ? l : GROSSA); if (emPe) { Px.zebra(g, 0, 0, GROSSA, l, 0, '#ffcb3d', '#1d1a1c', 8); Px.R(g, 0, 0, 1, l, '#e9f1f1'); Px.R(g, GROSSA - 1, 0, 1, l, '#5d7075'); } else { Px.zebra(g, 0, 0, l, GROSSA, 0, '#ffcb3d', '#1d1a1c', 8); Px.R(g, 0, 0, l, 1, '#e9f1f1'); Px.R(g, 0, GROSSA - 1, l, 1, '#5d7075'); } return Pecas.fundo(c, k); });
  let armadas = [], armadaK = '', prensando = false;
  const guardaPlacas = () => { for (const p of armadas) p.el.remove(); armadas = []; armadaK = ''; };
  function poePlacas(rows, cols) {
    const k = rows.join() + '|' + cols.join(); if (k === armadaK && armadas.length) return; guardaPlacas(); armadaK = k;
    const n = S.n, st = cell + gap, vai = n * st - gap, sai = 3 * px, x = E.board.offsetLeft + inset, y = E.board.offsetTop + inset, e = GROSSA * px, l = Math.round(vai / px) + 6;
    const uma = (emPe, i, lado) => { const el = document.createElement('div'), p = i * st, fora = lado < 0 ? p - e + px : p + cell - px; el.className = 'chapa'; el.style.cssText = (emPe ? 'left:' + (x + fora) + 'px;top:' + (y - sai) + 'px;width:' + e + 'px;height:' + l * px + 'px' : 'left:' + (x - sai) + 'px;top:' + (y + fora) + 'px;width:' + l * px + 'px;height:' + e + 'px') + ';background-image:' + placaURL(l, emPe, nitidez); E.wrap.appendChild(el); armadas.push({ el, emPe, lado }); };
    for (const r of rows) for (const s of [-1, 1]) uma(false, r, s); for (const c of cols) for (const s of [-1, 1]) uma(true, c, s);
  }
  // que linhas a prévia fecha
  function arma(pv) { const n = S.n, q = new Set(pv.cleared), todas = f => Array.from({ length: n }, (_, i) => i).filter(i => Array.from({ length: n }, (_, j) => f(i, j)).every(k => q.has(k))), antes = armadaK; poePlacas(todas((i, j) => i * n + j), todas((i, j) => j * n + i)); if (antes !== armadaK) Sfx.play('arma'); for (const p of armadas) p.el.classList.add('pronta'); }
  // a pancada: fecha em BATE ms, segura um instante e abre
  const BATE = 85, SEGURA = 65, ABRE = 150;
  function prensa(ev, espera) {
    prensando = true; poePlacas(ev.rows, ev.cols); const meio = (cell + 2 * px) / 2 - GROSSA * px / 2 - px * .5, n = S.n, dura = BATE + SEGURA + ABRE, l = new Set(ev.rows), c = new Set(ev.cols), minhas = armadas; armadas = []; armadaK = '';
    for (const { el, emPe, lado } of minhas) { el.classList.remove('pronta'); const v = -lado * Math.round((meio + GROSSA * px / 2) / px) * px, T = q => (emPe ? 'translateX(' : 'translateY(') + q + 'px)'; el.animate([{ transform: T(lado * 2 * px), easing: 'cubic-bezier(.7,0,1,.8)' }, { transform: T(v), offset: BATE / dura }, { transform: T(v), offset: (BATE + SEGURA) / dura, easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: T(lado * 2 * px), opacity: 1, offset: .93 }, { transform: T(lado * 3 * px), opacity: 0 }], { duration: dura, delay: espera, fill: 'both' }).onfinish = () => el.remove(); setTimeout(() => el.remove(), espera + dura + 120); }
    for (const k of ev.cleared) { const el = E.board.children[k], a = l.has(k / n | 0), b = c.has(k % n), fim = 'scale(' + (b ? .12 : 1.04) + ',' + (a ? .12 : 1.04) + ')'; el.style.zIndex = 2; el.animate([{ transform: 'none', filter: 'brightness(1.5)' }, { transform: fim, filter: 'brightness(2.4)' }], { duration: BATE, delay: espera, fill: 'forwards', easing: 'cubic-bezier(.7,0,1,.8)' }); setTimeout(() => { el.style.visibility = 'hidden'; }, espera + BATE + SEGURA); }
    setTimeout(() => { prensando = false; }, espera + BATE + SEGURA);
    return espera + BATE;   // a hora da pancada
  }
  function banner(n, label) {
    E.wrap.querySelectorAll('.cbanner').forEach(o => o.remove());   // o aviso novo toma o lugar do anterior
    const b = document.createElement('div');
    b.className = 'cbanner';
    b.style.top = E.board.offsetTop + E.board.offsetHeight * 0.2 + 'px';
    const T = label ? null : tierOf(n);
    b.style.fontSize = (T ? 41 + Math.min(5, n - 2) * 7 : 41 + Math.min(6, n) * 7) + 'px';
    b.style.color = T ? T.c : n >= 4 ? '#ff7a5c' : n === 3 ? '#ff9a3d' : '#ffcb3d';
    if (T && n >= 3) b.innerHTML = T.word + '<small>COMBO ×' + n + '</small>';
    else b.textContent = (label || 'COMBO') + ' ×' + n;
    E.wrap.appendChild(b);
    setTimeout(() => b.remove(), 1050);
  }
  function clearFX(ev, prevScore) {
    const n = S.n, els = ev.cleared.map(k => E.board.children[k]);
    const sound = () => Sfx.play('clear', { combo: ev.combo, lines: ev.lines, mono: ev.mono });
    if (reduce) {
      sound(); Sfx.play('prensa', { n: ev.lines }); els.forEach(el => el.classList.add('pop')); Cenario.bate(1); ouve('bateu', ev);
      showCalc(ev); Pontos.parado(ev, prevScore, 900);
      return { ms: 120, done: Promise.resolve() };
    }
    const big = ev.lines >= 2 || ev.combo >= 2, hold = big ? 90 + Math.min(4, ev.combo) * 10 : 45, power = .8 + Math.min(4, ev.combo - 1) * 0.16 + (ev.lines - 1) * 0.12, nPart = 4 + Math.min(5, ev.combo) * 2;
    els.forEach(el => el.classList.add('charge'));
    const hora = prensa(ev, hold);
    setTimeout(() => {
      sound(); Sfx.play('prensa', { n: ev.lines }); if (ev.combo >= 2) Sfx.play('combo', { n: ev.combo });
      vibe([22 + Math.min(5, ev.combo) * 8, 30, 14 + Math.min(5, ev.combo) * 6]);
      els.forEach((el, j) => { const q = el.getBoundingClientRect(); burst(q.left + q.width / 2, q.top + q.height / 2, COLORS[ev.clearedColors[j]], nPart, power); });
      // poeira nas pontas de cada linha
      const b = E.board.getBoundingClientRect(), st = cell + gap; for (const r of ev.rows) for (const x of [b.left + inset, b.right - inset]) burst(x, b.top + inset + r * st + cell / 2, '#e8d2ac', 5, .6); for (const c of ev.cols) for (const y of [b.top + inset, b.bottom - inset]) burst(b.left + inset + c * st + cell / 2, y, '#e8d2ac', 5, .6);
      shakeBoard(Math.min(px * 6, px * (1 + ev.lines * 1.1 + (ev.combo - 1) * 0.9)), 230 + Math.min(4, ev.combo) * 30); Cenario.bate(ev.lines + Math.min(3, ev.combo - 1)); ouve('bateu', ev);
      if (ev.combo >= 3 && ev.chain <= 1) shakeApp(Math.min(5, ev.combo - 2));
    }, hora);
    if (ev.primeira && !Pontos.ocupado()) poePlacar(prevScore);
    Pontos.despacha();   // o número da etapa anterior sai da frente
    const done = new Promise(res => setTimeout(() => {
      if (ev.chain > 1) banner(ev.chain, 'CADEIA'); else if (ev.combo >= 2) banner(ev.combo);
      scoreSeq(ev, prevScore).then(res);
    }, hora));
    return { ms: hora + SEGURA + 55, done };
  }

  // ---------- Conta em sequência ----------
  // Primeiro o peso dos blocos, a R$ 1 o quilo; depois cada bônus na sua vez: sai do lugar dele, voa até a conta embaixo do
  // número e o número cresce, cada um mais agudo que o anterior. No fim ele carimba o total, fica parado pra ler e voa pro
  // caixa. Tocar na tela ou pegar outra peça vai direto pro total.
  let scoring = false, skipScore = false, acorda = null;
  // tocou na tela: a conta vai direto pro total, sem terminar a espera que estava no meio
  function pula() { if (!scoring) return; skipScore = true; if (acorda) acorda(); }
  document.addEventListener('pointerdown', pula, true);
  const sWait = ms => skipScore ? Promise.resolve() : new Promise(r => { let t = 0; const fim = () => { clearTimeout(t); if (acorda === fim) acorda = null; r(); }; acorda = fim; t = setTimeout(fim, ms); });
  function sAnim(el, cls) { if (!skipScore && el) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); } }
  function sCount(el, from, to, ms) { if (skipScore) fixa(el, to); else countTo(el, from, to, ms); }
  function flyTo(fromEl, toEl, text, kind, ms) {
    if (skipScore || !fromEl || !toEl) return Promise.resolve();
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const d = document.createElement('div'); d.className = 'fly ' + kind; d.textContent = text; document.body.appendChild(d);
    const w = d.offsetWidth, h = d.offsetHeight;
    d.style.setProperty('--t', ms + 'ms'); d.style.transition = 'none';
    d.style.transform = 'translate(' + Math.max(6, Math.min(innerWidth - w - 6, a.left + a.width / 2 - w / 2)) + 'px,' + (a.top + a.height / 2 - h / 2) + 'px)';
    void d.offsetWidth; d.style.transition = '';
    d.style.transform = 'translate(' + (b.left + b.width / 2 - w / 2) + 'px,' + (b.top + b.height / 2 - h / 2) + 'px) scale(.7)';
    return sWait(ms).then(() => d.remove());
  }
  // os bônus da jogada (o "Base +1" não conta: o preço já começa em 1)
  const bonusDe = ev => ev.parts.filter(p => !p.base && p.t !== 'Base');
  // Número vivo: o mostrador do total treme mais forte quanto mais sobe (em relação à meta)
  let eqShake = 0, eqRaf = 0, eqT = 0;   // eqT: quando foi a última pancada
  function eqShakeLoop() {
    const el = $('eq');
    // treme na pancada e firma em 150 ms, pra dar pra ler
    const k = 1 - (performance.now() - eqT) / 150;
    if (k > 0 && !reduce) { const a = eqShake * k; el.style.transform = 'translate(' + Math.round((Math.random() * 2 - 1) * a) + 'px,' + Math.round((Math.random() * 2 - 1) * a) + 'px)'; eqRaf = requestAnimationFrame(eqShakeLoop); }
    else { el.style.transform = ''; eqShake = 0; eqRaf = 0; }
  }
  function eqHeat(v) {
    const r = v / S.target, b = $('totBox');
    b.classList.toggle('hot3', r >= 0.75); b.classList.toggle('hot2', r >= 0.45 && r < 0.75); b.classList.toggle('hot1', r >= 0.2 && r < 0.45);
    eqShake = Math.max(eqShake, Math.min(7, r * 6)); eqT = performance.now();
    if (!eqRaf && eqShake > 0.3) eqRaf = requestAnimationFrame(eqShakeLoop);
  }
  function eqCool() { $('totBox').classList.remove('hot1', 'hot2', 'hot3', 'rainbow'); }
  let eqN = 0, eqV = 0;   // qual contagem está valendo e pra onde ela vai
  function countEq(to, ms, de = 0) {
    const el = $('eq'), vez = ++eqN; eqV = to;
    if (skipScore || reduce) { el.textContent = num(to); $('totBox').classList.toggle('hot3', to / S.target >= 0.75); eqHeat(to); return; }
    const t0 = performance.now();
    const f = t => { if (vez !== eqN) return; const k = Math.max(0, Math.min(1, (t - t0) / ms)), v = Math.round(de + (to - de) * (1 - Math.pow(1 - k, 3))); el.textContent = num(v); eqHeat(v); if (k < 1 && !skipScore) requestAnimationFrame(f); else { el.textContent = num(to); eqHeat(to); } };
    requestAnimationFrame(f);
    setTimeout(() => { if (vez === eqN) el.textContent = num(to); }, ms + 60);
  }
  // O placar só mostra o que já chegou nele: os pontos de uma jogada entram quando o número dela pousa.
  let banco = 0;
  function poePlacar(v) { banco = v; fixa($('score'), v, real); setBar(v); }
  function deposita(v) {
    if (v <= banco) return;   // uma jogada mais nova já acertou o placar
    const de = banco; banco = v; countTo($('score'), de, v, 240, real); setBar(v);
    for (let i = 0; i < 4; i++) setTimeout(() => Sfx.play('coin', { i }), i * 50);
    if (de / S.target < 0.8 && v / S.target >= 0.8 && v < S.target) setTimeout(() => Sfx.play('near'), 420);
    if (!reduce) setTimeout(() => { const r = $('bar').getBoundingClientRect(), x = r.left + r.width * Math.min(1, v / S.target); ['#ffffff', '#5fd39a', '#ffcb3d'].forEach(c => burst(x, r.top + r.height / 2, c, 5, 0.8)); }, 300);
  }
  // Um resultado de cada vez: a previsão da próxima jogada espera o número da anterior entrar no placar
  let prevEspera = null;
  function livrou() {
    if (prevEspera && drag && drag.phase === 'hold' && (!busy || assenta)) { const p = prevEspera; prevEspera = null; showForecast(...p); }
    else if (S.status === 'play' && !scoring && !busy && banco !== S.score) poePlacar(S.score);
  }
  // o bônus que não é de combo voa com o nome
  const nomeCurto = t => /linhas? de uma cor/i.test(t) ? 'Fardo puro' : t.replace(/ de uma vez$/, '');
  // a ponta da linha limpa que fica mais longe do número
  function daLinha(ev, p) {
    const alvo = document.querySelector('.ganho .gface'), a = alvo ? alvo.getBoundingClientRect() : E.board.getBoundingClientRect(), mx = a.left + a.width / 2, my = a.top + a.height / 2;
    let melhor = null, d = -1;
    for (const k of ev.cleared) { const r = E.board.children[k].getBoundingClientRect(), q = Math.hypot(r.left + r.width / 2 - mx, r.top + r.height / 2 - my); if (q > d) { d = q; melhor = r; } }
    return { nome: nomeCurto(p.t), getBoundingClientRect: () => melhor };
  }
  // acende o bônus (o selo do combo) e diz de onde o valor sai voando
  function acendeBonus(p, ev) { const selo = /^Combo/.test(p.t) ? E.wrap.querySelector('.cbadge') : null; if (selo) sAnim(selo, 'pop'); return selo || daLinha(ev, p); }
  // O número cresce no mesmo instante da nota de cada bônus. O passo dá tempo de ler e vai acelerando de leve.
  let pulada = false;   // a pessoa cortou a conta desta jogada (pegou peça ou tocou na tela)
  async function scoreSeq(ev, prevScore) {
    const minha = vezJogada, saiu = () => { if (minha === vezJogada) return false; scoring = skipScore = false; acorda = null; return true; };   // pularam o treino no meio da conta
    scoring = true; skipScore = !!drag; eqV = 0;
    eqCool();
    const base = ev.parts.filter(p => p.base), adds = bonusDe(ev);
    $('chips').textContent = num(ev.chips); $('mult').textContent = num(ev.mult); $('eq').textContent = num(ev.points); fitNums();
    E.calc.classList.remove('old');
    let f = 0, m = 1, step = 0, passo = 320, total = false;
    for (const p of base) f += p.v;
    fixa($('chips'), f); fixa($('mult'), m); $('eq').textContent = '0';
    if (!skipScore) { Pontos.abre(ev, prevScore, f); countEq(f, 170); }
    sAnim($('chipsBox'), 'punch'); Sfx.play('hit', { step: step++, k: 'chips' });
    await sWait(170); if (saiu()) return;
    for (const p of adds) {
      if (skipScore) break;
      const src = acendeBonus(p, ev), nome = src.nome ? src.nome + ' ' : '', voo = Math.round(nome ? 330 : passo * 0.52);   // com nome, voa devagar pra dar pra ler
      await flyTo(src, Pontos.alvo('m'), nome + '+' + p.v, 'm', voo); if (saiu()) return; if (skipScore) break;
      m += p.v; sCount($('mult'), m - p.v, m, 150); sAnim($('multBox'), 'punch');
      Pontos.soma(f, m, 'm'); countEq(f * m, 130, eqV); Fogo.check(prevScore + f * m, 'mult');
      Sfx.play('hit', { step: step * 2, k: 'mult' }); step++; vibe(8);
      await sWait(Math.max(110, passo - voo)); if (saiu()) return;
      passo = Math.max(200, passo * 0.9);
    }
    const passa = prevScore < S.target && prevScore + ev.points >= S.target, big = ev.points >= S.target * 0.3;
    if (!skipScore) await sWait(130); if (saiu()) return;
    if (!skipScore) {
      // o total: carimba e fica parado pra ler
      total = true;
      countEq(ev.points, 90, eqV); sAnim($('totBox'), 'slam');
      Sfx.play('slam', { big }); vibe(big ? [30, 20, 40] : 20);
      if (ev.combo >= 3) { Sfx.play('boom'); shakeApp(Math.min(3, (ev.combo - 2) * 0.8)); }
      const r = $('totBox').getBoundingClientRect(), q = Math.min(14, 4 + Math.round(ev.points / S.target * 12)); ['#f6f1e4', '#ffcb3d', '#ffffff'].forEach(c => burst(r.left + r.width / 2, r.top + r.height / 2, c, q, big ? 1.5 : 1));
      if (big) sAnim($('flash'), 'go');
      Pontos.carimba(ev);
      Fogo.check(prevScore + ev.points, null); Fogo.slam();
      if (passa) { $('totBox').classList.add('rainbow'); setTimeout(() => $('totBox').classList.remove('rainbow'), 2600); }
      await sWait(Pontos.leitura(ev)); if (saiu()) return;
    }
    let chegou;
    if (skipScore) {
      pulada = true;
      fixa($('chips'), ev.chips); fixa($('mult'), ev.mult); countEq(ev.points, 0, eqV);
      Fogo.check(prevScore + ev.points, null);
      if (passa) { $('totBox').classList.add('rainbow'); setTimeout(() => $('totBox').classList.remove('rainbow'), 2600); }
      if (!total) Sfx.play('fecha');
      chegou = Pontos.recolhe(ev, prevScore);
    } else chegou = Pontos.segue();
    if (S.status !== 'play' && ev.ultima) await Promise.race([chegou, new Promise(r => setTimeout(r, 1800))]);   // fim da lição: a comemoração começa quando o número bate no caixa
    else if (!skipScore) {
      if (!ev.ultima) await sWait(150);                            // cadeia: a próxima pancada vem com este número ainda voando
      else await new Promise(r => { acorda = r; Promise.resolve(chegou).then(r); });
      if (skipScore) pulada = true;
    }
    acorda = null; scoring = false; skipScore = false;
  }


  // Queda: as peças sem apoio caem acelerando, como se tivessem peso (a peça inteira junto),
  // batem amassando um pouco, soltam poeira embaixo e fazem um "tum" mais forte quanto maior a queda.
  function animateFall(falls) {
    if (reduce || !falls.length) return 0;
    const st = cell + gap, n = S.n, falling = new Set(falls.map(m => m.to));
    let maxT = 0, minT = 1e9, maxD = 0;
    const list = falls.map(m => {
      const el = E.board.children[m.to];
      const dur = Math.round(150 + 75 * Math.sqrt(m.d));
      el.style.transform = 'translateY(' + (-m.d * st) + 'px)'; el.style.zIndex = 1;
      maxT = Math.max(maxT, dur); minT = Math.min(minT, dur); maxD = Math.max(maxD, m.d);
      // poeira só embaixo da peça (no bloco que não tem outro caindo logo abaixo)
      return { el, dur, foot: !falling.has(m.to + n) };
    });
    void E.board.offsetWidth;
    for (const m of list) {
      m.el.style.transition = 'transform ' + m.dur + 'ms cubic-bezier(.5,0,1,.6)';
      m.el.style.transform = '';
      setTimeout(() => {
        m.el.style.transition = ''; m.el.style.zIndex = '';
        m.el.classList.add('thump'); setTimeout(() => m.el.classList.remove('thump'), 260);
        if (m.foot) { const r = m.el.getBoundingClientRect(); burst(r.left + r.width / 2, r.bottom - 2, '#c9d6d4', 2, 0.45); }
      }, m.dur);
    }
    setTimeout(() => { Sfx.play('fall'); if (maxD >= 3) Sfx.play('boom'); vibe(Math.min(40, 8 + maxD * 6)); }, minT);
    return maxT + 200;
  }

  // Toca a jogada na tela sem prender ninguém: a próxima peça sai da mão na hora do toque (e a conta vai pro total).
  // Enquanto a linha estoura ela só segue o dedo; quando os blocos começam a cair o tabuleiro já é o final, então a sombra
  // de encaixe aparece, e quem soltar ali encaixa assim que eles pousam. Só segura até o fim quando a lição acabou.
  let vezJogada = 0, vaiLiberar = false, assenta = false;   // assenta: os blocos estão caindo e já dá pra mirar
  function toca(ev, antes) {
    const minha = ++vezJogada, cedo = S.status === 'play';
    pulada = false; assenta = false; busy = true; vaiLiberar = cedo; E.hand.classList.add('quiet');
    const libera = () => { if (minha !== vezJogada || !busy) return; busy = false; vaiLiberar = false; assenta = false; if (drag && drag.phase === 'hold') updatePreview(); else if (!drag) E.hand.classList.remove('quiet'); if (prevEspera && !Pontos.ocupado()) livrou(); };
    runSteps(ev, antes, cedo ? libera : null, () => minha === vezJogada).then(() => {
      if (minha !== vezJogada) return;
      if (!Pontos.ocupado() && banco !== S.score) poePlacar(S.score);
      libera(); after();
    });
  }

  // Cada etapa da jogada: prensa as linhas, as peças sem apoio caem nos espaços vazios
  // e a conta acontece. Se a queda fechar outra linha, repete (cadeia ×2, ×3...).
  const pause = ms => new Promise(r => setTimeout(r, ms));
  async function runSteps(ev, prevScore, libera, vale) {   // vale: a pessoa ainda está nesta jogada (não pulou o treino)
    let score = prevScore;
    for (let j = 0; j < ev.steps.length; j++) {
      const st = ev.steps[j];
      if (j) renderBoard(st.before);
      const sev = Object.assign({}, st, { placed: j ? st.cleared : ev.placed, color: ev.color, endScore: score + st.points, primeira: !j, ultima: j === ev.steps.length - 1 });
      const fx = clearFX(sev, score);
      await pause(fx.ms); if (!vale()) return;
      renderBoard(st.after);
      const cai = animateFall(st.falls || []);
      if (libera && j === ev.steps.length - 1) {
        assenta = true; if (drag && drag.phase === 'hold') updatePreview();
        await pause(Math.max(0, cai - 170)); libera();
      } else await pause(drag ? Math.max(0, cai - 140) : cai);   // com a próxima peça na mão, a cadeia não enrola
      await fx.done; if (!vale()) return;
      score += st.points;
    }
    // a jogada acabou: o fogo segura um instante e apaga. Se bateu a meta, ele segue aceso na comemoração
    if (Fogo.isLit() && S.status === 'play') { await pause(reduce ? 0 : 650); Fogo.out(); }
    if (!libera) renderBoard();   // já liberada, a pessoa pode estar com uma peça na mão: não redesenha por baixo
  }

  // Antes da tela de derrota: as peças que não cabem ganham um X, o tabuleiro treme,

  // ---------- Fim da jogada ----------
  let livre = false;   // é a vez da pessoa
  function after() {
    if (S.status === 'play') { livre = true; ouve('livre'); return; }
    busy = true; const ok = S.status !== 'lost'; (ok ? vence() : perde()).then(() => ouve('fim', ok));
  }
  // bateu a meta. No fim do treino tem comemoração inteira; nas lições guiadas, só o aviso
  async function vence() {
    $('bar').classList.add('full'); if (alvoEra) { Sfx.play('near'); return pause(reduce ? 0 : 420); }
    const b = document.createElement('div'); b.className = 'cbanner win'; b.style.top = E.board.offsetTop + E.board.offsetHeight * 0.3 + 'px'; b.style.fontSize = Math.min(60, E.board.offsetWidth * 0.17) + 'px'; b.textContent = 'META BATIDA!'; E.wrap.appendChild(b); setTimeout(() => b.remove(), 1500);
    if (!reduce) { sAnim($('flash'), 'go'); const r = $('bar').getBoundingClientRect(); for (const x of [0.25, 0.75]) COLORS.slice(0, 4).concat('#ffffff', '#ffcb3d').forEach(c => burst(r.left + r.width * x, r.top, c, 6, 1.6)); }
    Sfx.play('won'); vibe([30, 40, 30, 40, 60]); await pause(reduce ? 0 : 900);
  }
  // não deu: as peças que não cabem ganham um X, o tabuleiro treme e perde a cor
  async function perde() {
    const w = ms => pause(reduce ? 0 : ms); renderHUD();
    if (S.lostReason === 'espaco') { S.status = 'play'; renderHand(); S.status = 'lost'; for (const s of E.hand.querySelectorAll('.slot')) { if (!s.querySelector('.peca')) continue; s.insertAdjacentHTML('beforeend', '<span class="x">✕</span>'); Sfx.play('place'); vibe(15); await w(200); } }
    E.board.classList.remove('lose'); void E.board.offsetWidth; E.board.classList.add('lose'); vibe([40, 60, 40]); await w(420); E.wrap.classList.add('gray'); Sfx.play('lost'); await w(500);
  }

  // ---------- As lições ----------
  // Uma lição é um pátio já montado. pecas: [forma, material, linha, coluna]. mao: [forma, material]. meta em reais.
  // alvo: onde a peça tem que entrar, [linha, coluna]. Sem alvo, joga livre até a meta
  const casas = (s, r, c) => C.CELLS[s].map(([a, b]) => (r + a) * 8 + c + b);
  let vez = 0, alvo = null, alvoEra = false;
  function destaca() {
    document.querySelectorAll('#board .alvo').forEach(el => el.classList.remove('alvo')); if (!alvo || !S) return;
    const p = S.hand.find(Boolean); if (p) for (const k of casas(p.s, ...alvo)) { const el = E.board.children[k]; el.classList.add('alvo'); el.style.setProperty('--alvo', COLORS[p.c]); }
  }
  function limpo() { vaiLiberar = assenta = prensando = false; prevEspera = null; if (acorda) acorda(); E.hand.classList.remove('quiet'); Pontos.zera(); Fogo.out(true); guardaPlacas(); E.wrap.classList.remove('gray', 'caindo'); E.board.classList.remove('lose'); $('bar').classList.remove('full'); document.querySelectorAll('#wrap .cbanner,#wrap .cbadge').forEach(o => o.remove()); }
  async function monta(l, calma = 0) {
    const minha = ++vez; vezJogada++; livre = false; busy = true; alvo = null; alvoEra = !!l.alvo; tk = null; if (drag) endDrag(); limpo(); if (!M) size();
    S = C.newRun({ seed: 7, colorsOn: true, numColors: 4 }); Object.assign(S, { status: 'play', target: l.meta, left: 0, piecesTotal: l.mao.length, nextPid: 0 });
    const cai = l.pecas.map(([s, m, r, c]) => { const ks = casas(s, r, c); S.nextPid++; for (const k of ks) { S.board[k] = m; S.pid[k] = S.nextPid; } return ks; }).sort((a, b) => Math.max(...b) - Math.max(...a));
    const mao = l.mao.map(([s, c]) => ({ s, c })), tres = mao.length === 1 ? [null, mao[0], null] : mao; resetCalc(); renderAll(); S.hand = tres; poePlacar(0);
    if (!reduce) { // as peças caem no lugar com a queda do próprio jogo
      const cls = {}; for (const k of cai.flat()) { cls[k] = E.board.children[k].className; E.board.children[k].className = 'casa'; } if (calma) { await pause(calma); if (minha !== vez) return; } E.wrap.classList.add('caindo');
      for (const ks of cai) { for (const k of ks) E.board.children[k].className = cls[k]; animateFall(ks.map(k => ({ to: k, d: (Math.min(...ks) >> 3) + 1 }))); await pause(80); if (minha !== vez) return; } await pause(300); if (minha !== vez) return; E.wrap.classList.remove('caindo');
    }
    renderHand(true); Sfx.play('esteira'); if (!reduce) await pause(560); if (minha !== vez) return;
    busy = false; alvo = l.alvo || null; destaca(); livre = true; ouve('livre', true);
  }
  // o chão do pátio abre e leva o que sobrou
  async function limpa() {
    const minha = ++vez; livre = false; busy = true; alvo = null; destaca(); limpo(); if (reduce) return true;
    const cheias = [...E.board.children].filter(el => el.classList.contains('b')); cheias.forEach(el => { const k = [...E.board.children].indexOf(el); el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(' + cell * 5 + 'px)', opacity: 0 }], { duration: 280, delay: (k % 8) * 16, easing: 'cubic-bezier(.5,0,1,.6)', fill: 'forwards' }); }); if (cheias.length) await pause(400); return minha === vez;
  }
  function jogou() { livre = false; alvo = null; tk = null; destaca(); document.querySelectorAll('#board .mira').forEach(el => el.classList.remove('mira')); ouve('jogou'); }
  // na lição guiada o ímã só puxa pro lugar certo. Um toque rápido não joga: vale depois de arrastar um pouco
  function mira(fr, fc, r, c, pv) {
    if (drag.x0 === undefined) { const d = drag; d.x0 = d.fx; d.y0 = d.fy; if (alvo) setTimeout(() => { if (drag === d && d.phase === 'hold') { d.andou = true; updatePreview(); } }, 200); } if (Math.hypot(drag.fx - drag.x0, drag.fy - drag.y0) > 10) drag.andou = true; if (!alvo) return [r, c, pv];
    return drag.andou && Math.hypot(fr - alvo[0], fc - alvo[1]) < 1.6 ? [...alvo, C.preview(S, drag.p.s, ...alvo)] : [r, c, null];
  }
  // soltou em cima do tabuleiro, mas fora do lugar
  function fora(e) { const b = E.board.getBoundingClientRect(), y = e.clientY - (drag ? drag.lift : cell); if (alvo && drag && drag.andou && e.clientX > b.left && e.clientX < b.right && y > b.top && y < b.bottom) ouve('errou'); }

  // ---------- Teclado: 1 a 3 escolhe a peça, as setas movem, Enter solta ----------
  let tk = null;
  function desenhaTk() {
    clearMarks(); document.querySelectorAll('#board .mira').forEach(el => el.classList.remove('mira')); if (!tk) return hideForecast(); const p = S.hand[tk.i], pv = C.preview(S, p.s, tk.r, tk.c); tk.pv = pv && (!alvo || (tk.r === alvo[0] && tk.c === alvo[1])) ? pv : null;
    if (tk.pv) mark(tk.pv, p.c); for (const k of casas(p.s, tk.r, tk.c)) E.board.children[k].classList.add('mira'); showForecast(tk.i, tk.r, tk.c, tk.pv);
  }
  document.addEventListener('keydown', e => {
    if (E.palco.hidden || !S || S.status !== 'play' || busy || drag || !livre || e.target.closest('button')) return; const D = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    const pega = i => { const p = S.hand[i]; if (!p) return; ouve('pegou'); Sfx.init(); Sfx.play('pick'); const d = C.DIMS[p.s]; tk = { i, r: Math.max(0, 5 - d.h), c: (8 - d.w) >> 1 }; };
    if (/^[1-3]$/.test(e.key)) pega(+e.key - 1); else if (D) { if (!tk) pega(S.hand.findIndex(Boolean)); else { const d = C.DIMS[S.hand[tk.i].s]; tk.r = Math.max(0, Math.min(8 - d.h, tk.r + D[0])); tk.c = Math.max(0, Math.min(8 - d.w, tk.c + D[1])); Sfx.play('tick'); } }
    else if ((e.key === 'Enter' || e.key === ' ') && tk) { e.preventDefault(); if (!tk.pv) { Sfx.play('miss'); if (alvo) ouve('errou'); return; } const q = tk; tk = null; clearMarks(); hideForecast(q.pv.cleared.length > 0); return doPlace(q.i, q.r, q.c, q.pv); }
    else if (e.key === 'Escape' && tk) { tk = null; ouve('largou'); } else return;
    e.preventDefault(); desenhaTk();
  });

  // ---------- Mudou o tamanho da tela no meio de uma animação: espera ela acabar ----------
  let roT = 0, visto = '';
  function reflow() { clearTimeout(roT); const k = E.palco.clientWidth + 'x' + E.palco.clientHeight; if (E.palco.hidden || k === visto) return; if (drag || busy) { roT = setTimeout(reflow, 150); return; } visto = k; if (!size()) return; if (S) { renderBoard(); renderHand(); placeBadge(); } ouve('mediu'); }
  new ResizeObserver(reflow).observe(E.palco);
  // abre e fecha o pátio. Quem conta a história é o treino.js
  function abre(o, n) { ouvinte = o; licoes = n; E.palco.hidden = false; visto = E.palco.clientWidth + 'x' + E.palco.clientHeight; size(); vezJogada++; S = C.newRun({ seed: 7, colorsOn: true, numColors: 4 }); busy = false; resetCalc(); renderBoard(); E.hand.innerHTML = '<div class="slot"></div>'.repeat(3); $('score').textContent = real(0); $('miss').textContent = ''; }
  function fecha() { vez++; vezJogada++; ouvinte = {}; livre = false; busy = false; alvo = null; tk = null; if (drag) endDrag(); limpo(); E.palco.hidden = true; }

  return {
    abre, fecha, monta, limpa, forma, som: Sfx, get livre() { return livre && !drag && !tk; }, get S() { return S; }, get M() { return M; }, get ocupado() { return busy; },
    vaga: i => E.hand.children[i], casa: (r, c) => E.board.children[r * 8 + c].getBoundingClientRect(),
  };
})();
