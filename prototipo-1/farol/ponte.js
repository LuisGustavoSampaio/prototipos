// A tela da ponte abandonada: olhar as três relíquias, entender o preço, dizer quem sai se os espaços estiverem cheios e só então atravessar.
// Olhar, escolher, trocar de ideia e voltar não mexem na partida. Quem paga e entrega é M.atravessaPonte (mapa/mapa.js), numa conta só.
(function (root) {
  'use strict';
  const M = root.Mapa, A = root.FarolArte;

  // J, o que o jogo empresta:
  //   estado() a partida   relic(id) os dados dela   face(id) o efeito curto da carta: [valor, cor, condição]   raro(id) { nome, cor }   icone(id)   selo(id) a etiqueta da raridade
  //   colore(texto)   nichos() as relíquias da pessoa   exemplo(id, sai) a conta de exemplo   quanto(id, sai) só o resultado dela: { pct, tom, onde }, ou null   bob(cara)   som, vibra, reduz, cores   some() tira as dicas da frente
  //   fundo(quieto) o mapa atrás para de responder   passou(de, id) toca a travessia
  //   paga(id, sai, visto) atravessa e guarda; devolve de onde a pessoa saiu, ou null se nada aconteceu (o preço não é mais o que ela viu, por exemplo)
  //   presente() confere na gravação se a travessia grátis ainda está lá
  root.PonteTela = function (el, J) {
    let aberta = false, sel = null, sai = null, indo = false, trava = 0, toque = ['', 0], visto = null, mudou = false;   // sel: a relíquia que ela está olhando   sai: qual das dela vai embora (só com os espaços cheios)
    const p = () => M.ponte(J.estado()), nome = id => J.relic(id).name, cheia = () => M.cheia(J.estado()), quemSai = () => sai == null ? null : J.estado().relics[sai].id, pecas = n => n + (n === 1 ? ' peça' : ' peças');
    const limpo = t => String(t).replace(/<[^>]*>/g, ''), aspas = t => limpo(t).replace(/"/g, '&quot;');

    // ==================== O que cada um ouve e lê ====================
    // Leitor de tela: a escolha, o efeito, o custo e a consequência, sem depender de cor nem de posição
    // Sem custo, nada aqui fala em perder peças
    const preco = P => P.presente ? 'Primeira travessia grátis, recompensa do Farol.' : P.custo ? 'Custa ' + pecas(P.custo) + ' da próxima fase.' : 'Hoje a ponte está de graça.';
    const sobra = P => P.depois.map(d => P.custo ? d.nome + ': de ' + d.antes + ' para ' + pecas(d.fica) + '.' : d.nome + ': ' + pecas(d.fica) + '.').join(' ');
    const daCarta = (id, P) => nome(id) + ', ' + J.raro(id).nome + '. ' + limpo(J.relic(id).desc) + ' ' + (P.pode ? preco(P) : preco(P).replace('Custa', 'Vai custar') + ' Dá pra escolher quando chegar lá.');
    const doBotao = P => 'Atravessar ' + (P.custo ? '' : 'grátis ') + 'e levar ' + nome(sel) + '. ' + (P.presente ? 'Recompensa do Farol.' : preco(P)) + (quemSai() ? ' ' + nome(quemSai()) + ' sai de vez.' : '');
    function fala(P) {
      if (mudou) return ['triste', 'Ué, a travessia grátis já foi usada! Agora a ponte leva <b>' + pecas(P.custo) + '</b>.'];
      if (!P.pode) return ['lambendo', P.presente ? 'A luz já mostra as três! E a primeira é por conta do <b>Farol</b>.' : 'A luz já mostra as três! Lá na ponte, dá pra levar <b>uma</b>.'];
      if (!sel) return P.presente ? ['feliz', 'A primeira é por conta do <b>Farol</b>! Dá pra levar <b>uma</b>.'] : ['lambendo', 'Olha o que a luz achou! Dá pra levar <b>uma</b>. Olhar é de graça.'];
      if (!cheia()) return ['feliz', '<b>' + nome(sel) + '</b>! ' + (P.presente ? 'Presente do Farol.' : P.custo ? 'Sua, por ' + pecas(P.custo) + '.' : 'É sua, de graça.')]; return sai == null ? ['triste', 'Seus 5 espaços estão cheios. Toque em quem <b>sai</b>.'] : ['lambendo', '<b>' + nome(quemSai()) + '</b> vai embora de vez. Certeza?'];
    }

    // ==================== Pintar ====================
    const carta = (id, P) => { const R = J.relic(id), F = J.face(id); return '<button type="button" class="card' + (R.rarity === 'lendaria' ? ' leg' : '') + (sel === id ? ' sel' : '') + '" data-p="' + id + '" data-raridade="' + R.rarity + '" style="--rc:' + J.raro(id).cor + '" aria-pressed="' + (sel === id) + '" aria-label="' + aspas(daCarta(id, P)) + '"><span class="art">' + J.icone(id) + '</span><span class="nm">' + R.name + '</span><span class="val k' + F[1] + '">' + F[0] + '</span><span class="cond">' + F[2] + '</span></button>'; };
    // Na tela mais baixa a caixa do exemplo não cabe. O resultado dela, sim: quem troca precisa saber se vai render menos
    const selinho = () => { const q = J.quanto(sel, sai); return q ? '<b class="exd mini ' + q.tom + '" role="img" aria-label="No exemplo, ' + aspas(q.onde) + ': ' + q.pct.replace('−', 'menos ').replace('+', 'mais ').replace('%', ' por cento') + '">' + q.pct + '</b>' : ''; };
    const ladoDaTroca = (cls, titulo, id) => { const F = J.face(id); return '<div class="' + cls + '"><small>' + titulo + (id === sel ? selinho() : '') + '</small><span class="art" style="--cx:34px" data-raridade="' + J.relic(id).rarity + '">' + J.icone(id) + '</span><b>' + nome(id) + '</b><p><em class="k' + F[1] + '">' + F[0] + '</em> ' + F[2] + '</p></div>'; };
    // Quantas peças sobram em cada caminho. Fica junto do botão: ninguém confirma sem ver. Com o presente, ele diz o que a pessoa ganhou
    const conta = P => '<div class="preco' + (P.presente ? ' gratis' : '') + '"><p class="soFala">' + preco(P) + (P.custo ? ' Na próxima fase você joga com menos peças. ' : ' Você mantém todas as peças. Na próxima fase: ') + sobra(P) + '</p>' +
      (P.presente ? '<p aria-hidden="true" class="dono"><i class="luzinha"></i>Recompensa do Farol</p><p aria-hidden="true"><i class="luzinha pq"></i><b><span class="lg">Primeira travessia grátis!</span><span class="pq">Grátis!</span></b> <span class="linha">Você mantém todas as peças.</span></p>' : '<p aria-hidden="true">' + (P.custo ? 'A ponte leva <b>' + pecas(P.custo) + '</b>. Na próxima fase:' : 'Hoje a ponte está de graça. Na próxima fase:') + '</p>') +
      '<div aria-hidden="true">' + P.depois.map(d => '<span class="' + d.tipo + (P.custo && d.fica < 10 ? ' pouco' : '') + '">' + d.nome + (P.custo ? '<i>' + d.antes + ' →</i>' : '') + '<em>' + d.fica + '</em></span>').join('') + '</div></div>';
    function barra(P) {
      const troca = P.pode && sel && cheia(), pronto = P.pode && sel && (!troca || sai != null), R = sel && J.relic(sel);
      const meio = !sel ? '<p class="nota">Toque numa relíquia pra ver o que ela faz.</p>' : troca && sai != null ? '<div class="quemSai" role="group" aria-label="' + aspas(nome(quemSai()) + ' sai de vez e ' + nome(sel) + ' entra no lugar') + '">' + ladoDaTroca('perde', 'Sai de vez', quemSai()) + '<i aria-hidden="true">→</i>' + ladoDaTroca('ganha', 'Entra', sel) + '</div>'
        : '<div class="dt"><span class="art" data-raridade="' + R.rarity + '">' + J.icone(sel) + '</span><div><div class="tnr"><b class="tn">' + R.name + '</b>' + J.selo(sel) + (troca ? '' : selinho()) + '</div><p class="dsc">' + J.colore(R.desc) + '</p></div></div>';
      return meio + (sel && (!troca || sai != null) ? J.exemplo(sel, sai) : '') + conta(P) + '<div class="acts"><button type="button" data-a="fecha">Voltar</button>' + (P.pode ? '<button type="button" class="main" data-a="cruza"' + (pronto ? ' aria-label="' + aspas(doBotao(P)) + '"' : ' disabled') + '>' + (!sel ? 'Escolha uma' : !pronto ? 'Escolha quem sai' : troca ? 'Trocar e atravessar' : P.custo ? 'Atravessar' : 'Atravessar grátis') + '</button>' : '') + '</div>';
    }
    // Pintar de novo troca os botões por outros iguais: quem navega pelo teclado ou pelo leitor de tela precisa continuar onde estava
    const marca = e => e && el.contains(e) ? e.dataset.p ? '[data-p="' + e.dataset.p + '"]' : e.dataset.j ? '.minhas [data-j="' + e.dataset.j + '"]' : e.dataset.a ? '[data-a="' + e.dataset.a + '"]' : null : null;
    function pinta() {
      const P = p(); if (!P) return; if (sel && !P.ofertas.includes(sel)) sel = sai = null; if (sai != null && !J.estado().relics[sai]) sai = null; visto = P.custo;   // o que está marcado precisa existir, e só vale o preço que está na tela
      const [cara, texto] = fala(P), foco = marca(document.activeElement), sv = el.querySelector('.sv'), y = sv ? sv.scrollTop : 0, troca = P.pode && !!sel && cheia();
      el.classList.toggle('cheia', cheia()); el.classList.toggle('escolheu', !!sel); el.classList.toggle('trocando', troca);
      el.innerHTML = '<div class="sv"><div class="vista"><canvas aria-hidden="true"></canvas>' + J.bob(cara) + '<div class="say"><span role="status">' + texto + '</span></div></div><h2 class="placa"><i></i><span class="tabua"><b>Ponte abandonada</b><span>Escolha 1 de ' + P.ofertas.length + '</span></span><i></i></h2>' +
        '<section class="shelf" aria-label="Relíquias do outro lado. Escolha uma de ' + P.ofertas.length + '"><div class="cards">' + P.ofertas.map(id => carta(id, P)).join('') + '</div></section>' +
        '<div class="meus"><div class="minhas' + (troca ? ' escolhe' : '') + '" role="group" aria-label="' + (troca ? 'Suas relíquias. Escolha qual sai' : 'Suas relíquias') + '"><p class="cap"><span>Suas relíquias</span><b' + (cheia() ? ' class="cheio"' : '') + '>' + J.estado().relics.length + ' de 5</b>' + (troca ? '<i>toque em quem sai</i>' : '') + '</p><div class="band">' + (J.estado().relics.length ? J.nichos() : '<span class="vazia">A que você pegar fica aqui</span>') + '</div></div></div>' +
        '</div><div class="sbar pick"><div class="in">' + barra(P) + '</div></div>';
      if (troca) el.querySelectorAll('.minhas .rel').forEach((b, j) => { b.classList.toggle('vaiEmbora', j === sai); b.setAttribute('aria-pressed', String(j === sai)); const id = J.estado().relics[j].id, F = J.face(id); b.setAttribute('aria-label', nome(id) + ', ' + F[0] + ' ' + F[2] + '. ' + (j === sai ? 'Vai sair de vez' : 'Tocar escolhe esta pra sair') + ' e dar lugar a ' + nome(sel)); });
      el.querySelector('.sv').scrollTop = y; desenha(P); if (foco) { const b = el.querySelector(foco); if (b) b.focus({ preventScroll: true }); }
    }
    // A vista, em pixels da arte. Com uma relíquia escolhida, as seis tábuas aparecem no lugar: nas cores das peças da pessoa ou, no presente, douradas
    function desenha(P) {
      const v = el.querySelector('.vista'), c = v.querySelector('canvas'), bob = v.querySelector('.bob'), E = 2, L = Math.ceil(v.clientWidth / E), H = Math.ceil(v.clientHeight / E); if (!L || !H) return; c.width = L; c.height = H; const g = c.getContext('2d');
      A.vista((x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x, y, w, h); }, L, H, { x0: Math.round((bob.offsetLeft + bob.offsetWidth) / E) + 5, tabuas: !P.pode || !sel ? null : P.presente ? Array(6).fill(A.OURO) : P.custo ? J.cores() : null });
    }

    // ==================== Abrir, fechar e pagar ====================
    // Por um instante a barra não aceita toque: o dedo que acabou de escolher não pode confirmar sem querer
    function segura(ms) { const b = el.querySelector('.sbar'); if (!b) return; b.classList.add('lock'); clearTimeout(trava); trava = setTimeout(() => { const n = el.querySelector('.sbar'); if (n) n.classList.remove('lock'); }, ms); }
    function abre() {
      J.presente(); if (!p() || aberta) return; aberta = true; sel = sai = null; indo = mudou = false; J.some(); el.className = 'daPonte'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Ponte abandonada'); el.hidden = false; J.fundo(true); pinta(); segura(260); J.som('mBau'); const b = el.querySelector('.card'); if (b) b.focus({ preventScroll: true });
    }
    function some() { aberta = false; el.hidden = true; el.className = ''; for (const a of ['role', 'aria-modal', 'aria-label']) el.removeAttribute(a); el.innerHTML = ''; J.some(); J.fundo(false); }
    function fecha(depois) { if (!aberta || indo === 'fora') return; indo = 'fora'; const f = () => { some(); if (depois) depois(); }; if (J.reduz) return f(); el.classList.add('desce'); setTimeout(f, 200); }
    const volta = () => { J.som('back'); fecha(J.voltou); };
    // Paga, ganha e fica do outro lado numa conta só, já guardada. O segundo toque não acha mais ponte nenhuma pra atravessar
    function cruza() { if (indo || !sel) return; const id = sel, antes = visto, de = J.paga(id, sai, visto); if (!de) { const P = p(); mudou = !!P && P.custo !== antes; J.som('miss'); pinta(); segura(600); return; } indo = true; J.some(); J.som('buy'); J.vibra([20, 40, 30]); fecha(() => J.passou(de, id)); }
    el.addEventListener('click', e => {
      if (!aberta || indo) return; const c = e.target.closest('.card[data-p]'), r = e.target.closest('.rel[data-j]'), b = e.target.closest('button[data-a]');
      if (c || r) { const q = marca(c || r), t = e.timeStamp, dobro = q === toque[0] && t - toque[1] < 320; toque = [q, t]; if (dobro) return e.stopPropagation(); }   // dois toques rápidos na mesma escolhem ela uma vez, em vez de escolher e largar. Vale a hora do dedo, não a de quando o aparelho deu conta dele
      if (c || r) mudou = false;
      if (c) { sel = sel === c.dataset.p ? null : c.dataset.p; sai = null; J.some(); J.som('pick'); pinta(); segura(320); }
      else if (r && p().pode && sel && cheia()) { e.stopPropagation(); J.some(); sai = sai === +r.dataset.j ? null : +r.dataset.j; J.som('pick'); pinta(); segura(320); }   // sem troca em jogo, tocar numa sua só conta o que ela faz: quem mostra é o resto do jogo
      else if (b && !b.disabled && !b.closest('.lock')) b.dataset.a === 'cruza' ? cruza() : volta();
    });
    document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !aberta || indo || J.coberta()) return; e.stopPropagation(); e.preventDefault(); volta(); }, true);
    addEventListener('resize', () => { if (aberta) pinta(); });
    // O preço pode ter mudado com a tela aberta (outra aba usou o presente): mostra o novo, e a pessoa decide de novo
    function confere() { if (!aberta || indo) return; const antes = visto; J.presente(); const P = p(); if (!P) return some(); if (P.custo === antes) return; mudou = P.custo > antes; pinta(); segura(600); }
    return { abre, confere, some() { if (aberta) some(); }, get aberta() { return aberta; } };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
