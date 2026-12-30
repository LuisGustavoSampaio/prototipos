// A Caixa de Peças na tela: o que se vê e se ouve quando um material age, a escolha dentro do placar, a lista das suas peças e a peça que segue com você.
// As regras estão em caixa.js e materiais.js. Aqui nada decide jogada nenhuma: tudo sai do que o núcleo devolveu.
(function (root) {
  'use strict';
  const K = root.Caixa, Mat = root.Materiais, A = root.CaixaArte, Demo = root.CaixaDemo, { MATERIAIS } = Mat; A.veste(document.documentElement.style);
  // o maior desenho da peça que cabe em w × h, sempre em pixels inteiros (ou metade deles, em tela nítida)
  function peca(s, m, w, h) { const d = root.Core.DIMS[s], L = d.w * 12 - 1, H = d.h * 12 - 1 + (m === 'semente' ? 9 : 0), passo = (root.devicePixelRatio || 1) >= 1.5 ? 2 : 1; return A.peca(s, m, { u: Math.max(.5, Math.min(3, Math.floor(Math.min(w / L, h / H) * passo) / passo)) }); }
  const etiqueta = m => '<span class="rar" style="background:' + A.FUNDO[m] + '">' + MATERIAIS[m].nome + '</span>', frase = (s, m) => K.forma(s) + ' de ' + MATERIAIS[m].nome + ': ' + MATERIAIS[m].verbo.toLowerCase();

  // J, o que o jogo empresta:
  //   estado(), deTeste(S), guarda(), le(gaveta), poe(gaveta, d)
  //   tabuleiro, mapa de medidas() { st: passo de uma casa, px, n }, em: onde os enfeites do tabuleiro moram, mao, contador
  //   som, vibra, faiscas(x, y, cor, n, força), grao(partícula), reduz, cores, bob(cara), icone(id), laco: id da relíquia ou melhoria de um laço, por nome
  //   abreCartao(quem, html, cor), fechaCartao()
  //   guardou(S): é esta a aventura que está guardada no aparelho?   repete(S): o próximo começo repete o teste do laboratório?
  //   refaz(longe): desenha de novo o cartão do fim ou do começo. Devolve se deu
  root.CaixaTela = function (J) {
    const casa = k => J.tabuleiro.children[k], meio = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, r }; }, corDe = e => e.style.getPropertyValue('--k') || '#ffffff', daCaixa = S => !!S && !!S.caixa, sorte = v => (Math.random() - .5) * v;

    // ==================== O que cada material faz, visto ====================
    // Tudo aqui é por cima do tabuleiro já resolvido: ninguém espera por nada, e pegar outra peça no meio não estraga a conta

    // A peça acabou de encaixar. Devolve em quantos milésimos os blocos estão no lugar: é o que a limpeza espera antes de começar
    function encaixou(ev) {
      if (!ev.m) return 0; const { st, px, n } = J.medidas();
      if (ev.m === 'areia') {
        const l = ev.areia.filter(q => q.d).sort((a, b) => a.k % n - b.k % n || b.k - a.k); if (!l.length) return 0; let fim = 0; l.forEach((q, i) => {
          const e = casa(q.k), ms = Math.round(105 + 60 * Math.sqrt(q.d)), de = i * 24; fim = Math.max(fim, de + ms); if (J.reduz) return;
          e.style.zIndex = 1; e.animate([{ transform: 'translateY(' + -q.d * st + 'px)', easing: 'cubic-bezier(.5,0,1,.6)' }, { transform: 'none' }], { duration: ms, delay: de, fill: 'backwards' });
          const c = corDe(e), o = meio(e); for (let j = 0; j < Math.min(9, 3 + q.d); j++) { const f = Math.random(); J.grao({ x: o.x + sorte(o.w * .8), y: o.y - q.d * st * (1 - f * f), vx: sorte(46), vy: 40 + Math.random() * 80, g: 900, s: px, c: Math.random() < .3 ? '#fff4d6' : c, life: .2 + Math.random() * .22, t: -(de + ms * f) / 1000 }); }
          setTimeout(() => { J.som('cGrao', { i }); if (!e.isConnected) return; e.style.zIndex = ''; e.style.transformOrigin = '50% 100%'; e.animate([{ transform: 'scale(1.14,.78)' }, { transform: 'scale(.97,1.05)', offset: .55 }, { transform: 'none' }], { duration: 150, easing: 'ease-out' }); J.faiscas(o.x, o.r.bottom - 2, c, 2, .34); }, de + ms);
        });
        J.som('cAreia', { d: fim / 1000 }); J.vibra([5, 22, 5, 22, 9]); return J.reduz ? 0 : fim + 70;
      }
      if (ev.m === 'espelho' && ev.reflexo.length) {
        J.som('cEspelho'); setTimeout(() => J.som('cReflexo'), J.reduz ? 0 : 105); J.vibra([10, 70, 14]); if (J.reduz) return 0;
        const T = J.tabuleiro, risco = document.createElement('i'); risco.className = 'cxeixo'; risco.style.cssText = 'left:' + (T.offsetLeft + T.offsetWidth / 2 - px / 2) + 'px;top:' + T.offsetTop + 'px;width:' + px + 'px;height:' + T.offsetHeight + 'px'; J.em.appendChild(risco); setTimeout(() => risco.remove(), 300);
        for (const k of ev.reflexo) {
          const e = casa(k), de = 60 + Math.abs(k % n - (n - 1) / 2) * 20; e.animate([{ transform: 'scaleX(.06)', filter: 'brightness(2.8)' }, { transform: 'scaleX(1.16)', filter: 'brightness(1.7)', offset: .58 }, { transform: 'none', filter: 'none' }], { duration: 200, delay: de, fill: 'backwards', easing: 'ease-out' });
          const o = meio(e); J.grao({ x: o.x + sorte(o.w * .7), y: o.y + sorte(o.w * .7), vx: 0, vy: 0, g: 0, brilho: true, s: px, c: '#ffffff', life: .34, t: -(de + 90 + Math.random() * 90) / 1000 }); }
        return 300;
      }
      if (ev.m === 'semente') { J.som('cPlanta'); if (!J.reduz) { const q = ev.brotos.find(q => ev.placed.includes(q.de)), k = q ? q.de : ev.placed.find(k => ev.fimMat[k] >= Mat.FLOR), e = k == null ? null : casa(k), u = e && e.querySelector('.broto'); if (u) u.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.5)', offset: .55 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); if (e) folhas(e, 5, 0); } }
      return 0;
    }
    function folhas(e, q, espera) { const o = meio(e), { px } = J.medidas(); for (let i = 0; i < q; i++) J.grao({ x: o.x + sorte(o.w * .5), y: o.r.top, vx: sorte(150), vy: -90 - Math.random() * 90, g: 520, s: (Math.random() < .3 ? 2 : 1) * px, c: ['#a8e860', '#7ddc3c', '#3f9b2a', '#e8ffb0'][i % 4], life: .34 + Math.random() * .25, t: -espera / 1000 }); }
    // As plantas crescem. O bloco novo já está desenhado: ele sobe do de baixo, e o broto abre em cima. Devolve quanto demora
    function brota(ev, espera = 0) {
      if (!ev.brotos || !ev.brotos.length) return 0; ev.brotos.forEach((q, i) => {
        const e = casa(q.k), b = casa(q.de), de = J.reduz ? 0 : espera + i * 60, n = Mat.CRESCE - 1 - q.falta, u = e && e.querySelector('.broto');
        if (e && !J.reduz) { e.style.transformOrigin = '50% 100%'; e.animate([{ transform: 'scale(.7,0)', filter: 'brightness(2)' }, { transform: 'scale(.9,1.2)', filter: 'brightness(1.4)', offset: .58 }, { transform: 'none', filter: 'none' }], { duration: 220, delay: de, fill: 'backwards', easing: 'ease-out' }); if (u) u.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.5)', offset: .6 }, { transform: 'none' }], { duration: 240, delay: de + 120, fill: 'backwards', easing: 'ease-out' }); if (b && b.classList.contains('b')) { b.style.transformOrigin = '50% 100%'; b.animate([{ transform: 'none' }, { transform: 'scale(1.1,.86)', offset: .4 }, { transform: 'none' }], { duration: 200, delay: de, easing: 'ease-out' }); } folhas(e, q.falta ? 4 : 10, de + 120); }
        setTimeout(() => { J.som('cBroto', { n }); if (!q.falta) setTimeout(() => J.som('cFlor'), 110); }, de);
      });
      J.vibra([8, 24, 8]); return J.reduz ? 0 : espera + (ev.brotos.length - 1) * 60 + 280;
    }
    // A planta que não cresceu porque taparia a última saída (quemEspera, em core.js): ela cochila. Dois zês, e pronto
    function dorme(ev, espera = 0) {
      const l = (ev.esperou || []).filter(k => ev.fimMat[k] >= Mat.FLOR); if (!l.length) return; setTimeout(() => {
        J.som('cEspera'); if (J.reduz) return; for (const k of l) {
          const e = casa(k), u = e && e.querySelector('.broto'); if (!u) continue; u.style.transformOrigin = '50% 100%'; u.animate([{ transform: 'none' }, { transform: 'scale(1.14,.62)', offset: .22 }, { transform: 'scale(1.14,.62)', offset: .74 }, { transform: 'none' }], { duration: 820, easing: 'ease-in-out' });
          const { px } = J.medidas(); for (const [i, u2] of [[0, 1], [1, 1.5]]) { const z = document.createElement('i'); z.className = 'cxz'; z.innerHTML = A.ze(px * u2); z.style.left = e.offsetLeft + e.offsetWidth * (.62 + i * .22) + 'px'; z.style.top = e.offsetTop - e.offsetHeight * (.42 + i * .34) + 'px'; z.style.animationDelay = i * 190 + 'ms'; J.em.appendChild(z); setTimeout(() => z.remove(), 1150); }
        }
      }, J.reduz ? 0 : espera);
    }
    // Os pontos que só existem por causa da peça, no canto de cima do tabuleiro, na hora em que o efeito acontece. lista: a de ev.rendeu
    function mostraCredito(lista, espera) {
      if (!lista.length) return;
      setTimeout(() => {
        J.em.querySelectorAll('.cxcredito').forEach(o => o.remove()); const T = J.tabuleiro, d = document.createElement('div'); d.className = 'cxcredito'; d.setAttribute('role', 'status'); d.innerHTML = lista.map(({ m, pts }) => '<span style="--rc:' + A.FUNDO[m] + '">' + A.simbolo(m, 1.5) + '<b>+' + J.num(pts) + '</b></span>').join('');
        d.style.left = T.offsetLeft - 6 + 'px'; d.style.top = T.offsetTop - 9 + 'px'; J.em.appendChild(d); J.som('cCredito', { m: lista[0].m }); J.vibra(10); if (!J.reduz) { const r = d.getBoundingClientRect(); for (const { m } of lista) J.faiscas(r.left + r.width / 2, r.top + r.height / 2, A.FUNDO[m], 7, .7); } setTimeout(() => d.remove(), 1900);
      }, J.reduz ? 0 : espera);
    }
    // Uma peça sua chegou na mão: a moldura acende uma vez. Depois ela fica quieta
    function chegou(espera = 0) {
      const S = J.estado(); if (!daCaixa(S) || S.status !== 'play') return; const l = S.hand.map((p, i) => p && p.m ? { p, i } : null).filter(Boolean); if (!l.length) return;
      setTimeout(() => { if (J.estado() !== S) return; l.forEach(({ p, i }, j) => setTimeout(() => { const s = J.mao.children[i]; if (!s || !s.classList.contains('esp')) return; J.som('cChega', { m: p.m }); const K1 = S.caixa.pecas[p.k]; if (K1 && K1.herdada && !S.caixa.saudou) { S.caixa.saudou = true; const f = document.createElement('div'); f.className = 'cxveio'; f.textContent = 'Veio com você'; s.appendChild(f); setTimeout(() => f.remove(), 2600); } if (J.reduz) return; s.classList.remove('acende'); void s.offsetWidth; s.classList.add('acende'); setTimeout(() => s.classList.remove('acende'), 700); const o = meio(s); J.faiscas(o.x, o.r.top + 6, A.FUNDO[p.m], 6, .5); }, j * 130)); }, espera);
    }

    // ==================== A prévia ====================
    // ev: a jogada inteira, já resolvida numa cópia (Core.prever). Devolve o que acender: { cells, cleared, futuro, barrado, trilha, brotos, ev }
    function previa(S, i, ev) {
      // cresceAntes: a planta cresce com o tabuleiro ainda como a pessoa vê, porque nada saiu antes disso. fim, fimMat: antes de o Carregador empurrar tudo
      const primeira = ev.steps.length ? ev.steps[0].causa : 'nada', cresceAntes = ['nada', 'broto', 'ombro'].includes(primeira), O = ev.ombro, fim = O ? O.antes : ev.fim, fimMat = O ? O.antesMat : ev.fimMat;
      const n = S.n, p = S.hand[i], soOmbro = !!O && O.etapa === 0, X = { cells: ev.placed, cleared: ev.steps.length && !soOmbro ? ev.steps[0].cleared : [], depois: soOmbro && ev.steps.length > 0,   // depois: quem fecha a linha é a troca de ombro, com os blocos já em outro lugar
        futuro: [], barrado: ev.barrado, trilha: [], brotos: cresceAntes ? ev.brotos.map(q => q.k) : [], dorme: ev.steps.length ? [] : ev.esperou, reflexo: ev.reflexo, ev };
      for (const q of ev.areia) for (let k = q.de; k < q.k; k += n) if (!ev.placed.includes(k)) X.trilha.push(k);
      if (p.m === 'semente' && !ev.steps.length) { const q = ev.brotos.find(q => ev.placed.includes(q.de)), t = q ? q.k : ev.placed.find(k => fimMat[k] >= Mat.FLOR); for (let j = 1, k = t - n; t != null && j <= Mat.faltaCrescer(fimMat[t]) && k >= 0 && fim[k] === -1; j++, k -= n) X.futuro.push(k); }   // o que nasce agora vem em brotos; aqui, só o que ainda vai crescer
      return X;
    }
    // A cópia do Espelho acompanha o dedo do outro lado: a peça anda pra um lado, o reflexo anda pro outro
    const gemea = document.createElement('div'); gemea.id = 'drag2'; gemea.hidden = true; gemea.setAttribute('aria-hidden', 'true'); document.body.appendChild(gemea);
    let xAntes = 0, pingou = 0;
    function pega(p, html, quem) {
      gemea.hidden = true; gemea.innerHTML = ''; if (!p.m) return; J.som('cPega', { m: p.m }); xAntes = null;
      if (!J.reduz && quem) { const o = meio(quem); if (p.m === 'espelho') J.grao({ x: o.x + o.w * .22, y: o.r.top + o.r.height * .24, vx: 0, vy: 0, g: 0, brilho: true, s: 3, c: '#ffffff', life: .4 }); if (p.m === 'semente') folhas(quem, 5, 0); }
      if (p.m !== 'espelho') return; const L = root.Core.SHAPES[p.s]; gemea.innerHTML = L.map(l => [...l].reverse().map(ch => ch === 'X' ? html : '<i class="e"></i>').join('')).join(''); gemea.style.gridTemplateColumns = 'repeat(' + L[0].length + ',var(--cell))'; }
    // com a peça no dedo: a areia pinga uns grãos quando anda, e o Espelho leva a cópia junto
    function acompanha(d) {
      if (!d || !d.p.m) return; if (d.p.m === 'areia' && !J.reduz && d.phase === 'hold') { const andou = xAntes == null ? 0 : Math.abs(d.x - xAntes.x) + Math.abs(d.y - xAntes.y), t = performance.now(); xAntes = { x: d.x, y: d.y }; if (andou > 2 && t - pingou > 45) { pingou = t; const cel = root.Core.CELLS[d.p.s], [r, c] = cel[Math.floor(Math.random() * cel.length)], { st, px } = J.medidas(); J.grao({ x: d.x + (c + Math.random()) * st * d.s, y: d.y + (r + .9) * st * d.s, vx: sorte(20), vy: 30, g: 620, s: px, c: Math.random() < .35 ? '#fff4d6' : J.cores[d.p.c], life: .3 + Math.random() * .2 }); } }
      if (d.p.m !== 'espelho') return; const v = !!(d.pv && d.pv.reflexo && d.pv.reflexo.length && d.phase === 'hold'); if (gemea.hidden === v) gemea.hidden = !v; if (!v) return; const b = J.tabuleiro.getBoundingClientRect(); gemea.style.transform = 'translate3d(' + (b.left + b.right - d.x - d.pw * d.s).toFixed(1) + 'px,' + d.y.toFixed(1) + 'px,0) scale(' + d.s.toFixed(3) + ')'; }
    const larga = () => { gemea.hidden = true; };

    // ==================== Cartões ====================
    let paraDemo = null; const quieta = () => { if (paraDemo) paraDemo(); paraDemo = null; };
    function cartaoHTML(s, m, pe = '') { const M = MATERIAIS[m]; return '<div class="tc"><span class="tart cxart">' + peca(s, m, 58, 58) + '</span><div><b class="tn">' + M.nome + '</b><small class="cxforma">' + K.forma(s) + '</small></div></div><p>' + M.regra + '</p><canvas class="cxdemo" aria-hidden="true"></canvas>' + pe; }
    // Tocou numa peça especial, sem arrastar
    function explica(quem, p) { if (!p || !p.m) return; quieta(); J.abreCartao(quem, cartaoHTML(p.s, p.m), A.FUNDO[p.m]); const c = document.querySelector('#tip .cxdemo'); if (c) paraDemo = Demo.toca(c, p.s, p.m, J.reduz); }
    // A lista das suas peças. Diz onde cada uma está, nunca quando vem
    function lista(quem) {
      const S = J.estado(); if (!daCaixa(S)) return; quieta(); const l = K.especiais(S), jogando = S.status === 'play' && S.mapa && S.mapa.dentro, mao = new Set(S.hand.filter(p => p && p.m).map(p => p.k)), pilha = new Set(S.pile), onde = p => !jogando ? '' : mao.has(p.k) ? 'naMao' : pilha.has(p.k) ? 'naCaixa' : 'saiu', R = Object.fromEntries(Object.entries(S.caixa.rendeu).filter(([, v]) => v > 0)), diz = { naMao: 'na mão', naCaixa: 'na Caixa', saiu: 'já usada', '': '' };
      J.abreCartao(quem, '<div class="cxcab">' + A.caixinha(2) + '<div><b class="tn">Sua Caixa</b><small>' + (l.length ? l.length + (l.length > 1 ? ' especiais' : ' especial') + ' entre as 29 peças' : '29 peças, nenhuma especial ainda') + '</small></div></div>' + (l.length ? '<div class="cxgrade">' + l.map(p => '<button type="button" class="cxi ' + onde(p) + '" data-cx="' + p.k + '" style="--rc:' + A.FUNDO[p.m] + '" aria-label="' + frase(p.s, p.m) + (onde(p) ? ', ' + diz[onde(p)] : '') + '">' + peca(p.s, p.m, 60, 47) + (onde(p) ? '<small>' + diz[onde(p)] + '</small>' : '') + '</button>').join('') + '</div>' : '') + (Object.keys(R).length ? '<p class="cxrende">' + K.ORDEM.filter(m => R[m]).map(m => '<span>' + A.simbolo(m, 1) + ' +' + J.num(R[m]) + '</span>').join('') + '<small>pontos que elas já deram</small></p>' : '') + '<p class="hintx">' + (l.length ? 'Toque numa pra ver o que ela faz.' : 'Vença uma fase pra transformar a primeira.') + '</p>', '#d59a52');
    }
    document.addEventListener('click', e => { const b = e.target.closest('#tip [data-cx]'); if (!b) return; const S = J.estado(), p = S && S.caixa && S.caixa.pecas[+b.dataset.cx]; if (!p) return; e.stopPropagation(); J.som('pick'); const q = J.cartaoDe(); explica(q || J.contador, p); }, true);
    // na loja e no Baú, a sua Caixa fica em cima do balcão do Bob: dá pra olhar o que você tem antes de escolher uma relíquia
    const balcao = () => { const S = J.estado(); if (!daCaixa(S)) return ''; const n = K.especiais(S).length; return '<button type="button" class="cxver" aria-label="Ver a sua Caixa, com ' + n + (n === 1 ? ' especial' : ' especiais') + '">' + A.caixinha(2.5) + (n ? '<b>' + n + '</b>' : '') + '</button>'; };
    document.addEventListener('click', e => { const b = e.target.closest('.cxver'); if (!b) return; e.stopPropagation(); if (J.cartaoDe() === b && !document.getElementById('tip').hidden) return J.fechaCartao(); lista(b); }, true);
    // o enfeite no contador de peças: diz que dá pra tocar, e quantas especiais há
    function contador() { const S = J.estado(), b = J.contador, n = K.especiais(S).length, tem = daCaixa(S) && !J.aula(), h = tem ? A.caixinha(1.5) + (n ? '<b>' + n + '</b>' : '') : ''; let e = b.querySelector('.cxmarca'); if (!tem) { if (e) e.remove(); b.classList.remove('cxabre'); b.removeAttribute('role'); b.removeAttribute('tabindex'); b.removeAttribute('aria-label'); return; } if (!e) { e = document.createElement('span'); e.className = 'cxmarca'; b.appendChild(e); } if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } b.classList.add('cxabre'); b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', root.Core.remaining(S) + ' peças. Ver a sua Caixa, com ' + n + (n === 1 ? ' especial' : ' especiais')); }

    // ==================== A escolha ====================
    // O que acontece nela está em escolha.js. Aqui, o lugar dela: o placar da fase
    const E = root.CaixaEscolha(J), temEscolha = S => !!K.oferta(S);
    // A conta terminou: ela se dobra numa faixa (o título, a ponte e as moedas continuam à vista) e as cartas entram no mesmo painel. Não há botão no meio do
    // caminho nem outra tela por cima. v: o placar. retoma: a página recarregou no meio, e ele volta já dobrado
    function noPlacar(v, retoma) {
      const c = v.querySelector('.smc'), h0 = c.offsetHeight, topo = c.querySelector('.smtop'), faixa = document.createElement('div'), corpo = document.createElement('div'), acoes = document.createElement('div'), ponte = c.querySelector('.smponte'), moedas = c.querySelector('.smrw.tot .coin');
      faixa.className = 'smdobra'; faixa.innerHTML = '<b>' + c.querySelector('h2').firstChild.textContent + '</b>'; if (ponte) faixa.append(ponte); faixa.append(moedas); c.querySelectorAll('.smrows,.smbtn,.smhint').forEach(e => e.remove()); topo.innerHTML = '<div class="cxbob"></div><div class="say"><span></span></div>'; acoes.className = 'acts'; c.append(faixa, corpo, acoes); c.classList.add('cx');
      const bob = topo.querySelector('.cxbob'), feita = E.monta({ corpo, acoes, fala(cara, html, pula) { bob.innerHTML = J.bob(cara); topo.querySelector('.say span').innerHTML = html; if (pula) salta(bob); } });
      if (!J.reduz && !retoma) { const h1 = c.offsetHeight; c.animate([{ height: h0 + 'px', overflow: 'hidden' }, { height: h1 + 'px', overflow: 'hidden' }], { duration: 230, easing: 'cubic-bezier(.2,.9,.3,1)' }); } return feita;
    }
    const salta = e => { if (!J.reduz) e.animate([{ transform: 'none' }, { transform: 'scale(1.12,.86)', offset: .2 }, { transform: 'translateY(-11px) scale(.95,1.08)', offset: .5 }, { transform: 'none', offset: .82 }, { transform: 'scale(1.05,.95)', offset: .9 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); };
    const some = () => { E.desfaz(); quieta(); };

    // ==================== A peça que segue com você ====================
    const gaveta = S => S && J.deTeste(S) ? 'heranca-lab' : 'heranca', abreG = S => K.certa(J.le(gaveta(S))), poeG = (S, D) => J.poe(gaveta(S), D);
    // A peça que vai é sempre a que está à vista. vista: a escolha que esta aba mostrou por último (null = nenhuma está em jogo agora). Com o jogo
    // aberto em duas abas, a outra pode ter mexido na gaveta: antes de qualquer coisa valer, esta mostra como ficou
    let vista = null, mudou = -1e9; const cara = D => (D.espera ? D.espera.de : '') + '/' + (D.peca ? D.peca.id : ''), viu = (g, D) => { vista = { g, de: D.espera ? D.espera.de : null, cara: cara(D) }; };
    // Devolve true se o que está à mostra é o que está guardado. Se não for, mostra o de agora e devolve false: quem ia partir não parte, e o próximo
    // toque já é de quem viu. longe: ninguém tocou em nada, foi só a outra aba que mexeu
    function confere(longe) {
      if (!vista) return true; const g = vista.g, D = K.certa(J.le(g)), igual = cara(D) === vista.cara, agora = performance.now(), lugar = () => [...document.querySelectorAll('.cxleva[data-de="' + g + '"]')].find(e => e.offsetWidth);   // só a que está à vista: o cartão de uma derrota antiga continua na página, escondido
      if (igual && (longe || agora - mudou > 600)) return true;   // acabou de trocar na frente da pessoa: o toque que já vinha a caminho não vale
      if (!igual) {
        const c = lugar(); if (c && D.espera && D.espera.lista.length) { c.innerHTML = miolo(D, true); viu(g, D); }
        else if (!J.refaz(longe)) return false; else if (vista) viu(g, D);
        mudou = agora;
      }
      const c = lugar(), p = c && c.querySelector('.cxi.on'); if (!longe) { J.som('miss'); J.vibra(12); if (c) c.scrollIntoView({ block: 'nearest' }); }
      if (p && !J.reduz && !document.hidden) p.animate([{ transform: 'none' }, { transform: 'scale(1.16)', offset: .3 }, { transform: 'scale(.95)', offset: .6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      return false;
    }
    // Uma aventura vai começar: ela ganha a Caixa, com a peça da gaveta dentro. Quem salva a aventura é o jogo; só depois a gaveta esvazia (saiu)
    function comeca(S) {
      const id = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), peca = abreG(S).peca;
      if (J.deTeste(S)) { if (S.caixa) { S.caixa.id = id; K.herda(S, peca); } return S; } return K.comeca(S, { id, peca });
    }
    // depois de salva: a peça que foi sai da gaveta, e a escolha da aventura passada fecha. Só se a aventura está mesmo guardada: se ela não coube no
    // aparelho, ou se outra aba passou na frente, a peça continua onde estava
    function saiu(S) { vista = null; if (!daCaixa(S) || !J.guardou(S)) return; const D = abreG(S); if (D.peca && S.caixa.veio === D.peca.id) poeG(S, K.vazia()); else if (D.espera) poeG(S, { ...D, espera: null }); }
    function acerta(S) { if (daCaixa(S)) poeG(S, K.acerta(abreG(S), S)); }
    function termina(S) { if (!daCaixa(S)) return; const D = abreG(S), E = K.termina(D, S); if (E !== D) poeG(S, E); }
    // fora: a escolha acabou de mudar em outra aba. A frase de baixo conta
    function miolo(D, fora) {
      const E = D.espera, p = E.j == null ? null : E.lista[E.j], diz = t => fora ? '<small class="mudou">' + (p ? 'Trocada na outra aba.' : 'Desmarcada na outra aba.') + '</small>' : '<small>' + t + '</small>';
      return '<h3>Leve uma peça com você</h3><div class="cxgrade" role="radiogroup" aria-label="Peça que vai pra próxima aventura">' + E.lista.map((q, i) => '<button type="button" class="cxi' + (i === E.j ? ' on' : '') + '" role="radio" aria-checked="' + (i === E.j) + '" data-h="' + i + '" style="--rc:' + A.FUNDO[q.m] + '" aria-label="' + frase(q.s, q.m) + '">' + peca(q.s, q.m, 60, 47) + '</button>').join('') + '</div><p class="cxdiz">' + (p ? '<span>' + etiqueta(p.m) + ' ' + MATERIAIS[p.m].verbo + '.</span>' + diz('Vem na primeira mão. Toque pra tirar.') : '<span>Só uma, se quiser.</span>' + diz('Ela vem na primeira mão.')) + '</p>';
    }
    // Só aparece se a próxima aventura vai mesmo levar a peça: um teste do laboratório que não se repete não promete nada
    function leva(S) { if (S && J.deTeste(S) && !J.repete(S)) { vista = null; return ''; } const D = abreG(S); viu(gaveta(S), D); return D.espera && D.espera.lista.length ? '<section class="cxleva" data-de="' + gaveta(S) + '">' + miolo(D) + '</section>' : ''; }
    document.addEventListener('click', e => {
      const b = e.target.closest('.cxleva [data-h]'); if (!b) return; const caixa = b.closest('.cxleva'), g = caixa.dataset.de, D = K.certa(J.le(g)); if (!D.espera || !vista || D.espera.de !== vista.de) return void confere();   // a lista já é de outra aventura: primeiro a pessoa vê
      const j = b.classList.contains('on') ? null : +b.dataset.h, N = K.leva(D, j); J.poe(g, N); viu(g, N); caixa.innerHTML = miolo(N);   // o que ela tirou ou pôs é o que estava vendo, não o que a outra aba deixou
      if (j == null) J.som('back'); else { J.som('cEscolhe', { m: N.peca.m }); J.vibra(12); const s = caixa.querySelector('.cxi.on'); if (s && !J.reduz) { s.animate([{ transform: 'scale(.86)' }, { transform: 'scale(1.12)', offset: .5 }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); const o = meio(s); J.faiscas(o.x, o.y, A.FUNDO[N.peca.m], 8, .7); } }
      const f = caixa.querySelector(j == null ? '[data-h]' : '[data-h="' + j + '"]'); if (f) f.focus({ preventScroll: true });
    });

    // Antes de começar, na tela inicial: a escolha da aventura passada, se ela ainda está aberta, ou a peça que já está de malas prontas
    function deMalas() { const daqui = leva(null), p = abreG(null).peca; return daqui || (p ? '<p class="cxvai">' + peca(p.s, p.m, 60, 47) + '<span>Vai com você: <b>' + MATERIAIS[p.m].nome + '</b></span></p>' : ''); }
    return { balcao, confere, encaixou, brota, dorme, mostraCredito, chegou, previa, pega, acompanha, larga, explica, lista, contador, noPlacar, temEscolha, some, comeca, saiu, acerta, termina, leva, deMalas, quieta, classeDaMao: p => p && p.m ? ' esp esp-' + p.m : '', nomeDaMao: p => p && p.m ? frase(p.s, p.m) : '', get aberta() { return E.aberta; } };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
