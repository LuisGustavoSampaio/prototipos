// ---------- A abertura: junta a contratação com o prédio, nas versões 2D e 3D ----------
{
  const $ = id => document.getElementById(id), { tela, R, liso } = Px, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    let a, m, vento, vg, sala, sg, on = true; const N = () => { const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }; let rb;
    function liga() { if (a) { if (a.state === 'suspended') a.resume(); return; } try { a = new (window.AudioContext || window.webkitAudioContext)(); m = a.createGain(); m.gain.value = on ? .55 : 0; m.connect(a.destination); rb = N(); vento = a.createBufferSource(); vento.buffer = rb; vento.loop = true; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .6; vg = a.createGain(); vg.gain.value = 0; vento.connect(f).connect(vg).connect(m); vento.start(); sala = a.createOscillator(); sala.type = 'sawtooth'; sala.frequency.value = 60; const l = a.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 180; sg = a.createGain(); sg.gain.value = 0; sala.connect(l).connect(sg).connect(m); sala.start(); } catch (e) { a = null; } }
    const tom = (f, d, v, tp = 'square', em = 0, f2) => { if (!a) return; const o = a.createOscillator(), e = a.createGain(), q = a.currentTime + em; o.type = tp; o.frequency.setValueAtTime(f, q); if (f2) o.frequency.exponentialRampToValueAtTime(f2, q + d); e.gain.setValueAtTime(.0001, q); e.gain.linearRampToValueAtTime(v, q + .006); e.gain.exponentialRampToValueAtTime(.0001, q + d); o.connect(e).connect(m); o.start(q); o.stop(q + d + .03); };
    const chi = (d, v, f, tp = 'lowpass', em = 0) => { if (!a) return; const o = a.createBufferSource(), k = a.createBiquadFilter(), e = a.createGain(), q = a.currentTime + em; o.buffer = rb; k.type = tp; k.frequency.value = f; e.gain.setValueAtTime(v, q); e.gain.exponentialRampToValueAtTime(.0001, q + d); o.connect(k).connect(e).connect(m); o.start(q, Math.random()); o.stop(q + d + .03); };
    const alvo = (n, v) => n && n.gain.setTargetAtTime(v, a.currentTime, .12);
    return { liga, muda(v) { on = v; if (a) m.gain.setTargetAtTime(v ? .55 : 0, a.currentTime, .03); }, cala() { if (a) { alvo(vg, 0); alvo(sg, 0); } }, ar(v, s) { if (a) { alvo(vg, v); alvo(sg, s); } },
      voz(n) { for (let i = 0; i < n; i++) tom(96 + Math.random() * 34, .07, .10, 'square', i * .085); }, folha() { chi(.22, .16, 2600, 'highpass'); }, pata() { tom(150, .13, .30, 'triangle', 0, 80); chi(.05, .12, 700); }, carimbo() { tom(95, .30, .62, 'sawtooth', 0, 36); chi(.16, .6, 900); chi(.10, .2, 3000, 'highpass', .02); }, cai() { chi(.10, .16, 3800, 'highpass'); tom(980, .05, .05, 'triangle', .02); }, prende() { tom(210, .06, .18, 'square', 0, 120); chi(.05, .2, 2400); }, flash() { chi(.26, .22, 5200, 'highpass'); tom(2400, .12, .03, 'sine'); }, tique() { tom(1500, .025, .03); }, corta() { chi(.9, .34, 900, 'bandpass'); tom(70, 1.0, .20, 'sawtooth', 0, 210); }, titulo() { for (const [f, e] of [[110, 0], [164.8, .05], [220, .1], [277.2, .16]]) { tom(f, 2.6, .075, 'triangle', e); tom(f * 1.004, 2.6, .045, 'sawtooth', e); } }, andar() { tom(620, .03, .022, 'sine'); }, chega() { tom(784, .7, .12, 'sine'); tom(587, 1.1, .12, 'sine', .22); }, bloco() { tom(190, .07, .07, 'triangle', 0, 110); } };
  })();
  const { A, B } = Contrato, C0 = A + B;
  const SONS = [[.35, () => Som.voz(6)], [3.0, () => Som.voz(2)], [A + .02, () => Som.folha()], [A + 1.02, () => Som.pata()], [A + 2.12, () => Som.carimbo()], [C0 + .06, () => Som.cai()], [C0 + .45, () => Som.prende()], [C0 + .86, () => Som.flash()], ...[1.2, 1.3, 1.4, 1.52, 1.64, 1.76].map(x => [C0 + x, () => Som.tique()]), [C0 + .55, () => Som.voz(9)], [CORTE, () => Som.corta()], [CORTE + 1.0, () => Som.titulo()], [CORTE + 15.9, () => Som.chega()], [FIM + .35, () => Som.voz(4)]];
  const FALAS = [[.3, 2.05, 'Você sabe empilhar?'], [2.95, A - .05, 'Serve.'], [C0 + .5, CORTE + .15, 'Não pagamos você para fazer perguntas.'], [FIM + .3, 1e9, 'Apenas empilhe.']];

  function pinta() {
    const q0 = t - CORTE, q = Math.min(Predio2D.DURA, q0), em3d = q0 >= 0 && modo === '3d' && tem3d && Predio3D.pronto(q); cg.style.visibility = em3d ? 'visible' : 'hidden'; g.imageSmoothingEnabled = false;
    if (q0 < 0) { Contrato.pinta(g, t); return null; }
    let cam; if (em3d) { if (q > 8) { const c = Sala.camadas(vida); if (c) Predio3D.sala(c); } g.clearRect(0, 0, W, H); cam = Predio3D.pinta(q, vida); } else cam = Predio2D.pinta(g, q, vida);
    if (q0 < Contrato.ABRE && !calmo) { const a = Contrato.abertura(q0), l = Math.round(a.l / 2), b = Math.round(a.b); Contrato.pinta(pk, t); pk.clearRect(Math.round(a.x) - l, Math.round(a.y) - l, l * 2, l * 2); g.drawImage(por, 0, 0); const x = Math.round(a.x) - l, y = Math.round(a.y) - l; R(g, x - b, y - b, l * 2 + b * 2, b, '#e6e0d0'); R(g, x - b, y + l * 2, l * 2 + b * 2, b, '#e6e0d0'); R(g, x - b, y, b, l * 2, '#e6e0d0'); R(g, x + l * 2, y, b, l * 2, '#e6e0d0'); }
    return cam;
  }
  function textos(cam) {
    const q = t - CORTE, f = comecou && FALAS.find(([a, b]) => t >= a && t < b), fim = comecou && t >= FIM + .3; $('fala').hidden = !f; if (f && $('falaT').textContent !== f[2]) $('falaT').textContent = f[2]; $('acoes').hidden = !fim; $('pular').hidden = !comecou || fim;
    $('titulo').classList.toggle('on', !comecou || (q > .95 && q < 3.1)); $('andar').classList.toggle('on', comecou && q > 3.5); if (cam) { const n = String(cam.andar); if ($('num').textContent !== n) $('num').textContent = n; }
  }
  function toques(antes, cam) {
    for (const [s, f] of SONS) if (antes < s && t >= s) f(); const q = t - CORTE; if (!cam) { Som.ar(0, .05); return; }
    const alto = liso(10, 170, cam.andar); Som.ar(.05 + alto * .32, .02 + (1 - liso(2, 14, cam.andar)) * .06); const d = Math.floor(cam.andar / 10); if (rolou !== d) { if (rolou >= 0 && q > 3 && q < 15.6) Som.andar(); rolou = d; }
    if (t > FIM - .4) { const b = Sala.tabuleiro(vida).bate; if (b < .1 && !toques.b) { toques.b = 1; Som.bloco(); } else if (b > .2) toques.b = 0; }
  }
  function quadro(ts) { requestAnimationFrame(quadro); const dt = Math.min(.05, (ts - ult) / 1000 || 0); if (toca && t > CORTE && modo === '3d' && pronto3d) vigia3d(ts - ult); ult = ts; if (document.hidden) return; prepara3d(); vida += dt; if (toca) { const a = t; t = Math.min(FIM + 9, t + dt); if (calmo && t > CORTE + 2.6 && t < FIM) t = FIM; const cam = pinta(); textos(cam); toques(a, cam); } else if (!comecou) { t = CORTE + 2.2; textos(pinta()); } }

  function comeca(m) { if (m) troca(m); Som.liga(); t = calmo ? .3 : 0; vida = 10; rolou = -1; comecou = true; toca = true; $('inicio').hidden = true; $('falaT').textContent = ''; $('pular').focus({ preventScroll: true }); }
  function troca(m) { modo = m === '3d' && tem3d ? '3d' : '2d'; media = 16; conta = 0; for (const b of $('estilo').children) b.setAttribute('aria-pressed', b.dataset.m === modo); if (!toca) pinta(); }
  $('inicio').addEventListener('click', e => { const b = e.target.closest('button'); if (b) comeca(b.dataset.m); }); $('estilo').addEventListener('click', e => { const b = e.target.closest('button'); if (b) troca(b.dataset.m); });
  $('pular').onclick = () => { t = FIM + .3; $('fala').scrollIntoView?.({ block: 'nearest' }); }; $('denovo').onclick = () => comeca();
  $('som').onclick = e => { const v = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', v); e.currentTarget.textContent = v ? 'Som' : 'Mudo'; Som.muda(v); };
  addEventListener('keydown', e => { if (!comecou || e.target.closest('button,a')) return; if (e.key === ' ') { e.preventDefault(); toca = !toca; if (!toca) Som.cala(); } });
  document.addEventListener('visibilitychange', () => { media = 16; conta = 0; if (document.hidden) Som.cala(); }); if (!tem3d) sem3d();
  let espera; addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(mede, 120); }); mede(); requestAnimationFrame(quadro);
}
