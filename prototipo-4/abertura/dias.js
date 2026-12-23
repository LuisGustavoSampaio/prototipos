// ---------- Os dias de trabalho: elevador, mesa, jogo no monitor. Bateu a meta, sobe de andar. Não bateu, é demitido e volta com uma linha no currículo ----------
const Dias = (() => {
  const { liso, entre } = Px, { DIAS, LINHAS } = Curriculo, CHAVE = 'apenas-empilhe', PRIMEIRO = 2, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // o que o Fred diz no começo de cada dia; quem já foi demitido ouve outra coisa no primeiro
  const FRED = ['Agora é sem ajuda.', 'Andar novo, mesma mesa. E a meta dobrou.', 'Dobrou de novo. Pouca gente chega aqui.'], DE_VOLTA = 'De volta. A meta não mudou.';

  // ---- o que fica guardado no aparelho
  let ficha = { treino: false, linhas: [], demissoes: 0, recorde: 0 };
  try { const v = JSON.parse(localStorage.getItem(CHAVE)); if (v) ficha = { treino: !!v.treino, linhas: (v.linhas || []).filter((x, i, a) => LINHAS[x] && a.indexOf(x) === i), demissoes: v.demissoes | 0, recorde: v.recorde | 0 }; } catch (e) {}
  const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify(ficha)); } catch (e) {} };

  // ---- uma cena de cada vez: { dura, depois, pinta(g, u, vida), falas, sons, ar }
  let M = null, cena = null, u = 0, agora = 0, ativo = false, n = 0, titulo = '', fim = false;
  const vai = c => { cena = c; u = 0; titulo = c.titulo || ''; if (c.entra) c.entra(); }, andar = d => PRIMEIRO + d, cortina = (g, u, dura) => Elevador.portas(g, Math.min(liso(0, .32, u), 1 - liso(dura - .30, dura - .02, u)));
  function quadro(g, dt, vida) { agora += dt; const a = u, c = cena; u += dt; if (c.sons) for (const [s, f] of c.sons) if (a < s && u >= s) f(); M.Som.ar(...(c.ar ? c.ar(u) : [0, .05])); c.pinta(g, u, vida); if (c.dura && u >= c.dura && c === cena) c.depois(); }

  // ---- o elevador anda do andar de onde até o andar para
  function elevador(de, para, q, depois) {
    const { Som } = M, lado = Math.sign(para - de), sai = calmo ? .5 : .6, chega = sai + (calmo ? .3 : .55 + Math.abs(para - de) * .40), dura = chega + (calmo ? .8 : .95), sons = [[.01, Som.porta], [sai, () => Som.motor(chega - sai)], [chega, Som.chega], [dura - .30, Som.porta]], onde = u => entre(de, para, liso(sai, chega, u)); for (let k = 1; k < Math.abs(para - de); k++) sons.push([entre(sai, chega, k / Math.abs(para - de)), Som.andar]);
    vai({ dura, depois, titulo: q.titulo, sons, ar: u => [0, u > sai && u < chega ? .10 : .05], pinta(g, u, vida) {
      const a = calmo ? (u < chega ? de : para) : onde(u), anda = !calmo && u > sai && u < chega, tranco = !calmo && ((u >= sai && u < sai + .10) || (u >= chega && u < chega + .10)) ? (u < chega ? lado : -lado) : 0;
      Elevador.pinta(g, { andar: a, subindo: anda ? lado : 0, recorde: Math.max(ficha.recorde, lado > 0 ? Math.floor(a + .001) : 0), caixa: q.caixa, cara: q.cara || (u > chega + .1 && lado > 0 ? 'feliz' : u % 2.3 > 2.2 ? 'piscando' : 'normal'), vida, pulo: tranco }); cortina(g, u, dura);
    } });
  }
  // a porta abre no andar dele e a câmera entra no monitor
  function mesa() { vai({ dura: calmo ? .7 : 1.75, depois: joga, sons: calmo ? [] : [[.55, M.Som.sobe]], pinta(g, u, vida) { Fred.visita(g, vida, { zoom: calmo ? 0 : Math.max(0, (u - .50) / 1.22), tela: 'marca' }); Elevador.portas(g, liso(0, .32, u)); } }); }

  // ---- o dia em si, no monitor
  function joga() {
    let feito = ''; const d = DIAS[n], esta = { monitor: true, ar: () => [0, .025], pinta(g) { const k = g.canvas.width + 'x' + g.canvas.height; if (feito !== k) { feito = k; Treino.fundo(g); } } }; vai(esta); M.monitor(true);
    Treino.quando(J => { if (cena !== esta) return; J.ouve({ acertou: sobe, perdeu: demite }); J.dia({ n: n + 1, meta: d.meta, pecas: d.pecas, linhas: ficha.linhas, fala: n === 0 && ficha.demissoes ? DE_VOLTA : FRED[n], rosto: M.rosto }); M.foca(); });
  }
  const recua = u => calmo ? 0 : 1 - liso(0, .85, u) * .999;   // a câmera sai de dentro do monitor
  function sobe() {
    const de = andar(n), para = de + 1; ficha.recorde = Math.max(ficha.recorde, para); guarda(); M.monitor(false); n++; const acabou = n >= DIAS.length;
    vai({ dura: 1.75, depois: () => elevador(de, para, { titulo: acabou ? '' : 'Dia ' + (n + 1) }, acabou ? termina : mesa), sons: [[1.45, M.Som.porta]], pinta(g, u, vida) { Fred.visita(g, vida, { zoom: recua(u), cara: u > .5 ? 'feliz' : undefined, tela: 'marca' }); Elevador.portas(g, 1 - liso(1.45, 1.73, u)); } });
  }

  // ---- não bateu: o Fred já está do lado da mesa quando a câmera sai do monitor
  function demite() {
    const de = andar(n); ficha.demissoes++; guarda(); M.monitor(false); n = 0;
    vai({ dura: 4.1, depois: () => elevador(de, 0, { caixa: true, cara: 'triste' }, entrevista), sons: [[3.8, M.Som.porta]], falas: [[1.0, 3.95, 'Não bateu a meta. Está demitido.', 'Fred']], pinta(g, u, vida) {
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
  function contrata() { vai({ dura: 1.35, depois: () => elevador(0, PRIMEIRO, { titulo: 'Dia 1' }, mesa), sons: [[1.05, M.Som.porta]], falas: [[.1, 1.2, 'Serve.', 'Agente']], pinta(g, u, vida) { sala(g, u, vida, 'normal', u > .1 && u < .5); Elevador.portas(g, 1 - liso(1.05, 1.33, u)); } }); }
  // ---- passou dos três dias
  function termina() { vai({ falas: [[.4, 1e9, 'Três dias. Ninguém esperava.', 'Fred']], pinta(g, u, vida) { fim = u > .4; Elevador.pinta(g, { andar: andar(DIAS.length), subindo: 0, recorde: ficha.recorde, cara: 'feliz', vida }); Elevador.portas(g, liso(0, .32, u)); } }); }

  function comeca() { ativo = true; fim = false; n = 0; M.monitor(false); elevador(0, PRIMEIRO, { titulo: 'Dia 1' }, mesa); }
  // a fala de agora, com o instante em que ela começou
  function fala() { const f = cena && cena.falas && cena.falas.find(([a, b]) => u >= a && u < b); if (!f) return null; return f.o || (f.o = { texto: f[2], quem: f[3], em: agora - (u - f[0]) }); }
  return {
    liga(m) { M = m; }, comeca, quadro, para() { ativo = fim = false; cena = null; }, pula() { if (cena && cena.depois) cena.depois(); }, treinou() { if (!ficha.treino) { ficha.treino = true; guarda(); } }, zera() { ficha = { treino: true, linhas: [], demissoes: 0, recorde: 0 }; guarda(); },
    get ativo() { return ativo; }, get fala() { return fala(); }, get agora() { return agora; }, get fim() { return fim; }, get titulo() { return u > .25 && !(cena && cena.dura && u > cena.dura - .42) ? titulo : ''; }, get noMonitor() { return !!(cena && cena.monitor); }, get daPraPular() { return !!(cena && cena.depois); }, get dia() { return n + 1; }, get andar() { return andar(n); }, get ficha() { return ficha; },
  };
})();
