// ---------- A semana de trabalho: segunda a sexta no mesmo andar. Na sexta o Fred avalia: passou, é promovido e sobe 40 andares. Não bateu a meta, é demitido e volta com uma linha no currículo ----------
const Dias = (() => {
  const { liso, entre } = Px, { CARGOS, DIAS, LINHAS } = Curriculo, CHAVE = 'apenas-empilhe', AQUI = CARGOS[0], ACIMA = CARGOS[1], calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // o que o Fred diz no começo de cada dia; quem já foi demitido ouve outra coisa na segunda
  const FRED = ['Agora é sem ajuda.', 'A meta sobe todo dia.', 'Metade da semana. Continue.', 'Amanhã é a sua avaliação.', 'Hoje eu fico olhando.'], DE_VOLTA = 'De volta. A meta não mudou.';

  // ---- o que fica guardado no aparelho
  let ficha = { treino: false, linhas: [], demissoes: 0, recorde: 0 };
  try { const v = JSON.parse(localStorage.getItem(CHAVE)); if (v) ficha = { treino: !!v.treino, linhas: (v.linhas || []).filter((x, i, a) => LINHAS[x] && a.indexOf(x) === i), demissoes: v.demissoes | 0, recorde: v.recorde >= ACIMA.andar ? v.recorde | 0 : 0 }; } catch (e) {}
  const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify(ficha)); } catch (e) {} };

  // ---- uma cena de cada vez: { dura, depois, pinta(g, u, vida), falas, sons, ar }
  let M = null, cena = null, u = 0, agora = 0, ativo = false, n = 0, titulo = '', fim = false;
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
  function mesa() { vai({ dura: calmo ? .7 : 1.75, depois: joga, sons: calmo ? [] : [[.55, M.Som.sobe]], pinta(g, u, vida) { Fred.visita(g, vida, { zoom: calmo ? 0 : Math.max(0, (u - .50) / 1.22), tela: 'marca' }); Elevador.portas(g, liso(0, .32, u)); } }); }

  // ---- o dia em si, no monitor
  function joga() {
    let feito = ''; const d = DIAS[n], esta = { monitor: true, ar: () => [0, .025], pinta(g) { const k = g.canvas.width + 'x' + g.canvas.height; if (feito !== k) { feito = k; Treino.fundo(g); } } }; vai(esta); M.monitor(true);
    Treino.quando(J => { if (cena !== esta) return; J.ouve({ acertou: d.avaliacao ? promove : outroDia, perdeu: demite }); J.dia({ n, nome: d.nome, meta: d.meta, pecas: d.pecas, avaliacao: !!d.avaliacao, linhas: ficha.linhas, fala: n === 0 && ficha.demissoes ? DE_VOLTA : FRED[n], rosto: M.rosto, segue: d.avaliacao ? 'Ver a avaliação' : 'Próximo dia' }); M.foca(); });
  }
  const recua = (u, t = .85) => calmo ? 0 : 1 - liso(0, t, u) * .999;   // a câmera sai de dentro do monitor
  // ---- de um dia pro outro ele nem sai da mesa: a luz apaga, cada noite tem a sua cena curta, e a luz acende. Na sexta o Fred já está do lado
  function outroDia() {
    const noite = n, { Som } = M; M.monitor(false); n++; const d = DIAS[n], sexta = !!d.avaliacao, apaga = calmo ? .1 : .7, acende = apaga + (calmo ? 1.1 : Noites.dura(noite)), entra = acende + (sexta ? 1.9 : .62), dura = entra + (calmo ? .2 : .92);
    vai({ dura, depois: joga, titulo: d.nome, toque: true, onde: noite === 2 ? 'chao' : 'teto', de: acende + .02, ate: acende + (sexta ? 1.4 : .98), ar: u => [0, u > apaga && u < acende ? .015 : .05], falas: sexta ? [[acende + .35, entra + .15, 'Hoje é a sua avaliação.', 'Fred']] : null,
      sons: calmo ? [] : [[apaga, Som.chave], [acende, Som.chave], [entra + .03, Som.sobe], ...Noites.sons(noite, Som).map(([t, f]) => [apaga + t, f])], pinta(g, u, vida) {
        if (u < apaga) return Fred.visita(g, vida, { zoom: recua(u, .52), cara: u > .32 ? 'feliz' : undefined, tela: 'marca' }); if (u < acende) return Fred.visita(g, vida, Noites.quadro(noite, calmo ? 1.62 : u - apaga, -1));
        const zoom = calmo ? 0 : Math.max(0, (u - entra) / .90), k = u - acende - .35; if (!sexta) return Fred.visita(g, vida, Object.assign(Noites.quadro(noite, u - apaga, u - acende), { zoom }));
        Fred.visita(g, vida, { zoom, olha: u < entra ? -1 : 0, tela: 'marca', fred: { boca: k > 0 && k < .8 && Math.floor(u * 9) % 2 ? 1 : 0, olha: 1, testa: k > 0 ? 1 : 0, pisca: u % 2.7 < .13 } });
      } });
  }

  // ---- passou na avaliação: o Fred aprova, vem o crachá novo e o elevador sobe 40 andares
  function promove() {
    ficha.recorde = Math.max(ficha.recorde, ACIMA.andar); guarda(); M.monitor(false);
    vai({ dura: 4.3, depois: cracha, falas: [[1.0, 4.2, 'Aprovado. Agora você é ' + ACIMA.nome + '.', 'Fred']], pinta(g, u, vida) { const k = liso(1.0, 1.25, u); Fred.visita(g, vida, { zoom: recua(u), cara: u > 1.6 ? 'feliz' : undefined, olha: -1, tela: 'marca', fred: { boca: u > 1.0 && u < 2.15 && Math.floor(u * 9) % 2 ? 1 : 0, olha: 1, pisca: (u + .6) % 2.9 < .13, mao: [54, Math.round(entre(52, 30, k))], dedo: k > .6 ? 'joinha' : undefined } }); } });
  }
  function cracha() { vai({ dura: 2.9, depois: () => elevador(AQUI.andar, ACIMA.andar, { titulo: ACIMA.nome }, termina), sons: [[.33, M.Som.prende], [1.05, M.Som.brilho], [2.6, M.Som.porta]], pinta(g, u) { Contrato.cracha(g, calmo ? 2 : u, ACIMA.nome.toUpperCase(), String(ACIMA.andar)); Elevador.portas(g, 1 - liso(2.6, 2.88, u)); } }); }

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
  // ---- a porta abre no 40, e a mesa é a mesma. Por enquanto a história para aqui
  function termina() { vai({ falas: [[.9, 1e9, 'Andar ' + ACIMA.andar + '. A mesa é a mesma.', 'Fim da primeira semana']], pinta(g, u, vida) { fim = u > .9; Fred.visita(g, vida, { cara: u > 1.1 ? undefined : 'feliz', tela: 'marca' }); Elevador.portas(g, liso(0, .32, u)); } }); }

  const semana = () => elevador(0, AQUI.andar, { titulo: DIAS[0].nome }, mesa);
  function comeca() { ativo = true; fim = false; n = 0; M.monitor(false); semana(); }
  // a fala de agora, com o instante em que ela começou
  function fala() { const f = cena && cena.falas && cena.falas.find(([a, b]) => u >= a && u < b); if (!f) return null; return f.o || (f.o = { texto: f[2], quem: f[3], em: agora - (u - f[0]) }); }
  return {
    liga(m) { M = m; }, comeca, quadro, para() { ativo = fim = false; cena = null; }, pula() { if (cena && cena.depois) cena.depois(); }, treinou() { if (!ficha.treino) { ficha.treino = true; guarda(); } }, zera() { ficha = { treino: true, linhas: [], demissoes: 0, recorde: 0 }; guarda(); },
    get ativo() { return ativo; }, get fala() { return fala(); }, get agora() { return agora; }, get fim() { return fim; }, get titulo() { return cena && titulo && u > (cena.de || .25) && u < (cena.ate || cena.dura - .42) ? titulo : ''; }, get onde() { return (cena && cena.onde) || ''; }, get toquePula() { return !!(cena && cena.toque && cena.depois && u > .5); }, get noMonitor() { return !!(cena && cena.monitor); }, get daPraPular() { return !!(cena && cena.depois); }, get dia() { return DIAS[n].nome; }, get cargo() { return AQUI.nome; }, get ficha() { return ficha; },
  };
})();
