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
  // O índice vem no começo do M4A, para não esperar um grande trecho do MP3 em redes lentas.
  const aac = document.createElement('audio').canPlayType('audio/mp4; codecs="mp4a.40.2"');
  for (const [id, name] of Object.entries(faixas)) {
    const base = 'musica/' + id, mp3 = base + '.mp3?v=1';
    temas[id] = { id, name, url: aac ? base + '.m4a?v=1' : mp3, reserva: aac ? mp3 : null };
  }
  const intensidade = { menu: .86, mapa: .73, loja: .8, vale: .92, minas: .96, cidade: .91, chefe: .94, final: 1, vitoria: .93 };
  const continua = new Set(['menu', 'mapa', 'loja', 'vale', 'minas', 'cidade']);

  root.MusicaDoVale = function ({ settings, sfx, db, cena, fundo }) {
    const canais = [], posicoes = new Map(), falhou = new Set();
    let minhas = [], indice = 0, versao = 0, onChange = () => {};
    let atual = null, entrando = null, ligada = false, pausa = document.hidden, silencio = false;
    let lugar = 'menu', relogio = 0;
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
        if (v === entrando && !pausa && !mudo()) assume(v);
      };
      a.onerror = () => {
        // Há aparelhos que anunciam AAC mas falham ao decodificar. Tenta o MP3 uma vez.
        const arquivo = v.arquivo;
        if (arquivo?.reserva) {
          arquivo.url = arquivo.reserva; arquivo.reserva = null;
          if (v === entrando) { carrega(v, arquivo, v.repetindo); if (!pausa) toca(v); return; }
        } else if (v.faixa) falhou.add(v.faixa);
        if (v !== entrando && v !== atual) return;
        if (v === atual) atual = null;
        if (v === entrando) entrando = null;
        para(v); muda();
      };
      return v;
    }

    function assume(v) {
      // A volta da própria faixa acompanha o final gravado. A troca de tela é bem mais curta.
      const tempo = v.repetindo ? 1.35 : ['final', 'chefe', 'vitoria'].includes(lugar) ? .22 : .32;
      v.repetindo = false;
      if (atual) rampa(atual, 0, tempo);
      atual = v; entrando = null;
      rampa(v, nivel(), tempo); muda();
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

    function carrega(v, faixa, repetindo) {
      const a = v.a, ponto = !repetindo && posicoes.get(faixa.id);
      const posiciona = () => {
        const inicio = ponto && ponto < a.duration - 3 ? ponto : 0;
        if (Math.abs(inicio - a.currentTime) > .04) a.currentTime = inicio;
      };
      // Reutiliza o áudio já carregado sem reiniciar o download nem a busca no arquivo.
      if (v.arquivo !== faixa || a.error) {
        v.arquivo = faixa; a.preload = 'auto'; a.src = faixa.url;
      }
      a.onloadedmetadata = posiciona;
      if (a.readyState >= 1) posiciona();
    }

    // Durante a caminhada ou o placar, prepara só o destino confirmado no canal livre.
    function prepara(id) {
      if (!ligada || pausa || !settings.music || !volume() || minhas.length || navigator.connection?.saveData) return;
      const faixa = temas[id], v = canais.find(c => !c.faixa);
      if (!v || !faixa || falhou.has(faixa) || canais.some(c => c.faixa === faixa)) return;
      carrega(v, faixa, false);
    }

    function entra(v, faixa, repetindo) {
      entrando = v; v.faixa = faixa; v.bloqueado = false; v.repetindo = repetindo;
      v.pronta = true;
      carrega(v, faixa, repetindo);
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
      let proxima = escolha();
      const repete = atual && atual.faixa === proxima && (atual.a.ended || atual.a.duration - atual.a.currentTime < 1.65);
      if (repete && minhas.length > 1 && !entrando) {
        indice = (indice + 1) % minhas.length;
        proxima = escolha();
      }
      if (entrando && entrando.faixa !== proxima) { para(entrando); entrando = null; }
      if (atual && (!proxima || atual.faixa === proxima)) rampa(atual, proxima ? nivel() : 0, .16);
      if (gesto) for (const v of [atual, entrando]) {
        if (v && (v.bloqueado || v.a.paused && !v.a.ended)) { v.bloqueado = false; toca(v); }
      }
      if (!proxima || entrando || (atual?.faixa === proxima && !repete)) return;
      // Voltar logo para a tela anterior inverte a transição. Um terceiro destino
      // libera o canal em saída sem cortar a música que ainda está em primeiro plano.
      const saida = canais.find(v => v.faixa && v !== atual);
      if (saida) {
        if (!repete && saida.faixa === proxima && !saida.a.paused && !saida.a.ended) assume(saida);
        else rampa(saida, 0, .045);
        return;
      }
      const livre = canais.find(v => !v.faixa && v.arquivo === proxima) || canais.find(v => !v.faixa);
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
      if (!v || v.faixa || v.pronta || v.arquivo) return;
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
      load, start, pause, resume, prepara, sincroniza: () => atualiza(),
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
