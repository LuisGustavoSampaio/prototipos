// O menu principal: os botões, as folhas (Configurações e Começar outra), a porta da Oficina e o voltar do aparelho. O desenho dele está em cena.js.
//
// O jogo continua embaixo, do jeito que estava: abrir o menu não mexe na aventura, só cobre. Quem entra e quem sai passa pela mesma cortina de blocos do mapa.
(function (root) {
  'use strict';
  const D = root.Descobertas, Arte = root.MenuArte, I = Arte.Icones, Mesa = root.MenuMesa, $ = (s, e = document) => e.querySelector(s);
  const h = (tag, attrs, ...filhos) => { const e = document.createElement(tag); for (const k in attrs || {}) { if (k === 'html') e.innerHTML = attrs[k]; else if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k] === true ? '' : attrs[k]); } for (const f of filhos.flat()) if (f != null && f !== false) e.append(f); return e; };

  // ==================== Mexa aqui ====================
  const INTEIRA = 3 * 3600e3;    // o nome só se monta peça por peça se o menu não aparece há este tempo. Antes disso ele já chega pronto
  const DIRETO = 30 * 60e3;      // a página que recarrega no meio de uma aventura volta direto pra ela, sem passar pelo menu, se ela foi vista há menos que isto
  const SEGURA = 850;            // quanto segurar pra largar uma aventura
  const DENTRO = 'minas-do-eco-2-dentro';   // fica só nesta aba: a pessoa está dentro da aventura

  // J, o que o jogo empresta:
  //   aventura(): a que espera pelo Continuar, ou null   mostra(): põe ela na tela, ou o começo de uma   outra(): o começo de outra, com a de agora ainda guardada
  //   recolhe(): fecha o que estava aberto antes de o menu cobrir   recua(): fecha só a janela da frente, se houver uma (devolve se fechou)   pode(): dá pra sair daqui agora?   aula(): o tutorial   cortina(x, y, cor, troca, o)
  //   adianta(ms): gasta este tanto montando o mapa que vem depois, e diz se acabou
  //   ajustes: { ve(k), poe(k, v), musica(): o que está tocando }   dados(), grava(d): as descobertas   quem(d): o que a cena mostra desta pessoa   colecao: o que ela pede
  //   som, nota(força), vibra, liga(): acorda o som, reduz(), flutua(), num, faiscas
  root.MenuTela = function (raiz, J) {
    raiz.innerHTML = '<div class="mpalco"><canvas class="mcena" aria-hidden="true"></canvas><h1 class="so-leitor titulo"></h1><button type="button" class="bt icone engrenagem" id="mAjustes" aria-label="Configurações"><span class="face">' + I.engrenagem(1.6) + '</span></button>' +
      '<nav class="mbotoes" aria-label="Menu principal"><button type="button" class="bt jogar" id="mJogar"><span class="face"><b></b><small></small></span></button><div class="mlinha"></div></nav><div class="mtelas"></div></div>';
    const palco = $('.mpalco', raiz), jogar = $('#mJogar', raiz), linha = $('.mlinha', raiz), casa = $('.mtelas', raiz), agora = () => performance.now(); let aberto = false, indo = false, travado = 0, vezes = 0, folha = null, solta = null, presos = [];
    $('.titulo', raiz).textContent = document.title = root.Nome.inteiro;
    const praca = h('button', { type: 'button', id: 'mPraca', class: 'bt praca', 'aria-haspopup': 'dialog', 'aria-label': 'Praça dos Campeões', title: 'Praça dos Campeões', hidden: true,
      html: '<span class="face">' + root.ValeMenu.taca() + '<span>Praça</span></span>' });
    $('#mAjustes', raiz).before(praca);

    // ==================== O que o dedo sente ====================
    // O botão afunda na hora e volta com um quique. A classe `bt` já basta
    let baixo = null, desde = 0; const forte = b => b.classList.contains('jogar');
    raiz.addEventListener('pointerdown', e => { J.liga(); const b = e.target.closest('.bt'); if (!b || b.disabled) return; baixo = b; desde = agora(); b.classList.remove('quica'); b.classList.add('baixo'); J.som('meAperta', { forte: forte(b) }); J.vibra(forte(b) ? 14 : 7); }, true);
    const levanta = e => { const b = baixo; if (!b) return; baixo = null; const dentro = e.type === 'pointerup' && b.contains(document.elementFromPoint(e.clientX, e.clientY)); setTimeout(() => { b.classList.remove('baixo'); if (J.reduz()) return; b.classList.add('quica'); setTimeout(() => b.classList.remove('quica'), 260); }, Math.max(0, 70 - (agora() - desde))); if (dentro && !forte(b)) J.som('meSolta'); };
    for (const e of ['pointerup', 'pointercancel']) document.addEventListener(e, levanta, true);
    raiz.addEventListener('contextmenu', e => e.preventDefault());
    // f roda uma vez por toque. espera: quanto tempo o botão fica surdo depois. Enquanto uma tela troca, nenhum responde
    const liga = (b, f, espera = 260) => { let ate = 0; b.addEventListener('click', e => { e.preventDefault(); const t = agora(); if (t < ate || t < travado || indo) return; ate = t + espera; J.liga(); f(e); }); return b; }, trava = ms => { travado = Math.max(travado, agora() + ms); };
    const botao = (texto, icone, cls = '', mais = {}) => h('button', { type: 'button', class: 'bt ' + cls, html: '<span class="face">' + (icone ? I[icone](2) : '') + '<span>' + texto + '</span></span>', ...mais });

    // Segurar pra confirmar. O dedo que desce num botão fica preso a ele: o navegador não avisa quando ele sai. Por isso quem decide é a posição do dedo, a
    // cada movimento. Sair do botão, soltar, outro dedo, fechar a folha, trocar de aba ou de aplicativo: tudo isso zera, e só um toque novo recomeça
    function segura(b, f) {
      const fio = new AbortController(), o = { signal: fio.signal, capture: true }, dedos = new Set(); let raf = 0, antes = 0, k = 0, soou = 0, id = null; const pinta = v => b.style.setProperty('--cheio', v);
      const para = () => { if (raf) cancelAnimationFrame(raf); raf = 0; id = null; k = 0; b.classList.remove('enchendo'); pinta(0); }, dentro = e => { const r = b.getBoundingClientRect(); return e.clientX >= r.left - 4 && e.clientX <= r.right + 4 && e.clientY >= r.top - 4 && e.clientY <= r.bottom + 4; };
      // o tempo é somado quadro a quadro: se o aparelho congelar no meio, a volta dele não vale como tempo segurando
      const anda = t => { raf = 0; if (!b.isConnected || document.hidden || indo) return para(); k = Math.min(1, k + (antes ? Math.min(50, t - antes) : 16) / SEGURA); antes = t; pinta(k); if (k - soou > .14) { soou = k; J.som('meEnche', { k }); J.vibra(5); } if (k < 1) { raf = requestAnimationFrame(anda); return; } para(); J.vibra([12, 30, 20]); f(); };
      const comeca = quem => { if (raf || agora() < travado || indo) return; id = quem; antes = k = soou = 0; b.classList.add('enchendo'); raf = requestAnimationFrame(anda); };
      // só começa com um dedo sozinho na tela. O segundo cancela, e nada recomeça enquanto algum dos dois continuar encostado
      b.addEventListener('pointerdown', e => { if (e.button > 0 || !e.isPrimary || dedos.size !== 1) return; comeca(e.pointerId); }, { signal: fio.signal });
      document.addEventListener('pointermove', e => { if (raf && e.pointerId === id && !dentro(e)) para(); }, o); document.addEventListener('pointerdown', e => { dedos.add(e.pointerId); if (dedos.size > 1 || raf) para(); }, o); for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, e => { dedos.delete(e.pointerId); if (raf && e.pointerId === id) para(); }, o);
      b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); comeca('tecla'); } }, { signal: fio.signal }); for (const n of ['keyup', 'blur']) b.addEventListener(n, () => { if (id === 'tecla') para(); }, { signal: fio.signal });
      const larga = () => { dedos.clear(); para(); }; let largura = innerWidth; root.addEventListener('blur', e => { if (e.target === root) larga(); }, { signal: fio.signal }); root.addEventListener('pagehide', larga, o); document.addEventListener('visibilitychange', () => { if (document.hidden) larga(); }, o);
      root.addEventListener('resize', () => { if (innerWidth !== largura) { largura = innerWidth; para(); } }, o);   // virou o aparelho: o botão saiu de baixo do dedo
      return () => { para(); fio.abort(); };
    }

    // ==================== Voltar ====================
    // Cada coisa que abre é uma camada em cima do menu, e a aventura também é uma. O voltar do aparelho, a seta e a tecla Esc tiram sempre a de cima
    const camadas = [], nivel = () => (history.state && history.state.vale) || 0; let esperaPop = null;
    function empilha(nome, fecha) { camadas.push({ nome, fecha }); try { history.pushState({ vale: camadas.length, nome }, ''); } catch (e) {} }
    function desce() { const c = camadas[camadas.length - 1]; if (!c) return; if (nivel() === camadas.length) try { return history.back(); } catch (e) {} camadas.pop(); c.fecha(); }
    // tira todas de uma vez, e só então segue: é o caminho de quem sai do menu por dentro de uma folha
    function limpa(depois) { const n = nivel(), l = camadas.splice(0); l.reverse().forEach(c => c.fecha(true)); if (!n) return depois(); let foi = false; const f = () => { if (foi) return; foi = true; esperaPop = null; depois(); }; esperaPop = f; setTimeout(f, 300); try { history.go(-n); } catch (e) { f(); } }
    root.addEventListener('popstate', () => { if (esperaPop) return esperaPop(); if (!history.state) return history.replaceState({ vale: camadas.length }, ''); camadas.splice(nivel()).reverse().forEach(c => c.fecha()); });   // a lista sai antes de fechar: uma camada pode querer voltar (a aventura que ainda não pode sair)
    document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !aberto || indo || document.getElementById('renascer')) return; e.preventDefault(); e.stopPropagation(); if (camadas.length) desce(); }, true);

    // ==================== A cena e os botões ====================
    const rel = b => { const r = palco.getBoundingClientRect(), q = b.getBoundingClientRect(); return { x: q.left - r.left, y: q.top - r.top, w: q.width, h: q.height, pe: q.bottom - r.top }; };
    const cena = root.MenuCena({
      palco, tela: $('.mcena', raiz), reduz: J.reduz, flutua: J.flutua, som: J.som, nota: J.nota, vibra: J.vibra, tocou: J.liga, quem: () => J.quem(J.dados()), ui: () => { const a = $('#mAjustes', raiz); return { seguro: { topo: Math.max(0, a.offsetTop - (innerHeight > 600 ? 12 : 8)), pe: 0 }, canto: rel(a), praca: praca.hidden ? null : rel(praca), jogar: rel(jogar) }; },
      abrePraca: () => praca.click(), ensina: () => !J.dados().cenas.mesa, encaixou() { const d = J.dados(); if (!d.cenas.mesa) { d.cenas.mesa = 1; J.grava(d); } }, viuPonte() { const d = J.dados(); if (!d.cenas.ponte) { d.cenas.ponte = 1; J.grava(d); } }, de: () => { const d = J.dados(); return d.n.fim + vezes++ + (d.cenas.mesa ? 1 : 0); },   // quem está começando vê primeiro o encaixe mais bonito. Depois ela muda a cada visita
    });
    // A Coleção não sai do lugar quando a Nova aventura aparece: o dedo aprende onde ela está
    function botoes() {
      praca.hidden = !J.praca || !J.quem(J.dados()).praca;
      const S = J.aventura(), o = S && D.onde(S), onde = o ? o.regiao + ' · ' + o.lugar : ''; $('b', jogar).textContent = S ? 'CONTINUAR' : 'JOGAR'; $('small', jogar).textContent = onde; jogar.classList.toggle('com', !!S); jogar.setAttribute('aria-label', S ? 'Continuar a aventura: ' + onde : 'Jogar');
      const c = liga(botao('Coleção', 'colecao', '', { id: 'mColecao' }), () => abreColecao()), n = S && liga(botao('Nova aventura', 'nova', '', { id: 'mNova', 'data-larga': true, 'aria-label': 'Começar outra aventura' }), () => abreFolha(nova(S))); linha.replaceChildren(c, ...(n ? [n] : [])); faisca();
    }
    function faisca() { const c = $('#mColecao', raiz), tem = D.temNovo(J.dados()), f = c && $('.faisca', c); if (!c) return; if (tem && !f) c.append(h('i', { class: 'faisca' })); else if (!tem && f) f.remove(); c.setAttribute('aria-label', tem ? 'Coleção, com novidade' : 'Coleção'); }
    liga(jogar, () => sai(J.mostra), 900); liga($('#mAjustes', raiz), () => abreFolha(ajustes()));

    // O monumento fica em um diálogo próprio, mas participa da mesma pilha das outras telas.
    liga(praca, () => {
      if (praca.hidden || !aberto || camadas.length) return;
      prende(true); cena.cobre(true);
      let dispensa;
      const fechar = () => { if (camadas[camadas.length - 1]?.nome === 'praca') desce(); };
      empilha('praca', tudo => {
        if (dispensa) dispensa();
        prende(false); cena.cobre(false); trava(120);
        if (!tudo) praca.focus({ preventScroll: true });
      });
      dispensa = J.praca(fechar);
    });

    // Sair pro jogo. A peça encaixa, a linha acende e a cortina nasce dela: quem aperta Jogar faz o primeiro encaixe. O toque já vale; nada espera a animação
    async function sai(troca) {
      if (indo || !aberto) return; indo = true;
      if (troca === J.mostra) J.preparaMusica?.(J.aventura());
      J.som('meVai'); J.vibra([14, 24, 26]); await cena.joga(); const e = cena.espia().alvo, r = palco.getBoundingClientRect();
      try { await J.cortina(e ? r.left + e.x : innerWidth / 2, e ? r.top + e.y : innerHeight * .7, '#ffc53d', () => { some(); empilha('jogo', vem); troca(); }); } finally { indo = false; }
    }

    // ==================== As folhas ====================
    const nadaPresa = () => { if (solta) solta(); solta = null; };
    // uma folha que sobe de baixo, com o menu ainda aparecendo atrás. vai(titulo, conteúdo): outra página dentro dela, que o voltar desfaz
    function fazFolha(titulo, ...dentro) {
      const h2 = h('h2', {}, titulo), x = h('button', { type: 'button', class: 'bt icone fechar' }), corpo = h('div', { class: 'corpo' }, ...dentro), papel = h('div', { class: 'papel' }, h('header', {}, h2, x), corpo), t = h('section', { class: 'folha', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo }, papel); const seta = volta => { x.innerHTML = '<span class="face">' + (volta ? I.volta(2) : I.fechar(2)) + '</span>'; x.setAttribute('aria-label', volta ? 'Voltar' : 'Fechar'); }; seta(false); liga(x, () => { J.som('meFecha'); desce(); });
      t.vai = (nome, l) => { h2.textContent = nome; seta(true); corpo.replaceChildren(...l); papel.scrollTop = 0; J.som('meAbre'); trava(120); empilha('pagina', tudo => { if (tudo) return; h2.textContent = titulo; seta(false); corpo.replaceChildren(...dentro); papel.scrollTop = 0; x.focus({ preventScroll: true }); }); x.focus({ preventScroll: true }); };   // as chaves saem da página de verdade: nada delas continua atrás do texto
      let fora = false; t.addEventListener('pointerdown', e => { fora = e.target === t; }); t.addEventListener('click', e => { if (e.target === t && fora && agora() > travado) { J.som('meFecha'); desce(); } }); return t;
    }
    function abreFolha(t) { if (folha || indo) return; folha = t; casa.replaceChildren(t); prende(true); cena.cobre(true); J.som('meAbre'); trava(150); empilha('folha', tiraFolha); const b = $('.fechar', t); if (b) b.focus({ preventScroll: true }); }
    function tiraFolha(tudo) { const t = folha; if (!t) return; folha = null; nadaPresa(); prende(false); cena.cobre(false); trava(120); if (tudo || J.reduz()) return t.remove(); t.classList.add('sai'); setTimeout(() => t.remove(), 125); }
    const prende = v => { $('.mbotoes', raiz).inert = $('#mAjustes', raiz).inert = praca.inert = v; };

    // Configurações: as de verdade, as mesmas das Opções de dentro da aventura
    function ajustes() {
      const A = J.ajustes, chave = (k, nome, texto, depois) => { const b = h('button', { type: 'button', class: 'chave', role: 'switch', 'aria-checked': String(!!A.ve(k)), 'data-k': k }, h('span', {}, h('b', {}, nome), texto && h('small', {}, texto)), h('i', { class: 'trilho', 'aria-hidden': 'true' }, h('i'))); return liga(b, () => { const v = !A.ve(k); if (!v) J.som('meLiga', { v }); A.poe(k, v); b.setAttribute('aria-checked', String(v)); if (v) J.som('meLiga', { v }); J.vibra(8); if (depois) depois(v); }, 120); };
      // o volume é uma fileira de blocos: toque ou arraste
      const vol = h('div', { class: 'volume', role: 'slider', tabindex: 0, 'aria-label': 'Volume da música', 'aria-valuemin': 0, 'aria-valuemax': 100 }, Array.from({ length: 10 }, () => h('i'))), de = () => Math.round(A.ve('musicVol') * 10), pinta = () => { const n = de(); [...vol.children].forEach((b, i) => b.classList.toggle('on', i < n)); vol.setAttribute('aria-valuenow', n * 10); vol.classList.toggle('mudo', !A.ve('music')); }, poe = v => { v = Math.max(0, Math.min(10, v)); if (v === de()) return; A.poe('musicVol', v / 10); pinta(); J.som('tick'); J.vibra(4); }, doDedo = e => { const r = vol.getBoundingClientRect(); poe(Math.ceil((e.clientX - r.left) / r.width * 10)); }; let puxa = false;
      vol.onpointerdown = e => { puxa = true; try { vol.setPointerCapture(e.pointerId); } catch (x) {} doDedo(e); }; vol.onpointermove = e => { if (puxa) doDedo(e); }; vol.onpointerup = vol.onpointercancel = () => { puxa = false; }; vol.onkeydown = e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); poe(de() + d); } }; pinta();
      const como = botao('Como jogar', 'aula'), sobre = botao('Sobre o jogo', ''), t = fazFolha('Configurações', h('div', { class: 'chaves' }, chave('music', 'Música', '', pinta), vol, chave('sound', 'Efeitos sonoros'), chave('vib', 'Vibração', 'Um toquinho ao tocar e encaixar. Nem todo celular vibra.'), chave('reduz', 'Movimento reduzido', 'Vale no jogo inteiro. Nada desliza, e nada se perde.', () => { calma(); cena.redesenha(); }), chave('tips', 'Dicas do Bob')), h('div', { class: 'dupla' }, como, sobre), h('p', { class: 'nota' }, 'O jeito de arrastar, as suas músicas e as cores ficam nas Opções, dentro da aventura.'));
      liga(como, () => t.vai('Como jogar', paginaComo())); liga(sobre, () => t.vai('Sobre o jogo', [h('p', {}, h('b', {}, root.Nome.inteiro), ' é um jogo independente de encaixar peças, com relíquias, chefes e um cachorro vendedor.'), h('p', {}, 'Desenhos e efeitos sonoros feitos em código, um bloco de cada vez.'),
        h('p', {}, h('b', {}, 'Trilha provisória')),
        h('p', { class: 'nota' }, '8 Bit Universe · Legend of Zelda Theme, Clint Eastwood e Toxicity (versões 8-bit).'),
        h('p', { class: 'nota' }, 'Sawsquarenoise · Boss Theme. RedStone128 · The Final Battle (8-bit Epic).'), h('p', { class: 'nota' }, 'O que você joga fica guardado só neste aparelho.'), h('p', { class: 'nota' }, 'Letra: Jersey 10, de The Soft Type Project (licença SIL Open Font).')])); return t;
    }
    // Três quadrinhos tirados da mesa: a peça que falta, a linha cheia e a queda
    function quadrinho(id, qual) {
      const s = 11, F = root.Tinta.folha(8 * s + 1, 4 * s + 1), g = F.g, V = Mesa.joga(id), st = V.ev.steps[0], B = (qual === 'queda' ? st.after.map((v, k) => v) : qual === 'cheia' ? st.before : V.antes.b), CORES = root.Tinta.CORES; g.fillStyle = '#061113'; g.fillRect(0, 0, F.w, F.h); const em = k => [1 + (k % 8) * s, 1 + (((k / 8) | 0) - 4) * s];
      for (let k = 32; k < 64; k++) { const [x, y] = em(k); g.fillStyle = (k + ((k / 8) | 0)) & 1 ? '#17373c' : '#1b4046'; g.fillRect(x, y, s - 1, s - 1); if (B[k] >= 0) { g.drawImage(root.MenuCena.bloco(CORES[B[k]], s, '').c, x, y); if (qual === 'cheia' && st.cleared.includes(k)) { g.fillStyle = 'rgba(255,251,230,.62)'; g.fillRect(x, y, s - 1, s - 1); } } }
      if (qual === 'falta') { const c = CORES[V.peca.cor]; for (const k of V.peca.encaixe) { const [x, y] = em(k); g.fillStyle = c; g.globalAlpha = .28; g.fillRect(x, y, s - 1, s - 1); g.globalAlpha = 1; for (const q of [[x, y, s - 1, 1], [x, y + s - 2, s - 1, 1], [x, y, 1, s - 1], [x + s - 2, y, 1, s - 1]]) g.fillRect(...q); } } if (qual === 'queda') for (const f of st.falls) { const [x, y] = em(f.to); g.fillStyle = '#ffffff'; for (const q of [[x, y, s - 1, 1], [x, y + s - 2, s - 1, 1], [x, y, 1, s - 1], [x + s - 2, y, 1, s - 1]]) g.fillRect(...q); }
      const c = document.createElement('canvas'); c.width = F.w; c.height = F.h; c.getContext('2d').drawImage(F.c, 0, 0); c.className = 'px'; c.setAttribute('aria-hidden', 'true'); const u = innerWidth < 350 ? 1.25 : 1.5; c.style.width = F.w * u + 'px'; c.style.height = F.h * u + 'px'; return c;
    }
    function paginaComo() {
      const l = [['encaixe', 'falta', 'Arraste a peça até onde ela cabe. A sombra mostra onde ela vai ficar.'], ['encaixe', 'cheia', 'Linha ou coluna cheia some e vale pontos. Bata a meta da fase antes de as peças acabarem.'], ['cadeia', 'queda', 'O que fica sem apoio cai. Se a queda fechar outra linha, é cascata, e vale mais.']], aula = botao('Aprender jogando', '', 'jogar'); liga(aula, () => limpa(() => sai(J.aula)), 900);
      return [...l.map(([id, q, texto]) => h('div', { class: 'licao' }, quadrinho(id, q), h('p', {}, texto))), aula];
    }

    // Começar outra: primeiro o que se perde e o que fica. Voltar é o botão grande; pra largar a aventura é preciso segurar
    function nova(S) {
      const o = D.onde(S), F = root.Retratos.paisagem(o.id, J.quem(J.dados()).torre), n = S.relics.length, foto = document.createElement('canvas'), minha = botao('Continuar a minha', '', 'jogar'), largar = botao('Segure pra começar outra', 'nova', 'segurar', { id: 'mLarga' }); foto.width = F.w; foto.height = F.h; foto.getContext('2d').drawImage(F.c, 0, 0); foto.className = 'px'; foto.style.width = F.w + 'px'; foto.style.height = F.h + 'px';
      const t = fazFolha('Começar outra?', h('div', { class: 'guardada' }, foto, h('div', {}, h('b', {}, o.regiao), h('small', {}, o.lugar), h('small', { class: 'reliquias' }, n ? n + (n === 1 ? ' relíquia equipada' : ' relíquias equipadas') : 'Nenhuma relíquia ainda'))),
        h('div', { class: 'conta2' }, h('div', { style: '--c:#ff9a8a' }, h('b', {}, 'Você perde'), h('span', {}, 'Esta aventura: o caminho, as relíquias, as moedas e as peças especiais.')), h('div', { style: '--c:#8fe0b4' }, h('b', {}, 'Continua seu'), h('span', {}, 'A Coleção, os broches, o Farol e os recordes.'))), minha, largar, h('p', { class: 'nota' }, 'Ela só some quando a outra começar. Até lá, dá pra voltar.'));
      liga(minha, () => limpa(() => sai(J.mostra)), 900); solta = segura(largar, () => limpa(() => sai(J.outra))); return t;
    }

    // ==================== A Oficina ====================
    const col = root.ColecaoTela({ casa, dados: J.dados, grava(d) { J.grava(d); faisca(); }, som: J.som, vibra: J.vibra, faiscas: J.faiscas, reduz: J.reduz, num: J.num, fecha: () => desce(), ...J.colecao });
    // A porta de enrolar desce em cima do menu, a tela troca atrás dela, e ela sobe. Enquanto sobe, a oficina já responde
    function porta(troca) {
      if (J.reduz()) return troca(); const p = h('div', { class: 'ofPorta', 'aria-hidden': 'true' }); palco.append(p); J.som('ofPorta', {}); trava(130); const vai = (de, ate, ms, passos) => p.animate([{ transform: 'translateY(' + de + '%)' }, { transform: 'translateY(' + ate + '%)' }], { duration: ms, easing: 'steps(' + passos + ')', fill: 'forwards' });
      vai(-102, 0, 105, 6); let foi = false; const meio = () => { if (foi) return; foi = true; troca(); J.som('ofPorta', { sobe: 1 }); vai(0, -102, 170, 8).onfinish = () => p.remove(); }; setTimeout(meio, 115); setTimeout(() => p.remove(), 900);
    }
    function abreColecao(quero) { if (col.aberta || indo) return; empilha('colecao', tiraColecao); porta(() => { if (!camadas.some(c => c.nome === 'colecao')) return; col.abre(quero); cena.cobre(true); prende(true); J.som('ofSino'); const b = $('.ofVoltar', casa); if (b) b.focus({ preventScroll: true }); }); }
    function tiraColecao(tudo) { const f = () => { col.fecha(); cena.cobre(false); prende(false); if (!tudo) { faisca(); const c = $('#mColecao', raiz); if (c) c.focus({ preventScroll: true }); } }; if (tudo) f(); else porta(f); }

    // ==================== Aparecer e sumir ====================
    const calma = () => raiz.classList.toggle('calmo', J.reduz()), lembra = v => { try { if (v) sessionStorage.setItem(DENTRO, Date.now()); else sessionStorage.removeItem(DENTRO); } catch (e) {} };
    // o jogo embaixo fica parado: nem o teclado nem o leitor de tela entram nele
    function cala(v) { if (v) { presos = [...document.body.children].filter(e => e !== raiz && !e.inert && !/^(SCRIPT|STYLE)$/.test(e.tagName) && !e.classList.contains('mcortina') && e.id !== 'fxc'); for (const e of presos) e.inert = true; } else { for (const e of presos) e.inert = false; presos = []; } }
    // como: 'inteira' monta o nome, 'curta' dá um empurrãozinho, '' já aparece pronto. Ao abrir o jogo, quem decide é há quanto tempo o menu não aparece
    function abre(como) {
      const d = J.dados(), t = Date.now(), volta = como != null; if (!volta) como = t - d.visto > INTEIRA ? 'inteira' : 'curta'; d.visto = t; J.grava(d); aberto = true; raiz.hidden = false; document.body.classList.add('noMenu'); calma(); lembra(false); prende(false); casa.replaceChildren(); botoes(); cala(true); cena.abre(como); if (volta) trava(60); trabalha(120);   // na volta, o fim de um toque dado no jogo não pode cair num botão daqui. Ao abrir o jogo, o primeiro toque já vale
    }
    // Enquanto a pessoa olha o menu, o mapa vai sendo montado em pedacinhos de poucos milésimos, nos intervalos: a tela não engasga, e Jogar não espera
    let operario = 0; function trabalha(espera) { clearTimeout(operario); operario = setTimeout(() => { if (!aberto || indo || document.hidden) return aberto && !indo ? trabalha(400) : undefined; if (!J.adianta(cena.ocupada() ? 4 : 12)) trabalha(cena.ocupada() ? 10 : 3); }, espera); }
    function some() { aberto = false; clearTimeout(operario); nadaPresa(); if (folha) { folha.remove(); folha = null; } if (col.aberta) col.fecha(); cena.fecha(); raiz.hidden = true; document.body.classList.remove('noMenu'); cala(false); lembra(true); }
    // Do jogo pro menu, pelo botão ou pelo voltar do aparelho. O voltar fecha primeiro a janela que estiver na frente. No meio de uma conta ou de uma cena
    // ele espera um pouco, e vai assim que der: o pedido não se perde, e nada é cortado pela metade
    let pedido = false, quer = 0;
    async function vem() {
      const direto = pedido; pedido = false; clearInterval(quer); if (aberto) return; if (indo) return empilha('jogo', vem); if (!direto && J.recua()) return empilha('jogo', vem);
      if (!J.pode()) { empilha('jogo', vem); let n = 0; quer = setInterval(() => { if (++n > 16 || aberto || indo) return clearInterval(quer); if (J.pode()) { clearInterval(quer); pede(); } }, 100); return; } indo = true; try { await J.cortina(innerWidth / 2, innerHeight * .55, '#34d399', () => { J.recolhe(); abre(''); }, { solta: true }); } finally { indo = false; }
    }
    function pede() { if (aberto || indo) return; pedido = true; const c = camadas[camadas.length - 1]; if (c && c.nome === 'jogo' && nivel() === camadas.length) return desce(); camadas.length = 0; vem(); }
    // a página recarregou no meio da aventura (ou o celular jogou a aba fora): volta direto pra ela
    function direto() { let t = 0; try { t = +sessionStorage.getItem(DENTRO) || 0; } catch (e) {} return Date.now() - t < DIRETO; }
    function entrouDireto() { lembra(true); if (history.state && history.state.vale) { camadas.length = 0; camadas.push({ nome: 'jogo', fecha: vem }); for (let i = 1; i < history.state.vale; i++) camadas.push({ nome: 'nada', fecha() {} }); } else empilha('jogo', vem); }
    for (const e of ['pagehide', 'visibilitychange']) (e === 'pagehide' ? root : document).addEventListener(e, () => { if (!aberto && !raiz.dataset.nunca) lembra(true); });
    let q = 0; const mudou = () => { clearTimeout(q); q = setTimeout(() => { if (!aberto) return; cena.redesenha(); if (col.aberta) col.redesenha(); }, 70); }; root.addEventListener('resize', mudou); if (root.visualViewport) root.visualViewport.addEventListener('resize', mudou);

    return {
      // comeco(): a página acabou de abrir. A volta dos outros lados é por pede()
      comeco() { try { if (!history.state || history.state.vale == null || camadas.length === 0) history.replaceState({ vale: 0 }, ''); } catch (e) {} abre(); }, direto, entrouDireto,
      pede,
      atualiza() { if (aberto && !indo) botoes(); }, get aberto() { return aberto; }, get indo() { return indo; },
      espia: () => ({ aberto, indo, camadas: camadas.map(c => c.nome), nivel: nivel(), folha: folha ? $('h2', folha).textContent : '', colecao: col.aberta ? col.espia() : null, cena: cena.viva ? cena.espia() : null }), cena, colecao: abreColecao,
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
