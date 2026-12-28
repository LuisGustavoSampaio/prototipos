  // ==================== Página de testes da loja ====================
  // Não faz parte do jogo: o montar.py cola este trecho no fim do script pra gerar a página em que dá pra trocar de arrumação.
  {
    const MODOS = [
      { nome: 'Separadas', curto: 'Separadas', diz: 'Relíquias numa fileira, mochila em outra.' },
      { nome: 'Um bloco só', curto: 'Um bloco', diz: 'Tudo na mesma caixa, até os itens à venda.' },
      { nome: 'Faixa única', curto: 'Faixa', diz: 'Relíquias e mochila numa faixa. À venda, tudo embaixo.' },
      { nome: 'Sua ideia', curto: 'Sua ideia', diz: 'O bloco só com o que é seu. Os itens à venda ficam embaixo dele.', selo: 'nova' },
      { nome: 'Sua ideia, mais baixa', curto: 'Baixa', diz: 'Moedas ao lado da mochila, e o Atualizar também sai do bloco.', selo: 'minha sugestão' },
    ];
    const R = (id, pts, x) => ({ id, x: x || 0, pts });
    const ESTADOS = [
      { nome: 'Pouca coisa', nivel: 0, fase: 0, moedas: 6, reliquias: [R('prumo', 640)], itens: [], usos: [], loja: ['rubi', 'domino', 'juros'] },
      { nome: 'No meio', nivel: 1, fase: 0, moedas: 14, reliquias: [R('prumo', 2480), R('domino', 1960, 4), R('avarento', 1120)], itens: ['molde'], usos: [2], loja: ['colecionador', 'rubi', 'ultima'] },
      { nome: 'Tudo cheio', nivel: 2, fase: 0, moedas: 21, reliquias: [R('prumo', 6240), R('domino', 9310, 7), R('avarento', 4400), R('rubi', 12750), R('arcoiris', 21060)], itens: ['molde', 'balde'], usos: [2, 3], loja: ['colecionador', 'pedreiro', 'ultima'] },
    ];
    let estado = 1;
    settings.music = false; settings.tips = false; guarda = () => {};   // o teste não guarda partida nem toca música

    function abreLoja() {
      const E0 = ESTADOS[estado], N = C.newRun({ seed: 20 + estado, colorsOn: true, numColors: 4 });
      Object.assign(N, { level: E0.nivel, phase: E0.fase, coins: E0.moedas, relics: JSON.parse(JSON.stringify(E0.reliquias)), items: E0.itens.slice(), uses: E0.usos.slice(), status: 'shop', lastReward: { base: 3, leftover: 3, interest: 0, total: 6 } });
      N.shop = { items: E0.loja.slice(), ups: ['deitada', 'cruz'], rerolls: 0 };
      closeCoach(); hideTip(); closeModal(); zeraItens(); document.querySelectorAll('#sumv,#vicv').forEach(x => x.remove());
      S = N; shopKey = null; shopSel = null; shopMsg = null; E.shopv.innerHTML = ''; E.shopv.classList.remove('prep');
      renderAll(true); showState();
    }
    function troca(v) {
      if (v === LOJA && !E.shopv.hidden) return;
      LOJA = v; Sfx.play('pick'); hideTip();
      if (S.status === 'shop' && !E.shopv.hidden) showShop(); else abreLoja();
      if (!reduce) E.shopv.querySelector('.sv').animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 160 });
      pinta();
    }

    const css = document.createElement('style');
    css.textContent = `
#lab{position:fixed;z-index:70;font:18px/1.2 var(--font);color:var(--ink);user-select:none}
#lab button{min-height:0;margin:0;padding:0;font:400 18px/1.1 var(--font);color:var(--ink);text-align:left}
#lab .n{display:grid;place-items:center;flex:none;width:30px;height:30px;font-size:22px;color:#0a1e20;background:#7f9a98;border:2px solid var(--line)}
#lab [aria-pressed=true] .n{background:var(--chips)}
#lab .voto{font-size:15px;padding:0 5px 1px;white-space:nowrap;color:#052019;background:#7df0c2;border:2px solid var(--line)}
@media(min-width:1140px){
  #lab{left:max(16px,calc(50vw - 280px - 350px));top:10px;width:316px;max-height:calc(100vh - 20px);overflow:auto;padding:3px;display:grid;gap:9px}
  #lab h1{margin:0;font:400 34px/1 var(--font);color:var(--chips);text-shadow:0 3px 0 var(--line)}
  #lab p{margin:0;color:var(--mute)}
  #lab h2{margin:6px 0 -4px;font:400 19px/1 var(--font);color:var(--mute)}
  #lab .modos{display:grid;gap:7px}
  #lab .modos button{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 10px;align-items:center;padding:6px 8px 8px;background:var(--panel)}
  #lab .modos button[aria-pressed=true]{outline:3px solid var(--chips);outline-offset:0;background:#1d4046}
  #lab .modos b{display:flex;align-items:center;gap:8px;font:400 23px/1 var(--font)}
  #lab .modos small{grid-column:2;font-size:16px;line-height:1.15;color:var(--mute)}
  #lab .estados{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
  #lab .estados button{padding:9px 2px 11px;text-align:center;font-size:17px}
  #lab .estados [aria-pressed=true]{background:var(--chips);color:#2a1d00}
  #lab .curto,#lab .cicla{display:none}
}
@media(max-width:1139px){
  #lab{left:0;right:0;top:0;height:46px;display:flex;gap:5px;justify-content:center;padding:4px 6px 6px;background:#081719;border-bottom:3px solid var(--line)}
  #lab h1,#lab h2,#lab p,#lab small,#lab .voto,#lab .longo,#lab .estados{display:none}
  #lab .modos{flex:1 1 auto;max-width:470px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
  #lab button{height:35px;padding:0 1px;text-align:center;font-size:15px;white-space:nowrap}
  #lab .modos .n{display:block;width:auto;height:auto;font-size:18px;line-height:15px;color:inherit;background:none!important;border:0}
  #lab .modos b{display:block;font-weight:400;font-size:clamp(11px,3.35vw,13px);line-height:12px}
  #lab [aria-pressed=true]{background:var(--chips);color:#2a1d00}
  #lab .cicla{flex:none;width:72px;background:#143034;color:var(--mute)}
  #shopv{top:46px}
  #app{padding-top:54px!important}
}`;
    document.head.appendChild(css);
    const lab = document.createElement('aside'); lab.id = 'lab'; lab.setAttribute('aria-label', 'Testes da loja');
    lab.innerHTML = '<h1>Qual loja fica melhor?</h1><p>Clique pra trocar na hora. Dá pra comprar, vender e jogar a fase.</p><div class="modos">' + MODOS.map((m, i) => '<button type="button" data-v="' + (i + 1) + '"><span class="n">' + (i + 1) + '</span><b><span class="longo">' + m.nome + '</span><span class="curto">' + m.curto + '</span>' + '</b><small>' + (m.selo ? '<span class="voto">' + m.selo + '</span> ' : '') + m.diz + '</small></button>').join('') + '</div>' +
      '<h2>Quanta coisa você já tem</h2><div class="estados">' + ESTADOS.map((x, i) => '<button type="button" data-e="' + i + '">' + x.nome + '</button>').join('') + '</div><p>As teclas de 1 a 5 também trocam.</p><button type="button" class="cicla" data-e="cicla"></button>';
    document.body.appendChild(lab);
    function pinta() {
      lab.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === LOJA));
      lab.querySelectorAll('.estados button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.e === estado));
      lab.querySelector('.cicla').textContent = ESTADOS[estado].nome;
    }
    lab.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; Sfx.init();
      if (b.dataset.v) return troca(+b.dataset.v);
      estado = b.dataset.e === 'cicla' ? (estado + 1) % ESTADOS.length : +b.dataset.e; Sfx.play('pick'); abreLoja(); pinta();
    });
    document.addEventListener('keydown', e => { if (/^[1-5]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) troca(+e.key); });
    const h = +location.hash.slice(1); LOJA = h >= 1 && h <= MODOS.length ? h : 4;   // abre na opção nova
    abreLoja(); pinta();
  }
