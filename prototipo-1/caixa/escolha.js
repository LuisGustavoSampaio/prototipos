// A escolha de uma transformação, do momento em que as cartas aparecem até as peças caírem dentro da Caixa. Ela mora dentro do placar da fase (tela.js).
// Quem decide o que é oferecido é caixa.js. Aqui nada muda a partida além de K.escolhe, que é guardado antes de qualquer animação.
//
//   monta(casa)   casa: { corpo, acoes: onde desenhar, fala(cara, html): o Bob }. Devolve uma promessa que se cumpre com a escolha feita e guardada
//   desfaz()      some com tudo, sem escolher
(function (root) {
  'use strict';
  const K = root.Caixa, A = root.CaixaArte, Demo = root.CaixaDemo, C = root.Core, { MATERIAIS } = root.Materiais;
  const frase = (s, m) => K.forma(s) + ' de ' + MATERIAIS[m].nome, dorme = ms => new Promise(r => setTimeout(r, ms));
  // o maior tamanho em que a peça cabe num espaço, em pontos inteiros da tela
  function escala(s, m, w, h) { const d = C.DIMS[s], n = root.devicePixelRatio || 1; return Math.max(.5, Math.min(3, Math.floor(Math.min(w / (d.w * 12 - 1), h / (d.h * 12 - 1 + (m === 'semente' ? 9 : 0))) * n) / n)); }
  // Um vão pra cada peça da carta: lado a lado ou um em cima do outro, o que deixar as duas maiores, e as duas na mesma escala
  const VAO = 4, FOLGA = 8;
  function arranja(formas, m, W, H) {
    const u = (w, h) => Math.min(...formas.map(s => escala(s, m, w - FOLGA, h - FOLGA))), linhas = u(W, (H - VAO) / 2), colunas = u((W - VAO) / 2, H); return linhas > colunas ? { eixo: 'linhas', u: linhas } : { eixo: 'colunas', u: colunas };
  }
  // As 29 peças da Caixa, um quadradinho cada. As suas têm a cor do material: dá pra ver a Caixa mudando ao longo da aventura
  const tira = S => S.caixa.pecas.map((p, k) => '<i data-k="' + k + '"' + (p.m ? ' class="minha" style="--rc:' + A.FUNDO[p.m] + '"' : '') + '></i>').join('');

  root.CaixaEscolha = function (J) {
    let casa = null, o = null, sel = null, indo = false, para = null, pronto = null, apressa = null, dedo = false; const travas = [0, 0];
    const meio = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; }, cartas = () => [...casa.corpo.querySelectorAll('.cxcarta')], formas = c => c.ks.map(k => J.estado().caixa.pecas[k].s), duas = () => o.cartas.length === 2;

    // ---------- O que o Bob diz ----------
    const DICA = { areia: 'Areia! Boa pra tapar buraco.', espelho: 'Espelho! Uma peça, dois lugares.', semente: 'Semente! Plante cedo, colha depois.' }, tenho = m => K.especiais(J.estado()).filter(p => p.m === m).length;
    // A segunda escolha apresenta a Semente. Mas quem trouxe uma da aventura passada já a conhece, e o Bob lembra disso
    const veioJunto = () => o.papel === 'planta' && K.especiais(J.estado()).some(p => p.m === 'semente' && p.herdada);
    function fala() {
      if (sel == null) return casa.fala(veioJunto() ? 'feliz' : 'lambendo', veioJunto() ? 'Você trouxe uma <b>Semente</b>! Quer cultivar mais?' : (o.papel === 'planta' ? 'Olha a novidade! ' : '') + 'Qual <b>par</b> eu transformo?');
      const c = o.cartas[sel]; casa.fala('feliz', c.laco ? '<b>' + MATERIAIS[c.m].nome + '</b>! Conversa com ' + J.laco(c.laco).artigo + ' <b>' + c.laco + '</b>.' : c.m === 'semente' && veioJunto() ? 'Mais duas <b>Sementes</b> pra sua Caixa!' : DICA[c.m]);
    }

    // ---------- As cartas ----------
    // novidade é o material que a pessoa ainda não viu nesta aventura nem tem na Caixa
    const ehNova = c => o.papel === 'planta' && !tenho(c.m) && !J.estado().caixa.feitas.some(f => f.viu.includes(c.m));
    function cartaHTML(c, j) {
      const M = MATERIAIS[c.m], L = c.laco && J.laco(c.laco), nova = ehNova(c), viva = duas(), quantas = tenho(c.m);
      const etiqueta = nova ? '<span class="cxlaco nova">' + A.simbolo(c.m, 1) + 'nova</span>' : L ? '<span class="cxlaco">' + (L.id ? J.icone(L.id) : '') + 'combina</span>' : '';
      return '<button type="button" class="card cxcarta" data-j="' + j + '" style="--rc:' + A.FUNDO[c.m] + ';--d:' + j * 60 + 'ms" aria-pressed="false" aria-label="' + formas(c).map(s => frase(s, c.m)).join(' e ') + ': ' + M.verbo.toLowerCase() + (c.laco ? '. Combina com ' + c.laco : '') + (quantas ? '. Você já tem ' + quantas : '') + '">' + etiqueta +
        (viva ? '<span class="nm">' + A.simbolo(c.m, 1.5) + M.nome + '</span><canvas class="cxdemo" aria-hidden="true"></canvas>' : '') + '<span class="cxpar">' + c.ks.map(() => '<span class="cxvao"></span>').join('') + '</span>' + (viva ? '' : '<span class="nm">' + M.nome + '</span>') + '<span class="cond">' + M.verbo + '</span></button>';
    }
    // as peças entram depois, quando os vãos já têm tamanho
    function veste() {
      cartas().forEach((e, j) => { const c = o.cartas[j], par = e.querySelector('.cxpar'), l = formas(c), { eixo, u } = arranja(l, c.m, par.clientWidth, par.clientHeight); par.className = 'cxpar ' + eixo; [...par.children].forEach((v, i) => { v.innerHTML = '<span class="cxfig">' + A.peca(l[i], c.m, { u }) + '</span>'; v.dataset.u = u; }); });
    }

    // ---------- A demonstração ----------
    // Com duas cartas, cada uma mostra a sua, uma de cada vez. Com três, há um palco só: sem carta escolhida ele passa pelas três (na segunda
    // escolha, começando pela Semente, que é dela que o Bob fala); com uma, mostra as duas formas dela. O vão da peça que está em cena acende: é assim que
    // se vê que a carta são duas. É só um exemplo: nada fica marcado e nenhuma carta sai do lugar
    const ordem = () => { const l = o.cartas.map((_, j) => j), n = o.papel === 'planta' ? o.cartas.findIndex(c => c.m === 'semente') : -1; return n > 0 ? [n, ...l.filter(j => j !== n)] : l; };
    const quieta = () => { if (para) para(); para = null; if (casa) casa.corpo.querySelectorAll('.emCena').forEach(e => e.classList.remove('emCena')); };
    function demonstra() {
      quieta(); const cs = cartas(), acende = (j, i) => { casa.corpo.querySelectorAll('.emCena').forEach(e => e.classList.remove('emCena')); const v = cs[j] && cs[j].querySelectorAll('.cxvao')[i]; if (v) v.classList.add('emCena'); };
      let l; if (duas()) { const cvs = cs.map(e => e.querySelector('.cxdemo')), P = (j, i) => ({ j, i, ...Demo.prepara(cvs[j], formas(o.cartas[j])[i], o.cartas[j].m) }); if (sel == null) { l = [P(0, 0), P(1, 0), P(0, 1), P(1, 1)]; l[0].inicio(); l[1].inicio(); } else l = [P(sel, 0), P(sel, 1)]; }
      else { const cv = casa.corpo.querySelector('.cxpalco .cxdemo'), P = (j, i) => ({ j, i, ...Demo.prepara(cv, formas(o.cartas[j])[i], o.cartas[j].m) }); l = sel == null ? ordem().map(j => P(j, 0)) : o.cartas[sel].ks.map((_, i) => P(sel, i)); }
      const mostra = i => { acende(l[i].j, l[i].i); const p = casa.corpo.querySelector('.cxpalco p'), t = MATERIAIS[o.cartas[l[i].j].m].regra; if (p && p.textContent !== t) p.textContent = t; };
      if (J.reduz) { if (duas()) l.forEach(P => { if (!P.i) P.fim(); }); else l[0].fim(); mostra(0); return; } para = Demo.roda(l, mostra);
    }
    // o canvas ocupa o que sobrou, sempre em pontos inteiros
    function mede() {
      if (duas()) return cartas().forEach(e => { const cv = e.querySelector('.cxdemo'), cs = getComputedStyle(e); Demo.ajusta(cv, e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)); });
      const p = casa.corpo.querySelector('.cxpalco'), cv = p.querySelector('.cxdemo'), t = p.querySelector('p'), cs = getComputedStyle(p), deitado = cs.gridAutoFlow.includes('column'); cv.style.width = cv.style.height = '0'; const w = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = p.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      Demo.ajusta(cv, (deitado ? w * .56 : w) - 4, deitado ? h - 4 : h - t.offsetHeight - 14);
    }

    // ---------- Escolher ----------
    // o botão diz quantas peças mudam: quem confirma sabe que são duas
    const rotulo = () => sel == null ? 'Escolha um par' : 'Transformar ' + o.cartas[sel].ks.length + ' peças';
    function botoes() { const b = casa.acoes.querySelector('[data-a=pega]'); b.disabled = sel == null; b.textContent = rotulo(); }
    // tocar de novo larga a carta, mas dois toques seguidos são um só: quem toca rápido quer a carta, não quer largar
    let marcou = 0;
    function marca(j) {
      const agora = performance.now(); if (sel === j && agora - marcou < 340) return; marcou = agora; sel = sel === j ? null : j; if (sel == null) J.som('back'); else { J.som('cEscolhe', { m: o.cartas[sel].m }); J.vibra(8); }
      cartas().forEach((e, i) => { e.classList.toggle('sel', i === sel); e.classList.toggle('fora', sel != null && i !== sel); e.setAttribute('aria-pressed', i === sel); }); casa.corpo.classList.toggle('temSel', sel != null); fala(); botoes(); demonstra();
    }
    // Ao abrir, o dedo que veio pular a conta não pode decidir nada aqui. As cartas aceitam toque logo: marcar uma não custa nada. Os botões esperam mais
    const trancas = () => [casa.corpo, casa.acoes];
    function segura(...ms) { trancas().forEach((e, i) => { e.classList.add('lock'); clearTimeout(travas[i]); travas[i] = setTimeout(() => e.classList.remove('lock'), ms[i]); }); }
    async function decide(j) {
      const S = J.estado(), c = j == null ? null : o.cartas[j], antes = c && c.ks.map(k => S.caixa.pecas[k].s); if (indo || !K.escolhe(S, j)) return;
      indo = true; J.guarda(); quieta(); travas.forEach(clearTimeout); document.body.classList.add('cxpo'); for (const e of trancas()) e.classList.add('lock', 'indo');   // daqui pra frente já vale: fechar a página não perde nem repete nada
      if (c) await transforma(cartas()[j], c, antes); else { J.som('back'); await dorme(J.reduz ? 0 : 90); }
      const f = pronto; if (casa) desfaz(); if (f) f(true);
    }

    // ---------- A transformação ----------
    // A peça comum recebe o material do jeito dele, salta pra Caixa e acende o quadradinho dela. As duas se sobrepõem, e a última tem tempo de pousar
    // antes de a tela sair: é ali que a pessoa vê que elas são dela. Menos de um segundo, e um toque pula o que faltar
    const SEGUNDA = 110, SALTA = 320, POUSA = 330, RESPIRA = 190;
    function comum(v, s) { const u = +v.dataset.u, f = v.querySelector('.cxfig'); f.insertAdjacentHTML('afterbegin', '<span class="cxbase">' + A.peca(s, null, { u }) + '</span>'); f.children[1].classList.add('cxnova'); return f; }
    function vira(v, s, m, i) {
      const f = comum(v, s), nova = f.querySelector('.cxnova'), base = f.querySelector('.cxbase'), q = meio(f), W = q.r.width, H = q.r.height, topo = q.r.top, cor = A.FUNDO[m], lim = (a, b) => a + Math.random() * (b - a); J.som('cVira', { m, i }); v.classList.add('virando');
      if (m === 'areia') {   // a areia cobre de cima pra baixo, e o que sobra escorre
        nova.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 300, easing: 'steps(9)', fill: 'backwards' });
        for (let g = 0; g < 16; g++) { const z = Math.random(); J.grao({ x: lim(q.r.left, q.r.right), y: topo + H * z, vx: lim(-24, 24), vy: 20, g: 760, s: 3, c: Math.random() < .35 ? '#fff4d6' : g % 3 ? cor : '#b9853a', life: lim(.25, .5), t: -z * .3 }); }
      } else if (m === 'espelho') {   // ela gira como uma placa de vidro e volta espelhada
        base.animate([{ opacity: 1 }, { opacity: 1, offset: .99 }, { opacity: 0 }], { duration: 130, fill: 'forwards' }); nova.animate([{ opacity: 0 }, { opacity: 0, offset: .99 }, { opacity: 1 }], { duration: 130, fill: 'backwards' });
        f.animate([{ transform: 'scaleX(1)', easing: 'ease-in' }, { transform: 'scaleX(.04)', filter: 'brightness(2.6)', offset: .42, easing: 'ease-out' }, { transform: 'scaleX(1.12)', filter: 'brightness(1.5)', offset: .76 }, { transform: 'none', filter: 'none' }], { duration: 310 });
        for (let g = 0; g < 6; g++) J.grao({ x: lim(q.r.left, q.r.right), y: lim(topo, topo + H), vx: 0, vy: 0, g: 0, brilho: true, s: 3, c: g % 2 ? '#ffffff' : cor, life: .36, t: -lim(.12, .3) });
      } else {   // o caule sobe bloco por bloco, e o broto abre por último
        nova.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 300, easing: 'steps(7)', fill: 'backwards' }); f.style.transformOrigin = '50% 100%'; f.animate([{ transform: 'none' }, { transform: 'scale(1.06,.92)', offset: .7 }, { transform: 'scale(.96,1.1)', offset: .88 }, { transform: 'none' }], { duration: 320 });
        for (let g = 0; g < 9; g++) J.grao({ x: q.x + lim(-W * .3, W * .3), y: topo + 6, vx: lim(-90, 90), vy: lim(-130, -60), g: 520, s: 3, c: ['#a8e860', '#7ddc3c', '#3f9b2a'][g % 3], life: lim(.3, .55), t: -.28 });
      }
      J.vibra(7);
    }
    function voa(v, k, m, i) {
      const f = v.querySelector('.cxfig'), alvo = casa.corpo.querySelector('.cxtira [data-k="' + k + '"]'), a = meio(f), b = meio(alvo), e = f.cloneNode(true), dx = b.x - a.x, dy = b.y - a.y; e.querySelectorAll('.cxbase').forEach(x => x.remove()); e.className = 'cxfig voando'; e.style.cssText = 'left:' + a.r.left + 'px;top:' + a.r.top + 'px;width:' + a.r.width + 'px;height:' + a.r.height + 'px'; document.body.appendChild(e); f.style.visibility = 'hidden'; v.classList.remove('virando');
      const V = e.animate([{ transform: 'none', easing: 'ease-out' }, { transform: 'translate(' + dx * .3 + 'px,' + (Math.min(0, dy * .3) - 22) + 'px) scale(.86)', offset: .38, easing: 'ease-in' }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.14)' }], { duration: POUSA, fill: 'forwards' });
      V.onfinish = () => { e.remove(); caiu(alvo, m, i); }; return () => { V.onfinish = null; e.remove(); acende(alvo, m); };
    }
    const acende = (alvo, m) => { alvo.classList.add('minha'); alvo.style.setProperty('--rc', A.FUNDO[m]); };
    function caiu(alvo, m, i) {
      acende(alvo, m); const c = casa && casa.corpo.querySelector('.cxbox svg'), n = casa && casa.corpo.querySelector('.cxbox b'), q = meio(alvo); if (n) n.textContent = +n.textContent + 1; J.som('cGuarda', { i }); J.vibra(i ? 16 : 11);
      alvo.animate([{ transform: 'scale(1)' }, { transform: 'scale(2.6)', offset: .3 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); if (c) c.animate([{ transform: 'none' }, { transform: 'translateY(2px) scale(1.14,.8)', offset: .3 }, { transform: 'translateY(-4px) scale(.95,1.12)', offset: .6 }, { transform: 'none' }], { duration: 260 }); J.faiscas(q.x, q.y, A.FUNDO[m], 6, .6);
    }
    async function transforma(carta, c, antes) {
      // o que o Bob promete, a garantia cumpre (garante, em materiais.js)
      const vaos = [...carta.querySelectorAll('.cxvao')], larga = []; casa.fala('feliz', 'As duas já vêm na próxima fase!', true); carta.classList.remove('sel'); carta.classList.add('escolhida');
      if (J.reduz) { c.ks.forEach((k, i) => { acende(casa.corpo.querySelector('.cxtira [data-k="' + k + '"]'), c.m); J.som('cGuarda', { i }); }); const n = casa.corpo.querySelector('.cxbox b'); n.textContent = +n.textContent + c.ks.length; J.vibra(16); return dorme(420); }
      let pulou = false; const toque = new Promise(r => { apressa = () => { pulou = true; r(); }; }), espera = ms => pulou ? 0 : Promise.race([dorme(ms), toque]); const jaja = () => { if (apressa) apressa(); }; setTimeout(() => { if (apressa) document.addEventListener('pointerdown', jaja, true); }, 140);
      // a escolha pode ser desmontada no meio (o laboratório abriu outra partida): aí não há mais onde desenhar
      const viva = () => !pulou && !!casa, passos = vaos.flatMap((v, i) => [[i * SEGUNDA, () => vira(v, antes[i], c.m, i)], [SALTA + i * SEGUNDA, () => larga.push(voa(v, c.ks[i], c.m, i))]]).sort((a, b) => a[0] - b[0]); let t = 0;
      for (const [quando, faz] of passos) { if (quando > t) await espera(quando - t); t = quando; if (!viva()) break; faz(); } await espera(POUSA + RESPIRA);
      document.removeEventListener('pointerdown', jaja, true); apressa = null; if (pulou && casa) { larga.forEach(f => f()); c.ks.forEach(k => { const a = casa.corpo.querySelector('.cxtira [data-k="' + k + '"]'); if (a) acende(a, c.m); }); casa.corpo.querySelector('.cxbox b').textContent = K.especiais(J.estado()).length; }
    }

    // ---------- Montar ----------
    const caixinha = S => '<div class="cxbox" role="img" aria-label="Sua Caixa: ' + K.especiais(S).length + ' especiais entre as 29 peças">' + A.caixinha(2) + '<div class="cxtira">' + tira(S) + '</div><b>' + K.especiais(S).length + '</b></div>';
    function monta(c) {
      const S = J.estado(); o = K.oferta(S); if (!o) return Promise.resolve(false); if (casa) desfaz(); casa = c; sel = null; indo = dedo = false;
      casa.corpo.className = 'cxcorpo' + (duas() ? ' duas' : ''); casa.corpo.innerHTML = '<div class="cards cxmesa' + (J.reduz ? '' : ' chega') + '" role="group" aria-label="Peças que você pode transformar">' + o.cartas.map(cartaHTML).join('') + '</div>' + (duas() ? '' : '<div class="cxpalco"><canvas class="cxdemo" aria-hidden="true"></canvas><p></p></div>') + caixinha(S);
      casa.acoes.classList.add('cxacts'); casa.acoes.innerHTML = '<button type="button" data-a="pula">Pular</button><button type="button" class="main" data-a="pega" disabled>' + rotulo() + '</button>'; if (!duas()) casa.corpo.querySelector('.cxpalco p').textContent = MATERIAIS[o.cartas[ordem()[0]].m].regra;
      fala(); veste(); mede(); demonstra(); segura(200, 420); J.som('cAbre'); for (const e of trancas()) { e.addEventListener('pointerdown', encosta); e.addEventListener('click', clique); } return new Promise(f => { pronto = f; });
    }
    // Só vale o clique de quem encostou o dedo aqui dentro: o toque que pulou a conta começou em outra tela, e o navegador entrega o fim dele a quem estiver
    // embaixo. O teclado não encosta (detail 0)
    const encosta = () => { dedo = true; };
    function clique(e) { if (indo || (e.detail && !dedo)) return; const c = e.target.closest('.cxcarta'), b = e.target.closest('button[data-a]'); if (c && !casa.corpo.classList.contains('lock')) marca(+c.dataset.j); else if (b && !casa.acoes.classList.contains('lock') && !b.disabled) decide(b.dataset.a === 'pega' ? sel : null); }
    function desfaz() { quieta(); travas.forEach(clearTimeout); document.querySelectorAll('body>.cxfig.voando').forEach(e => e.remove()); document.body.classList.remove('cxpo'); if (casa) for (const e of trancas()) { e.removeEventListener('pointerdown', encosta); e.removeEventListener('click', clique); } casa = null; pronto = null; indo = false; apressa = null; }
    root.addEventListener('resize', () => { if (casa && !indo) { veste(); mede(); } });
    return { monta, desfaz, get aberta() { return !!casa; } };
  };
  root.CaixaEscolha.arranja = arranja;
})(typeof globalThis !== 'undefined' ? globalThis : this);
