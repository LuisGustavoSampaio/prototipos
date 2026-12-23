// ---------- A abertura: junta a contratação com o prédio, nas versões 2D e 3D ----------
{
  const $ = id => document.getElementById(id), { tela, liso } = Px, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = $('cena'), g = cv.getContext('2d'), cg = $('gl'), CORTE = Contrato.CORTE, FIM = CORTE + Predio2D.DURA;
  let W = 0, H = 0, por, pk, modo = '2d', t = 0, vida = 0, toca = false, comecou = false, ult = 0, rolou = -1;

  function mede() {
    const w = innerWidth, h = innerHeight, s = Math.max(1, Math.round(Math.min(w / 130, h / 215) - .15)); W = Math.ceil(w / s); H = Math.ceil(h / s); cv.width = W; cv.height = H; cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px'; g.imageSmoothingEnabled = false;
    Predio2D.prepara(W, H); Contrato.prepara(W, H); [por, pk] = tela(W, H); tela3d(); pinta();
  }

  // ---- a versão 3D: prepara em segundo plano, ajusta a resolução ao aparelho e, se der errado, volta pro 2D
  let tem3d = Predio3D.inicia(cg), pronto3d = false, pontos = matchMedia('(pointer: coarse)').matches ? 170000 : 400000, media = 16, conta = 0, quadros = 0;
  function tela3d() { if (!tem3d) return; const w = innerWidth, h = innerHeight, d = devicePixelRatio || 1, k = Math.max(1, Math.ceil(Math.max(1, Math.sqrt(w * h / pontos)) * d - .3)) / d, a = Math.ceil(w / k / 2) * 2, b = Math.ceil(h / k / 2) * 2; Predio3D.tamanho(cg, a, b, H / 120); cg.style.width = a * k + 'px'; cg.style.height = b * k + 'px'; }
  function sem3d() { if (tem3d) { tem3d = pronto3d = false; if (modo === '3d') troca('2d'); } document.querySelectorAll('[data-m="3d"]').forEach(b => { b.disabled = true; b.title = 'Este aparelho não consegue mostrar a versão 3D'; }); }
  function prepara3d() { if (!tem3d || pronto3d || ++quadros < 20) return; pronto3d = Predio3D.pronto(); if (Predio3D.falhou) return sem3d(); if (pronto3d) { const c = Sala.camadas(vida); if (c) Predio3D.sala(c); } }
  function vigia3d(ms) { media += (Math.min(250, ms) - media) * .08; if (++conta < 24 || media < 40) return; const antes = cg.width; while (pontos > 50000 && cg.width === antes) { pontos *= .7; tela3d(); } media = 16; conta = 0; }
  cg.addEventListener('webglcontextlost', sem3d);

  // ---- som, todo gerado em código
  const Som = (() => {
    // o latido é o único som gravado: o arquivo já vem carregando enquanto a pessoa olha a tela inicial
    const arquivo = fetch('abertura/latido.wav?v=5').then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); let latido = null;
    let a, m, vento, vg, sala, sg, on = true; const N = () => { const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }; let rb;
    function liga() { if (a) { if (a.state === 'suspended') a.resume(); return; } try { a = new (window.AudioContext || window.webkitAudioContext)(); m = a.createGain(); m.gain.value = on ? .55 : 0; m.connect(a.destination); rb = N(); vento = a.createBufferSource(); vento.buffer = rb; vento.loop = true; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .6; vg = a.createGain(); vg.gain.value = 0; vento.connect(f).connect(vg).connect(m); vento.start(); sala = a.createOscillator(); sala.type = 'sawtooth'; sala.frequency.value = 60; const l = a.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 180; sg = a.createGain(); sg.gain.value = 0; sala.connect(l).connect(sg).connect(m); sala.start(); arquivo.then(b => b && a.decodeAudioData(b)).then(b => { latido = b; }).catch(() => {}); } catch (e) { a = null; } }
    const tom = (f, d, v, tp = 'square', em = 0, f2) => { if (!a) return; const o = a.createOscillator(), e = a.createGain(), q = a.currentTime + em; o.type = tp; o.frequency.setValueAtTime(f, q); if (f2) o.frequency.exponentialRampToValueAtTime(f2, q + d); e.gain.setValueAtTime(.0001, q); e.gain.linearRampToValueAtTime(v, q + .006); e.gain.exponentialRampToValueAtTime(.0001, q + d); o.connect(e).connect(m); o.start(q); o.stop(q + d + .03); };
    const chi = (d, v, f, tp = 'lowpass', em = 0) => { if (!a) return; const o = a.createBufferSource(), k = a.createBiquadFilter(), e = a.createGain(), q = a.currentTime + em; o.buffer = rb; k.type = tp; k.frequency.value = f; e.gain.setValueAtTime(v, q); e.gain.exponentialRampToValueAtTime(.0001, q + d); o.connect(k).connect(e).connect(m); o.start(q, Math.random()); o.stop(q + d + .03); };
    const alvo = (n, v) => n && n.gain.setTargetAtTime(v, a.currentTime, .12);
    return { liga, muda(v) { on = v; if (a) m.gain.setTargetAtTime(v ? .55 : 0, a.currentTime, .03); }, cala() { if (a) { alvo(vg, 0); alvo(sg, 0); } }, ar(v, s) { if (a) { alvo(vg, v); alvo(sg, s); } },
      folha() { chi(.22, .16, 2600, 'highpass'); }, pata() { tom(150, .13, .30, 'triangle', 0, 80); chi(.05, .12, 700); }, carimbo() { tom(95, .30, .62, 'sawtooth', 0, 36); chi(.16, .6, 900); chi(.10, .2, 3000, 'highpass', .02); }, prende() { tom(210, .06, .18, 'square', 0, 120); chi(.05, .2, 2400); }, flash() { chi(.26, .22, 5200, 'highpass'); tom(2400, .12, .03, 'sine'); }, corta() { chi(.9, .34, 900, 'bandpass'); tom(70, 1.0, .20, 'sawtooth', 0, 210); }, tecla(i) { chi(.028, .20, 2600 + (i % 3) * 500, 'bandpass'); tom(1250 + (i % 4) * 90, .018, .025); }, empilha(n) { tom(300 * n, .07, .26, 'triangle', 0, 170 * n); chi(.03, .22, 1500); }, tinta() { chi(.12, .20, 520); tom(120, .10, .12, 'sine', 0, 60); }, chacoalha() { for (const [f, e] of [[1900, .05], [2500, .09], [1500, .14]]) tom(f, .05, .035, 'triangle', e); }, late() { if (!a || !latido) return; const o = a.createBufferSource(), e = a.createGain(); o.buffer = latido; e.gain.value = .38; o.connect(e).connect(m); o.start(a.currentTime); }, duvida() { tom(392, .09, .07, 'triangle'); tom(587, .16, .08, 'triangle', .10); }, basta() { chi(.05, .20, 1700, 'highpass'); tom(230, .07, .12, 'square', 0, 90); }, foco() { tom(1760, .05, .05, 'sine'); tom(1760, .05, .05, 'sine', .09); }, brilho() { for (let i = 0; i < 4; i++) tom(1320 * Math.pow(1.26, i), .22, .016, 'sine', i * .05); }, sobe() { chi(.7, .12, 1400, 'bandpass'); tom(110, .7, .06, 'sawtooth', 0, 330); },
      letra(c) { tom(88 + (c.charCodeAt(0) * 7) % 46, .055, .10, 'square'); },
      // o compasso da cena: um baixo a cada tempo e uma nota solta no contratempo
      tempo(k) { const b = [55, 55, 65.4, 49][(k >> 2) % 4]; tom(b, .5, .24, 'triangle'); tom(b * 2, .16, .04, 'sine'); chi(.04, .07, 160); }, ponteio(k) { tom([220, 261.6, 329.6, 293.7, 220, 261.6, 349.2, 329.6][k % 8], .32, .032, 'triangle'); if (k > 7) chi(.02, .035, 6200, 'highpass'); }, titulo() { for (const [f, e] of [[110, 0], [164.8, .05], [220, .1], [277.2, .16]]) { tom(f, 2.6, .075, 'triangle', e); tom(f * 1.004, 2.6, .045, 'sawtooth', e); } }, andar() { tom(620, .03, .022, 'sine'); }, chega() { tom(784, .7, .12, 'sine'); tom(587, 1.1, .12, 'sine', .22); }, bloco() { tom(190, .07, .07, 'triangle', 0, 110); } };
  })();
  // ---- o que toca e o que se lê, na mesma batida da cena
  const { A, D0, C0, LATE, TEMPO, CAMPOS, TINTA, ASSINA, BATE } = Contrato, VEL = 30;
  const SONS = [[3.5, () => Som.empilha(1)], [4.2, () => Som.empilha(1.35)], [LATE, () => Som.late()], [5.18, () => Som.folha()], [A + .02, () => Som.folha()], [A + TINTA, () => Som.tinta()], [A + ASSINA, () => Som.pata()], [A + BATE, () => { Som.carimbo(); Som.chacoalha(); }], [D0 + .14, () => Som.duvida()], [D0 + .64, () => Som.basta()], [C0 + .44, () => Som.foco()], [C0 + .7, () => Som.flash()], [C0 + 1.37, () => Som.prende()], [C0 + 2.1, () => Som.brilho()], [CORTE - .7, () => Som.sobe()], [CORTE, () => Som.corta()], [CORTE + 1.0, () => Som.titulo()], [CORTE + 15.9, () => Som.chega()]];
  for (const [s, , a, r] of CAMPOS) for (let i = 0; i < s.length; i++) SONS.push([A + a + i * r, () => Som.tecla(i)]);
  for (let k = 0; k * TEMPO < CORTE - .1; k++) { SONS.push([k * TEMPO + .01, () => Som.tempo(k)]); if (k > 1) SONS.push([(k + .5) * TEMPO, () => Som.ponteio(k)]); }
  const FALAS = [...Contrato.FALAS, [FIM + .3, 1e9, 'Apenas empilhe.']], falaDe = x => comecou && FALAS.find(([a, b]) => x >= a && x < b), letras = (f, x) => calmo ? f[2].length : Math.max(0, Math.min(f[2].length, Math.floor((x - f[0]) * VEL) + 1));

  function pinta() {
    const q0 = t - CORTE, q = Math.min(Predio2D.DURA, q0), em3d = q0 >= 0 && modo === '3d' && tem3d && Predio3D.pronto(q); cg.style.visibility = em3d ? 'visible' : 'hidden'; g.imageSmoothingEnabled = false;
    if (q0 < 0) { Contrato.pinta(g, t); return null; }
    let cam; if (em3d) { if (q > 8) { const c = Sala.camadas(vida); if (c) Predio3D.sala(c); } g.clearRect(0, 0, W, H); cam = Predio3D.pinta(q, vida); } else cam = Predio2D.pinta(g, q, vida);
    if (q0 < Contrato.ABRE && !calmo) { Contrato.passa(pk, q0); g.drawImage(por, 0, 0); }
    return cam;
  }
  function textos(cam) {
    const q = t - CORTE, f = falaDe(t), fim = comecou && t >= FIM + .3; $('fala').hidden = !f; if (f) { const n = letras(f, t), lido = (f[3] ? f[3] + ': ' : '') + f[2]; if ($('falaT').textContent !== lido) $('falaT').textContent = lido; if (textos.f !== f || textos.n !== n) { const nova = textos.f !== f; textos.f = f; textos.n = n; $('quem').textContent = f[3] || ''; $('fala').classList.toggle('gente', !!f[3]); $('dita').textContent = f[2].slice(0, n); $('resto').textContent = f[2].slice(n); $('fala').classList.toggle('voz', n < f[2].length); if (nova) $('pular').style.setProperty('--fala', $('fala').offsetHeight + 'px'); } } $('acoes').hidden = !fim; $('pular').hidden = !comecou || fim;
    $('titulo').classList.toggle('on', !comecou || (q > .95 && q < 3.1)); $('andar').classList.toggle('on', comecou && q > 3.5); if (cam) { const n = String(cam.andar); if ($('num').textContent !== n) $('num').textContent = n; }
  }
  function toques(antes, cam) {
    for (const [s, f] of SONS) if (antes < s && t >= s) f(); const dita = falaDe(t); if (dita && !calmo) { const n = letras(dita, t), a = antes < dita[0] ? 0 : letras(dita, antes); if (n > a && n % 2 && /[^\s?.]/.test(dita[2][n - 1])) Som.letra(dita[2][n - 1]); } const q = t - CORTE; if (!cam) { Som.ar(0, .05); return; }
    const alto = liso(10, 170, cam.andar); Som.ar(.05 + alto * .32, .02 + (1 - liso(2, 14, cam.andar)) * .06); const d = Math.floor(cam.andar / 10); if (rolou !== d) { if (rolou >= 0 && q > 3 && q < 15.6) Som.andar(); rolou = d; }
    if (t > FIM - .4) { const b = Sala.tabuleiro(vida).bate; if (b < .1 && !toques.b) { toques.b = 1; Som.bloco(); } else if (b > .2) toques.b = 0; }
  }
  function quadro(ts) { requestAnimationFrame(quadro); const dt = Math.min(.05, (ts - ult) / 1000 || 0); if (toca && t > CORTE && modo === '3d' && pronto3d) vigia3d(ts - ult); ult = ts; if (document.hidden) return; prepara3d(); vida += dt; if (toca) { const a = t; t = Math.min(FIM + 9, t + dt); if (calmo && t > CORTE + 2.6 && t < FIM) t = FIM; const cam = pinta(); textos(cam); toques(a, cam); } else if (!comecou) { t = CORTE + 2.2; textos(pinta()); } }

  function comeca(m) { if (m) troca(m); Som.liga(); t = calmo ? .3 : 0; vida = 10; rolou = -1; comecou = true; toca = true; $('inicio').hidden = true; $('falaT').textContent = ''; textos.f = null; $('pular').focus({ preventScroll: true }); }
  function troca(m) { modo = m === '3d' && tem3d ? '3d' : '2d'; media = 16; conta = 0; for (const b of $('estilo').children) b.setAttribute('aria-pressed', b.dataset.m === modo); if (!toca) pinta(); }
  $('inicio').addEventListener('click', e => { const b = e.target.closest('button'); if (b) comeca(b.dataset.m); }); $('estilo').addEventListener('click', e => { const b = e.target.closest('button'); if (b) troca(b.dataset.m); });
  $('pular').onclick = () => { t = FIM + .3; $('fala').scrollIntoView?.({ block: 'nearest' }); }; $('denovo').onclick = () => comeca();
  $('som').onclick = e => { const v = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', v); e.currentTarget.textContent = v ? 'Som' : 'Mudo'; Som.muda(v); };
  addEventListener('keydown', e => { if (!comecou || e.target.closest('button,a')) return; if (e.key === ' ') { e.preventDefault(); toca = !toca; if (!toca) Som.cala(); } });
  document.addEventListener('visibilitychange', () => { media = 16; conta = 0; if (document.hidden) Som.cala(); }); if (!tem3d) sem3d();
  let espera; addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(mede, 120); }); $('fala').style.setProperty('--retrato', `url(${Contrato.retrato()})`); mede(); requestAnimationFrame(quadro);
}
