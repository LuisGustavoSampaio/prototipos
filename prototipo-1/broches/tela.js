// A tela dos broches: ganhar, escolher e prender na mochila. O que cada um faz está em broches.js; os desenhos, em arte.js.
//
// O caminho de quem joga:
//   1. na partida, conquistou ou deu um passo: uma fita sai da mochila e avisa, sem parar o jogo (viu)
//   2. no fim da aventura, a faixa do cartão mostra o que foi ganho e quanto falta pro próximo (faixa)
//   3. antes da aventura seguinte, a mochila abre (abre): os novos aparecem um por um, e a pessoa escolhe qual leva
//   4. no mapa, a fita confirma com o que a aventura começou (comecou)
(function (root) {
  'use strict';
  const B = root.Broches, A = root.BrocheArte, nomeDe = id => B.BROCHES[id].nome;

  // O que o Bob diz quando a pessoa prende cada um. Um broche sem fala aqui usa a do fim.
  // Todas as falas desta tela cabem numa linha em 320 px: assim a mochila não muda de tamanho quando ele fala
  const FALAS = { poupador: 'Moeda guardada é relíquia na mão!', dobradinha: 'Duas linhas juntas? Aí sim!', cascata: 'Vai chover bloquinho!', outro: 'Combinou com a mochila!' };

  // Os sons, no molde de mapa/sons.js
  root.BrocheSons = {
    brochePrende: ({ tone, noise }, t) => { tone(2093, t, 0.03, 'square', 0.11); tone(3136, t + 0.025, 0.12, 'triangle', 0.17); tone(190, t, 0.09, 'triangle', 0.7, 85); noise(t, 0.04, 0.3, 1200); },   // o alfinete e o tecido
    brocheSolta: ({ tone }, t) => { tone(1568, t, 0.05, 'triangle', 0.2, 1046); tone(784, t + 0.04, 0.06, 'triangle', 0.16, 523); },
    brocheNovo: ({ tone, sweep, semi }, t) => { sweep(t, 0.32, 0.22, 'bandpass', 700, 3600, 1.1); [0, 4, 7, 12, 16].forEach((n, i) => tone(semi(523.25, n), t + 0.2 + i * 0.07, i === 4 ? 0.5 : 0.12, 'triangle', 0.3)); [19, 24].forEach((n, i) => tone(semi(523.25, n), t + 0.56 + i * 0.09, 0.4, 'sine', 0.1)); tone(131, t + 0.2, 0.4, 'triangle', 0.5, 98); },
    // um passo numa conquista: a peça encaixa, e a melodia sobe um degrau a cada aventura (foi: quantas já)
    brocheAvanca: ({ tone, semi }, t, { foi = 1 }) => { tone(300, t, 0.05, 'triangle', 0.5, 130); for (let i = 0; i <= Math.min(foi, 5); i++) tone(semi(659.25, [0, 4, 7, 12, 16, 19][i]), t + 0.05 + i * 0.075, i === Math.min(foi, 5) ? 0.24 : 0.08, 'triangle', 0.27); },
    brocheAviso: ({ tone }, t) => { tone(784, t, 0.08, 'triangle', 0.28); tone(1175, t + 0.08, 0.08, 'triangle', 0.28); tone(1568, t + 0.16, 0.2, 'triangle', 0.26); },
  };

  // J, o que o jogo empresta:
  //   le() o que estava guardado (null = nada)   poe(d) guarda   veterano() já terminou alguma aventura antes de os broches existirem?
  //   bob(cara, parado, classe) o desenho dele   som(nome)   vibra(ms)   faiscas(x, y, cor, quantas, força)   amassa(elemento)
  //   reduz (movimento reduzido)   livre() dá pra mostrar uma fita agora?   mochila() o botão da mochila, se ela está na tela
  root.BrochesTela = function (el, J) {
    let d = B.chega(J.le(), J.veterano()), brinca = false;   // brinca: o laboratório está só mostrando a cena; nada é guardado
    // Antes de mexer, relê o que está guardado: com o jogo aberto em duas abas, uma não apaga o que a outra ganhou
    const rele = () => { const g = brinca ? null : J.le(); if (g) d = B.arruma(g); }, salva = () => { if (!brinca) J.poe(d); }; salva();   // já na primeira abertura, mesmo sem broche nenhum

    el.innerHTML = '<div class="bvista"><section class="bcena"><div class="say"><span role="status"></span></div><div class="bpalco">' + A.luz() + '<span class="bquem"></span>' +
      '<button type="button" class="bmala" data-b="mala">' + A.mochila() + '<i class="bvago"></i><i class="bpreso"></i></button></div><div class="counter"></div><div class="sign">MOCHILA</div></section>' +
      '<section class="bficha" aria-live="polite"></section><div class="bprat" role="group" aria-label="Seus broches"></div>' +
      '<div class="bacts"><button type="button" data-b="volta">Voltar</button><button type="button" class="main" data-b="parte">Partir</button></div></div><div class="brevela" hidden></div>';
    const $ = s => el.querySelector(s), fala = $('.say span'), quem = $('.bquem'), palco = $('.bpalco'), mala = $('.bmala'), preso = $('.bpreso'), ficha = $('.bficha'), prat = $('.bprat'), camada = $('.brevela');

    let aberta = false, indo = false, olha = null, o = {}, voo = null, fila = [], desde = 0, trava = 0, meus = null;   // olha: o broche da ficha. fila: os novos que ainda vão ser mostrados
    // Por um instante nada aceita toque: o segundo toque de um toque duplo não pode decidir o que a pessoa ainda nem viu
    const segura = ms => { trava = performance.now() + ms; }, travada = () => performance.now() < trava;
    document.addEventListener('click', e => { if (travada() && !aberta) { e.stopPropagation(); e.preventDefault(); } }, true);   // acabou de fechar: vale pro que ficou embaixo
    const escondido = id => fila.includes(id);   // já é da pessoa, mas a cena dele ainda não passou
    const meu = id => d.tem.includes(id) && !escondido(id);

    // ==================== Tamanho ====================
    // Cada pixel da arte vale um número inteiro de pixels do aparelho. A mochila fica do maior tamanho que cabe no palco
    function mede() {
      if (!aberta) return; const dpr = root.devicePixelRatio || 1, casa = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(v * dpr) / dpr)), W = A.MOCHILA[0].length, H = A.MOCHILA.length;
      el.style.setProperty('--u', casa(Math.min((palco.clientWidth - 58) / W, (palco.clientHeight - 6) / H), 2, 6) + 'px');
      const v = prat.firstElementChild; if (v) el.style.setProperty('--v', casa(Math.min(v.clientWidth / 24, (v.clientHeight - 24) / 19), 2, 4.5) + 'px');
      el.style.setProperty('--g', casa(Math.min(el.clientWidth / 34, el.clientHeight / 62), 5, 12) + 'px');
    }

    // ==================== Pintar ====================
    function diz(cara, texto) { quem.innerHTML = J.bob(cara, true, 'keeper'); fala.innerHTML = texto; }
    function pinta() {
      preso.innerHTML = d.usa ? A.pino(d.usa) : ''; mala.classList.toggle('semBroche', !d.usa); mala.setAttribute('aria-label', d.usa ? 'Tirar o broche ' + nomeDe(d.usa) : 'Mochila sem broche'); mala.disabled = !d.usa;
      prat.innerHTML = B.ORDEM.map(id => { const tem = meu(id), posto = tem && d.usa === id; return '<button type="button" class="bvaga' + (tem ? '' : ' falta' + (passo(id) && passo(id).foi ? ' andando' : '')) + (posto ? ' posto' : '') + (olha === id ? ' olha' : '') + '" data-broche="' + id + '" aria-pressed="' + posto + '" aria-label="' + (tem ? 'Broche ' + nomeDe(id) + (posto ? ', na mochila' : '') : 'Broche ' + nomeDe(id) + ', ainda não é seu. ' + B.como(id) + (passo(id) ? ' ' + passo(id).foi + ' de ' + passo(id).de : '')) + '"><i>' + (tem ? A.pino(id) : enchendo(id)) + '</i><b>' + nomeDe(id) + '</b>' + (posto ? '<em class="bfeito"></em>' : '') + '</button>'; }).join('');
      if (!olha) ficha.innerHTML = '<div class="bnome"><b>Sem broche</b></div><p>A aventura começa sem nada a mais.</p>';
      else if (meu(olha)) ficha.innerHTML = '<div class="bnome"><b>' + nomeDe(olha) + '</b>' + (d.usa === olha ? '<span class="rar">Na mochila</span>' : '') + '</div><p>' + B.efeito(olha) + '</p><p class="mais">' + B.detalhe(olha, J.versao ? J.versao() : '') + '</p>';
      else ficha.innerHTML = '<div class="bnome"><b>' + nomeDe(olha) + '</b>' + (passo(olha) ? '<span class="bconta">' + quadros(passo(olha)) + '<em>' + passo(olha).foi + ' de ' + passo(olha).de + '</em></span>' : '<span class="rar falta">Falta ganhar</span>') + '</div><p>' + B.como(olha) + '</p>' + (B.conta(olha) ? '<p class="mais">' + B.conta(olha) + '</p>' : '');
    }

    // ==================== Progresso ====================
    // Um quadradinho por aventura que a conquista pede. agora: o último acabou de ser preenchido. Se são muitos, fica só o número
    const passo = id => B.progresso(d, id);
    const quadros = (p, agora) => '<span class="bpassos" role="img" aria-label="' + p.foi + ' de ' + p.de + '">' + (p.de > 8 ? '' : Array.from({ length: p.de }, (_, i) => '<i class="' + (i < p.foi ? 'foi' : '') + (agora && i === p.foi - 1 ? ' agora' : '') + '"></i>').join('')) + '</span>';
    // A silhueta com a parte de baixo já colorida, no tanto que foi andado. O corte cai sempre entre dois pixels da arte
    function enchendo(id, agora) {
      const p = passo(id), alto = A.alto(id), corte = foi => Math.round(alto * (1 - foi / p.de)) / alto * 100 + '%'; if (!p || !p.foi) return A.sombra(id);
      return A.sombra(id) + '<span class="benche' + (agora ? ' agora' : '') + '" style="--f:' + corte(p.foi) + ';--a:' + corte(p.foi - 1) + '">' + A.pino(id) + '</span>';
    }

    // ==================== Prender e tirar ====================
    const lugar = n => { const r = n && n.getBoundingClientRect(); return r && r.width ? r : null; }, desenhoDe = id => prat.querySelector('[data-broche="' + id + '"] svg'), noMeio = r => [r.left + r.width / 2, r.top + r.height / 2];
    // Leva um broche de um ponto a outro da tela. Um toque durante o voo termina ele na hora: nada fica esperando a animação
    // volta: ele já está desenhado no destino, então o que chega só some ali
    function voa(id, de, chega, pouso, volta) {
      const svg = chega(), ate = lugar(svg); if (J.reduz || !de || !ate) return pouso && pouso();
      const n = document.createElement('i'); n.className = 'bvoa'; n.innerHTML = A.pino(id); n.style.cssText = 'left:' + ate.left + 'px;top:' + ate.top + 'px;width:' + ate.width + 'px;height:' + ate.height + 'px'; el.appendChild(n); if (!volta) svg.style.visibility = 'hidden';
      const [x, y] = noMeio(de), [X, Y] = noMeio(ate), dx = x - X, dy = y - Y, s = de.width / ate.width, passo = (a, b, e) => 'translate(' + a + 'px,' + b + 'px) scale(' + e + ')';
      const an = n.animate([{ transform: passo(dx, dy, s) }, { transform: passo(dx * .45, dy * .45 - 34, Math.max(1, s) * 1.12), offset: .55 }, { transform: passo(0, 0, 1) }], { duration: 290, easing: 'cubic-bezier(.35,.05,.5,1)' });
      const fim = () => { if (!n.isConnected) return; n.remove(); const c = chega(); if (c) c.style.visibility = ''; if (voo && voo.fim === fim) voo = null; if (pouso) pouso(); }; an.onfinish = fim; return { fim };
    }
    const pousa = () => { if (voo) { const v = voo; voo = null; v.fim(); } };
    function cravou() { J.som('brochePrende'); J.vibra([12, 24, 18]); if (J.reduz) return; J.amassa(mala); const r = lugar(preso.firstElementChild); if (r) { const [x, y] = noMeio(r); J.faiscas(x, y, '#ffc53d', 9, .9); J.faiscas(x, y, '#ffffff', 5, .75); } }
    // id: o broche tocado. Tocar no que já está na mochila tira ele de lá. de: de onde ele sai (na cena de ganhar, do meio da tela)
    function prende(id, de) {
      pousa(); rele(); const antes = d.usa, novo = antes === id ? null : id, daMala = antes && lugar(preso.firstElementChild), daqui = de || (novo && lugar(desenhoDe(novo)));
      d.usa = novo; olha = novo; salva(); pinta(); diz(novo ? 'feliz' : 'normal', novo ? FALAS[novo] || FALAS.outro : 'Sem broche? Também dá!');
      if (antes) { J.som('brocheSolta'); voa(antes, daMala, () => desenhoDe(antes), null, true); }
      if (novo) voo = voa(novo, daqui, () => preso.firstElementChild, cravou) || null;
    }
    function toca(id) {
      if (meu(id)) return prende(id);
      pousa(); olha = id; pinta(); const p = passo(id), resta = p && p.de - p.foi;
      if (p && p.foi) diz('feliz', resta > 1 ? 'Já começou! Faltam ' + resta + ' aventuras.' : 'Só falta uma aventura!'); else diz('triste', 'Falta ganhar esse. Olha como!'); J.som('miss'); const v = prat.querySelector('[data-broche="' + id + '"] i'); if (v && !J.reduz) v.animate([{ transform: 'none' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 180 });
    }

    // ==================== A cena de ganhar ====================
    // Um broche novo por vez, no meio da tela. O toque prende o último na mochila; os outros vão pro lugar deles na prateleira
    function mostraNovo() {
      const id = fila[0], ultimo = fila.length === 1; desde = performance.now();
      camada.innerHTML = '<div class="bnovo"><p class="btit">BROCHE NOVO!</p><div class="bgrande"><i class="braio"></i>' + A.pino(id) + '</div><b>' + nomeDe(id) + '</b><p class="bpor">' + B.porque(id) + '</p><p class="befe">' + B.efeito(id) + '</p><small>' + (ultimo ? 'Toque pra prender na mochila' : 'Toque pra ver o próximo') + '</small></div>';
      camada.hidden = false; camada.setAttribute('aria-label', 'Broche novo: ' + nomeDe(id)); J.som('brocheNovo'); J.vibra([20, 40, 30, 40, 60]);
      if (!J.reduz) setTimeout(() => { if (fila[0] !== id || !aberta) return; const r = lugar(camada.querySelector('svg')); if (r) { const [x, y] = noMeio(r); for (const c of ['#ffc53d', '#ffffff', '#a98bff', '#ff9fc0']) J.faiscas(x, y, c, 8, 1.35); } }, 260);
    }
    function passa() {
      if (!fila.length || performance.now() - desde < 380) return;   // o dedo que abriu a tela não pula a surpresa
      const id = fila[0], de = lugar(camada.querySelector('svg')); fila.shift();
      if (fila.length) { olha = id; pinta(); voa(id, de, () => desenhoDe(id)); return mostraNovo(); }
      camada.hidden = true; segura(500); d.novos = []; if (d.usa === id) d.usa = null; salva(); prende(id, de); $('[data-b=parte]').focus({ preventScroll: true });
    }
    camada.addEventListener('click', passa);

    // ==================== Abrir e fechar ====================
    // op: { parte() começa a aventura, volta() desiste, demo: [ids] só mostra a cena desses, sem guardar nada }
    function abre(op) {
      o = op || {}; brinca = !!o.demo; if (!brinca) rele(); else { meus = d; d = B.vazio(); o.demo.forEach(id => B.ganha(d, id)); }
      aberta = true; indo = false; fila = B.ORDEM.filter(id => d.novos.includes(id)); olha = d.usa; $('[data-b=parte]').textContent = brinca ? 'Pronto' : 'Partir';
      el.hidden = false; pinta(); diz('feliz', 'Só cabe um! Qual vai hoje?'); mede();
      segura(500); if (fila.length) mostraNovo(); else { camada.hidden = true; $('[data-b=parte]').focus({ preventScroll: true }); }
    }
    function fecha() { pousa(); aberta = false; el.hidden = true; camada.hidden = true; fila = []; if (brinca) { brinca = false; d = meus; rele(); } }
    el.addEventListener('click', e => {
      const v = e.target.closest('[data-broche]'), b = e.target.closest('[data-b]'); if (indo || fila.length || travada()) return;
      if (v) return toca(v.dataset.broche); if (!b) return;
      if (b.dataset.b === 'mala') { if (d.usa) prende(d.usa); }
      else if (b.dataset.b === 'volta' || brinca) { J.som('back'); const f = o.volta; fecha(); segura(350); if (f) f(); }
      else { pousa(); indo = true; J.som('buy'); J.vibra(20); o.parte(); }   // quem fecha é a cortina, quando ela cobrir a tela
    });
    document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !aberta || indo) return; e.stopPropagation(); if (fila.length) return passa(); const f = o.volta; fecha(); if (f) f(); }, true);
    addEventListener('resize', () => { pousa(); mede(); });

    // ==================== A fita ====================
    // Um aviso que passa sem parar o jogo e sem pegar toque. Na partida sai de cima da mochila; no mapa, do alto da tela
    let avisos = [], relogio = 0; const fita = document.createElement('div'); fita.id = 'bfita'; fita.hidden = true; fita.setAttribute('role', 'status'); document.body.appendChild(fita);
    function avisa(html, som, dados, ja) { avisos.push({ html, som, dados, ja }); if (!relogio) relogio = setTimeout(anda, 700); }   // deixa os pontos da jogada aparecerem primeiro
    function anda() {
      relogio = 0; if (!avisos.length) { fita.hidden = true; return; }
      if (!avisos[0].ja && !J.livre()) { fita.hidden = true; relogio = setTimeout(anda, 260); return; }
      const a = avisos.shift(), r = lugar(J.mochila()); fita.innerHTML = a.html; fita.className = (r ? 'naMala' : '') + (a.ja ? ' porCima' : ''); fita.style.cssText = r ? 'right:' + Math.max(8, innerWidth - r.right) + 'px;bottom:' + (innerHeight - r.top + 3) + 'px' : '';
      fita.hidden = false; void fita.offsetWidth; fita.classList.add('vai'); if (a.som) { J.som(a.som, a.dados); J.vibra([14, 30, 14]); } relogio = setTimeout(anda, 2700);
      const q = fita.querySelector('.agora'); if (q && !J.reduz) setTimeout(() => { const r = !fita.hidden && lugar(q); if (r) { const [x, y] = noMeio(r); J.faiscas(x, y, '#34d399', 6, .55); J.faiscas(x, y, '#ffffff', 3, .45); } }, 420);   // o quadradinho encaixou
    }
    // A tela mudou por baixo dela: a que estava à mostra sai, e as outras esperam a próxima vez
    const recolhe = () => { if (fita.hidden) return; fita.hidden = true; clearTimeout(relogio); relogio = avisos.length ? setTimeout(anda, 260) : 0; };
    const some = () => { avisos = []; clearTimeout(relogio); relogio = 0; fita.hidden = true; };
    // Depois de cada jogada e ao entrar num lugar
    const avisaPasso = (id, ja) => { const p = passo(id); avisa(A.mini(id) + '<span>' + nomeDe(id) + '</span>' + quadros(p, true) + '<b>' + p.foi + ' de ' + p.de + '</b>', 'brocheAvanca', p, ja); };
    const avisaGanho = (id, ja) => { const n = B.precisa(id); avisa(A.mini(id) + '<span>Broche novo: <b>' + nomeDe(id) + '</b></span>' + (n > 1 ? quadros({ foi: n, de: n }, true) : ''), 'brocheAviso', null, ja); };
    function viu(S, ev) { rele(); const { ganhos, avancos } = B.confere(d, S, ev); if (ganhos.length || avancos.length) salva(); avancos.forEach(id => avisaPasso(id)); ganhos.forEach(id => avisaGanho(id)); }
    function comecou(S) { if (S && S.broche && B.existe(S.broche)) avisa(A.mini(S.broche) + '<span>' + nomeDe(S.broche) + ': <b>' + B.resumo(S.broche) + '</b></span>'); }
    function terminou(S) { some(); rele(); B.termina(d, S); if (B.vale(S)) salva(); }

    // ==================== A faixa do fim da aventura ====================
    // Em cima, o que foi ganho. Embaixo, o próximo e quanto falta: o que andou nesta aventura vem na frente. Tem todos: não ocupa lugar nenhum
    // S: a aventura que acabou, ou null na tela inicial, onde só aparece se tem novidade
    // quieta: ela já estava ali e só foi atualizada; nada entra de novo com animação
    function faixa(S, quieta) {
      if (S && !B.vale(S)) return ''; rele(); const n = d.novos, falta = S ? B.ORDEM.filter(id => !d.tem.includes(id)) : [], alvo = falta.find(id => B.avancou(d, S, id)) || falta[0], p = alvo && passo(alvo), andou = !!alvo && B.avancou(d, S, alvo), pula = andou && !quieta, parada = quieta ? ' quieta' : '';
      const novo = n.length ? '<button type="button" class="bfaixa ganhou' + parada + '" data-a="broches"><span class="bjoias">' + n.map(id => A.pino(id)).join('') + '</span><span><b>' + (n.length > 1 ? n.length + ' broches novos!' : 'Broche novo: ' + nomeDe(n[0]) + '!') + '</b><small>' + (n.length > 1 ? n.map(nomeDe).join(', ').replace(/, ([^,]*)$/, ' e $1') : B.efeito(n[0])) + '</small></span></button>' : '';
      if (!alvo || (novo && !p)) return novo;
      if (novo) return novo + '<div class="bfaixa fina' + parada + '"><b>' + nomeDe(alvo) + '</b>' + quadros(p, pula) + '<em>' + p.foi + ' de ' + p.de + '</em></div>';   // com um broche novo em cima, o objetivo cabe numa linha
      return '<div class="bfaixa' + parada + '"><span class="bjoias">' + (p ? '<i>' + enchendo(alvo, pula) + '</i>' : A.sombra(alvo)) + '</span><span><span class="blinha"><b>' + (p ? nomeDe(alvo) : 'Próximo broche') + '</b>' + (p ? quadros(p, pula) + '<em>' + p.foi + ' de ' + p.de + '</em>' : '') + '</span><small>' + (andou ? 'Você avançou! ' + (p.de - p.foi > 1 ? 'Faltam ' : 'Falta ') + (p.de - p.foi) + '.' : B.como(alvo)) + '</small></span></div>';
    }

    return {
      abre, fecha, viu, terminou, comecou, faixa, some, recolhe, fita: avisa, mini: A.mini, nome: nomeDe,
      get aberta() { return aberta; }, get tem() { return d.tem.length > 0; }, get novos() { return d.novos.length; }, get usa() { return d.usa; },
      // laboratório: ver e mexer no que este aparelho já ganhou
      dados: () => { rele(); return B.arruma(d); }, progresso: id => passo(id), avanca(id) { rele(); if (!passo(id)) return; B.anda(d, id, 'lab' + Date.now().toString(36) + Math.random()); const veio = B.cumpriu(id, null, d) && B.ganha(d, id); salva(); (veio ? avisaGanho : avisaPasso)(id, true); },
      troca(id) { rele(); if (d.tem.includes(id)) { d.tem = d.tem.filter(x => x !== id); d.novos = d.novos.filter(x => x !== id); if (d.usa === id) d.usa = null; } else B.ganha(d, id); salva(); }, zera() { d = B.vazio(); salva(); },
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
