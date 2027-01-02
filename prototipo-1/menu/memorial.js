// Primeira vitória e lembrança permanente. O filme e a consulta não gravam nem dão prêmios.
(function (root) {
  'use strict';
  const cores = { facil: '#50df99', normal: '#57c5ff', dificil: '#ce94ff', brutal: '#ffca49' };
  const bandeira = (id, ativa) => {
    const c = ativa ? cores[id] : '#485167', l = ativa ? '#fff6cc' : '#8991a4';
    return `<svg viewBox="0 0 23 24" aria-hidden="true" shape-rendering="crispEdges">
      <path fill="#090f24" d="M0 0h23v5h-3v19l-9-4-8 4V5H0z"/>
      <path fill="${ativa ? '#c88340' : '#626477'}" d="M1 1h21v2H1z"/>
      <path fill="${c}" d="M5 3h13v18l-7-3-6 3z"/>
      <path fill="#0b1126" opacity=".25" d="M5 3h13v2H5zm11 2h2v16l-2-1z"/>
      <path fill="${l}" d="${marca(ativa)}"/></svg>`;
  };
  const marca = ativa => ativa ? 'M10 6h3v3h3v3h-3v3h-3v-3H7V9h3z' : 'M9 7h5v4h1v4H8v-4h1zm1 1v3h3V8z';
  function base(id, nome) {
    const el = document.createElement('dialog');
    el.id = id; el.className = 'prDialog'; el.setAttribute('aria-label', nome);
    document.body.appendChild(el);
    return el;
  }
  function removeDialogo(el) { if (el?.open) el.close(); el?.remove(); }
  function cria(J) {
    // O relógio da cena só anda enquanto a página está visível.
    function cena(p, volta, replay = false) {
      const calmo = J.reduz();
      const el = base('renascer', 'O Vale renasceu');
      el.innerHTML = `<div class="prFilme">
        <canvas width="224" height="360" aria-hidden="true"></canvas>
        <section class="prTitulo" hidden><small>✦ &nbsp; ${p.legado ? 'PRAÇA DOS CAMPEÕES' : 'PRIMEIRA VITÓRIA'} &nbsp; ✦</small>
        <h2>O VALE<br><strong>RENASCEU</strong></h2></section>
        <div class="prFalas" aria-live="polite">
          <div class="prFala" hidden>${J.bob()}<div><b>Bob</b><p>Conseguimos! Finalmente temos um lugar pra chamar de lar.</p></div></div>
          <div class="prFala sombra" hidden><div><b>O Carregador</b><p>Faz tanto tempo que ela não toca o chão...</p></div></div>
        </div>
        <div class="prControles"><button type="button" class="prMisterio" hidden>Ver o mistério</button>
        <button type="button" id="pularRenascer">${calmo ? replay ? 'Voltar à praça' : 'Continuar' : 'Pular cena'}<i aria-hidden="true"></i></button></div>
      </div>`;
      const palco = el.firstElementChild, cv = el.querySelector('canvas'), titulo = el.querySelector('.prTitulo');
      const [bob, gigante] = el.querySelectorAll('.prFala'), pular = el.querySelector('#pularRenascer'), misterio = el.querySelector('.prMisterio');
      let raf = 0, t = 0, ultimo = null, fim = false, sombra = false, desenha;
      function fechar(segue = true) {
        if (fim) return;
        fim = true; cancelAnimationFrame(raf);
        document.removeEventListener('visibilitychange', pausa);
        root.removeEventListener('keydown', tecla, true);
        removeDialogo(el); J.silencio(false);
        if (segue) volta();
      }
      function pausa() { ultimo = null; }
      function tecla(e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fechar(); }
      }
      const sons = Array.from({ length: 8 }, (_, i) => [1.3 + .155 * i, 'mAcende', { i }]);
      sons.push([3.13, 'mFeito'], [3.68, 'mAbre'], [4.72, 'mEco'], [9.58, 'mRonco', {}]);
      function mostra(seg) {
        desenha(seg);
        titulo.hidden = seg < 4.72 || seg > 7.75;
        bob.hidden = seg < 3.23 || seg > 7.76;
        gigante.hidden = seg < 8.18;
        // O tema se apaga antes da fala. Vale também para quem abriu o mistério sem animação.
        if (!sombra && seg >= 7.55) { sombra = true; J.silencio(true); }
        if (!calmo) palco.style.opacity = Math.max(0, Math.min(1, seg * 5, (11 - seg) * 3));
      }
      function passo(agora) {
        if (fim) return;
        if (!el.isConnected) return fechar(false);
        if (!document.hidden) {
          if (ultimo != null) t += Math.min(150, agora - ultimo) / 1000;
          ultimo = agora;
          if (t >= 11) return fechar();
          try {
            mostra(t);
            while (sons.length && t >= sons[0][0]) {
              const [, id, a] = sons.shift(); J.som(id, a || {});
              if (id === 'mFeito') J.vibra([18, 30, 16]);
            }
          } catch (e) { console.error(e); return fechar(); }
        }
        raf = requestAnimationFrame(passo);
      }
      el.oncancel = e => { e.preventDefault(); fechar(); };
      pular.onclick = () => fechar();
      misterio.hidden = !calmo;
      misterio.onclick = () => { mostra(10.32); misterio.hidden = true; pular.focus(); };
      try {
        desenha = root.Renascer.cria(cv, p.cores);
        root.addEventListener('keydown', tecla, true);
        document.addEventListener('visibilitychange', pausa);
        el.showModal(); pular.focus({ preventScroll: true });
        if (calmo) { el.classList.add('prCalmo'); mostra(5.62); }
        else { mostra(0); raf = requestAnimationFrame(passo); }
      } catch (e) { console.error(e); fechar(); }
      return () => fechar(false);
    }
    // O painel também é acessível a quem já havia vencido antes da Praça.
    function abre(p, fecharMenu) {
      if (!p || document.getElementById('pracaCampeoes')) return () => {};
      const f = p.primeira, el = base('pracaCampeoes', 'Praça dos Campeões');
      const brasoes = Object.keys(cores).map(id => {
        const tem = p.bandeiras.includes(id);
        return `<div class="prBand" style="--bandeira:${tem ? cores[id] : '#98a4b5'}">${bandeira(id, tem)}<span>${J.diff(id)}</span><span class="prLeitor">${tem ? 'Conquistada' : 'A conquistar'}</span></div>`;
      }).join('');
      const cartas = f?.reliquias.map(id => `<div class="prItem${f.destaque === id ? ' eleita' : ''}"><i>${J.icone(id)}</i><span class="${J.nome(id).split(' ').some(n => n.length > 10) ? 'prLongo' : ''}">${J.nome(id)}</span></div>`).join('') || '';
      const n = Object.keys(p.coroas).length;
      const dados = f ? `<section class="prDados">
        <h3>${p.legado ? 'Primeira vitória registrada' : 'Primeira vitória'}</h3>
        <div class="prPlacar"><div><small>Pontos</small><b>${J.num(f.pontos)}</b></div><div><small>Dificuldade</small><b style="color:${cores[f.diff]}">${J.diff(f.diff)}</b></div>${f.aventuras ? '<div><small>Aventuras</small><b>' + J.num(f.aventuras) + '</b></div>' : ''}</div>
        ${cartas ? '<div class="prItens">' + cartas + '</div>' : '<p>Vitória sem relíquias equipadas.</p>'}
        ${f.destaque ? '<p class="prDestaque"><b>' + J.nome(f.destaque) + '</b> rendeu ' + J.num(f.rendeu) + ' pontos.</p>' : ''}
      </section>` : `<section class="prDados"><h3>Fundador do Vale</h3><p>Você já venceu o Carregador! A praça vai guardar as relíquias e a pontuação da sua próxima vitória.</p></section>`;
      el.innerHTML = `<div class="prPedestal">
        <div class="prHero"><canvas width="224" height="360" aria-hidden="true"></canvas>
          <h2>Praça dos Campeões</h2>
        </div>
        ${dados}
        <section class="prConquistas"><h3>Bandeiras do Vale</h3><div class="prBandeiras">${brasoes}</div>
          <p>${n ? (n === 1 ? '1 relíquia coroada' : n + ' relíquias coroadas') + ' na Coleção.' : 'Vença com uma relíquia para coroá-la.'}</p>
        </section>
        <div class="prBotoes"><button type="button" class="prReplay">Rever a cena</button><button type="button" class="main prFecha">Voltar</button></div>
      </div>`;
      const replay = el.querySelector('.prReplay'), volta = el.querySelector('.prFecha');
      let para = null;
      function sai() { if (para) para(); removeDialogo(el); }
      const fecha = fecharMenu || sai;
      volta.onclick = fecha;
      el.onclick = e => { if (e.target === el) fecha(); };
      el.oncancel = e => { e.preventDefault(); fecha(); };
      replay.onclick = () => {
        J.som('pick');
        para = cena(p, () => { para = null; if (el.isConnected) replay.focus({ preventScroll: true }); }, true);
      };
      el.showModal(); volta.focus({ preventScroll: true });
      root.Renascer.cria(el.querySelector('canvas'), p.cores)(5.62);
      return sai;
    }
    return { cena, abre };
  }
  root.Memorial = { cria, cores };
})(globalThis);
