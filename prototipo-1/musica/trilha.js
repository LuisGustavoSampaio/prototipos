// Trilha provisória. Os cortes já têm volume equilibrado e fim suave.
// Só o tema em uso e a próxima entrada precisam de um reprodutor.
(function (root) {
  'use strict';
  const faixas = {
    menu: 'Vale das Peças', mapa: 'Legend of Zelda Theme · 8 Bit Universe',
    vale: 'Caminhos do Vale', minas: 'Minas do Eco', cidade: 'Toxicity · 8 Bit Universe',
    loja: 'Clint Eastwood · 8 Bit Universe', chefe: 'Boss Theme · Sawsquarenoise',
    final: 'The Final Battle · RedStone128', vitoria: 'O Vale renasceu',
  };
  const temas = {};
  for (const [id, name] of Object.entries(faixas)) temas[id] = { id, name, url: 'musica/' + id + '.mp3?v=1' };
  const intensidade = { menu: .86, mapa: .73, loja: .8, vale: .92, minas: .96, cidade: .91, chefe: .94, final: 1, vitoria: .93 };
  const continua = new Set(['menu', 'mapa', 'loja', 'vale', 'minas', 'cidade']);

  root.MusicaDoVale = function ({ settings, sfx, db, cena, fundo }) {
    const canais = [], posicoes = new Map(), falhou = new Set();
    let minhas = [], indice = 0, versao = 0, onChange = () => {};
    let atual = null, entrando = null, ligada = false, pausa = document.hidden, silencio = false;
    let lugar = 'menu', aguarda = 0, relogio = 0;
    const volume = () => Math.min(1, Math.max(0, Number(settings.musicVol) || 0));
    const muda = () => onChange();
    const mudo = () => !settings.music || !volume() || silencio || lugar === 'derrota' || lugar === 'queda';
    const nivel = () => mudo() ? 0 : volume() * .54 * (minhas.length ? .69 : intensidade[lugar]) * (fundo() ? .57 : 1);

    // Web Audio também controla o volume no iPhone. Os efeitos usam outro ganho.
    function canal() {
      const a = new Audio(), ctx = sfx.ctx();
      a.preload = 'none'; a.playsInline = true;
      let g = null;
      if (ctx && location.protocol !== 'file:') {
        try {
          const ganho = ctx.createGain();
          ganho.gain.value = 0;
          ctx.createMediaElementSource(a).connect(ganho);
          ganho.connect(ctx.destination); g = ganho.gain;
        } catch (_) { /* Sem Web Audio, ainda dá para ouvir pelo próprio elemento. */ }
      }
      if (!g) a.volume = 0;
      const v = { a, g, ctx, faixa: null, alvo: 0, pedido: 0, fim: 0, inicio: 0, de: 0 };
      a.onplaying = () => {
        if (v !== entrando || pausa || mudo()) return;
        const tempo = lugar === 'final' || lugar === 'chefe' || lugar === 'vitoria' ? .85 : 1.35;
        if (atual) rampa(atual, 0, tempo);
        atual = v; entrando = null;
        rampa(v, nivel(), tempo); muda();
      };
      a.onerror = () => {
        if (v !== entrando && v !== atual) return;
        falhou.add(v.faixa);
        if (v === atual) atual = null;
        if (v === entrando) entrando = null;
        para(v); muda();
      };
      return v;
    }

    function rampa(v, alvo, tempo) {
      if (v.alvo === alvo && (alvo !== 0 || v.fim <= performance.now() + tempo * 1000)) return;
      v.alvo = alvo;
      v.inicio = performance.now(); v.fim = v.inicio + tempo * 1000;
      if (!v.g) { v.de = v.a.volume; return; }
      const t = v.ctx.currentTime, valor = v.g.value;
      v.g.cancelScheduledValues(t);
      v.g.setValueAtTime(valor, t);
      v.g.linearRampToValueAtTime(alvo, t + tempo);
    }

    function para(v) {
      if (v.a.currentTime > 0 && (continua.has(v.faixa?.id) || (silencio && v.faixa?.id === 'vitoria'))) {
        if (v.a.duration - v.a.currentTime > 3) posicoes.set(v.faixa.id, v.a.currentTime);
        else posicoes.delete(v.faixa.id);
      }
      v.a.pause();
      if (v.g) { v.g.cancelScheduledValues(0); v.g.value = 0; }
      else v.a.volume = 0;
      v.alvo = v.fim = 0;
      v.pedido++; v.faixa = null; v.a.onloadedmetadata = null;
    }

    function toca(v) {
      const pedido = ++v.pedido;
      // O navegador pode exigir outro gesto após bloquear a tela ou trocar de aba.
      v.a.play()?.catch(() => {
        if (v.pedido !== pedido || v.a.error) return;
        v.bloqueado = true;
      });
    }

    function entra(v, faixa, repetindo) {
      entrando = v; v.faixa = faixa; v.bloqueado = false;
      const ponto = !repetindo && posicoes.get(faixa.id);
      v.a.onloadedmetadata = () => {
        if (ponto && ponto < v.a.duration - 3) v.a.currentTime = ponto;
      };
      v.pronta = true; v.a.src = faixa.url;
      toca(v);
    }

    // A seleção pessoal tem prioridade. Uma faixa inválida não trava o jogo nem gera tentativas sem fim.
    function escolha() {
      for (let i = 0; i < minhas.length; i++) {
        if (!falhou.has(minhas[indice])) return minhas[indice];
        indice = (indice + 1) % minhas.length;
      }
      const t = temas[lugar];
      if (!falhou.has(t)) return t;
      return falhou.has(temas.menu) ? null : temas.menu;
    }

    function atualiza(gesto = false) {
      if (!ligada || pausa) return;
      const agora = performance.now();
      const nova = cena(lugar);
      if (nova !== lugar) {
        // Não interrompe uma música só porque a pessoa atravessou o mapa para ir à loja.
        aguarda = nova === 'mapa' && atual && lugar !== 'menu' ? agora + 1300 : 0;
        lugar = nova;
        if (lugar !== 'vitoria') posicoes.delete('vitoria');
      }
      for (const v of canais) {
        if (!v.faixa) continue;
        if (!v.g && v.fim) {
          const k = Math.min(1, (agora - v.inicio) / (v.fim - v.inicio));
          v.a.volume = v.de + (v.alvo - v.de) * k;
        }
        if (v !== entrando && !v.alvo && agora >= v.fim) {
          if (v === atual) atual = null;
          para(v);
        }
      }
      if (mudo()) {
        if (entrando) { para(entrando); entrando = null; }
        for (const v of canais) if (v.faixa) rampa(v, 0, !settings.music || !volume() ? .12 : .52);
        if (!canais.some(v => v.faixa) && (!settings.music || !volume())) pararRelogio();
        return;
      }
      if (agora < aguarda) return;
      let proxima = escolha();
      const repete = atual && atual.faixa === proxima && (atual.a.ended || atual.a.duration - atual.a.currentTime < 1.65);
      if (repete && minhas.length > 1 && !entrando) {
        indice = (indice + 1) % minhas.length;
        proxima = escolha();
      }
      if (entrando && entrando.faixa !== proxima) { para(entrando); entrando = null; }
      if (atual) rampa(atual, proxima ? nivel() : 0, .33);
      if (gesto) for (const v of [atual, entrando]) {
        if (v && (v.bloqueado || v.a.paused && !v.a.ended)) { v.bloqueado = false; toca(v); }
      }
      if (!proxima || entrando || (atual?.faixa === proxima && !repete)) return;
      // Espera a voz anterior terminar de sair e a nova começar de verdade, mesmo numa rede lenta.
      const livre = canais.find(v => !v.faixa);
      if (livre) entra(livre, proxima, repete);
    }

    function pararRelogio() { clearInterval(relogio); relogio = 0; }
    function acorda(gesto = false) {
      if (!ligada || pausa) return;
      if (!canais.length && settings.music && volume()) canais.push(canal(), canal());
      if (!relogio) relogio = setInterval(atualiza, 80);
      atualiza(gesto);
    }
    // No Safari a permissão de reprodução pode valer só para o elemento tocado.
    // Prepara também o segundo canal no gesto que iniciou a música, com 1 ms de silêncio.
    function preparaTroca() {
      if (!navigator.vendor?.includes('Apple') || !navigator.maxTouchPoints) return;
      const v = canais[1];
      if (!v || v.faixa || v.pronta) return;
      v.a.src = 'data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YRAAAAAAAAAAAAAAAAAAAAAAAAAA';
      v.pronta = true;
      v.a.play()?.catch(() => { v.pronta = false; });
    }
    function start() {
      if (!settings.music || !volume()) return;
      if (!ligada || sfx.ctx()?.state !== 'running') sfx.init();
      ligada = true; acorda(true); preparaTroca();
    }
    function pause() {
      pausa = true; pararRelogio();
      for (const v of canais) { v.pedido++; v.a.pause(); }
    }
    function resume() {
      pausa = false;
      if (ligada && settings.music && volume()) { sfx.init(); acorda(true); }
    }

    async function load() {
      const meuPedido = ++versao, dados = await db.all();
      if (meuPedido !== versao) return;
      for (const t of minhas) { URL.revokeObjectURL(t.url); falhou.delete(t); }
      minhas = dados.map((m, i) => ({ id: 'pessoal-' + i, name: m.name, url: URL.createObjectURL(m.blob) }));
      for (let i = minhas.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [minhas[i], minhas[j]] = [minhas[j], minhas[i]];
      }
      indice = 0;
      atualiza(); muda();
    }
    const now = () => atual?.faixa.name || '';
    const tocando = v => !v.a.paused && !v.a.ended && v.a.readyState >= 2;
    return {
      load, start, pause, resume,
      next() { if (minhas.length) indice = (indice + 1) % minhas.length; start(); },
      setVolume() { if (settings.music && volume()) start(); else atualiza(); muda(); },
      toggle() { if (settings.music) start(); else atualiza(); muda(); },
      silencio(v) { silencio = v; atualiza(); },
      count: () => minhas.length, mine: () => minhas.length, now,
      texto: () => !settings.music || !volume() ? 'Música desligada' : now() ? 'Tocando · ' + now() : 'Trilha do Vale ou suas músicas',
      status: () => ({ tracks: minhas.map(t => t.name), now: now() || null, time: atual?.a.currentTime || 0,
        duration: atual?.a.duration || 0, paused: !atual || atual.a.paused }),
      estado: () => ({ cena: silencio && document.getElementById('renascer') ? 'misterio' : lugar,
        id: atual?.faixa.id || null, tocando: !!atual && tocando(atual), volume: volume(),
        ativas: canais.filter(tocando).length, silencio: !!mudo(), pausada: pausa }),
      set onChange(f) { onChange = f; },
    };
  };
})(window);
