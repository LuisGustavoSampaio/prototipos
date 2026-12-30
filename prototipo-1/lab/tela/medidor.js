// Mede as partidas de quem joga de verdade. Não aparece, não segura nada e não muda o jogo: só olha.
//
// De quem é cada instante (Jogo.onde, no fim do index.html, diz o que está na frente da pessoa):
//   reflexao   dá pra jogar e ninguém está segurando peça          arrasto    uma peça está no dedo
//   animacao   o tabuleiro está travado, esperando uma animação     desfecho   da última jogada até o placar ou a derrota aparecer
//   placar, mapa, loja, transicao (cortina, travessia), dicas (o Bob falando), pausa (opções ou laboratório abertos)
// Animação que passa sem travar o tabuleiro (a conta dos pontos voando, por exemplo) não é espera: conta como reflexão.
// Com a página escondida nada é contado: o navegador para de chamar o relógio, e o salto da volta é jogado fora.
(function (root) {
  'use strict';
  const L = root.Lab, M = root.Mapa, C = M.nucleo, B = root.Broches, { Regras, Registro, Dados } = L, J = root.Jogo, R = Math.round;
  const zero = () => ({ reflexao: 0, arrasto: 0, animacao: 0, desfecho: 0, placar: 0, caixa: 0, transicao: 0, mapa: 0, loja: 0, dicas: 0, pausa: 0 }), DA_FASE = ['reflexao', 'arrasto', 'animacao'];

  // A ficha da partida viaja dentro dela (S.lab): se a página recarregar, a medição continua de onde parou
  const ficha = (cfg, semente, o = {}) => ({ id: Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), quando: new Date().toISOString(), cfg: Regras.nova(cfg), semente, cego: !!o.cego, toque: matchMedia('(pointer:coarse)').matches, tempos: zero(), fases: [], folha: null, fim: false, chegada: o.chegada || null, chegadaDe: o.chegadaDe || null });
  const relogio = F => DA_FASE.reduce((a, k) => a + F.tempos[k], 0);
  function abre(S) { const X = S.lab; X.folha = Object.assign(Registro.abre(S, M.aqui(S)), { tempos: { reflexao: 0, arrasto: 0, animacao: 0, desfecho: 0 }, entre: [], ultima: 0 }); return X.folha; }
  // entre: quanto tempo passou de uma jogada até a outra, em milésimos
  function lance(F) { const t = relogio(F); F.entre.push(R(t - F.ultima)); F.ultima = t; }
  const meu = S => S === J.estado() && S.lab && S.mapa && !S.lab.fim && !J.tutorial();

  // As ações passam pelo núcleo do mapa: é ali que o medidor escuta. As cópias que a tela usa pra prever jogadas não contam
  for (const n of ['place', 'mold', 'poeBloco']) { const f = C[n]; C[n] = function (S, ...a) { const F = meu(S) ? S.lab.folha || abre(S) : null, ev = f.call(this, S, ...a); if (F && ev) { if (n === 'mold') Registro.item(F, 'molde'); if (n === 'poeBloco') Registro.item(F, 'bloco'); Registro.jogada(F, S, ev, n === 'place'); lance(F); } return ev; }; }
  for (const [n, id] of [['spin', 'giro'], ['paintLine', 'balde'], ['trade', 'troca']]) { const f = C[n]; C[n] = function (S, ...a) { const F = meu(S) ? S.lab.folha || abre(S) : null, r = f.call(this, S, ...a); if (F && r) Registro.item(F, id); return r; }; }

  // Uma partida vira registro assim que a fase termina, e é completada depois (placar, loja, avaliação)
  // Quem usou um atalho de teste (X.atalho) não jogou de verdade: a partida sai dos resultados
  function registra(S, resultado) { const X = S.lab; if (X.atalho) { Dados.apagaPartida(X.id); return null; } const arred = t => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, R(v)])); return Dados.guarda({ id: X.id, quando: X.quando, cfg: X.cfg, semente: X.semente, cego: X.cego, toque: X.toque, resultado, tempos: arred(X.tempos), fases: X.fases.map(({ ultima, ...f }) => ({ ...f, tempos: arred(f.tempos), ocupMax: R(f.ocupMax * 1000) / 1000 })), avaliacao: (Dados.partidas.find(p => p.id === X.id) || {}).avaliacao || null, ...caminho(S) }); }
  // por onde a partida passou, o que a Forja ou o Baú deram, e de que chegada ela saiu
  function caminho(S) { const m = S.mapa.r ? S.mapa.premios : {}, lugar = Object.keys(m)[0], p = lugar && m[lugar]; return { rota: M.escolhas(S).map(e => e.id), premio: p && S.mapa.fez[lugar] != null ? { lugar, escolheu: p.escolheu, saiu: p.saiu, ofertas: p.ofertas } : null, chegada: S.lab.chegada || null, chegadaDe: S.lab.chegadaDe || null }; }
  function fechaFase(S) {
    const X = S.lab, F = Registro.fecha(X.folha, S); X.fases.push(F); X.folha = null; if (X.cfg.modo === 'fase') { S.mapa.travessia = null; S.mapa.abre = false; }   // sem mapa depois, a última jogada não vira ponte nem acende portão
    if (F.lugar === 'galeria' && F.resultado === 'vitoria' && X.chegada && !X.atalho) { const c = Dados.chegada(X.chegada); if (c && !c.bifurca) { c.bifurca = foto(S); Dados.guardaChegada(c); } }
    const acabou = X.cfg.modo === 'fase' || F.resultado === 'derrota' || S.status === 'victory'; if (acabou) X.fim = true;
    registra(S, F.resultado === 'derrota' ? 'derrota' : acabou ? 'vitoria' : 'andamento'); if (S.status === 'shop') J.guarda();
  }
  // A partida como ela está, sem a ficha de quem jogou: serve pra repetir dali
  const foto = S => { const { lab, ...T } = S; return JSON.parse(JSON.stringify(T)); };
  // Atravessou o portão de verdade: a chegada fica guardada e a partida lembra de qual saiu. Com atalho de teste não vale
  function chegou(S) { const X = S.lab; if (!X || X.atalho || X.chegada) return; X.chegada = X.id; X.chegadaDe = 'pessoa'; Dados.guardaChegada({ id: X.id, quando: new Date().toISOString(), de: 'pessoa', semente: S.seed, diff: S.diff, rota: M.escolhas(S).map(e => e.id), S: foto(S) }); }
  // Largou no meio: vira abandono, se chegou a jogar alguma peça
  function larga(S) { const X = S && S.lab; if (!X || X.fim) return; if (X.folha && X.folha.jogadas) { Registro.fecha(X.folha, S, true); X.fases.push(X.folha); X.folha = null; } X.fim = true; if (X.fases.length) registra(S, 'abandono'); }

  let ultimo = null, ouvinte = null; const agora = () => { const S = J.estado(); return S && S.lab; };
  function passo(t) {
    requestAnimationFrame(passo); const dt = ultimo == null ? 0 : Math.min(250, t - ultimo); ultimo = t; const S = J.estado(); if (!S || !S.mapa || J.tutorial()) return;
    if (!S.lab) S.lab = ficha({ id: 'jogo', nome: (S.cidade ? 'Com a Cidade' : S.caixa ? 'Com a Caixa' : 'Original') + ' · aventura' + (B.existe(S.broche) ? ' · ' + B.BROCHES[S.broche].nome : ''), modo: 'aventura', diff: S.diff, broche: S.broche, caixa: S.caixa ? 'sim' : '', cidade: S.cidade ? 'sim' : '', faixa: S.faixa || 'A', fragil: S.fragil || '', torta: S.torta ? 'sim' : '', alivio: S.alivio || '' }, S.seed);   // começou pelos botões do próprio jogo
    if (S.status === 'lost' && S.mapa.dentro && !S.lab.folha && !S.lab.fases.length && !S.lab.fim) abre(S);   // perdida antes da primeira jogada: também vira registro
    const X = S.lab, onde = L.aberto ? 'pausa' : J.onde(); if (X.folha && S.status !== 'play') fechaFase(S);
    if (X.fim && X.fases.length && onde !== 'desfecho' && onde !== 'placar' && onde !== 'transicao') { if (ouvinte && !X.avisou) { X.avisou = true; ouvinte(S); } return; }
    if (onde in X.tempos) X.tempos[onde] += dt; const dentro = S.mapa.dentro && S.status === 'play'; if (dentro && !X.folha && !X.fim && DA_FASE.includes(onde)) abre(S);
    if (X.folha && DA_FASE.includes(onde)) X.folha.tempos[onde] += dt; else if (onde === 'desfecho' && X.fases.length) X.fases[X.fases.length - 1].tempos.desfecho += dt;
    if (X.fim && (onde === 'desfecho' || onde === 'placar')) X.mexeu = true;
  }
  document.addEventListener('visibilitychange', () => { ultimo = null; }); requestAnimationFrame(passo);

  // fim(f): avisa quando uma partida acabou e a pessoa já viu o resultado dela
  L.espiou = S => { const F = S && S.lab && S.lab.folha; if (F && F.espiadas != null) F.espiadas++; };   // tocou no Carregador pra ver onde tudo vai parar
  L.chegou = chegou; L.Medidor = { ficha, foto, larga, registra, relogio, agora, fim(f) { ouvinte = f; }, atualiza(S) { if (S.lab && S.lab.fases.length) return registra(S, S.lab.fases[S.lab.fases.length - 1].resultado === 'derrota' ? 'derrota' : 'vitoria'); } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
