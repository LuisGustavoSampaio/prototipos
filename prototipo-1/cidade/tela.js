// A Cidade Suspensa dentro da fase: o Carregador no alto do tabuleiro, a prévia da troca de ombro, a troca acontecendo e o desabamento.
// As regras estão em cidade/regras.js e core.js. Aqui nada decide jogada nenhuma: tudo sai do que o núcleo devolveu.
// Fora da Cidade nada disto age.
(function (root) {
  'use strict';
  const Cid = root.Cidade, A = root.CidadeArte;

  // J, o que o jogo empresta:
  //   estado() · tabuleiro, em: onde os enfeites do tabuleiro moram, topo: a linha do chefe
  //   medidas() { st: passo de uma casa, cell, gap, inset, px, n } · desenha(casas, material) · aviso(n, texto, cor, pequeno) o letreiro do tabuleiro
  //   som, vibra, faiscas(x, y, cor, n, força), treme(força, ms), cores, num, reduz · com(): a pessoa já está com outra peça no dedo?
  //   marca() refaz a prévia da peça que está no dedo · andou(): de 0 a 1, quanto da meta já entrou no placar · baixaMeta(v): a meta na tela desce v pontos
  //   espiou(): a pessoa tocou nele pra ver onde tudo vai parar (só pra medir)
  root.CidadeTela = function (J) {
    const dorme = ms => new Promise(r => setTimeout(r, ms)), casa = k => J.tabuleiro.children[k], naCidade = () => { const S = J.estado(); return !!S && !!S.mapa && S.mapa.r === 2; }, tem = () => { const S = J.estado(); return !!S && (S.boss === 'carregador' || S.encontro === 'distrito') && S.ombro != null; };

    // ==================== O Carregador no alto do tabuleiro ====================
    let chaveTopo = '', segurouAgora = false, adiado = false, aliviado = false, alivioT = 0;
    const naMao = S => S.hand.filter(Boolean).length, acabou = S => !!S.alivio && J.andou() >= 1, frase = S => S.encontro === 'distrito' ? (
      aliviado ? 'Bônus conquistado!' : acabou(S) ? 'Distrito vencido!' : segurouAgora ? 'Deslize adiado' :
      !S.ombro ? 'Rua parada' : S.ombroEm > 1 ? 'Desliza em ' + S.ombroEm + ' mãos' :
      naMao(S) > 1 ? 'Desliza nesta mão' : 'Desliza após a peça'
    ) : aliviado ? 'Ufa, que alívio!' : acabou(S) ? 'Agora ele descansa.' : segurouAgora ? 'Ele segurou firme!' : !S.ombro ? 'Hoje ele está firme.' : S.ombroEm > 1 ? 'Troca em ' + S.ombroEm + ' mãos' : naMao(S) > 1 ? 'Troca no fim desta mão' : 'Troca depois desta peça';
    // Com o alívio, a cara dele conta a luta: aperta no começo, relaxa conforme a meta enche. E na mão da troca um olho toma o lugar dos quadradinhos,
    // que ali já não têm o que contar: é o convite pra tocar e espiar
    const peso = S => { if (!S.alivio) return null; const v = J.andou(); return v < .3 ? 2 : v < .7 ? 1 : 0; };
    function topo(novo) {
      const S = J.estado(), T = J.tabuleiro; if (adiado && tem() && J.topo.querySelector('.ombro')) return true; adiado = false; T.classList.remove('vai1', 'vai-1', 'jaVem'); if (!tem()) { chaveTopo = ''; return false; }
      const vem = S.ombro > 0 && S.ombroEm === 1 && S.status === 'play', ja = vem && naMao(S) === 1, k = [S.ombro, S.ombroEm, S.ombroLado, naMao(S), S.status, segurouAgora, S.alivio ? peso(S) + '|' + aliviado + acabou(S) : ''].join(); if (vem) T.classList.add('vai' + S.ombroLado); if (ja) T.classList.add('jaVem');
      if (k === chaveTopo && !novo && J.topo.querySelector('.ombro')) return true; const antes = chaveTopo; chaveTopo = k;
      const distrito = S.encontro === 'distrito';
      J.topo.innerHTML = '<button type="button" class="ombro' + (vem && !aliviado ? ' chegando' : '') + (aliviado || acabou(S) ? ' ufa' : '') + '" style="--lado:' + S.ombroLado * 3 + 'px" aria-label="' + (distrito ? 'Distrito Suspenso. ' : 'O Carregador. ') + frase(S) + (S.ombro && !acabou(S) ? ', pra ' + (S.ombroLado > 0 ? 'direita' : 'esquerda') + '. Toque pra espiar onde tudo vai parar' : '') + '">' + (distrito ? A.distrito(S.aliviou > 0) : A.rosto({ lado: S.ombroLado, vem, segurou: segurouAgora, peso: peso(S), alivio: aliviado || acabou(S) })) + (S.ombroLado < 0 && S.ombro && !acabou(S) ? A.setas(-1) : '') + '<em>' + frase(S) + '</em>' + (acabou(S) ? '' : distrito || S.alivio && vem ? A.olho() : S.ombro ? '<span class="conta">' + Array.from({ length: S.ombro }, (_, i) => '<i class="' + (i < S.ombro - S.ombroEm ? 'foi' : '') + '"></i>').join('') + '</span>' : '') + (S.ombroLado > 0 && S.ombro && !acabou(S) ? A.setas(1) : '') + '</button>';
      if (vem && !novo && antes && !antes.startsWith([S.ombro, 1].join())) { J.som('cdVem'); J.vibra([12, 50, 12]); }
      return true;
    }

    // A última peça antes da troca caiu: o alto do tabuleiro só muda depois que a troca acontecer na tela
    function vaiTrocar(ev) { if (!tem() || !ev.ombro) return; const b = J.topo.querySelector('.ombro em'); if (!b) return; adiado = true; if (!ev.ombro.segurou) b.textContent = 'Lá vai!'; }
    const trocou = () => { adiado = false; topo(true); };

    // ==================== Espiar a troca ====================
    // O tabuleiro mostra, por um instante, onde cada peça vai parar, e volta. Vale tocando no Carregador (com o tabuleiro de agora) e parando com a peça no
    // dedo quando ela é a última antes da troca (com a jogada inteira já feita). É só desenho: a partida não muda
    let espiando = null;
    function parou() { if (!espiando) return; const e = espiando; espiando = null; clearTimeout(e.t1); clearTimeout(e.t2); if (e.texto) e.texto.remove(); J.tabuleiro.classList.remove('espia'); J.desenha(); J.marca(); }
    // O: { antes, antesMat, moveu, fecha: as casas finais que saem, quantas: linhas, alivio: quanto a meta cai, faltam: o que falta pra fechar }. dura: em ms
    // Tudo encosta na parede: com uma peça em cada andar, a coluna da ponta fecha. Medido com robôs: em 8 de cada 10 trocas dava pra fechar uma só com as
    // peças daquela mão, e quem não planeja aproveita 6 em 100. O que falta é ver. Por isso a espiada acende os andares que faltam (até cinco)
    const oQueFalta = (antes, depois, lado) => { const q = J.estado().alivio ? Cid.faltam(antes, depois, lado, J.medidas().n) : null; return q && q.andares.length <= 5 ? q : null; };
    function espia(O, dura) {
      parou(); const { st, n } = J.medidas(), T = J.tabuleiro, e = espiando = {}; J.desenha(O.antes, O.antesMat); T.classList.add('espia'); void T.offsetWidth; const fica = new Map(O.antes.map((v, k) => v < 0 ? null : [k, k]).filter(Boolean)); for (const q of O.moveu) { const de = q.to - q.d; fica.set(de, q.to); }
      const fecha = new Set(O.fecha); for (const [de, para] of fica) { const c = casa(de); if (!c) continue; if (para !== de) c.style.transform = 'translateX(' + (para - de) * st + 'px)'; if (fecha.has(para)) c.classList.add('fecha'); }
      const V = O.quantas ? null : O.faltam, quantos = V ? V.andares.length : 0; if (V) for (const k of V.casas) { const e = casa(k); if (e) e.classList.add('andar', ...(k % n === V.ponta ? ['parede'] : [])); } if (quantos) dura += 500;
      const x = e.texto = document.createElement('div'); x.className = 'espiaTexto'; x.setAttribute('role', 'status'); x.textContent = O.quantas ? 'A troca fecha ' + O.quantas + (O.quantas > 1 ? ' linhas' : ' linha') + (O.alivio ? ' · meta −' + J.num(O.alivio) : '') : quantos ? (quantos > 1 ? 'Faltam ' + quantos + ' andares' : 'Falta 1 andar') + ' pra fechar a coluna' : (O.moveu.length ? 'Tudo vai parar aqui' : 'Nada sai do lugar'); x.style.top = T.offsetTop + T.offsetHeight - (J.estado().alivio ? 5 : 14) + 'px'; J.em.appendChild(x);
      e.t1 = setTimeout(() => { if (espiando !== e) return; for (const de of fica.keys()) { const c = casa(de); if (c) c.style.transform = ''; } }, dura); e.t2 = setTimeout(() => { if (espiando === e) parou(); }, dura + (J.reduz ? 0 : 280));
    }
    const linhasDe = st => st ? st.lines : 0;
    J.topo.addEventListener('click', ev => {
      if (!ev.target.closest('.ombro') || !tem()) return; const S = J.estado(); if (S.status !== 'play' || !S.ombro || J.ocupado() || J.com()) return; J.som('cdEspia'); J.espiou();
      const T = { n: S.n, board: S.board.slice(), pid: S.pid.slice(), mat: S.mat ? S.mat.slice() : null }, moveu = Cid.desliza(T, S.ombroLado, root.Core.bodies), l = root.Core.fullLines(T.board, S.n), fecha = []; for (const r of l.rows) for (let c = 0; c < S.n; c++) fecha.push(r * S.n + c); for (const c of l.cols) for (let r = 0; r < S.n; r++) fecha.push(r * S.n + c);
      espia({ antes: S.board, antesMat: S.mat, moveu, fecha, quantas: l.rows.length + l.cols.length, alivio: root.Core.quantoAlivia(S, l.rows.length + l.cols.length), faltam: oQueFalta(S.board, T.board, S.ombroLado) }, 1050);
    });
    // Com a peça no dedo. pv: a prévia da casa em que ela está, ou null. Só quando o dedo para: andando, nada pisca
    let espera = 0, mirando = null;
    function mira(pv) {
      const O = pv && pv.ev && pv.ev.ombro; if (pv && mirando === pv) return; clearTimeout(espera); mirando = pv; parou(); if (!O || O.segurou) return;
      espera = setTimeout(() => { if (mirando !== pv || !J.com()) return; const s = pv.ev.steps[O.etapa]; espia({ antes: O.antes, antesMat: O.antesMat, moveu: O.moveu, fecha: s ? s.cleared : [], quantas: linhasDe(s), alivio: O.alivio, faltam: oQueFalta(O.antes, O.depois, O.lado) }, 900); }, !J.estado().alivio ? 420 : O.linhas ? 130 : 300);   // na segunda versão a casa que faz a troca fechar uma linha responde quase na hora: é ela que a pessoa está procurando
    }
    function larga() { clearTimeout(espera); mirando = null; parou(); }

    // ==================== A troca de ombro ====================
    // O tabuleiro dá um tranco, tudo escorrega acelerando e bate do outro lado. Devolve quando os blocos encostaram. rapido: a pessoa já pegou outra peça
    async function troca(ev, rapido) {
      const O = ultima = ev.ombro, { st, px, n } = J.medidas(), T = J.tabuleiro, lado = O.lado; segurouAgora = false; relaxa(!!O.linhas && !!J.estado().alivio);   // se vai fechar linha, a cara de alívio já vem quando a cidade encosta
      if (O.segurou) { segurouAgora = true; trocou(); J.som('cdSegura'); J.vibra([20, 30, 20, 30, 20]); const c = J.topo.querySelector('.cara'); if (c && !J.reduz) c.animate([[-3, 0], [3, .2], [-3, .4], [3, .6], [-2, .8], [0, 1]].map(([x, offset]) => ({ transform: 'translateX(' + x + 'px)', offset })), { duration: 420 }); setTimeout(() => { if (segurouAgora) { segurouAgora = false; topo(true); } }, 1500); await dorme(J.reduz || rapido ? 0 : 260); return; }
      if (J.reduz) { J.desenha(O.depois, O.depoisMat); trocou(); J.som('cdEncosta', { l: 4 }); return dorme(120); }
      T.animate([{ translate: '0' }, { translate: -lado * px * 2 + 'px 0', offset: .4 }, { translate: lado * px + 'px 0', offset: .75 }, { translate: '0' }], { duration: 380, easing: 'ease-out' }); if (!rapido) await dorme(110);
      J.desenha(O.depois, O.depoisMat); let fim = 0; const fileiras = new Set(), l = O.moveu.map(q => { const e = casa(q.to), d = Math.abs(q.d), ms = Math.round((rapido ? 90 : 130) + 58 * Math.sqrt(d)); fim = Math.max(fim, ms); fileiras.add(Math.floor(q.to / n)); e.style.zIndex = 1; e.animate([{ transform: 'translateX(' + -q.d * st + 'px)', easing: 'cubic-bezier(.55,0,.9,.7)' }, { transform: 'none' }], { duration: ms, fill: 'backwards' }); return { e, ms, q }; });
      J.som('cdOmbro', { lado, d: fim / 1000 }); J.vibra([14, 20, 26]); if (!l.length) return trocou(); await dorme(fim); trocou();
      J.som('cdEncosta', { l: fileiras.size }); J.vibra(24); J.treme(Math.min(px * 4, px * (1.4 + l.length / 14)), 200);
      for (const { e, q } of l) { if (!e.isConnected) continue; e.style.zIndex = ''; e.animate([{ transform: 'scale(.8,1.12)', transformOrigin: lado > 0 ? '100% 50%' : '0 50%' }, { transform: 'scale(1.05,.97)', offset: .6 }, { transform: 'none' }], { duration: 150 }); const c = q.to % n; if (c === (lado > 0 ? n - 1 : 0)) { const r = J.casa(q.to); J.faiscas(lado > 0 ? r.left + r.width : r.left, r.top + r.height / 2, '#ffe0b0', 2, .5); } }
      await dorme(rapido ? 20 : 110);
    }

    // ==================== O alívio do peso ====================
    // A troca fechou linha: a laje sobe, ele fecha os olhos e solta o ar, a cidade inteira levanta um pouco, e a meta desce o que o núcleo já tinha descontado.
    // Vem logo depois do estouro da linha, sem parar nada
    let ultima = null; const relaxa = sim => { aliviado = sim; clearTimeout(alivioT); if (sim) alivioT = setTimeout(() => { aliviado = false; topo(true); }, 1700); };
    function alivio(ev) {
      const O = ev.ombro, S = J.estado(); if (!O || !O.linhas || !S.alivio) return; J.baixaMeta(O.alivio);
      if (!tem()) return; relaxa(true); trocou();
      J.som('cdAlivio', { n: O.linhas }); J.vibra([12, 40, 22]); if (J.reduz) return; const { px } = J.medidas(), laje = J.topo.querySelector('.laje'), cara = J.topo.querySelector('.cara');
      if (laje) laje.animate([['0', 0], ['-3px', .18], ['-3px', .5], ['1px', .68], ['0', 1]].map(([y, offset]) => ({ transform: 'translateY(' + y + ')', offset })), { duration: 760, easing: 'ease-out' });
      if (cara) { cara.animate([{ transform: 'none' }, { transform: 'scale(1.12,.86)', offset: .2 }, { transform: 'scale(.95,1.1)', offset: .5 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }); const q = cara.getBoundingClientRect(); for (const x of [.1, .9]) J.faiscas(q.left + q.width * x, q.top + q.height * .8, '#dff6ff', 3, .35); }
      J.tabuleiro.animate([['0 0', 0], ['0 ' + -px * 2 + 'px', .3], ['0 ' + -px * 2 + 'px', .55], ['0 ' + px + 'px', .8], ['0 0', 1]].map(([translate, offset]) => ({ translate, offset })), { duration: 520, easing: 'ease-out' });
    }

    const aviso = ev => J.estado().encontro === 'distrito' ? J.aviso(1, 'DESLIZE!', '#8ff3df', '+1 peça se vencer') : J.estado().alivio ? J.aviso(1, 'ALÍVIO!', '#b9f5d8', ultima && ultima.alivio ? 'meta −' + J.num(ultima.alivio) : 'fechou ' + ev.lines + (ev.lines > 1 ? ' linhas' : ' linha')) : J.aviso(1, 'TROCA DE OMBRO', '#ffcf9a', 'fechou ' + ev.lines + (ev.lines > 1 ? ' linhas' : ' linha') + (ev.combo > 1 ? ' · COMBO ×' + ev.combo : ''));

    // ==================== O desabamento ====================
    // Antes de cair, o que perdeu o apoio range e balança um pixel. Só quando cai coisa de verdade, e nunca com a próxima peça já no dedo
    // falls: [{ to, d }] como o núcleo devolve. antes: o desenho ainda é o de antes da queda. Devolve quanto esperar
    function range(st) { if (!naCidade() || J.reduz || J.com()) return 0; const m = (st.falls || []).length; if (m < 5) return 0; J.som('cdRange', { m }); const sai = new Set(st.cleared); let i = 0; for (const q of st.falls) { const de = q.to - q.d * J.medidas().n, e = casa(de); if (!e || sai.has(de)) continue; e.style.setProperty('--tx', (i++ & 1) ? -1 : 1); e.classList.add('tomba'); } return 120; }
    // Cada peça que chega no chão: som pelo tamanho e pela altura, poeira embaixo e um tranco no tabuleiro do tamanho do peso total
    function pouso(st, pid) {
      if (!naCidade() || !(st.falls || []).length) return; const { n, px } = J.medidas(), P = new Map(); for (const q of st.falls) { const id = pid ? pid[q.to] : q.to; const o = P.get(id) || { m: 0, d: q.d }; o.m++; P.set(id, o); }
      const l = [...P.values()].sort((a, b) => a.d - b.d), peso = l.reduce((a, o) => a + o.m * Math.sqrt(o.d), 0); l.slice(0, 7).forEach((o, i) => setTimeout(() => J.som('cdBaque', { ...o, i }), J.reduz ? i * 30 : 150 + 75 * Math.sqrt(o.d) + i * 12)); if (J.reduz) return; const ult = 150 + 75 * Math.sqrt(l[l.length - 1].d);
      if (peso > 9) setTimeout(() => { J.treme(Math.min(px * 5, px * peso / 11), 190); J.vibra(Math.min(60, 16 + peso * 1.4)); }, ult); void n;
    }
    // A soma do desabamento, no canto de cima do tabuleiro: cresce a cada etapa e diz, no fim, quanto a jogada inteira deu
    let soma = null, somaT = 0;
    function somou(ev, j, pontos) {
      if (!naCidade() || ev.steps.length < 2) return; clearTimeout(somaT); const T = J.tabuleiro; if (!soma || !soma.isConnected || !j) { if (soma) soma.remove(); soma = document.createElement('div'); soma.className = 'desabou'; soma.setAttribute('role', 'status'); J.em.appendChild(soma); }
      soma.innerHTML = '<small>' + (j ? (j + 1) + ' etapas' : 'desabou') + '</small><b>' + J.num(pontos) + '</b>'; soma.style.left = T.offsetLeft + T.offsetWidth / 2 + 'px'; soma.style.top = T.offsetTop - 12 + 'px'; soma.style.setProperty('--e', Math.min(5, j)); soma.classList.remove('cresce'); void soma.offsetWidth; soma.classList.add('cresce'); if (j) J.som('cdDesaba', { n: j + 1 });
      const s = soma; somaT = setTimeout(() => { s.remove(); if (soma === s) soma = null; }, 2300);
    }
    // Fim da fase, ou outra partida no lugar desta: nada do que estava no ar fica pra trás
    function limpa() { clearTimeout(somaT); if (soma) soma.remove(); soma = null; larga(); clearTimeout(alivioT); adiado = segurouAgora = aliviado = false; }
    // A Casa Torta reconhece quem traz a Fragilidade: a casa estala e balança um instante quando a fase abre. A relíquia responde na estante. Nenhuma palavra
    function estala() { J.som('cdEstala'); J.vibra([6, 30, 6]); if (J.reduz) return; const S = J.estado(), { n } = J.medidas(), l = []; S.board.forEach((v, k) => { if (v < 0) return; const e = casa(k); if (!e) return; e.style.setProperty('--tx', Math.floor(k / n) % 2 ? -1 : 1); e.classList.add('tomba'); l.push(e); }); setTimeout(() => l.forEach(e => e.classList.remove('tomba')), 230); }
    // Não sobrou nada: um anel abre do meio até a borda. É raro, e por isso pode ser maior que o resto
    function vazio(ev) {
      if (!naCidade() || !ev.steps.length || !ev.fim || ev.fim.some(v => v >= 0)) return; J.som('cdVazio'); J.vibra([40, 30, 40, 30, 90]); J.aviso(1, 'TUDO ABAIXO!', '#ffe08a', 'tabuleiro limpo'); if (J.reduz) return;
      const T = J.tabuleiro, o = document.createElement('div'), { px } = J.medidas(); o.className = 'chaoLimpo'; const caixa = document.createElement('div'); caixa.style.cssText = 'position:absolute;pointer-events:none;left:' + T.offsetLeft + 'px;top:' + T.offsetTop + 'px;width:' + T.offsetWidth + 'px;height:' + T.offsetHeight + 'px'; caixa.appendChild(o); J.em.appendChild(caixa); setTimeout(() => caixa.remove(), 560); J.treme(px * 3, 260);
      const b = T.getBoundingClientRect(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; setTimeout(() => J.faiscas(b.left + b.width / 2 + Math.cos(a) * b.width * .36, b.top + b.height / 2 + Math.sin(a) * b.height * .36, J.cores[i % 4], 4, 1), 120 + i * 14); }
    }
    return { topo, vaiTrocar, aviso, alivio, estala, mira, larga, limpa, espia, get espiando() { return !!espiando; }, troca, range, pouso, somou, vazio, ativa: naCidade };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
