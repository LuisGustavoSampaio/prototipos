// O Farol: como uma linha limpa vira bloco, quantos blocos a obra pede, o que fica guardado entre as aventuras e quando a luz acende.
// Só dados e contas, sem tela: os desenhos estão em arte.js, as cenas em cenas.js e a gravação em tela.js. Roda igual no navegador e no Node.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, M = node ? require('../mapa/mapa.js') : root.Mapa, B = node ? require('../broches/broches.js') : root.Broches;

  // ==================== Mexa aqui ====================
  // Uma obra por linha. Hoje só existe o Farol, mas cada uma guarda o próprio progresso: quando houver outra, a pessoa pode escolher
  // qual restaurar primeiro (daVez, em vazio) sem mudar nada do que já foi salvo.
  //   andares, porAndar: o tamanho. 8 × 8 = 64 blocos, um tabuleiro inteiro. Vale de 4 a 10 andares; quem já terminou continua com a obra pronta
  //   abre: o que ela liga na partida (S.luz). Os lugares do mapa com `pede: 'luz'` só existem com isso
  //   ruina, obra, nome: como ela se chama sem nenhum bloco, em construção e pronta. O nome de verdade só aparece quando a luz acende
  // O preço da ponte (6 peças) é do lugar dela: `custo`, em mapa/regioes.js. A primeira travessia é de presente: veja O presente, abaixo
  const OBRAS = {
    farol: { ruina: 'Ruína', obra: 'Sua torre', nome: 'Farol do Vale', andares: 8, porAndar: 8, abre: 'luz' },
  };

  // ==================== Uma linha vira um bloco ====================
  // O bloco é uma letra. De 0 a 4 é a cor do jogo; de a até e, a mesma cor em vidro, porque a linha inteira era de uma cor só.
  // Vale a cor que mais aparece na linha. No empate, a da peça que fechou
  const LETRAS = '01234abcde', corDe = ch => LETRAS.indexOf(ch) % 5, deVidro = ch => LETRAS.indexOf(ch) > 4;
  function blocosDe(ev) {
    let s = '';
    ((ev && ev.steps) || []).forEach((st, k) => {
      const n = Math.round(Math.sqrt(st.before.length)), postas = new Set(k ? [] : ev.placed);   // numa cadeia, quem fechou foi a queda
      const passa = casas => { const q = [0, 0, 0, 0, 0]; for (const c of casas) if (st.before[c] >= 0 && st.before[c] < 5) q[st.before[c]]++; const mais = Math.max(...q), empate = [0, 1, 2, 3, 4].filter(c => q[c] === mais), cor = empate.includes(ev.color) && casas.some(c => postas.has(c)) ? ev.color : empate[0]; s += LETRAS[cor + (mais === casas.length ? 5 : 0)]; };
      for (const r of st.rows) passa(Array.from({ length: n }, (_, i) => r * n + i)); for (const c of st.cols) passa(Array.from({ length: n }, (_, i) => i * n + c));
    });
    return s;
  }

  // ==================== O que fica guardado ====================
  // blocos: os que já são da obra, na ordem em que vieram
  // partes: de que aventura veio cada pedaço: { m: a marca dela, n: quantas linhas dela já foram contadas, b: quantos blocos entraram, v: 1 se ela foi vencida }
  // vistos: quantos já apareceram no mapa. O resto está esperando a próxima aventura começar pra chegar voando
  // fim: a obra acabou: { broche, andares }   luz: a cena em que ela acende já passou
  // usou: a aventura que gastou o presente da obra (a marca dela). '' = ninguém gastou ainda
  const nada = () => ({ blocos: '', partes: [], vistos: 0, fim: null, luz: false, usou: '' }), vazio = () => ({ v: 1, daVez: 'farol', obras: { farol: nada() } });
  const obraDe = d => d.obras[d.daVez], regra = d => OBRAS[d.daVez], total = d => regra(d).andares * regra(d).porAndar;
  // O que veio do navegador pode estar velho ou estragado: só passa o que faz sentido hoje
  function arruma(d) {
    const o = vazio(), inteiro = v => Math.max(0, Math.floor(+v) || 0); if (!d || typeof d !== 'object' || !d.obras) return o;
    for (const id in OBRAS) {
      const g = d.obras[id], x = o.obras[id] = nada(); if (!g || typeof g !== 'object') continue;
      x.blocos = [...String(g.blocos || '')].filter(ch => LETRAS.includes(ch)).join(''); x.partes = (Array.isArray(g.partes) ? g.partes : []).filter(p => p && p.m && typeof p.m === 'string').map(p => ({ m: p.m, n: inteiro(p.n), b: inteiro(p.b), v: p.v ? 1 : 0 }));
      const cheia = OBRAS[id].andares * OBRAS[id].porAndar; x.fim = g.fim && typeof g.fim === 'object' ? { broche: String(g.fim.broche || ''), andares: inteiro(g.fim.andares) || OBRAS[id].andares } : x.blocos.length >= cheia ? { broche: '', andares: OBRAS[id].andares } : null;
      x.vistos = Math.min(inteiro(g.vistos), x.blocos.length); x.luz = !!g.luz && !!x.fim; x.usou = typeof g.usou === 'string' ? g.usou : '';
    }
    if (OBRAS[d.daVez]) o.daVez = d.daVez; return o;
  }

  // ==================== Contar ====================
  // Cada aventura leva nela as linhas que limpou (S.obra), e a obra lembra quantas dessas já contou. Assim a conta pode ser refeita à vontade:
  // recarregar a página, abrir duas abas ou voltar pra uma partida guardada um pouco antes não perde nem repete bloco nenhum.
  // Devolve quantos blocos entraram agora
  function credita(d, S) {
    const o = obraDe(d), linhas = S.obra || ''; if (!linhas || o.fim) return 0;
    const m = B.marca(S); let p = o.partes.find(x => x.m === m); if (!p) o.partes.push(p = { m, n: 0, b: 0, v: 0 }); if (linhas.length <= p.n) return 0;
    const novos = linhas.slice(p.n).slice(0, total(d) - o.blocos.length); p.n = linhas.length; p.b += novos.length; o.blocos += novos;
    if (o.blocos.length >= total(d)) o.fim = { broche: S.broche || '', andares: regra(d).andares };
    return novos.length;
  }
  // Depois de cada jogada. As linhas entram na partida e na obra no mesmo instante, antes de qualquer animação
  function jogada(d, S, ev) { const b = blocosDe(ev); if (b) S.obra = (S.obra || '') + b; return credita(d, S); }
  // A aventura acabou. Vencida, os andares que ela fechou ganham o friso dourado
  function termina(d, S) { const n = credita(d, S), p = obraDe(d).partes.find(x => x.m === S.marca); if (p && S.status === 'victory') p.v = 1; return n; }
  // Uma aventura começou: se a obra está pronta, ela liga o que tem pra ligar. Vale até o fim dela, haja o que houver com a obra
  function comeca(d, S) { if (obraDe(d).fim) S[regra(d).abre] = 1; return presenteia(d, S); }

  // ==================== O presente ====================
  // Quem ergue o Farol atravessa a ponte uma vez sem pagar. É do salvamento, não da aventura: espera o quanto for preciso, e só atravessar gasta.
  // Olhar as três, escolher a loja, perder no caminho, recarregar ou rever a luz, não. Quem terminou a torre antes de isto existir também tem.
  // dePresente: esta aventura atravessou com ele. Até atravessar, a aventura que está anotada em `usou` continua dona do presente: se a cópia dela
  // que ficou guardada for de um instante antes, a pessoa não perde o que ganhou. E é uma relíquia só, porque a cópia também não tem a outra
  const dePresente = S => !!S && !!S.mapa && [S.mapa, ...(S.mapa.antes || [])].some(m => Object.values(m.premios || {}).some(p => p && p.presente));
  const temPresente = (d, S) => { const o = obraDe(d); return !!o.fim && (!o.usou || (!!S && o.usou === S.marca && !dePresente(S))); };
  // Põe na aventura (S.presente) o que a obra guarda agora. É por aí que a ponte sabe o preço (mapa/mapa.js)
  function presenteia(d, S) { if (S[regra(d).abre] && temPresente(d, S)) S.presente = 1; else delete S.presente; return S; }
  // A aventura atravessou de presente? Então ele está gasto, pra sempre. Pode ser refeito à vontade: a partida guarda como atravessou, e se a
  // página fechar entre a gravação dela e a da torre, a conta se acerta quando abrir. Devolve true se mudou alguma coisa
  function risca(d, S) { const o = obraDe(d); if (!dePresente(S) || o.usou) return false; o.usou = B.marca(S); return true; }

  // ==================== Mostrar ====================
  // O que ainda não passou no mapa. de, ate: os blocos que vão chegar. luz: é a hora de ela acender
  const pendente = d => { const o = obraDe(d); return { de: o.vistos, ate: o.blocos.length, luz: !!o.fim && !o.luz }; };
  const chegaram = d => { const o = obraDe(d), mudou = o.vistos !== o.blocos.length; o.vistos = o.blocos.length; return mudou; }, acendeu = d => { const o = obraDe(d), mudou = !!o.fim && !o.luz; if (mudou) o.luz = true; return mudou; };
  const acesa = d => obraDe(d).luz;
  // Em que andar o friso é dourado: o último bloco dele veio de uma aventura vencida
  function ouro(d) { const o = obraDe(d), q = regra(d).porAndar, l = []; let i = 0; for (const p of o.partes) { const ate = i + p.b; if (p.v) for (let k = Math.ceil((i + 1) / q); k * q <= ate; k++) l.push(k - 1); i = ate; } return l; }
  // Tudo que o desenho precisa saber. n: quantos blocos mostrar
  function desenho(d, n = obraDe(d).vistos) {
    const o = obraDe(d), conta = [0, 0, 0, 0, 0]; for (const ch of o.blocos) conta[corDe(ch)]++;
    return { blocos: o.blocos.slice(0, n), andares: o.fim ? o.fim.andares : regra(d).andares, porAndar: regra(d).porAndar, ouro: ouro(d), pronta: !!o.fim && n >= o.blocos.length, broche: o.fim ? o.fim.broche : '', cor: conta.indexOf(Math.max(...conta)), acesa: o.luz };
  }
  const blocos = n => n + (n === 1 ? ' bloco' : ' blocos');
  // A frase do fim da aventura: o que ela deu, bem ou mal, e onde a obra está agora. null = nada a dizer.
  // tom: 'conta' é a de sempre, 'quase' quando falta um andar ou menos, 'pronta' quando a última linha foi desta aventura, e 'presente' depois
  // disso, enquanto a travessia grátis não foi usada: é o que espera a pessoa na próxima.
  // Só ela diz que algo mudou, e não diz o quê: quem quiser saber começa outra aventura
  function frase(d, S) {
    const o = obraDe(d), p = S && o.partes.find(x => x.m === S.marca); if (!p || !p.b) return S && S[regra(d).abre] && o.luz && temPresente(d, S) ? { n: 0, tom: 'presente', texto: 'Sua travessia grátis te espera!' } : null; const t = total(d), foi = Math.min(o.blocos.length, t), falta = t - foi, tom = o.fim ? 'pronta' : falta <= regra(d).porAndar ? 'quase' : 'conta';
    const f = { n: p.b, antes: foi - p.b, foi, total: t, falta, tom, linhas: (S.obra || '').slice(0, p.b), ganho: '+' + blocos(p.b), fim: tom === 'pronta' ? 'Torre pronta! Algo mudou no Vale...' : falta === 1 ? 'Falta só 1!' : 'Faltam só ' + falta + '!' };
    f.texto = tom === 'pronta' ? f.fim : f.ganho + ' · ' + (tom === 'quase' ? f.fim : 'Torre ' + foi + '/' + t); return f;
  }
  // O que o painel do mapa conta quando alguém toca nela. S: a aventura de agora, que pode ter blocos a caminho
  function placa(d, S) {
    const o = obraDe(d), r = regra(d), n = Math.min(o.vistos, total(d)), vem = o.blocos.length - o.vistos; if (o.luz) return { nome: r.nome, texto: temPresente(d, S) ? (S && M.ponte(S) ? 'A <b>primeira travessia</b> da ponte é por conta dele.' : 'Sua travessia grátis te espera na próxima aventura.') : S && S[r.abre] ? 'A luz dele alcança a ponte do segundo rio.' : 'A luz dele não se apaga mais.' };
    const depois = vem > 0 ? ' ' + (vem === 1 ? 'Mais 1 chega' : 'Mais ' + vem + ' chegam') + ' na próxima aventura.' : '';
    return n ? { nome: r.obra, texto: '<b>' + n + ' de ' + blocos(total(d)) + '</b>.' + (depois || ' Cada linha limpa vira um, mesmo quando você perde.') } : { nome: r.ruina, texto: 'Alguém começou uma torre aqui e parou.' + (depois || ' Cada linha que você limpa vira um bloco pra ela.') };
  }

  // ==================== Laboratório ====================
  // Uma obra de mentira com n blocos, sempre a mesma pro mesmo número, com cores e vidros na quantidade que as partidas costumam dar.
  // vistos: quantos já chegaram (o resto chega voando)   broche: com qual ela acabou   luz: a cena já passou   usou: o presente já foi gasto
  function amostra(n, o = {}) {
    const d = vazio(), x = obraDe(d); let s = 20261229; const sorte = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < n; i++) { const c = Math.floor(sorte() * 4); x.blocos += LETRAS[c + (sorte() < .06 ? 5 : 0)]; }
    for (let i = 0, k = 0; i < n; k++) { const b = Math.min(n - i, [14, 6, 23, 11][k % 4]); x.partes.push({ m: 'amostra' + k, n: b, b, v: k % 4 === 2 ? 1 : 0 }); i += b; }
    if (n >= total(d)) x.fim = { broche: o.broche || '', andares: regra(d).andares }; x.vistos = Math.min(n, o.vistos == null ? n : o.vistos); x.luz = !!o.luz && !!x.fim; if (o.usou && x.fim) x.usou = 'amostra'; return d;
  }

  const Farol = { OBRAS, LETRAS, corDe, deVidro, blocosDe, vazio, arruma, obraDe, total, credita, jogada, termina, comeca, dePresente, temPresente, presenteia, risca, pendente, chegaram, acendeu, acesa, ouro, desenho, frase, placa, amostra, vale: B.vale };
  if (node) module.exports = Farol; else root.Farol = Farol;
})(typeof globalThis !== 'undefined' ? globalThis : this);
