// ---------- O treino: o Seu Osmar ensina o serviço no pátio de verdade, no meio da história ----------
// A abertura chama: abre() monta o pátio atrás da prensa fechada, comeca() quando ela abriu, fecha() quando ela fechou de novo.
// Aqui ficam as lições, as falas e a pata que mostra o gesto. O jogo é o jogo.js; o cenário, o cenario.js.
const Treino = (() => {
  const { tela } = Px, Som = SomAbertura, calmo = Cinema.calmo, VEL = 30, $ = id => document.getElementById(id);   // VEL: letras por segundo
  // Cada lição é um pátio já montado. pecas: [forma, material, linha, coluna]. mao: [forma, material]. meta em reais.
  // alvo: onde a peça tem que entrar. Sem alvo, joga livre até a meta, e mostra é a dica pra quem ficar parado: [peça, [linha, coluna]].
  // As formas são as do protótipo 1 (core.js). Materiais: 0 plástico, 1 metal, 2 vidro, 3 papel
  const LICOES = [
    { meta: 80, pecas: [['i3h', 0, 7, 0], ['d2h', 2, 7, 6]], mao: [['i3h', 3]], alvo: [7, 3], fala: 'Arrasta a peça pro buraco.', feito: 'Encheu, esmagou, virou dinheiro.' },
    { meta: 80, pecas: [['i3v', 2, 5, 4], ['i3v', 3, 2, 4], ['d2h', 3, 7, 5], ['o2', 0, 6, 2]], mao: [['d2v', 1]], alvo: [0, 4], fala: 'Em pé também vale.', feito: 'Isso aí.' },
    { meta: 320, pecas: [['i3h', 3, 7, 0], ['i3h', 2, 7, 5], ['i3h', 0, 6, 0], ['i3h', 3, 6, 5], ['d2h', 3, 5, 0], ['l3b', 1, 4, 6]], mao: [['o2', 2]], alvo: [6, 3], fala: 'Agora fecha duas de uma vez.', feito: 'Duas juntas: o quilo vale o dobro.' },
    { meta: 240, pecas: [['i3h', 3, 7, 0], ['i3h', 3, 7, 5], ['d2h', 1, 6, 0], ['d2v', 2, 5, 7]], mao: [['d2h', 3]], alvo: [7, 3], fala: 'Essa linha é só papel. Fecha.', feito: 'Um material só: o quilo vale o triplo.' },
    { meta: 480, pecas: [['i3h', 3, 7, 0], ['i4h', 1, 7, 4], ['i3h', 2, 6, 0], ['i3h', 0, 6, 5], ['i4h', 0, 5, 0], ['d2h', 2, 5, 6]], mao: [['m1', 2], ['d2h', 1], ['d2h', 3]], mostra: [0, [7, 3]], fala: 'Sua vez. R$ 480 com três peças.', combo: 'Uma atrás da outra dá combo.', feito: 'Já pode trabalhar. Receber é outra história.' },
  ], ERROU = 'Aí não. No buraco.', PERDEU = 'Não deu. De novo.';

  const agora = () => performance.now() / 1000, espera = ms => new Promise(r => setTimeout(r, ms)), licao = () => LICOES[n], ler = t => calmo ? 1300 + t.length * 34 : 520 + t.length * 46;
  let n = 0, vez = 0, ativo = false, falando = false, acaba = null, passo = 0, el = {}, fala = '', falaEm = 0, ditas = 0, volta = 0, parado = 0, gesto = 0, batida = 0, bateEm = 0, ult = 0, conta = 0, primeira = true;

  // ---- o que ele diz, letra por letra. dura: depois desse tempo, repete a instrução da lição
  function diz(t, humor = 'normal', dura = 0) { fala = t; falaEm = agora(); ditas = -1; volta = dura ? agora() + dura : 0; el.lido.textContent = 'Seu Osmar: ' + t; el.fala.hidden = false; Cenario.osmar(humor, dura || (humor === 'aponta' ? 2.6 : 0)); el.fala.classList.remove('chega'); void el.fala.offsetWidth; el.fala.classList.add('chega'); }
  function texto() {
    if (el.fala.hidden) return; const t = fala.length, m = calmo ? t : Math.min(t, Math.floor((agora() - falaEm) * VEL) + 1); Cenario.boca(m < t); if (m === ditas) return; el.dita.textContent = fala.slice(0, m); el.resto.textContent = fala.slice(m); if (m > ditas && m % 2 && /[^\s?.,:!$]/.test(fala[m - 1])) Som.voz(fala[m - 1], 'Seu Osmar'); ditas = m;
  }
  // o balão fica ao lado dele, embaixo dos botões da abertura. Deitado, os botões vêm pro lado dele também (--fora)
  function mede() { const M = Jogo.M, b = M.balao, s = el.fala.style; s.left = b.x * M.S + 'px'; s.top = b.y * M.S + 'px'; s.width = b.w * M.S + 'px'; document.documentElement.style.setProperty('--fora', (M.W - M.cena.w) * M.S + 10 + 'px'); }

  // ---- cada quadro: cenário, texto, a batida da música e a pata
  function quadro(ts) {
    if (!ativo) return; requestAnimationFrame(quadro); const s = ts / 1000; if (document.hidden) { bateEm = 0; return; } if (ts - ult < (Jogo.S && Jogo.ocupado ? 15 : 30)) return; ult = ts; Cenario.pinta(s, passo); texto(); if (volta && agora() > volta && licao().alvo) { volta = 0; diz(licao().fala, 'aponta'); }
    if (falando && Som.mesa) { const a = agora(); if (!bateEm || a - bateEm > .5) bateEm = a + .08; while (bateEm < a + .15) { Som.batida(batida++, bateEm - a); bateEm += Som.PASSO; } }
    const l = licao(), quer = l.alvo ? [l.mao.length === 1 ? 1 : 0, l.alvo] : l.mostra; if (quer && !gesto && Jogo.livre && agora() > parado && (l.alvo || Jogo.S.hand.every(Boolean))) mostraGesto(...quer);
  }

  // ---- a pata do Bob: pega a peça, leva até o lugar e solta. Some quando a pessoa encosta na tela, e volta se ela ficar parada
  function mostraGesto(i, [r, c]) {
    const v = gesto = ++conta, M = Jogo.M, p = Jogo.S.hand[i], vaga = Jogo.vaga(i), fm = vaga && vaga.querySelector('.peca'); if (!p || !fm) { gesto = 0; return; } const d = Core.DIMS[p.s], st = (M.N + 1) * M.S, w = d.w * st - M.S, h = d.h * st - M.S, o = fm.getBoundingClientRect(), z = Jogo.casa(r, c), e = o.width / w, caixa = document.createElement('div'), mao = Elenco.pata(46), [cv, g] = tela(mao.width, mao.height); g.drawImage(mao, 0, 0);
    caixa.id = 'pata'; caixa.setAttribute('aria-hidden', 'true'); caixa.innerHTML = '<div>' + Jogo.forma(p, '--m:var(--cell)') + '</div>'; cv.style.cssText = 'width:' + mao.width * M.S + 'px;height:' + mao.height * M.S + 'px;left:' + (w / 2 - 24 * M.S) + 'px;top:' + (h / 2 - 3 * M.S) + 'px'; caixa.append(cv); document.body.append(caixa); const peca = caixa.firstChild; peca.style.transformOrigin = '0 0';
    const T = (x, y) => 'translate(' + x + 'px,' + y + 'px)', x0 = o.left + o.width / 2 - w / 2, y0 = o.top + o.height / 2 - h / 2, fim = () => { if (gesto === v) { gesto = 0; caixa.remove(); parado = agora() + 1; } };
    if (calmo) { caixa.style.transform = T(z.left, z.top); setTimeout(fim, 1700); return; }
    cv.animate([{ transform: 'translateY(' + 30 * M.S + 'px)' }, { transform: 'none', offset: .12, easing: 'ease-out' }, { transform: 'scale(.9)', offset: .17 }, { transform: 'scale(.9)', offset: .68 }, { transform: 'none', offset: .74 }, { transform: 'none' }], { duration: 2300 });
    peca.animate([{ opacity: 0, transform: 'scale(' + e + ')' }, { opacity: 0, transform: 'scale(' + e + ')', offset: .15 }, { opacity: 1, transform: 'none', offset: .24 }, { opacity: 1, transform: 'none' }], { duration: 2300 });
    caixa.animate([{ transform: T(x0, y0), opacity: 0 }, { transform: T(x0, y0), opacity: 1, offset: .08 }, { transform: T(x0, y0), opacity: 1, offset: .2, easing: 'cubic-bezier(.45,0,.25,1)' }, { transform: T(z.left, z.top), opacity: 1, offset: .62 }, { transform: T(z.left, z.top), opacity: 1, offset: .86 }, { transform: T(z.left, z.top), opacity: 0 }], { duration: 2300, fill: 'forwards' }).onfinish = fim;
  }
  function tiraGesto(s) { parado = agora() + s; if (!gesto) return; gesto = 0; const p = $('pata'); if (p) p.remove(); }

  // ---- as lições. calma: quanto espera antes de as peças caírem, pra prensa terminar de abrir
  function licaoDe(i, calma = 0) { n = passo = i; const l = licao(); tiraGesto(99); if (calma) setTimeout(() => { if (ativo && n === i) diz(l.fala, l.alvo ? 'aponta' : 'normal'); }, calma); else diz(l.fala, l.alvo ? 'aponta' : 'normal'); Cenario.cara('olha'); Jogo.monta(l, calma); }
  const ouve = {
    // na primeira lição a pata aparece logo; nas outras, só se a pessoa travar
    livre(nova) { tiraGesto(nova ? (licao().alvo ? (primeira ? .5 : 4) : 8) : 8); if (nova) primeira = false; },
    pegou() { tiraGesto(99); }, largou() { tiraGesto(licao().alvo ? 3.5 : 9); }, mediu() { mede(); },
    errou() { Som.voz('a', 'Seu Osmar'); diz(ERROU, 'ruim', 2.2); Cenario.cara('triste', 1.6); tiraGesto(2.4); },
    jogou() { tiraGesto(99); volta = 0; },
    // na lição guiada ele comenta junto com a pancada, enquanto a conta corre
    bateu(ev) { Cenario.cara(n ? 'feliz' : 'susto', n ? 1.5 : .7); const l = licao(); if (l.alvo) diz(l.feito, 'bom'); else if (ev.combo === 2 && l.combo) diz(l.combo, 'bom'); },
    async fim(ok) {
      const v = ++vez, l = licao(), ultima = n === LICOES.length - 1, segue = () => ativo && v === vez; if (!ok) { diz(PERDEU, 'ruim'); Cenario.cara('triste', 2); await espera(1500); if (!segue() || !await Jogo.limpa() || !segue()) return; return licaoDe(n); }
      passo = n + 1; if (!l.alvo) diz(l.feito, 'bom'); Cenario.cara('feliz', 3); await espera(Math.max(ultima ? 0 : 350, ler(l.feito) - (agora() - falaEm) * 1000) + (ultima ? 500 : 0)); if (!segue()) return; if (ultima) return sai(); if (!await Jogo.limpa() || !segue()) return; licaoDe(n + 1);
    },
  };

  // ---- quem chama é a abertura
  function abre(aoAcabar) { document.documentElement.classList.add('treinando'); acaba = aoAcabar; ativo = true; falando = false; primeira = true; vez++; n = passo = 0; gesto = 0; batida = 0; bateEm = 0; volta = 0; Cenario.monta($('trFundo'), $('trGente')); el = { fala: $('trFala'), lido: document.querySelector('.tr-lido'), dita: document.querySelector('.tr-dita'), resto: document.querySelector('.tr-resto') }; el.fala.hidden = true; fala = ''; Cenario.osmar('normal'); Cenario.boca(false); Jogo.abre(ouve, LICOES.length); mede(); ult = 0; requestAnimationFrame(quadro); }
  const comeca = (de = 0) => { if (!ativo) return; falando = true; Jogo.som.init(); licaoDe(Math.max(0, Math.min(LICOES.length - 1, de | 0)), calmo ? 0 : 60); };
  function sai() { if (!ativo || !acaba) return; const f = acaba; acaba = null; falando = false; vez++; tiraGesto(99); f(); }
  function fecha() { document.documentElement.classList.remove('treinando'); ativo = false; falando = false; acaba = null; vez++; tiraGesto(99); Jogo.fecha(); }
  return { LICOES, abre, comeca, sai, fecha, get ativo() { return ativo; }, get licao() { return n; } };
})();
