// ---------- A semana de trabalho: segunda a sexta no mesmo andar. Na sexta o Fred avalia: passou, é promovido e sobe 40 andares. Não bateu a meta, é demitido e volta com uma linha no currículo ----------
const Dias = (() => {
  const { liso, entre } = Px, { CARGOS, DIAS, LINHAS } = Curriculo, CHAVE = 'apenas-empilhe', AQUI = CARGOS[0], ACIMA = CARGOS[1], calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // o que o Fred diz no começo de cada dia; quem já foi demitido ouve outra coisa na segunda
  const FRED = ['Agora é sem ajuda.', 'A meta sobe todo dia.', 'Metade da semana. Continue.', 'Amanhã é a sua avaliação.', 'Hoje eu fico olhando.'], DE_VOLTA = 'De volta. A meta não mudou.';

  // ---- o que fica guardado no aparelho
  // voltas: quantas noites ele já viu com o caminho inteiro (quem jogou antes de o caminho existir vê uma vez)
  let ficha = { treino: false, linhas: [], demissoes: 0, recorde: 0, voltas: 0, manhas: 0 };
  try { const v = JSON.parse(localStorage.getItem(CHAVE)); if (v) ficha = { treino: !!v.treino, linhas: (v.linhas || []).filter((x, i, a) => LINHAS[x] && a.indexOf(x) === i), demissoes: v.demissoes | 0, recorde: v.recorde >= ACIMA.andar ? v.recorde | 0 : 0, voltas: Math.min(4, v.voltas | 0), manhas: Math.min(4, v.manhas | 0) }; } catch (e) {}
  const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify(ficha)); } catch (e) {} };

  // ---- uma cena de cada vez: { dura, depois, pinta(g, u, vida), falas, sons, ar, pula, passa }
  let M = null, cena = null, u = 0, agora = 0, ativo = false, n = 0, titulo = '', passou = -1;
  const vai = c => { cena = c; u = 0; titulo = c.titulo || ''; if (c.entra) c.entra(); }, cortina = (g, u, dura) => Elevador.portas(g, Math.min(liso(0, .32, u), 1 - liso(dura - .30, dura - .02, u)));
  function quadro(g, dt, vida) { agora += dt; const a = u, c = cena; u += dt; if (c.sons) for (const [s, f] of c.sons) if (a < s && u >= s) f(); M.Som.ar(...(c.ar ? c.ar(u) : [0, .05])); c.pinta(g, u, vida); if (c.dura && u >= c.dura && c === cena) c.depois(); }

  // ---- o elevador anda do andar de onde até o andar para
  function elevador(de, para, q, depois) {
    const { Som } = M, lado = Math.sign(para - de), sai = calmo ? .5 : .6, longe = Math.abs(para - de), chega = sai + (calmo ? .3 : Math.min(2.7, .55 + longe * .40)), dura = chega + (calmo ? .8 : .95), sons = [[.01, Som.porta], [sai, () => Som.motor(chega - sai)], [chega, Som.chega], [dura - .30, Som.porta]], onde = u => entre(de, para, liso(sai, chega, u)); for (let k = 1, passos = Math.min(20, longe); k < passos; k++) sons.push([entre(sai, chega, k / passos), () => Som.degrau(longe > 5 ? k : 0)]);
    vai({ dura, depois, toque: true, titulo: q.titulo, sons, ar: u => [0, u > sai && u < chega ? .10 : .05], pinta(g, u, vida) {
      const a = calmo ? (u < chega ? de : para) : onde(u), anda = !calmo && u > sai && u < chega, tranco = !calmo && ((u >= sai && u < sai + .10) || (u >= chega && u < chega + .10)) ? (u < chega ? lado : -lado) : 0;
      Elevador.pinta(g, { andar: a, destino: para, subindo: anda ? lado : 0, caixa: q.caixa, cara: q.cara || (u > chega + .1 && lado > 0 ? 'feliz' : u % 2.3 > 2.2 ? 'piscando' : 'normal'), vida, pulo: tranco }); cortina(g, u, dura);
    } });
  }
  // a porta abre no andar dele e a câmera entra no monitor
  function mesa() { vai({ toque: true, dura: calmo ? .7 : 1.75, depois: joga, sons: calmo ? [] : [[.55, M.Som.sobe]], pinta(g, u, vida) { Fred.visita(g, vida, { zoom: calmo ? 0 : Math.max(0, (u - .50) / 1.22), tela: 'marca' }); Elevador.portas(g, liso(0, .32, u)); } }); }

  // ---- o dia em si, no monitor
  function joga() {
    let feito = ''; const d = DIAS[n], esta = { monitor: true, ar: () => [0, .025], pinta(g) { const k = g.canvas.width + 'x' + g.canvas.height; if (feito !== k) { feito = k; Treino.fundo(g); } } }; vai(esta); M.monitor(true);
    Treino.quando(J => { if (cena !== esta) return; J.ouve({ acertou: d.avaliacao ? promove : descanso, perdeu: demite }); J.dia({ n, nome: d.nome, meta: d.meta, pecas: d.pecas, avaliacao: !!d.avaliacao, linhas: ficha.linhas, fala: n === 0 && ficha.demissoes ? DE_VOLTA : FRED[n], rosto: M.rosto }); M.foca(); });
  }
  const recua = (u, t = .85) => calmo ? 0 : 1 - liso(0, t, u) * .999;   // a câmera sai de dentro do monitor
  // ---- fim do expediente: a volta pra casa inteira (volta.js) e a noite, que é diferente a cada dia. Os resultados do dia sobem no final
  // com a cena ainda viva por trás: quem quer aprecia, quem tem pressa segue. Um toque passa pro próximo plano e o botão vai direto pros resultados
  // noite que ele já viu passa mais rápido: a luz apaga, ele já está em casa e o cartão sobe antes
  const MOSTRA = [2.9, 2.9, 2.65, 3.0]; let total = { pontos: 0, melhor: 0, combo: 0 };
  const soma = r => { total = { pontos: total.pontos + r.pontos, melhor: Math.max(total.melhor, r.melhor), combo: Math.max(total.combo, r.combo) }; };
  function descanso(r) {
    const noite = n, d = DIAS[n], { Som } = M, viu = ficha.voltas > noite, V = viu ? null : Volta.planos(noite, Som), casa = viu ? (calmo ? .1 : 1.0) : V.dura, mostra = casa + (calmo ? .5 : MOSTRA[noite] - (viu ? .9 : 0)); let aberto = -1; soma(r); if (!viu) { ficha.voltas = noite + 1; guarda(); } M.monitor(false);
    const cartao = () => M.resultado({ titulo: d.nome + ' completa!', dia: noite, pontos: r.pontos, linhas: [['Pontos', r.pontos, ' / ' + r.meta], ['Maior jogada', r.melhor], ['Maior combo', '×' + r.combo], ['Peças que sobraram', r.sobra]], botao: 'Ir trabalhar' }, () => amanhece(noite, cenaK(), viu));
    vai({ toque: true, pula() { u = mostra; }, passa() { u = u < casa ? (V ? V.em(u).ate : casa) : mostra; }, pulaAte: mostra, falas: V && V.falas, ar: u => u >= casa ? [0, .01] : V ? V.em(u).ar : [0, .05], sons: [...(V ? V.sons : calmo ? [] : [[.72, Som.chave]]), ...(calmo ? [] : Casa.sons(noite, Som).map(([t, f]) => [casa + t, f]))], pinta(g, u, vida) {
      if (u < casa) { if (V) { const p = V.em(u); p.pinta(g, noite, u - p.de, vida); if (u > 1) Volta.aquece(noite); } else Fred.visita(g, vida, { zoom: recua(u, .50), hora: 1, cara: u > .30 ? 'feliz' : undefined, tela: 'hora', escuro: u > .72 }); return; }
      if (u >= mostra && aberto < 0) { aberto = u; cartao(); }
      if (aberto >= 0 && u > aberto + .5) Rua.aquece(true); Casa.noite(g, noite, calmo ? 2.6 : u - casa, vida, { cartao: { q: aberto < 0 ? 0 : liso(0, .38, u - aberto), px: M.alturaDoCartao() } });
    } }); const minha = cena, cenaK = () => (cena === minha ? u - casa : 3);
  }
  // ---- a manhã: acorda, pega o fretado da firma e chega. Cada manhã nasce da noite anterior. Um toque vai direto pro jogo
  function amanhece(noite, k0, viu) {
    const { Som } = M, dura = calmo || viu ? .6 : 1.0; n = noite + 1;
    vai({ toque: true, pula: joga, dura, depois: () => fretado(noite), sons: [[.05, noite % 3 === 0 ? Som.alarme : Som.passarinho]], ar: () => [0, .01], pinta(g, u, vida) { Casa.noite(g, noite, k0 + u, vida, { manha: u, cartao: { q: calmo ? 0 : 1 - liso(0, .32, u), px: M.alturaDoCartao() } }); } });
  }
  function fretado(noite) {
    const { Som } = M, viu = ficha.manhas > noite; if (!viu) { ficha.manhas = noite + 1; guarda(); } const ini = calmo || viu ? Rua.ATALHO[noite] : 0, dura = Rua.MANHA[noite] - ini;
    vai({ toque: true, pula: joga, titulo: DIAS[n].nome, onde: 'teto', de: .12, ate: dura - .38, dura, depois: chega, ar: () => [.03, 0], sons: calmo ? [] : [...Rua.sonsDaManha(noite, Som).filter(([t]) => t >= ini).map(([t, f]) => [t - ini + .01, f]), [dura - .30, Som.porta]], pinta(g, u, vida) { Rua.manha(g, noite, calmo ? Rua.FIXA[noite] : ini + u, vida); Elevador.portas(g, 1 - liso(dura - .28, dura - .02, u)); } });
  }
  // a porta do elevador abre no andar dele. Na sexta o Fred já está do lado da mesa
  function chega() {
    const { Som } = M, sexta = !!DIAS[n].avaliacao, entra = sexta ? 2.2 : .40; vai({ toque: !sexta, pula: joga, dura: entra + (calmo ? .2 : .98), depois: joga, sons: calmo ? [] : [[entra + .03, Som.sobe]], falas: sexta ? [[.55, entra + .15, 'Hoje é a sua avaliação.', 'Fred']] : null, pinta(g, u, vida) {
      const k = u - .55; Fred.visita(g, vida, { zoom: calmo ? 0 : Math.max(0, (u - entra) / .94), olha: sexta && u < entra ? -1 : 0, tela: 'marca', fred: sexta ? { boca: k > 0 && k < .8 && Math.floor(u * 9) % 2 ? 1 : 0, olha: 1, testa: k > 0 ? 1 : 0, pisca: u % 2.7 < .13 } : null }); Elevador.portas(g, liso(0, .30, u)); } });
  }

  // ---- passou na avaliação: o Fred aprova, vem o crachá novo e o elevador sobe 40 andares
  function promove(r) {
    soma(r); ficha.recorde = Math.max(ficha.recorde, ACIMA.andar); guarda(); M.monitor(false);
    vai({ dura: 4.3, depois: cracha, falas: [[1.0, 4.2, 'Aprovado. Agora você é ' + ACIMA.nome + '.', 'Fred']], pinta(g, u, vida) { if (u > 2.4) Sala40.aquece(); const k = liso(1.0, 1.25, u); Fred.visita(g, vida, { zoom: recua(u), cara: u > 1.6 ? 'feliz' : undefined, olha: -1, tela: 'marca', fred: { boca: u > 1.0 && u < 2.15 && Math.floor(u * 9) % 2 ? 1 : 0, olha: 1, pisca: (u + .6) % 2.9 < .13, mao: [54, Math.round(entre(52, 30, k))], dedo: k > .6 ? 'joinha' : undefined } }); } });
  }
  function cracha() { vai({ toque: true, dura: 2.9, depois: () => elevador(AQUI.andar, ACIMA.andar, { titulo: ACIMA.nome }, termina), sons: [[.33, M.Som.prende], [1.05, M.Som.brilho], [2.6, M.Som.porta]], pinta(g, u) { Contrato.cracha(g, calmo ? 2 : u, ACIMA.nome.toUpperCase(), String(ACIMA.andar)); if (u > 1.7) Sala40.aquece(); Elevador.portas(g, 1 - liso(2.6, 2.88, u)); } }); }

  // ---- não bateu: o Fred já está do lado da mesa quando a câmera sai do monitor
  function demite() {
    const texto = DIAS[n].avaliacao ? 'Reprovado. Está demitido.' : 'Não bateu a meta. Está demitido.'; ficha.demissoes++; guarda(); M.monitor(false); n = 0;
    vai({ dura: 4.1, depois: () => elevador(AQUI.andar, 0, { caixa: true, cara: 'triste' }, entrevista), sons: [[3.8, M.Som.porta]], falas: [[1.0, 3.95, texto, 'Fred']], pinta(g, u, vida) {
      const fala = u > 1.0 && u < 2.1, k = liso(1.62, 1.86, u); Fred.visita(g, vida, { zoom: recua(u), cara: u > 1.95 ? 'triste' : undefined, olha: -1, tela: 'escuro', fred: { boca: fala && Math.floor(u * 9) % 2 ? 1 : 0, olha: 1, testa: u > .9 ? 1 : 0, pisca: (u + .6) % 2.9 < .13, mao: [Math.round(entre(54, 56, k)), Math.round(entre(52, 32, k))], dedo: k > .6 ? 'aponta' : undefined } }); Elevador.portas(g, 1 - liso(3.8, 4.08, u));
    } });
  }
  // ---- a mesma sala, os mesmos bloquinhos na mesa
  const sala = (g, u, vida, cara, fala) => Contrato.denovo(g, { t: vida, cara, fala });
  function entrevista() { vai({ dura: 2.1, depois: papel, falas: [[.55, 2.1, 'Você de novo.', 'Agente']], pinta(g, u, vida) { sala(g, u, vida, 'triste', u > .55 && u < 1.1); Elevador.portas(g, liso(0, .32, u)); } }); }
  function papel() {
    const livres = Object.keys(LINHAS).filter(x => !ficha.linhas.includes(x)), op = []; while (op.length < 3 && livres.length) op.push(livres.splice(Math.floor(Math.random() * livres.length), 1)[0]); if (!op.length) return contrata();
    vai({ papel: true, pinta: (g, u, vida) => sala(g, u, vida, 'normal', false) }); M.papel(ficha, op, id => { ficha.linhas.push(id); guarda(); }, contrata);
  }
  function contrata() { vai({ dura: 1.35, depois: semana, sons: [[1.05, M.Som.porta]], falas: [[.1, 1.2, 'Serve.', 'Agente']], pinta(g, u, vida) { sala(g, u, vida, 'normal', u > .1 && u < .5); Elevador.portas(g, 1 - liso(1.05, 1.33, u)); } }); }
  // ---- a porta abre no 40: a câmera começa na cidade, desce pelo telão e acha o Bob na mesa nova. Por enquanto a história para aqui
  function termina() {
    const { Som } = M, desce = calmo ? 0 : 1.0, chega = calmo ? .3 : 3.0, fala = chega + .15, mostra = fala + (calmo ? 1.6 : 2.9); let aberto = -1;
    vai({ toque: true, pula() { if (u < chega) u = chega; else if (u > chega + .7) u = mostra; }, pulaAte: mostra, ar: () => [.02, .01], sons: calmo ? [] : [[.30, Som.sala40], [chega - .35, () => Som.late()]], falas: [[fala, mostra - .15, 'Andar ' + ACIMA.andar + '. Agora tem janela.', '']], pinta(g, u, vida) {
      if (u >= mostra && aberto < 0) { aberto = u; M.resultado({ titulo: 'Semana completa!', dia: DIAS.length - 1, linhas: [['Pontos na semana', total.pontos], ['Maior jogada', total.melhor], ['Maior combo', '×' + total.combo], ['Demissões', ficha.demissoes]], fim: true }); }
      const sobra = g.canvas.height / 2 + 34 - (g.canvas.height - M.alturaDoCartao()), q = aberto < 0 ? 0 : liso(0, .4, u - aberto); Sala40.visita(g, vida, { relogio: calmo ? 9 : u, olhar: (1 - liso(desce, chega, u)) * 118, sobe: Math.max(0, sobra) * q, cara: u > chega - .4 && u < chega + 1.5 ? 'feliz' : undefined, olha: u > chega + 1.7 && u < chega + 2.6 ? -1 : 0, tela: 'marca' }); Elevador.portas(g, liso(0, .45, u));
    } });
  }

  // só pra assistir, sem jogar: as quatro voltas pra casa, uma depois da outra. Não mexe no que está guardado
  function mostraVoltas() {
    const { Som } = M, noite = i => { n = i; const V = Volta.planos(i, Som), dura = V.dura + (calmo ? 1.4 : MOSTRA[i] + .6), segue = () => (i < 3 ? noite(i + 1) : M.inicio()); vai({ toque: true, pula: segue, passa() { if (u < V.dura) u = V.em(u).ate; else segue(); }, depois: segue, dura, titulo: DIAS[i].nome, onde: 'teto', de: .9, ate: 2.3, falas: V.falas, ar: u => u < V.dura ? V.em(u).ar : [0, .01], sons: [...V.sons, ...(calmo ? [] : Casa.sons(i, Som).map(([t, f]) => [V.dura + t, f]))], pinta(g, u, vida) { if (u < V.dura) { const p = V.em(u); p.pinta(g, i, u - p.de, vida); if (u > 1) Volta.aquece(i); } else Casa.noite(g, i, calmo ? 2.6 : u - V.dura, vida); } }); };
    ativo = true; M.monitor(false); noite(0);
  }
  // só pra assistir, sem jogar: a volta à noite e as quatro manhãs, uma depois da outra. Não mexe no que está guardado
  function mostraFretado() {
    const { Som } = M, ida = i => { n = i + 1; const dura = calmo ? 2 : Rua.MANHA[i], segue = () => (i < 3 ? ida(i + 1) : M.inicio()); vai({ toque: true, pula: segue, depois: segue, dura, titulo: DIAS[n].nome, onde: 'teto', de: .12, ate: dura - .38, ar: () => [.03, 0], sons: calmo ? [] : Rua.sonsDaManha(i, Som), pinta: (g, u, vida) => Rua.manha(g, i, calmo ? Rua.FIXA[i] : u, vida) }); };
    ativo = true; n = 0; M.monitor(false); vai({ toque: true, pula: () => ida(0), depois: () => ida(0), dura: calmo ? 2 : Rua.VOLTA(0) + .4, ar: () => [0, .02], sons: calmo ? [] : Rua.sonsDaVolta(0, Som), pinta: (g, u, vida) => Rua.volta(g, 0, calmo ? Rua.parada(0) : u, vida) });
  }

  const semana = () => { total = { pontos: 0, melhor: 0, combo: 0 }; elevador(0, AQUI.andar, { titulo: DIAS[0].nome }, () => mesa()); };
  function comeca() { ativo = true; n = 0; M.monitor(false); semana(); }
  const pode = () => cena.pula ? u < (cena.pulaAte || 1e9) : !!cena.depois;
  // a fala de agora, com o instante em que ela começou
  function fala() { const f = cena && cena.falas && cena.falas.find(([a, b]) => u >= a && u < b); if (!f) return null; return f.o || (f.o = { texto: f[2], quem: f[3], em: agora - (u - f[0]) }); }
  return {
    liga(m) { M = m; }, comeca, fretado: mostraFretado, promocao() { ativo = true; n = DIAS.length - 1; M.monitor(false); promove({ pontos: 0, melhor: 0, combo: 0 }); }, volta: mostraVoltas, quadro, para() { ativo = false; cena = null; }, pula() { if (!cena) return; M.Som.vira(); if (cena.pula) cena.pula(); else if (cena.depois) cena.depois(); },
    // o toque na cena: passa um plano de cada vez onde a cena tem vários
    passa() { if (!cena || agora - passou < .3) return; passou = agora; if (!cena.passa) return this.pula(); M.Som.vira(); cena.passa(); }, treinou() { if (!ficha.treino) { ficha.treino = true; guarda(); } }, zera() { ficha = { treino: true, linhas: [], demissoes: 0, recorde: 0, voltas: 0, manhas: 0 }; guarda(); },
    get ativo() { return ativo; }, get fala() { return fala(); }, get agora() { return agora; }, get titulo() { return cena && titulo && u > (cena.de || .25) && u < (cena.ate || cena.dura - .42) ? titulo : ''; }, get onde() { return (cena && cena.onde) || ''; }, get toquePula() { return !!cena && !!cena.toque && u > .5 && pode(); }, get noMonitor() { return !!(cena && cena.monitor); }, get daPraPular() { return !!cena && pode(); }, get dia() { return DIAS[n].nome; }, get cargo() { return AQUI.nome; }, get ficha() { return ficha; },
  };
})();
