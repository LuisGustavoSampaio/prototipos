// A Coleção, dentro da Oficina do Bob. Em cima, o balcão com a peça da vez; no meio, a estante; embaixo, as gavetas.
// Um toque numa peça da estante e ela já está no balcão: dá pra ver dez seguidas com dez toques, sem abrir nem fechar nada.
//
// Só aparece o que esteve mesmo com a pessoa (descobertas.js). O que falta é um vulto e uma pista. Cada novidade tem a própria marca, que só sai quando a
// ficha dela aparece no balcão.
(function (root) {
  'use strict';
  const T = root.Tinta, Arte = root.MenuArte, I = Arte.Icones, D = root.Descobertas, Ret = root.Retratos;
  const h = (tag, attrs, ...filhos) => { const e = document.createElement(tag); for (const k in attrs || {}) { if (k === 'html') e.innerHTML = attrs[k]; else if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k] === true ? '' : attrs[k]); } for (const f of filhos.flat()) if (f != null && f !== false) e.append(f); return e; };

  // ==================== As pistas ====================
  // Do que ainda não foi descoberto: despertam a curiosidade sem contar o que é, nem dizer o nome de lugar que a pessoa não viu
  const PISTAS = {
    prumo: 'Pra quem gosta de tudo reto.', pedreiro: 'Tijolo por tijolo, vale ponto.', juros: 'Quem guarda, tem.', argamassa: 'Junta uma linha na outra.', esquadro: 'Não gosta de andar sempre pro mesmo lado.', andaime: 'Quem trabalha no alto ganha mais.', mutirao: 'Sozinho ele não faz nada.', colecionador: 'Gosta de companhia: quanto mais, melhor.', avarento: 'Só brilha com o bolso cheio.', domino: 'Uma coisa puxa a outra.', ultima: 'Guarda tudo pro final.', rubi: 'Vermelho chama vermelho.', topazio: 'Uma pedra da cor do sol.', esmeralda: 'Uma pedra da cor do mato.', safira: 'Fria, azul e ciumenta.', ametista: 'Só aparece pra quem joga com cinco cores.',
    arcoiris: 'Quase ninguém viu. Quem viu jura que tem sete cores.', folego: 'Pra quem demora, mas chega.', fragil: 'Quebra fácil, e ainda bem.', avalanche: 'O melhor vem depois do tombo.', recicla: 'Aqui nada se perde: sempre sobra um bloquinho.', pacto: 'Um trato com alguém que gosta de dobrar tudo.',
    giro: 'Pra peça teimosa, que só entra de lado.', molde: 'Falta pouco? Ele completa.', troca: 'Mão ruim não é pra sempre.', balde: 'Tudo da mesma cor, num banho só.', areia: 'Escorre por onde couber.', espelho: 'O outro lado também joga.', semente: 'Dê um tempo pra ela.',
    encolhe: 'Perto dele, tudo parece menor.', pressa: 'Não gosta de esperar.', semcor: 'Pra ele, tanto faz a cor.', guardiao: 'Dorme onde a luz do sol não chega.', carregador: 'Procure em cima das nuvens.', mina: 'Tem uma porta fechada na montanha do Vale.', cidade: 'Às vezes uma sombra enorme passa por trás das nuvens.',
  };
  const ACHA = { comum: 'Aparece bastante na loja do Bob.', rara: 'O Bob traz uma dessas de vez em quando.', epica: 'Difícil de achar.', lendaria: 'Quase nunca aparece.', itens: 'À venda na loja do Bob.', materiais: 'Vença fases e transforme peças da sua Caixa.' };
  const LUGARES = { vale: 'Campos, um rio e uma ponte pra cada jogada boa. É aqui que toda aventura começa.', mina: 'Cristais que devolvem metade da jogada. O Guardião mora no fundo.', cidade: 'Casas feitas de peças, nas costas de um gigante cansado.' };
  const GESTO = { comum: '', rara: 'gosta', epica: 'gosta', lendaria: 'pula' };

  // J, o que a Coleção pede ao jogo:
  //   casa: onde a tela mora   dados(): as descobertas   grava(d)   carta(id): a relíquia { name, rarity, desc }   raro(r): { nome, cor }   icone(id): o svg dela
  //   item(id): { nome, texto, svg }   broches: { tem(id), usa(), progresso(id) }   recorde(): { normal: 4200 }   dificuldades: [[id, nome]]   torre()
  //   som, vibra, faiscas(x, y, cor, n, força), reduz(), num   fecha(): voltar pro menu
  root.ColecaoTela = function (J) {
    let coroas = {}, el = null, cena = null, d = null, parte = 'reliquias', partes = {}, medida = null, ultimo = null, aviso = false, foi = '';
    const calmo = () => J.reduz(), dpr = () => root.devicePixelRatio || 1, inteiro = v => Math.max(1 / dpr(), Math.floor(v * dpr() + .001) / dpr());   // o pixel do desenho vale um número inteiro de pixels da tela, mesmo encolhido
    const amplia = (F, u, cls = '') => { const c = document.createElement('canvas'); c.width = F.w; c.height = F.h; c.getContext('2d').drawImage(F.c, 0, 0); c.className = 'px ' + cls; c.style.width = F.w * u + 'px'; c.style.height = F.h * u + 'px'; return c; };
    const Mat = root.Materiais, K = root.CaixaArte, B = root.Broches, C = root.Mapa.nucleo, dia = ms => { const q = new Date(ms); return q.getDate() + '/' + String(q.getMonth() + 1).padStart(2, '0'); }, vezes = n => n + (n === 1 ? ' aventura' : ' aventuras');
    const deCarta = id => Arte.deSvg('r-' + id, J.icone(id)), deItem = id => Arte.deSvg('i-' + id, J.item(id).svg), deBroche = id => Arte.deSvg('b-' + id, root.BrocheArte.pino(id)),
      // no balcão, o broche aparece preso na mochila, como na aventura. O que falta deixa só a sombra no lugar dele
      naMochila = (id, tem) => Arte.uma('mochila-' + id + (tem ? 1 : 0), () => { const Mo = Arte.deSvg('mochila', root.BrocheArte.mochila()), P = tem ? deBroche(id) : Arte.silhueta(deBroche(id), '#43327f'), F = T.folha(Mo.w, Mo.h); F.g.drawImage(Mo.c, 0, 0); F.g.drawImage(P.c, Math.round(Mo.w / 2 - P.w / 2), Math.round(Mo.h * .34 - P.h / 2)); return F; }), deMaterial = id => Arte.deSvg('m-' + id, K.peca({ areia: 't4a', espelho: 'o2', semente: 'd2v' }[id], id, { u: 1, cor: { areia: '#ffc53d', espelho: '#4fb3ff', semente: '#34d399' }[id] }));

    // A que depende de um desafio tem três estados. Trancada: o nome, a raridade, o objetivo, quanto já foi e uma pista. Liberada: o efeito inteiro, mas ela só
    // conta como descoberta quando estiver com a pessoa, como qualquer outra
    const desafio = (id, c, r, q) => ({ desafio: q, mostra: q.aberta, fichaDe: q.aberta ? [c.name, 'Liberada', r.cor, c.desc, 'Já pode aparecer nas suas aventuras.'] : [c.name, r.nome, r.cor, q.texto, q.pista] });
    // Cada peça da estante: { id, nome, tem, F(): o desenho, selo, cor, texto, miudo: uma linha a mais, gesto: o que o Bob acha }
    const PARTES = [
      { id: 'reliquias', nome: 'Relíquias', colunas: 5, icone: () => deCarta('rubi'), peca: id => { const c = J.carta(id), r = J.raro(c.rarity), n = d.uso[id], q = J.desafio(id), coroa = coroas[id], campea = coroa && J.dificuldades.find(([k]) => k === coroa)?.[1]; return { coroa, campea, ...(q ? desafio(id, c, r, q) : null), nome: c.name, F: () => deCarta(id), selo: r.nome, cor: r.cor, r: c.rarity, texto: c.desc, miudo: campea ? 'Campeã no ' + campea + (n ? ' · ' + vezes(n) + ' na equipe final' : '') : n ? 'Chegou ao fim com você em ' + vezes(n) + '.' : '', acha: ACHA[c.rarity], gesto: GESTO[c.rarity] }; } },
      { id: 'itens', nome: 'Consumíveis', colunas: 4, icone: () => deItem('balde'), peca: id => { const i = J.item(id); return { nome: i.nome, F: () => deItem(id), selo: C.CONFIG.itemUses + ' usos', cor: '#52e9c3', r: 'comum', texto: i.texto, acha: ACHA.itens, gesto: 'lambe' }; } },
      { id: 'broches', nome: 'Broches', colunas: 3, icone: () => deBroche('poupador'), peca: id => { const p = J.broches.progresso(id); return { nome: B.BROCHES[id].nome, F: () => deBroche(id), balcao: tem => naMochila(id, tem), selo: J.broches.usa() === id ? 'Na mochila' : 'Conquistado', falta: 'Pra conquistar', cor: '#c9b6ff', r: 'epica', texto: B.efeito(id).replace(/<\/?b>/g, ''), miudo: B.porque(id) + '.', pista: B.como(id), acha: p ? 'Você já fez ' + p.foi + ' de ' + p.de + '.' : B.conta(id), gesto: 'gosta' }; } },
      { id: 'materiais', nome: 'Peças especiais', colunas: 3, icone: () => Arte.deSvg('simbolo-areia', K.simbolo('areia', 1)), peca: id => ({ nome: Mat.MATERIAIS[id].nome, F: () => deMaterial(id), selo: Mat.MATERIAIS[id].verbo, cor: K.FUNDO[id], r: 'rara', texto: Mat.MATERIAIS[id].regra, miudo: d.pecas[id] ? 'Você já escolheu ' + d.pecas[id] + (d.pecas[id] === 1 ? ' peça.' : ' peças.') : '', acha: ACHA.materiais, gesto: 'gosta' }) },
      { id: 'chefes', nome: 'Chefes', colunas: 3, icone: () => Ret.chefe('encolhe'), peca: id => ({ nome: C.BOSSES[id].name, F: () => Ret.chefe(id), selo: d.venceu.includes(id) ? 'Vencido' : 'Encontrado', cor: d.venceu.includes(id) ? '#ffc53d' : '#ff9a8a', r: 'epica', texto: C.BOSSES[id].desc, acha: '', gesto: 'medo' }) },
      { id: 'regioes', nome: 'Regiões', colunas: 2, icone: () => Ret.paisagem('vale', J.torre()), peca: id => ({ nome: D.REGIOES[id], F: () => Ret.paisagem(id, J.torre()), selo: 'Região', cor: '#8fe0b4', r: 'rara', texto: LUGARES[id], acha: '', gesto: 'gosta' }) },
      { id: 'numeros', nome: 'Recordes', colunas: 2, icone: () => Arte.deSvg('trofeu', I.numeros(1)) },
    ];

    // ==================== O balcão ====================
    function poeNoBalcao(F, segredo, tremeu) {
      const lugar = partes.peca, { itemX, itemPe, itemAlto, itemLarg } = medida, u = inteiro(Math.min(itemAlto / F.h, itemLarg / F.w, Math.max(3, 104 / F.h))), c = amplia(segredo ? Arte.silhueta(F, '#0d2024') : F, u, segredo ? 'vulto' : ''); lugar.style.left = itemX + 'px'; lugar.style.top = itemPe + 'px'; lugar.className = 'ofPeca'; void lugar.offsetWidth; if (!calmo()) lugar.classList.add(segredo ? 'treme' : tremeu ? 'chega' : 'pousa'); lugar.replaceChildren(c, ...(segredo ? [h('b', {}, '?')] : []));
    }
    // A ficha: o nome, o selo e o texto, na frente do balcão. miudo: uma linha menor embaixo
    function ficha(nome, selo, cor, texto, miudo) { partes.frente.replaceChildren(h('h3', {}, h('span', {}, nome), selo && h('em', { style: '--c:' + cor }, selo)), h('p', {}, texto), ...(miudo ? [h('small', {}, miudo)] : [])); }
    // quanto do desafio já foi, em quadradinhos, do lado do objetivo
    function contaDesafio(q) { partes.frente.querySelector('p').append(' ', h('span', { class: 'ofConta', role: 'img', 'aria-label': q.foi + ' de ' + q.de }, Array.from({ length: q.de }, (_, i) => h('i', { class: i < q.foi ? 'on' : null })), h('b', {}, q.foi + '/' + q.de))); }
    function mostra(x, b, calado) {
      for (const q of partes.estante.querySelectorAll('.on')) { q.classList.remove('on'); q.setAttribute('aria-pressed', 'false'); } if (b) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
      const estreia = x.tem && D.viu(d, parte, x.id); ultimo = parte + ':' + x.id; if (estreia) { J.grava(d); const n = b && b.querySelector('.nova'); if (n) n.remove(); marcas(); } poeNoBalcao(x.balcao ? x.balcao(x.tem) : x.F(), !x.tem && !x.balcao && !x.mostra, estreia); if (!x.tem && x.fichaDe) { ficha(...x.fichaDe); if (!x.mostra) contaDesafio(x.desafio); } else if (x.tem) ficha(x.nome, estreia ? 'Novo!' : x.selo, estreia ? '#ffc53d' : x.cor, x.texto, x.miudo); else ficha('???', x.falta || 'Não descoberto', '#7f9a9c', x.pista || PISTAS[x.id], x.acha);
      if (estreia) { cena.olha(3, 1); cena.gesto('pula'); J.som('ofNovo'); J.vibra([12, 30, 20]); const r = partes.peca.getBoundingClientRect(); for (const c of ['#ffc53d', '#ffffff', x.cor]) J.faiscas(r.left, r.top - 34, c, 7, .7); return; }
      cena.olha(3, 1); if (!x.tem) cena.gesto('curioso'); else if (x.gesto && !calado) cena.gesto(x.gesto); if (!calado) { J.som(x.tem ? 'ofMostra' : 'ofSegredo', { r: x.r }); J.vibra(x.tem ? 8 : [6, 40, 6]); }
    }

    // ==================== A estante ====================
    const lista = P => D.TUDO[P.id].map(id => ({ id, tem: d.tem[P.id].includes(id), ...P.peca(id) }));
    function pinta(lado, quero) {
      const P = PARTES.find(x => x.id === parte), E = partes.estante; for (const k in partes.gavetas) { const on = k === parte; partes.gavetas[k].classList.toggle('on', on); partes.gavetas[k].setAttribute('aria-current', on ? 'page' : 'false'); } partes.nome.textContent = P.nome; E.className = 'ofEstante ' + parte; E.style.setProperty('--col', P.colunas); E.scrollTop = 0;
      if (parte === 'numeros') { partes.conta.textContent = ''; recordes(); } else {
        const l = lista(P), tem = l.filter(x => x.tem).length, larg = E.clientWidth / P.colunas; partes.conta.textContent = tem + ' de ' + l.length; const alt = alturas(P, l.length); E.style.setProperty('--alt', alt + 'px');
        const lugares = l.map(x => { const F = x.F(), quadro = parte === 'regioes', cabe = Math.min((larg - (quadro ? 20 : 12)) / F.w, (alt - (quadro ? 16 : 18)) / F.h, 3), b = h('button', { type: 'button', class: 'ofLugar' + (x.tem ? '' : ' falta'), 'aria-label': x.tem || x.mostra ? x.nome + (x.tem && x.campea ? ', campeã no ' + x.campea : '') : x.desafio ? x.nome + ', desafio ' + x.desafio.foi + ' de ' + x.desafio.de : 'Não descoberto', 'aria-pressed': 'false', 'data-id': x.id }, amplia(x.tem || x.mostra ? F : Arte.silhueta(F, '#2e5a60'), inteiro(cabe)), x.desafio && !x.tem && (x.mostra ? h('i', { class: 'ofSelo livre' }) : h('i', { class: 'ofSelo' }, x.desafio.foi + '/' + x.desafio.de)), x.tem && x.campea && h('i', { class: 'prCoroa', 'data-nivel': x.coroa, 'aria-hidden': 'true', style: '--cor:' + root.Memorial.cores[x.coroa] }), quadro && !x.tem && h('b', { 'aria-hidden': 'true' }, '?'), D.novo(d, parte, x.id) && h('i', { class: 'nova', 'aria-label': 'novidade' })); b.addEventListener('click', () => { aviso = false; mostra(x, b); }); return b; });
        // a fileira se completa, e a parede que sobrar ganha tábuas vazias: ali ainda cabe coisa
        const filas = Math.ceil(l.length / P.colunas), cabem = parte === 'regioes' ? filas : Math.max(filas, Math.floor((E.clientHeight - 6) / alt)), sobra = cabem * P.colunas - l.length; E.replaceChildren(...lugares, ...Array.from({ length: sobra }, () => h('i', { class: 'ofLugar vazio', 'aria-hidden': 'true' })));
        let i = quero ? l.findIndex(x => x.id === quero) : -1; if (i < 0) i = l.findIndex(x => D.novo(d, parte, x.id)); if (i < 0) i = l.findIndex(x => x.tem); if (i < 0) i = 0; if (aviso) { partes.peca.replaceChildren(); ficha('Estante nova!', '', '', 'O Bob começou a anotar hoje. O que está com você nesta aventura já veio pra cá, e o resto entra quando passar pela sua mão.'); cena.gesto('late'); } else mostra(l[i], lugares[i], true);
      }
      if (lado && !calmo()) { E.style.animation = 'none'; void E.offsetWidth; E.style.animation = (lado > 0 ? 'ofVem' : 'ofVolta') + ' .15s steps(5)'; }
    }
    // a altura de cada prateleira: todas cabem de uma vez, se der; senão a estante rola
    function alturas(P, n) { const filas = Math.ceil(n / P.colunas), alto = partes.estante.clientHeight - 8, larg = partes.estante.clientWidth / P.colunas; if (P.id === 'regioes') return Math.round(Math.min(alto / filas, larg * .6 + 14)); return Math.round(Math.max(52, Math.min(alto / filas, larg * 1.12, P.colunas < 5 ? 104 : 84))); }
    function marcas() { for (const k in partes.gavetas) { const b = partes.gavetas[k], tem = D.temNovo(d, k), n = b.querySelector('.nova'); if (tem && !n) b.append(h('i', { class: 'nova' })); else if (!tem && n) n.remove(); } }

    // Os recordes: o maior de todos no balcão, e o resto em plaquinhas. Só o que o jogo sabe de verdade: o que não sabe fica com um traço
    function recordes() {
      const rec = J.recorde(), l = J.dificuldades.filter(([id]) => rec[id] > 0).sort((a, b) => rec[b[0]] - rec[a[0]]), topo = l[0], n = d.n, nada = '—', rel = D.preferida(d.uso), mat = D.preferida(d.pecas); poeNoBalcao(Arte.deSvg('trofeu', I.numeros(1)), false); cena.olha(3, 1);
      partes.frente.replaceChildren(h('h3', { class: 'grande' }, h('span', {}, topo ? J.num(rec[topo[0]]) : 'Sem recorde ainda'), topo && h('em', { style: '--c:#ffc53d' }, topo[1])), h('p', {}, topo ? 'Sua maior pontuação numa aventura.' : 'A sua primeira aventura já vai pra parede.'), d.antes ? h('small', {}, 'Combos, cascatas e preferidas: contando desde ' + dia(d.desde) + '.') : '');
      const placa = (nome, valor, F, mais = '') => h('div', { class: 'ofPlaca' }, F && amplia(F, inteiro(Math.min(2, 32 / F.h))), h('span', {}, h('b', {}, valor), h('small', {}, nome), mais && h('small', { class: 'mais' }, mais)));
      partes.estante.replaceChildren(placa('Maior combo', n.combo > 1 ? '×' + n.combo : nada), placa('Maior cascata', n.cadeia > 1 ? n.cadeia + ' etapas' : nada), placa('Maior jogada', n.jogada ? J.num(n.jogada) : nada), placa('Aventuras vencidas', n.sabe ? n.vitorias + ' de ' + n.sabe : nada, null, n.fim > n.sabe ? (n.sabe ? '+' : '') + (n.fim - n.sabe) + (n.fim - n.sabe === 1 ? ' antiga' : ' antigas') + ' sem resultado' : ''), placa('Relíquia fiel', rel ? J.carta(rel).name : nada, rel && deCarta(rel)), placa('Peça preferida', mat ? Mat.MATERIAIS[mat].nome : nada, mat && Arte.deSvg('simbolo-' + mat, K.simbolo(mat, 1))),
        h('div', { class: 'ofPlacar' }, ...J.dificuldades.map(([id, nome]) => h('div', {}, h('small', {}, nome), h('b', {}, rec[id] ? J.num(rec[id]) : nada)))));
    }

    // ==================== Abrir ====================
    function faz() {
      const volta = h('button', { type: 'button', class: 'bt icone ofVoltar', 'aria-label': 'Voltar ao menu', html: '<span class="face">' + I.volta(2) + '</span>' }), tela = h('canvas', { class: 'ofTela', 'aria-hidden': 'true' }), gavetas = {}; volta.addEventListener('click', () => J.fecha());
      partes = { tela, peca: h('div', { class: 'ofPeca', 'aria-hidden': 'true' }), frente: h('div', { class: 'ofFrente', 'aria-live': 'polite' }), nome: h('h2', {}), conta: h('span', {}), estante: h('div', { class: 'ofEstante' }), gavetas, alto: null };
      partes.alto = h('div', { class: 'ofCena' }, tela, partes.peca, volta); const nav = h('nav', { class: 'ofGavetas', 'aria-label': 'Partes da coleção' });
      for (const P of PARTES) { const F = P.icone(), b = h('button', { type: 'button', class: 'ofGaveta', 'aria-label': P.nome, 'data-parte': P.id }, amplia(F, inteiro(Math.min(28 / F.w, 24 / F.h, 2)))); b.addEventListener('click', () => { if (parte === P.id && !aviso) return; const i = PARTES.findIndex(x => x.id === P.id), lado = i > PARTES.findIndex(x => x.id === parte) ? 1 : -1; aviso = false; parte = P.id; J.som('ofGaveta', { i }); J.vibra(5); pinta(lado); }); nav.append(gavetas[P.id] = b); }
      el = h('section', { class: 'oficina', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Coleção, na oficina do Bob' }, partes.alto, partes.frente, h('div', { class: 'ofRotulo' }, partes.nome, partes.conta), partes.estante, nav);
      cena = root.OficinaCena({ tela, som: J.som, vibra: J.vibra, reduz: J.reduz, quanto: () => { let tem = 0, de = 0; for (const p of D.PARTES) { tem += d.tem[p].length; de += D.TUDO[p].length; } return tem / de; }, lembrancas: () => [d.tem.regioes.includes('mina') && 'cristal', d.tem.regioes.includes('cidade') && 'casinha'].filter(Boolean) });
      partes.alto.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = tela.getBoundingClientRect(); cena.toca(e.clientX - r.left, e.clientY - r.top); });
    }
    function mede() { const r = partes.alto.getBoundingClientRect(), s = getComputedStyle(J.casa.parentNode), p = parseFloat(s.getPropertyValue('--p')) || 2; medida = cena.monta({ larg: r.width, alto: r.height, p, topo: parseFloat(getComputedStyle(partes.alto).getPropertyValue('--seguro')) || partes.alto.querySelector('.ofVoltar').offsetTop - 10 }); }
    return {
      // quero: { parte, id }, pra abrir numa peça certa. Sem isso, abre na novidade, ou onde faz mais sentido pra esta pessoa
      abre(quero) {
        d = J.dados(); coroas = J.coroas ? J.coroas() : {}; faz(); aviso = !!d.antes && !d.cenas.estante && !d.novos.length && !quero; const vai = quero || D.abreEm(d); if (aviso) { d.cenas.estante = 1; J.grava(d); } parte = vai.parte; if (!quero && !d.novos.length && foi && d.tem.reliquias.length) parte = foi; J.casa.replaceChildren(el); mede(); cena.abre(); marcas(); pinta(0, vai.id); return el;
      },
      fecha() { if (!el) return; foi = parte; cena.fecha(); el.remove(); el = cena = null; }, redesenha() { if (!el) return; const id = ultimo && ultimo.startsWith(parte + ':') ? ultimo.split(':')[1] : null; mede(); cena.pinta(); pinta(0, id); },
      get aberta() { return !!el; }, espia: () => ({ parte, ultimo, aviso, ...(cena ? cena.espia() : {}) }), PARTES: PARTES.map(p => p.id),
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
