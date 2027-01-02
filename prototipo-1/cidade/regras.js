// Plantas iniciais das Minas e da Cidade, deslize do Distrito e troca de ombro do Carregador.
// Só regra, sem tela e sem sorteio próprio: quem chama passa a sorte. Carrega antes do core.js, como caixa/materiais.js.
//
// Nada aqui inventa uma física nova. A construção é feita de peças do jogo, com a mesma regra de sempre: peça sem apoio só cai depois
// de uma limpeza, e cai inteira. O que muda é que a fase já começa com alguma coisa pra derrubar.
(function (root) {
  'use strict';

  // ==================== As construções ====================
  // planta: 8 linhas de 8 casas. Cada letra é UMA peça do jogo (uma forma de SHAPES, no core.js); ponto é casa vazia.
  // ideia: o que ela tem de próprio. Só aparece no laboratório: na aventura, quem descobre é a pessoa.
  const PREDIOS = {
    chamine: {
      nome: 'Casa da Chaminé', ideia: 'Um vão estreito que desce até o chão. Quem tapa o vão derruba os andares.',
      planta: ['........', '........', '........', '....FFFF', 'EEE.....', '....DDDD', 'CCC.....', 'AAA.BBBB'],
    },
    gemeas: {
      nome: 'Torres Gêmeas', ideia: 'As duas metades são iguais, com um vão no meio. O que se faz de um lado pede o mesmo do outro.',
      planta: ['........', '........', 'E......F', 'EEE..FFF', 'CC....DD', 'CC....DD', 'A......B', 'AAA..BBB'],
    },
    jardins: {
      nome: 'Jardins Suspensos', ideia: 'Vasos pendurados com corredores estreitos em pé. O que cresce ali dentro fecha um andar de cada vez.',
      planta: ['........', '........', 'H...G..E', 'H.DDGGCE', 'H.DFFCC.', '..D..C..', '......AA', '...BBBAA'],
    },
    instavel: {
      nome: 'Casa Torta', ideia: 'Muito peso em cima de pernas finas. As peças grandes atravessam vários andares: cortar uma solta pedaços.',
      planta: ['........', '........', 'FFF...EE', 'FFF..DEE', 'FFF.DDEE', '..B.....', '..BA....', '..AACCC.'],
    },
    campanario: {
      nome: 'Campanário', ideia: 'Um sino pesado em cima de uma viga, e o lugar dele vazio logo embaixo. Tire a viga e o sino cai no lugar.',
      planta: ['........', '........', '........', 'EE.SSS..', '...SSS..', '.VVVVVCC', 'AAA...DD', 'AAA...DD'],
    },
    distrito: {
      nome: 'Distrito Suspenso', ideia: 'Uma rua entre dois telhados. Feche os dois andares de baixo de uma vez ou complete os de cima antes do deslize pra fechar uma coluna.',
      planta: ['........', '........', '..A.....', '.AAA..B.', '.CC..BBB', '.CC..DD.', 'EEEE.DDF', 'GGGG.HHF'],
    },
    ombros: {
      nome: 'A Cidade nos Ombros', ideia: 'Um buraco em cada andar, cada um num lugar. Quando ele troca de ombro, os buracos se alinham na ponta.',
      planta: ['........', '........', '........', '.....B..', '.....B..', 'CCC.EBFF', 'C.EEEBFF', 'DDDAAA..'],
    },
    // Plantas exclusivas de uma parada, fora da lista de construções intercambiáveis do laboratório.
    quartzo: {
      nome: 'Veio de Quartzo', exclusiva: true,
      ideia: 'Uma fenda atravessa o veio até o chão. Complete a base ou prepare uma dupla antes de soltar as pontas de quartzo.',
      planta: ['........', '........', '........', '..A.....', '..A..B..', '.CA..BD.', '.CC.EBDD', 'FFF.EGGG'],
    },
    aqueduto: {
      nome: 'Aqueduto', exclusiva: true,
      ideia: 'Os dois arcos recebem uma peça quadrada cada. Preencha os dois para fechar duas linhas juntas.',
      planta: ['........', '........', '........', '........', '.AA..BB.', 'CCC.DDDD', 'E..FF..G', 'E..FF..G'],
    },
  };
  const ORDEM = () => Object.keys(PREDIOS).filter(id => !PREDIOS[id].exclusiva), existe = id => Object.prototype.hasOwnProperty.call(PREDIOS, id);

  // As peças de uma planta: [{ letra, ks: as casas }], de cima pra baixo
  function pecas(planta) { const P = new Map(); planta.forEach((l, r) => [...l].forEach((ch, c) => { if (ch === '.') return; if (!P.has(ch)) P.set(ch, []); P.get(ch).push(r * 8 + c); })); return [...P].map(([letra, ks]) => ({ letra, ks })); }
  const vira = planta => planta.map(l => [...l].reverse().join(''));

  // As cores: vizinhas nunca iguais, pra dar pra ver onde uma peça acaba e a outra começa. A ordem das cores sai da sorte, e o desenho é o mesmo
  function pinta(lista, cores, sorte) {
    const dono = new Map(); lista.forEach((p, j) => p.ks.forEach(k => dono.set(k, j))); const viz = lista.map(p => new Set(p.ks.flatMap(k => [k % 8 ? k - 1 : -1, k % 8 < 7 ? k + 1 : -1, k - 8, k + 8]).map(q => dono.get(q)).filter(j => j != null && lista[j] !== p)));
    const conta = new Array(cores).fill(0), out = []; const ordem = Array.from({ length: cores }, (_, c) => c); for (let i = cores - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
    lista.forEach((p, j) => { const usadas = new Set([...viz[j]].map(q => out[q]).filter(c => c != null)), livres = ordem.filter(c => !usadas.has(c)), l = livres.length ? livres : ordem; l.sort((a, b) => conta[a] - conta[b]); out[j] = l[0]; conta[l[0]] += p.ks.length; });
    return out;
  }
  // Põe a construção no tabuleiro vazio de uma fase que ainda não começou. o: { sorte, virada: de trás pra frente }
  function monta(S, id, o = {}) {
    if (!existe(id) || S.n !== 8) return S;
    const planta = o.virada ? vira(PREDIOS[id].planta) : PREDIOS[id].planta, lista = pecas(planta), cores = pinta(lista, S.numColors, o.sorte || Math.random);
    S.nextPid = S.nextPid || 0; lista.forEach((p, j) => { const pid = ++S.nextPid; for (const k of p.ks) { S.board[k] = cores[j]; S.pid[k] = pid; if (S.mat) S.mat[k] = 0; } });
    S.predio = id; if (o.virada) S.virada = 1; S.predioN = lista.reduce((a, p) => a + p.ks.length, 0); return S;
  }

  // ==================== A troca de ombro ====================
  // Tudo desliza pra um lado, peça inteira, até encostar. Todas andam juntas, uma casa por vez: quem não tem parede nem peça parada pela frente dá o
  // passo, até ninguém mais poder. Duas peças encaixadas uma na outra vão juntas, em vez de uma travar a outra.
  // Nenhum bloco some, muda de fileira ou se separa da peça dele: por isso uma fileira nunca perde nem ganha bloco, e só as colunas podem fechar.
  // corpos(S): as peças inteiras do tabuleiro (bodies, no core.js). lado: +1 direita, -1 esquerda. Devolve [{ to: casa final, d: quantas casas andou, com sinal }]
  function desliza(S, lado, corpos) {
    const n = S.n, b = S.board, pid = S.pid, mat = S.mat || null, andou = new Array(n * n).fill(0), borda = lado > 0 ? n - 1 : 0;
    for (let volta = 0; volta < n; volta++) {
      const C = corpos(S), dono = new Array(n * n).fill(-1); C.forEach((c, j) => c.forEach(k => { dono[k] = j; }));
      const preso = C.map(c => c.some(k => k % n === borda));
      for (let mudou = true; mudou;) { mudou = false; C.forEach((c, j) => { if (preso[j]) return; if (c.some(k => { const q = dono[k + lado]; return q >= 0 && q !== j && preso[q]; })) preso[j] = mudou = true; }); }
      const livres = C.filter((c, j) => !preso[j]); if (!livres.length) break;
      const tira = livres.flat().map(k => [k, b[k], pid[k], andou[k], mat ? mat[k] : 0]);
      for (const [k] of tira) { b[k] = -1; pid[k] = 0; andou[k] = 0; if (mat) mat[k] = 0; }
      for (const [k, cor, p, a, m] of tira) { const q = k + lado; b[q] = cor; pid[q] = p; andou[q] = a + 1; if (mat) mat[q] = m; }
    }
    const out = []; for (let k = 0; k < n * n; k++) if (b[k] !== -1 && andou[k]) out.push({ to: k, d: andou[k] * lado }); return out;
  }
  // Liga o Carregador numa fase. cada: de quantas em quantas mãos ele troca (0 = nunca). lado: pra onde vai a primeira
  // São três números soltos, e não um objeto, de propósito: a partida é copiada o tempo todo (prévia, robôs), e número copiado não se mistura
  // O que falta pra a coluna da ponta fechar quando tudo escorregar. antes e depois: as casas do tabuleiro antes e depois de deslizar. andares: as fileiras que
  // não encostam na parede. casas: de onde um bloco solto chega nela: depois da última peça daquele andar, porque ela segura o que vier atrás
  function faltam(antes, depois, lado, n = 8) { const ponta = lado > 0 ? n - 1 : 0, o = { andares: [], casas: [], ponta }; for (let r = 0; r < n; r++) if (depois[r * n + ponta] < 0) { o.andares.push(r); for (let c = ponta; c >= 0 && c < n && antes[r * n + c] < 0; c -= lado) o.casas.push(r * n + c); } return o; }
  function carrega(S, cada, lado) {
    // No Distrito, contar os deslizes que fecharam linha sem diminuir a meta. A regra do chefe, inclusive a escolhida no laboratório, fica guardada.
    if (S.encontro === 'distrito') { S.alivioDoChefe = S.alivio || ''; S.alivio = 'so'; }
    S.ombro = cada; S.ombroEm = cada; S.ombroLado = lado; if (S.alivio) { S.peso = S.target; S.aliviou = 0; } return S;
  }
  function descarrega(S) {
    if (S.alivioDoChefe != null) { if (S.alivioDoChefe) S.alivio = S.alivioDoChefe; else delete S.alivio; delete S.alivioDoChefe; }
    delete S.ombro; delete S.ombroEm; delete S.ombroLado; delete S.predio; delete S.predioN; delete S.virada; delete S.peso; delete S.aliviou; return S;
  }

  const Cidade = { faltam, PREDIOS, ORDEM, existe, pecas, vira, monta, desliza, carrega, descarrega };
  if (typeof module !== 'undefined' && module.exports) module.exports = Cidade; else root.Cidade = Cidade;
})(typeof globalThis !== 'undefined' ? globalThis : this);
