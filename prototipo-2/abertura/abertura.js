// ---------- A abertura da Recibloco: junta as cenas, as falas, o som e os botões ----------
// Quem abre é o jogo: Abertura.abre({ som, aoSom, aoFechar, aoSair, direto, treino }).
// No meio da história, quando o Seu Osmar avisa que vai ensinar, a prensa fecha, abre no treino (jogo/treino.js), e quando
// ele acaba fecha de novo e a história continua do capacete. Com so: true, é só o treino, sem história.
// Pra ajustar uma cena sem ver tudo de novo, abra o jogo com ?abertura=nome-da-cena (por exemplo ?abertura=recepcao).
const Abertura = (() => {
  const { liso, arranca } = Px, Som = SomAbertura, calmo = Cinema.calmo, VEL = 30;   // VEL: letras por segundo

  // ---- as cenas, na ordem: nome, quem desenha, a função de desenhar e quanto dura
  const CENAS = [['quarto', Quarto, Quarto.pinta, Quarto.FIM], ['contas', Porta, Porta.pinta, Porta.FIM], ['apagao', Quarto, Quarto.apagao, Quarto.FIM2], ['vaga', Porta, Porta.vaga, Porta.FIM2], ['fachada', Fachada, Fachada.pinta, Fachada.FIM], ['recepcao', Recepcao, Recepcao.pinta, Recepcao.FIM], ['galpao', Galpao, Galpao.pinta, Galpao.FIM], ['funcao', Funcao, Funcao.pinta, Funcao.FIM], ['ensina', Patio, Patio.ensina, Patio.FIM0], ['patio', Patio, Patio.pinta, Patio.FIM]];
  const T = {}; let fim = 0; for (const [id, , , d] of CENAS) { T[id] = fim; fim += d; }

  // ---- os retratos da caixa de fala: quem é e em que pose está
  const RETRATOS = { bob: ['Bob'], bobtapado: ['Bob', { cap: 'baixo' }], bobcapacete: ['Bob', { cap: 'alto' }], osmar: ['Seu Osmar'], osmarcareca: ['Seu Osmar', { careca: 1 }], osmarsusto: ['Seu Osmar', { careca: 1, susto: 1, testa: 1 }], osmarserio: ['Seu Osmar', { careca: 1, testa: -1 }], banco: ['Banco'] };
  // ---- o texto: cena, quando entra, quando sai, o que diz, quem diz e, se mudar, qual retrato
  const F = Fachada, R = Recepcao, G = Galpao, U = Funcao, P = Patio, FALAS = [
    ['apagao', Quarto.FALA, Quarto.FALA + 2.05, 'Pronto. Uma conta a menos.', 'Bob'],
    ['fachada', F.CARA1 + .3, F.POP - .02, 'Rico! É aqui.', 'Bob'],
    ['recepcao', R.F1, R.F2 - .1, 'Se for cobrança, eu morri.', 'Seu Osmar'],
    ['recepcao', R.F2, R.ESPIA - .1, 'É pela vaga.', 'Bob'],
    ['recepcao', R.F3, R.SOBE - .1, 'Quem falou?', 'Seu Osmar'],
    ['recepcao', R.F4, R.F5 - .1, 'Tem experiência?', 'Seu Osmar'],
    ['recepcao', R.F5, R.F6 - .1, 'Só em dívida.', 'Bob'],
    ['recepcao', R.F6, R.F7 - .1, 'Então já conhece a firma.', 'Seu Osmar'],
    ['recepcao', R.F7, R.FIM, 'Vem ver o serviço.', 'Seu Osmar'],
    ['galpao', G.FALA1, G.FALA2 - .3, 'Já foi a maior recicladora do estado.', 'Seu Osmar'],
    ['galpao', G.FALA2, G.FIM, 'Hoje é a maior da rua.', 'Seu Osmar'],
    ['funcao', U.Q1 + .12, U.Q2 - .05, 'O caminhão despeja.', 'Seu Osmar'],
    ['funcao', U.Q2 + .12, U.Q3 - .05, 'Você move e empilha.', 'Seu Osmar'],
    ['funcao', U.Q3 + .12, U.F4 - .1, 'Fechou a linha, a prensa esmaga.', 'Seu Osmar'],
    ['funcao', U.F4, U.F5 - .1, 'Só isso?', 'Bob'],
    ['funcao', U.F5, U.FIM, 'Só. O difícil é caber.', 'Seu Osmar'],
    ['ensina', P.E1, P.E2 - .1, 'Agora eu vou te ensinar.', 'Seu Osmar'],
    ['ensina', P.E2, P.FIM0, 'Aprendeu, a vaga é sua.', 'Seu Osmar'],
    ['patio', P.F1, P.F2 - .1, 'Contratado. Capacete só tem esse.', 'Seu Osmar'],
    ['patio', P.F2, P.F3 - .1, 'E o salário?', 'Bob', 'bobtapado'],
    ['patio', P.F3, P.F4 - .2, 'Sai depois das dívidas.', 'Seu Osmar', 'osmarcareca'],
    ['patio', P.F4, P.F5 - .1, 'As suas ou as minhas?', 'Bob', 'bobcapacete'],
    ['patio', P.F5, P.BATE[0] - .1, 'Agora são nossas.', 'Seu Osmar', 'osmarcareca'],
    ['patio', P.F6, P.F7 - .1, 'Abre! É do banco!', 'Banco'],
    ['patio', P.F7, P.PEGA - .3, 'Esconde a chave!', 'Seu Osmar', 'osmarsusto'],
    ['patio', P.F8, P.FIM, 'Era a única.', 'Seu Osmar', 'osmarserio'],
  ].map(([c, a, b, texto, quem, retrato]) => ({ de: T[c] + a, ate: T[c] + b, texto, quem, retrato: retrato || { Bob: 'bob', Banco: 'banco' }[quem] || 'osmar' }));
  // pra onde o toque avança: cada fala, cada cena e cada ação que vale a pena ver
  const MARCAS = [...Object.values(T), ...FALAS.map(f => f.de), ...[['quarto', Quarto.CARTAS[0][0] - .2], ['contas', Porta.CONTAS[4][0]], ['apagao', Quarto.CAI], ['apagao', Quarto.PAPEL], ['fachada', F.ABAIXA], ['fachada', F.LIGA], ['fachada', F.QUEIMA], ['fachada', F.CARA1], ['fachada', F.POP], ['fachada', F.ANDA], ['recepcao', R.ESPIA], ['recepcao', R.SOBE], ['galpao', G.ACENDE[0]], ['patio', P.LEVANTA], ['patio', P.BATE[0]], ['patio', P.JOGA], ['patio', P.PEGA], ['patio', P.CORTE]].map(([c, t]) => T[c] + t)].sort((x, y) => x - y);

  // ---- o corte pro treino: o Seu Osmar ainda está de capacete, que só passa pro Bob na cena do pátio
  const CORTA = T.patio;

  // ---- a tela
  let destino = 'fim', fora = false, treinou = false, comecou = false, ab, palco, cv, g, $ = {}, W = 0, H = 0, S = 1, op = {}, aberta = false, tocando = false, t = 0, vida = 0, ult = 0, sai = -1, fechou = false, notas = [], prox = 0, custo = 0, pulaQuadro = false, ditas = 0, ultToque = 0, som = true, fila = 0, janela = '';
  function monta() {
    ab = document.createElement('div'); ab.id = 'ab'; ab.tabIndex = -1; ab.setAttribute('role', 'dialog'); ab.setAttribute('aria-modal', 'true'); ab.setAttribute('aria-label', 'Abertura do jogo');
    ab.innerHTML = '<div class="ab-palco"><canvas role="img" aria-label="Numa noite de chuva, o Bob recebe contas vencidas, fica sem luz e acha um cartaz de vaga na fábrica Recibloco. Lá, o dono, Seu Osmar, mostra o serviço: mover e empilhar blocos para a prensa. Ele ensina o Bob no pátio e dá a vaga. O banco bate na porta e o Bob engole a única chave."></canvas><h1 class="ab-titulo">Recibloco</h1><div class="ab-topo"><button type="button" class="ab-som"></button><button type="button" class="ab-pula">Pular</button></div><div class="ab-inicio"><p>Fica melhor com som.</p><button type="button" class="bt ab-ver">Começar</button></div><div class="ab-fala" hidden><i aria-hidden="true"></i><p class="ab-so" aria-live="polite"></p><p class="ab-texto" aria-hidden="true"><b></b><span><span></span><span class="ab-resto"></span></span></p></div></div>';
    document.body.append(ab); palco = ab.firstChild; cv = ab.querySelector('canvas'); g = cv.getContext('2d'); const q = s => ab.querySelector(s); $ = { titulo: q('.ab-titulo'), som: q('.ab-som'), pula: q('.ab-pula'), inicio: q('.ab-inicio'), ver: q('.ab-ver'), fala: q('.ab-fala'), lido: q('.ab-so'), quem: q('.ab-texto b'), dita: q('.ab-texto span span'), resto: q('.ab-resto'), retrato: q('.ab-fala i') };
    for (const n in RETRATOS) RETRATOS[n].img = RETRATOS[n].img || 'url(' + Elenco.retrato(...RETRATOS[n]) + ')';
    $.ver.onclick = comeca; $.pula.onclick = pula; $.som.onclick = () => { som = !som; pintaSom(); Som.muda(som); if (som && (tocando || fora)) { Som.liga(); ouvido = ''; } if (op.aoSom) op.aoSom(som); };
    ab.addEventListener('click', e => { if (!e.target.closest('button')) avanca(); });
    ab.addEventListener('keydown', e => { if (fora) return; if (e.key === 'Escape') { e.preventDefault(); pula(); } else if ([' ', 'Enter', 'ArrowRight'].includes(e.key) && !e.target.closest('button')) { e.preventDefault(); if (!e.repeat) avanca(); } });
  }
  const pintaSom = () => { $.som.textContent = som ? 'Som' : 'Mudo'; $.som.setAttribute('aria-pressed', som); };

  // O jogo é de celular, em pé. No computador o palco vira um celular em pé no meio da tela (abertura.css).
  // Cada ponto do desenho ocupa um número inteiro de pontos do aparelho, e cabem sempre pelo menos 160×214
  function mede() { janela = innerWidth + 'x' + innerHeight; tiraPlacas(); const w = palco.clientWidth, h = palco.clientHeight, d = devicePixelRatio || 1; if (!w || !h) return; palco.style.setProperty('--l', w + 'px'); palco.style.setProperty('--a', h + 'px'); S = Math.max(1, Math.floor(Math.min(w / 160, h / 214) * d + .01)) / d; const a = Math.ceil(w / S), b = Math.ceil(h / S); cv.style.width = a * S + 'px'; cv.style.height = b * S + 'px'; if (a === W && b === H) return; cv.width = W = a; cv.height = H = b; g.imageSmoothingEnabled = false; aquece(); }
  // deixa os cenários prontos aos poucos, enquanto a pessoa ainda está na tela inicial
  function aquece() { const v = ++fila, l = [Quarto, Porta, Fachada, Galpao, Recepcao, Funcao, Patio], w = W, h = H; const um = i => { if (v !== fila || !aberta || i >= l.length) return; l[i].prepara(w, h); setTimeout(() => um(i + 1), 40); }; setTimeout(() => um(0), 30); }

  // ---- o tempo
  const cenaEm = x => { let i = CENAS.length - 1; while (i > 0 && x < T[CENAS[i][0]]) i--; return i; }, falaEm = x => FALAS.find(f => x >= f.de && x < f.ate), letras = (f, x) => calmo ? f.texto.length : Math.max(0, Math.min(f.texto.length, Math.floor((x - f.de) * VEL) + 1));
  const temCorte = () => !!op.treino && !treinou;
  function vaiPara(x) { t = Math.max(0, Math.min(fim, x)); if (temCorte() && t >= CORTA) { t = CORTA - .001; return prensa('treino'); } prox = notas.findIndex(n => n[0] >= t - .001); if (prox < 0) prox = notas.length; ditas = 0; }
  // o som é marcado um tiquinho antes da hora, pra sair no tempo certo mesmo se a tela atrasar
  function agenda() { while (prox < notas.length && notas[prox][0] < t + .12) { const [q, f] = notas[prox++]; if (q >= t - .08) f(q - t); } }

  function comeca() { if (som) Som.liga(); Som.muda(som); ouvido = ''; notas = Som.partitura(T); tocando = true; vaiPara(op.cena ? T[op.cena] : 0); ab.classList.add('ab-toca'); $.inicio.hidden = true; setTimeout(() => { if (ab) $.titulo.hidden = true; }, 520); ab.focus({ preventScroll: true }); }
  // um toque completa a frase; o seguinte vai pra próxima ação
  function avanca() { if (!tocando || fora || sai >= 0) return; const n = performance.now(); if (n - ultToque < 180) return; ultToque = n; const f = falaEm(t); if (f && letras(f, t) < f.texto.length) return vaiPara(f.de + f.texto.length / VEL); const logo = FALAS.find(f => f.de > t && f.de <= t + .04), m = logo ? logo.de : MARCAS.find(x => x > t + .04); if (m === undefined) termina(); else vaiPara(m); }
  // ---- as passagens pela prensa: ela fecha em cima do que está na tela, troca o que está atrás e abre.
  // destino: 'treino' (corta a história e mostra o pátio), 'volta' (do pátio pra história) ou 'fim' (sai pro jogo)
  const FECHA = .28, PARADA = .36, ABRE = .6;
  function prensa(d) { if (sai >= 0) return; destino = d; sai = 0; fechou = comecou = false; if (som) Som.liga(); Som.muda(som); if (d === 'fim') prox = notas.length; Som.ambiente({}); ouvido = ''; Som.FX.fecha(FECHA - .02); Som.FX.abre(FECHA + PARADA - .02); $.pula.disabled = $.som.disabled = $.ver.disabled = true; }
  const termina = () => prensa('fim');
  // pular anda em etapas: a primeira parte da história, o treino, o resto da história
  function pula() { if (sai >= 0) return; if (fora) return op.treino.sai(); if (!temCorte() || t >= CORTA) return termina(); if (!tocando) comeca(); prensa('treino'); }
  // com as placas encostadas ninguém vê nada: é a hora de trocar
  function troca() {
    if (destino === 'treino') { fora = true; ab.classList.add('ab-fora'); trava(true, true); $.pula.textContent = 'Pular treino'; op.treino.abre(() => prensa('volta')); return; }
    if (destino === 'volta') { op.treino.fecha(); treinou = true; if (!op.so) { fora = false; ab.classList.remove('ab-fora'); trava(true); $.pula.textContent = 'Pular'; vaiPara(CORTA); ab.focus({ preventScroll: true }); return; } }
    ab.classList.add('ab-vaza'); document.documentElement.classList.remove('ab-aberta'); if (op.aoFechar) op.aoFechar();
  }

  // ---- o que toca o tempo todo em cada lugar
  let ouvido = ''; function ambiente(id, u) {
    if (sai >= 0) return; const v = {}; if (id === 'treino') Object.assign(v, { motor: .012, vento: .012 }); if (id === 'quarto' || !tocando) Object.assign(v, { chuva: .11, grave: .16 }); if (id === 'contas') Object.assign(v, { chuva: .04, grave: .08 }); if (id === 'apagao') Object.assign(v, u < Quarto.CAI ? { chuva: .09, grave: .13 } : { chuva: .05, grave: .10 }); if (id === 'vaga') v.chuva = .04;
    if (id === 'fachada') { v.vento = .035; v.chuva = Math.max(0, .03 - u * .03); if (u > F.LIGA + .3 && u < F.ANDA) v.neon = u > F.MORRE[8] ? .008 : u > F.QUEIMA ? .012 : .02; } if (id === 'recepcao') Object.assign(v, { grave: .03, neon: .004 }); if (id === 'galpao') Object.assign(v, { vento: .02, motor: .015 + .012 * G.ACENDE.filter(x => u > x).length - (u > G.QUEIMA ? .03 : 0) }); if (id === 'funcao' || id === 'ensina') v.motor = .03; if (id === 'patio') { v.motor = u > P.BATE[0] ? 0 : .025; if (u > P.BATE[2] && u < P.PEGA) v.tensao = .05; }
    const k = JSON.stringify(v); if (k !== ouvido) { ouvido = k; Som.ambiente(v); }
  }

  // ---- a caixa de fala
  let vista = null, vistas = -1; function textos() {
    const f = tocando && !fora && !(destino === 'fim' && sai >= FECHA) ? falaEm(t) : null; if (!f) { if (vista) { vista = null; $.fala.hidden = true; } return; }
    const n = letras(f, t); if (vista !== f) { vista = f; vistas = -1; $.fala.hidden = false; $.fala.dataset.quem = f.quem; $.quem.textContent = f.quem; $.lido.textContent = f.quem + ': ' + f.texto; $.retrato.style.backgroundImage = RETRATOS[f.retrato].img; ditas = n > 1 ? n : 0; }
    if (n !== vistas) { vistas = n; $.dita.textContent = f.texto.slice(0, n); $.resto.textContent = f.texto.slice(n); $.fala.classList.toggle('voz', n < f.texto.length); if (n > ditas && n < ditas + 4 && n % 2 && /[^\s?.,!]/.test(f.texto[n - 1])) Som.voz(f.texto[n - 1], f.quem); ditas = n; }
  }

  // a prensa cobre a janela inteira, mesmo quando o palco é só o celular do meio
  let gp = null; const tiraPlacas = () => { if (gp) gp.canvas.remove(); gp = null; }; function placas(k, y) { if (!gp) { const c = document.createElement('canvas'), a = Math.ceil(ab.clientWidth / S), b = Math.ceil(ab.clientHeight / S); c.width = a; c.height = b; c.style.width = a * S + 'px'; c.style.height = b * S + 'px'; c.className = 'ab-prensa'; c.setAttribute('aria-hidden', 'true'); ab.append(c); gp = c.getContext('2d'); gp.imageSmoothingEnabled = false; } gp.setTransform(1, 0, 0, 1, 0, 0); gp.clearRect(0, 0, gp.canvas.width, gp.canvas.height); gp.translate(0, y); Cinema.prensa(gp, k); }

  // ---- cada quadro
  function pinta() {
    const s = sai, k = s < 0 ? 0 : s < FECHA ? arranca(s / FECHA) : s < FECHA + PARADA ? 1 : 1 - liso(FECHA + PARADA, FECHA + PARADA + ABRE, s); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false;
    if (fora) ambiente('treino'); else if (destino !== 'fim' || s < FECHA) { const [id, m, f] = CENAS[tocando ? cenaEm(t) : 0], u = tocando ? t - T[id] : 0; m.prepara(W, H); g.save(); f(g, u, vida); g.restore(); if (tocando) corte(id, u); ambiente(id, u); } else g.clearRect(0, 0, W, H);
    if (k > 0) { const d = s - FECHA, y = calmo || d < 0 || d > .2 ? 0 : Math.round(Math.sin(d * 70) * 3 * (1 - d / .2)); placas(k, y); }
  }
  // as passagens entre as cenas: a maioria é corte seco; onde o lugar muda, escurece em degraus
  function corte(id, u) { const d = CENAS.find(c => c[0] === id)[3]; if (id === 'fachada' && u > d - .3) Cinema.cobre(g, (u - d + .3) / .3); if (id === 'recepcao') { if (u < .28) Cinema.cobre(g, 1 - u / .28); if (u > d - .12) Cinema.cobre(g, (u - d + .12) / .12); } if (id === 'galpao' && u > d - .16) Cinema.cobre(g, (u - d + .16) / .16); if ((id === 'ensina' || (id === 'patio' && !treinou)) && u < .3) Cinema.cobre(g, 1 - u / .3); }

  function quadro(ts) {
    if (!aberta) return; requestAnimationFrame(quadro); if (document.hidden) { ult = ts; return; } if (janela !== innerWidth + 'x' + innerHeight) mede(); // girou o celular ou mudou a janela
    // se o aparelho não dá conta, desenha um quadro sim, um não
    if (custo > 13 && (pulaQuadro = !pulaQuadro)) return; const dt = Math.max(0, Math.min(.07, (ts - ult) / 1000 || 0)), t0 = performance.now(); ult = ts; vida += dt;
    if (tocando && !fora && sai < 0) { t = Math.min(fim, t + dt); if (temCorte() && t >= CORTA) vaiPara(t); else { agenda(); if (t >= fim - .02) termina(); } }
    if (sai >= 0) { sai += dt; if (sai >= FECHA && !fechou) { fechou = true; troca(); } if (fora && destino === 'treino' && !comecou && sai >= FECHA + PARADA + ABRE * .45) { comecou = true; op.treino.comeca(op.licao); } if (sai >= FECHA + PARADA + ABRE) { if (destino === 'fim' || (destino === 'volta' && op.so)) return desmonta(); sai = -1; tiraPlacas(); $.pula.disabled = $.som.disabled = $.ver.disabled = false; } }
    pinta(); textos(); custo += ((performance.now() - t0) - custo) * .08;
  }
  function desmonta() { aberta = false; fila++; trava(false); Som.fecha(); ab.remove(); ab = null; if (op.aoSair) op.aoSair(); }
  // enquanto a abertura está na frente, o jogo atrás dela não rola nem recebe foco
  function trava(v, solto) { document.documentElement.classList.toggle('ab-aberta', v); for (const e of document.body.children) if (e !== ab && e.tagName !== 'SCRIPT') e.inert = v && !solto; }

  function abre(o = {}) {
    if (aberta) return; op = o; som = o.som !== false; aberta = true; tocando = false; fechou = false; destino = 'fim'; fora = false; treinou = false; sai = -1; t = 0; vida = 0; W = H = 0; vista = null; gp = null; custo = 0; if (op.cena && T[op.cena] === undefined) op.cena = null; if (op.cena && T[op.cena] >= CORTA) treinou = true; monta(); pintaSom(); trava(true); mede(); ult = performance.now(); if (o.so) { fora = true; ab.classList.add('ab-fora'); $.inicio.hidden = $.titulo.hidden = true; prensa('treino'); } else if (o.direto) comeca(); else $.ver.focus({ preventScroll: true }); requestAnimationFrame(quadro);
  }
  document.addEventListener('visibilitychange', () => { if (!aberta) return; if (document.hidden) Som.dorme(); else if (Som.ativo) Som.liga(); });
  // pra testes: mostra o quadro de um segundo exato, parado
  const mostra = x => { sai = -1; tocando = treinou = true; fora = false; t = x; pinta(); textos(); };
  return { abre, cenas: T, falas: FALAS, get fim() { return fim; }, get aberta() { return aberta; }, get tempo() { return t; }, mostra, vaiPara, termina, pula, get fora() { return fora; } };
})();
