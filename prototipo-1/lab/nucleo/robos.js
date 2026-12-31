// Cinco jeitos de jogar. Os robôs jogam no núcleo de verdade (as mesmas funções que a tela chama) e só decidem com o que uma pessoa vê:
// o tabuleiro, a mão, os pontos, a meta, quantas peças faltam, as relíquias, os itens e o combo.
//
// Como se garante que eles não espiam o futuro: pra pensar, cada um trabalha numa cópia da partida (imagina) em que a pilha de peças e o
// sorteio foram apagados. Uma quarta peça de mentira segura a mão aberta, então o núcleo nem chega a sortear a próxima mão dentro da cópia.
// O teste em simulacao/testes.js troca o futuro inteiro da partida e confere que nenhuma decisão muda.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, C = node ? require('../../core.js') : root.Core, M = node ? require('../../mapa/mapa.js') : root.Mapa, J = M.nucleo;
  const { DIMS, BAG, TURNS, CONFIG, RELICS, ITEMS } = C;

  // sorte própria dos robôs, com semente: a mesma partida sai igual toda vez
  const sorteio = s => { s = (s * 2654435761 + 1013904223) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // ==================== Pensar sem espiar ====================
  const SEGURA = { s: 'm1', c: 0 };   // a peça de mentira
  const comMat = S => S.mat ? { mat: S.mat.slice() } : null;   // Caixa de Peças: o material de cada bloco vai junto na cópia
  const imagina = S => ({ ...S, board: S.board.slice(), pid: S.pid.slice(), ...comMat(S), hand: [S.hand[0] || null, S.hand[1] || null, S.hand[2] || null, SEGURA], pile: [], rng: 7, seed: 7, relics: S.relics.map(r => ({ ...r })), items: S.items.slice(), uses: S.uses.slice(), stats: { ...S.stats }, shop: null, mapa: null, lastReward: null, cristais: [] });   // onde nasce o próximo cristal do Guardião ninguém sabe
  const copia = T => ({ ...T, board: T.board.slice(), pid: T.pid.slice(), ...comMat(T), hand: T.hand.slice(), relics: T.relics.map(r => ({ ...r })), items: T.items.slice(), uses: T.uses.slice(), stats: { ...T.stats } });
  const naMao = T => (T.hand[0] ? 1 : 0) + (T.hand[1] ? 1 : 0) + (T.hand[2] ? 1 : 0);
  const venceu = T => T.status === 'shop' || T.status === 'victory';
  function lugares(T, s) { const d = DIMS[s], out = []; for (let r = 0; r <= T.n - d.h; r++) for (let c = 0; c <= T.n - d.w; c++) if (C.canPlace(T, s, r, c)) out.push([r, c]); return out; }

  // Os pesos do pensamento. Foram calibrados jogando (simulacao/calibra.js), não no chute.
  //   linha: o que vale limpar uma linha por si só, fora os pontos: abre espaço e mantém o combo. Sem isso, com meta alta os robôs
  //   ficavam colecionando linhas quase cheias em vez de limpar
  const PESO = { linha: 10, linhaAvancado: 0, ganho: 80, combo: 4, presa: 60, linhaInter: 10 };   // o Avançado vence mais sem pressa de limpar: ele segura linhas quase prontas e solta em sequência
  // ==================== Olhar o tabuleiro ====================
  // Quanto maior, melhor: linhas quase cheias valem, buracos custam, blocos soltos custam um pouco
  function forma(b, n) {
    let v = 0;
    for (let i = 0; i < n; i++) { let r = 0, c = 0; for (let j = 0; j < n; j++) { if (b[i * n + j] !== -1) r++; if (b[j * n + i] !== -1) c++; } v += (r / n) ** 3 * 9 + (c / n) ** 3 * 9; }
    for (let r = 0, k = 0; r < n; r++) for (let c = 0; c < n; c++, k++) {
      let viz = 0; if (r === 0 || b[k - n] !== -1) viz++; if (r === n - 1 || b[k + n] !== -1) viz++; if (c === 0 || b[k - 1] !== -1) viz++; if (c === n - 1 || b[k + 1] !== -1) viz++;
      v -= b[k] === -1 ? (viz === 4 ? 5 : viz === 3 ? 1.6 : 0) : (4 - viz) * .22;
    }
    return v;
  }
  // Cabem as peças grandes? É o que separa um tabuleiro vivo de um que está pra travar
  const GRANDES = [['o3', 5], ['i5h', 3], ['i5v', 3], ['r23', 2], ['r32', 2], ['c5a', 1.5], ['c5d', 1.5]];
  const respiro = T => { let v = 0; for (const [s, p] of GRANDES) if (!C.fits(T, s)) v -= p; return v; };
  // quantos lados da peça encostam em bloco ou parede, e quão cheia fica a melhor linha dela
  function encaixe(T, s, r, c) {
    const n = T.n, b = T.board, meus = C.CELLS[s].map(([a, e]) => (r + a) * n + c + e); let lados = 0, linha = 0;
    for (const k of meus) { const y = (k / n) | 0, x = k % n; for (const [q, fora] of [[k - n, y === 0], [k + n, y === n - 1], [k - 1, x === 0], [k + 1, x === n - 1]]) if (fora || (b[q] !== -1 && !meus.includes(q))) lados++; let a = 0, e = 0; for (let i = 0; i < n; i++) { if (b[y * n + i] !== -1 || meus.includes(y * n + i)) a++; if (b[i * n + x] !== -1 || meus.includes(i * n + x)) e++; } linha = Math.max(linha, a, e); }
    return { lados: lados / meus.length, linha };
  }

  // Quantas linhas a prévia acende. Peça comum: a conta de sempre. Peça especial, ou planta pra crescer: o que a tela mostra é a jogada inteira, já resolvida
  const crescendo = S => !!S.mat && S.mat.some(C.Mat.cresceAinda), acende = (S, i, r, c) => S.mat && (S.hand[i].m || crescendo(S)) ? C.prever(S, i, r, c).steps.reduce((a, s) => a + s.lines, 0) : C.preview(S, S.hand[i].s, r, c).cleared.length;

  // ==================== Uma peça por vez ====================
  // Iniciante: pega uma peça qualquer. Só repara numa limpeza pronta em metade das vezes, e uma em cada sete jogadas é a esmo.
  function iniciante(S, sorte) {
    const i = qualquer(S, sorte), s = S.hand[i].s, l = lugares(S, s); if (sorte() < .15) return [i, ...l[Math.floor(sorte() * l.length)]];
    if (sorte() < .5) { let m = null, v = 0; for (const [r, c] of l) { const q = acende(S, i, r, c); if (q > v) { v = q; m = [i, r, c]; } } if (m) return m; }
    let m = null, v = -1e9; for (let q = 0; q < 6; q++) { const [r, c] = l[Math.floor(sorte() * l.length)], e = encaixe(S, s, r, c), x = e.lados * 3 + e.linha * .3 + sorte() * 2; if (x > v) { v = x; m = [i, r, c]; } } return m;
  }
  // Casual: procura nas três peças uma limpeza evidente e quase sempre acha. Se não tem, encosta uma peça onde ela combina, meio no olho.
  function casual(S, sorte) {
    let m = null, v = 0; for (let i = 0; i < 3; i++) if (S.hand[i]) for (const [r, c] of lugares(S, S.hand[i].s)) { const q = acende(S, i, r, c); if (q && sorte() < .9 && q + sorte() > v) { v = q + sorte(); m = [i, r, c]; } } if (m) return m;
    const i = qualquer(S, sorte), s = S.hand[i].s; v = -1e9; for (const [r, c] of lugares(S, s)) { const e = encaixe(S, s, r, c), x = e.lados * 3.2 + e.linha * 1.3 + sorte() * 3; if (x > v) { v = x; m = [i, r, c]; } } return m;
  }
  const qualquer = (S, sorte) => { const l = [0, 1, 2].filter(i => S.hand[i] && C.fits(S, S.hand[i].s)); return l[Math.floor(sorte() * l.length)]; };
  // Intermediário: compara todas as jogadas possíveis agora, pelos pontos e pelo tabuleiro que sobra, e evita deixar outra peça da mão sem lugar.
  function intermediario(S, sorte) {
    const T0 = imagina(S); let m = null, v = -1e9;
    for (let i = 0; i < 3; i++) if (S.hand[i]) for (const [r, c] of lugares(T0, S.hand[i].s)) { const T = copia(T0); C.place(T, i, r, c); const x = agora(T, S) + sorte() * 2.5; if (x > v) { v = x; m = [i, r, c]; } }
    return m;
  }
  function agora(T, S) { if (venceu(T)) return 1e6; let v = forma(T.board, T.n) + (T.score - S.score) / S.target * 60 + (T.stats.lines - S.stats.lines) * PESO.linhaInter + T.combo * 1.5; for (let i = 0; i < 3; i++) if (T.hand[i] && !C.fits(T, T.hand[i].s)) v -= 40; return v; }

  // ==================== A mão inteira ====================
  // Experiente e Avançado montam o plano das três peças, em qualquer ordem, guardando os melhores caminhos a cada passo (feixe).
  // A nota usa a pontuação de verdade do jogo, então combos, relíquias e melhorias já entram na conta.
  function valor(T, S, linha) {
    if (venceu(T)) return 1e6 + C.remaining(T) * 100;
    const mao = naMao(T); let presas = 0; for (let i = 0; i < 3; i++) if (T.hand[i] && !C.fits(T, T.hand[i].s)) presas++;
    const falta = S.target - S.score, ganho = (T.score - S.score) / falta, restam = T.left + mao; if (!restam) return -1e6 + ganho * 1e3;
    const pressa = Math.min(3, 12 / Math.max(3, T.left + 3));   // com poucas peças pela frente, ponto agora vale mais que tabuleiro bonito
    const vivo = T.combo ? T.combo * PESO.combo * (C.comboLeft(T) / CONFIG.comboGrace) : 0;   // o combo é a maior fonte de pontos: perder ele custa caro
    return forma(T.board, T.n) + respiro(T) + ganho * PESO.ganho * pressa + (T.stats.lines - S.stats.lines) * linha + vivo * (1 + pressa) / 2 - presas * PESO.presa;
  }
  function planos(T0, S, largura, giro, linha = PESO.linha) {
    let feixe = [{ T: T0, js: [] }]; const fim = [];
    for (let q = naMao(T0); q > 0; q--) {
      const prox = [], vistos = new Set();
      for (const f of feixe) for (let i = 0; i < 3; i++) if (f.T.hand[i]) for (const s of giro ? TURNS[f.T.hand[i].s] : [f.T.hand[i].s]) for (const [r, c] of lugares(f.T, s)) {
        const T = copia(f.T); T.hand[i] = { ...f.T.hand[i], s }; C.place(T, i, r, c); const v = valor(T, S, linha), p = { T, js: [...f.js, [i, r, c, s]], v }; if (venceu(T) || q === 1) { fim.push(p); continue; }
        const k = i + '|' + T.board.join(''); if (vistos.has(k)) continue; vistos.add(k); prox.push(p);   // ordens diferentes que dão no mesmo tabuleiro contam uma vez
      }
      prox.sort((a, b) => b.v - a.v); if (!prox.length) { if (!fim.length) fim.push(...feixe.filter(f => f.js.length)); break; } feixe = prox.slice(0, largura); if (q > 1 && !fim.length && prox.every(p => p.v < -1e5)) break;
    }
    if (!fim.length) fim.push(...feixe.filter(f => f.js.length)); return fim.sort((a, b) => b.v - a.v);
  }
  // Avançado: entre os melhores planos, imagina várias mãos possíveis (sorteadas da bolsa, que é conhecida: 29 peças) e vê qual aguenta melhor
  function futuro(p, S, maos, linha) {
    if (venceu(p.T) || !p.T.left || p.v < -1e5) return p.v; let soma = 0;
    for (const mao of maos) { const T = copia(p.T); T.hand = [...mao.slice(0, Math.min(3, T.left)), null, null, null].slice(0, 3).concat(SEGURA); T.left = Math.max(0, T.left - 3); let v = 0; for (let q = naMao(T); q > 0; q--) { let m = null, b = -1e9; for (let i = 0; i < 3; i++) if (T.hand[i]) for (const [r, c] of lugares(T, T.hand[i].s)) { const U = copia(T); C.place(U, i, r, c); const x = agora(U, S); if (x > b) { b = x; m = U; } } if (!m) { v = -150; break; } Object.assign(T, m); if (venceu(T)) { v = 400; break; } } soma += v || valor(T, S, linha); }
    return p.v * .35 + soma / maos.length * .65;
  }
  const maoPossivel = (sorte, cores) => { const b = BAG.slice(), o = []; for (let i = 0; i < 3; i++) o.push({ s: b.splice(Math.floor(sorte() * b.length), 1)[0], c: Math.floor(sorte() * cores) }); return o; };

  // ==================== Consumíveis ====================
  // Com o Giro ligado a mão continua viva se alguma peça couber girada: gira até achar uma que caiba
  function desvira(S) { for (let i = 0; i < 3; i++) { const p = S.hand[i]; if (!p) continue; for (let g = 0; g < 4 && !C.fits(S, p.s); g++) if (!J.turn(S, i)) break; if (C.fits(S, p.s)) return; } }
  // Travou e tem item: o jogo avisa que ainda dá pra escapar, então todo mundo tenta. Devolve o item usado, ou null
  function escapa(S, sorte, bom) {
    const s = C.escapes(S); if (!s) return null;
    if (s.lines.length) { let l = s.lines[Math.floor(sorte() * s.lines.length)]; if (bom) { let v = -1; for (const q of s.lines) { const T = imagina(S); C.mold(T, q.axis, q.i); if (T.score > v) { v = T.score; l = q; } } } return { ev: J.mold(S, l.axis, l.i), id: 'molde' }; }
    if (s.turn) { J.spin(S); desvira(S); return { id: 'giro' }; }
    if (s.bloco.length) { const k = s.bloco[Math.floor(sorte() * s.bloco.length)]; return { ev: J.poeBloco(S, (k / S.n) | 0, k % S.n), id: 'bloco' }; }
    if (s.pintaBloco) { const { k, pinturas } = s.pintaBloco; for (const [a, i, c] of pinturas) J.paintLine(S, a, i, c); return { id: 'balde', depois: () => ({ ev: J.poeBloco(S, (k / S.n) | 0, k % S.n), id: 'bloco' }) }; }
    if (s.trade) { J.trade(S); return { id: 'troca' }; }
    for (const l of C.moldLines(S)) for (let c = 0; c < S.numColors; c++) { if (!C.canPaint(S, l.axis, l.i, c)) continue; const T = imagina(S); C.paintLine(T, l.axis, l.i, c); C.mold(T, l.axis, l.i); if (T.status !== 'lost') { J.paintLine(S, l.axis, l.i, c); return { id: 'balde', depois: () => ({ ev: J.mold(S, l.axis, l.i), id: 'molde' }) }; } }
    return null;
  }
  const melhorMolde = S => { let m = null, v = 0; for (const l of C.moldLines(S)) { const T = imagina(S); C.mold(T, l.axis, l.i); const g = venceu(T) ? 1e6 : T.score - S.score; if (g > v) { v = g; m = l; } } return m && { l: m, ganho: v }; };
  const temLimpeza = S => S.hand.some((p, i) => p && lugares(S, p.s).some(([r, c]) => acende(S, i, r, c)));

  // ==================== Perfis ====================
  // decide(S, sorte): devolve a próxima ação, ou um plano. item: quando pega um consumível por vontade própria
  const usaMolde = l => ({ molde: l });
  const PERFIS = {
    iniciante: { nome: 'Iniciante', ordem: 1, resumo: 'Uma peça por vez, muitas vezes sem ver a limpeza pronta.', decide: iniciante, item: () => null },
    casual: { nome: 'Casual', ordem: 2, resumo: 'Acha limpezas evidentes; no resto, encosta no olho.', decide: casual, item: (S, sorte) => { if (C.hasItem(S, 'molde') && !temLimpeza(S) && sorte() < .25) { const m = melhorMolde(S); return m && usaMolde(m.l); } return null; } },
    intermediario: { nome: 'Intermediário', ordem: 3, resumo: 'Compara todas as jogadas de agora e preserva espaço.', decide: intermediario, item: S => { if (!C.hasItem(S, 'molde')) return null; const m = melhorMolde(S); return m && (m.ganho >= 1e6 || (S.combo >= 2 && C.comboLeft(S) === 1 && !temLimpeza(S))) ? usaMolde(m.l) : null; } },
    experiente: { nome: 'Experiente', ordem: 4, resumo: 'Planeja a mão inteira, mantém o combo e usa a build.', planeja: (S, sorte) => comItens(S, sorte, 10, 0, PESO.linha) },
    avancado: { nome: 'Avançado', ordem: 5, resumo: 'Planeja a mão, imagina as próximas e segura limpezas pra encadear.', planeja: (S, sorte) => comItens(S, sorte, 18, 8, PESO.linhaAvancado) },
  };
  // O plano da mão, comparado com começar por um item. Gastar um uso só compensa se o plano melhora de verdade
  function comItens(S, sorte, largura, maos, linha) {
    const base = imagina(S), escolhe = l => { if (!maos || venceu(l[0].T)) return l[0]; const fut = Array.from({ length: maos }, () => maoPossivel(sorte, S.numColors)); let m = l[0], v = -1e12; for (const p of l.slice(0, 6)) { const x = futuro(p, S, fut, linha); if (x > v) { v = x; m = p; } } return m; };
    const l = planos(base, S, largura, !!S.livre, linha), p = l.length ? escolhe(l) : null, v = p ? l[0].v : -1e9; if (p && venceu(p.T)) return { js: p.js };
    if (C.hasItem(S, 'molde')) { const m = melhorMolde(S); if (m) { if (m.ganho >= 1e6) return usaMolde(m.l); const T = imagina(S); C.mold(T, m.l.axis, m.l.i); T.hand[3] = SEGURA; T.status = 'play'; const q = planos(T, S, Math.ceil(largura / 2), !!S.livre, linha)[0]; if (q && q.v > v + 22) return usaMolde(m.l); } }
    if (C.hasItem(S, 'giro') && !S.livre) { const T = imagina(S), q = planos(T, S, Math.ceil(largura / 2), true, linha)[0]; if (q && q.v > v + 18) return { giro: true, js: q.js }; }
    if (C.hasItem(S, 'balde') && p) { const b = tinta(S, p.js); if (b) return { balde: b, js: p.js }; }
    return { js: p ? p.js : null };
  }
  // Pintar vale quando a linha que o plano vai fechar rende bem mais numa cor só
  function tinta(S, js) {
    const segue = T => { for (const [i, r, c, s] of js) { if (T.status !== 'play' || !T.hand[i]) break; T.hand[i] = { ...T.hand[i], s }; C.place(T, i, r, c); } return T.score; }, sem = segue(imagina(S)); let m = null, v = sem + Math.max(120, (S.target - S.score) * .2);
    for (const axis of ['r', 'c']) for (let i = 0; i < S.n; i++) for (let c = 0; c < S.numColors; c++) { if (!C.canPaint(S, axis, i, c)) continue; const T = imagina(S); C.paintLine(T, axis, i, c); const x = segue(T); if (x > v) { v = x; m = { axis, i, c }; } } return m;
  }

  // O bloquinho da Reciclagem: vence a fase, fecha duas linhas (e volta) ou segura um combo que ia acabar. Quem joga no olho usa quando vê a chance
  function valeBloco(S, P, sorte) {
    const l = C.blocoFecha(S); if (!l.length) return null; if (!S.hand.some(Boolean)) return l[0];
    let m = null, v = 0; for (const k of l) { const T = imagina(S), ev = C.poeBloco(T, (k / S.n) | 0, k % S.n), x = venceu(T) ? 1e6 : ev.steps.some(s => s.lines > 1) ? 1e3 + ev.points : ev.points; if (x > v) { v = x; m = k; } }
    return v >= 1e3 || (P.ordem < 3 ? sorte() < .25 : S.combo > 0 && C.comboLeft(S) === 1 && !temLimpeza(S)) ? m : null;
  }

  // ==================== Jogar ====================
  // Uma fase inteira. anota: { peca(ev), item(id, ev) } pra quem quiser registrar. teto: segurança contra partida sem fim
  function fase(S, perfil, sorte, anota = {}) {
    const P = PERFIS[perfil], bom = P.ordem > 3; let teto = 400;
    const saida = () => { while (S.status === 'lost' && S.lostReason === 'espaco') { if (!C.escapes(S)) return; S.status = 'play'; S.lostReason = null; let u = escapa(S, sorte, bom); if (!u) { S.status = 'lost'; S.lostReason = 'espaco'; return; } anota.item && anota.item(u.id, u.ev); if (u.depois && S.status === 'play') { u = u.depois(); anota.item && anota.item(u.id, u.ev); } if (u.id === 'giro' && !C.anyFits(S)) { S.status = 'lost'; S.lostReason = 'espaco'; return; } } };
    const poe = (i, r, c, s) => { if (s && S.hand[i] && S.hand[i].s !== s) for (let g = 0; g < 4 && S.hand[i].s !== s; g++) if (!J.turn(S, i)) break; const ev = J.place(S, i, r, c); if (ev && anota.peca) anota.peca(ev); saida(); return ev; };
    if (S.status === 'play' && !C.anyFits(S)) { S.status = 'lost'; S.lostReason = 'espaco'; saida(); }   // a primeira mão pode não caber: tenta o item antes de procurar jogada
    while (S.status === 'play' && teto--) {
      if (!S.hand.some(Boolean)) { S.status = 'lost'; S.lostReason = 'espaco'; saida(); if (S.status === 'lost') S.lostReason = 'pecas'; continue; }   // acabaram as peças, mas ainda há uma saída
      if (S.bloco) { const k = valeBloco(S, P, sorte); if (k != null) { const ev = J.poeBloco(S, (k / S.n) | 0, k % S.n); anota.item && anota.item('bloco', ev); saida(); continue; } }
      if (S.livre && !P.planeja && !S.hand.some(p => p && C.fits(S, p.s))) desvira(S);
      const a = P.planeja ? P.planeja(S, sorte) : (P.item(S, sorte) || { js: [P.decide(S, sorte)] });
      if (a.molde) { const ev = J.mold(S, a.molde.axis, a.molde.i); anota.item && anota.item('molde', ev); saida(); continue; }
      if (a.balde) { J.paintLine(S, a.balde.axis, a.balde.i, a.balde.c); anota.item && anota.item('balde'); } if (a.giro) { J.spin(S); anota.item && anota.item('giro'); }
      if (!a.js || !a.js.length || !a.js[0]) { S.status = 'lost'; S.lostReason = 'espaco'; break; }
      const vez = S.left; for (const j of a.js) { if (S.status !== 'play' || !S.hand[j[0]] || S.left !== vez) break; if (!poe(...j)) break; }
    }
    return S;
  }

  // ==================== Loja ====================
  // Quanto a build rende numa limpeza comum: o núcleo pontua um punhado de jogadas típicas com ela
  const TIPICAS = (() => { const l = [], s = sorteio(99); for (let k = 0; k < 14; k++) l.push({ cor: Array.from({ length: 64 }, () => Math.floor(s() * 4)), eixo: k % 7 < 3 ? 'r' : k % 7 < 6 ? 'c' : 'rr', combo: k % 3, ultima: k % 7 === 0 }); return l; })();
  function poder(S) {
    let soma = 0; for (const q of TIPICAS) { const T = imagina(S); T.n = 8; T.boss = null; T.cristal = null;   // o cristal que sobrou da fase não entra na comparação
      T.status = 'play'; T.score = 0; T.target = 1e9; T.board = new Array(64).fill(-1); T.pid = new Array(64).fill(0); T.mat = null; T.combo = q.combo; T.since = 0; T.dir = null; T.left = q.ultima ? 0 : 9; T.hand = [{ s: q.eixo === 'rr' ? 'd2v' : 'm1', c: q.cor[0] }, null, null, SEGURA];
      for (let i = 1; i < 8; i++) { if (q.eixo !== 'c') T.board[56 + i] = q.cor[i]; else T.board[i * 8] = q.cor[i]; if (q.eixo === 'rr') T.board[48 + i] = q.cor[8 + i]; } T.pid = T.board.map((v, k) => v < 0 ? 0 : 500 + k); C.place(T, 0, q.eixo === 'rr' ? 6 : q.eixo === 'r' ? 7 : 0, 0); soma += T.score; } return soma / TIPICAS.length;
  }
  function compra(S, perfil, sorte) {
    const P = PERFIS[perfil], podeR = () => S.shop.items.map((id, k) => ({ id, k })).filter(o => o.id && C.canBuy(S, o.k)), podeU = () => S.shop.ups.map((id, k) => ({ id, k })).filter(o => o.id && C.canBuyUp(S, o.k)), podeI = () => Object.keys(ITEMS).filter(id => C.canBuyItem(S, id)), um = l => l[Math.floor(sorte() * l.length)];
    if (P.ordem === 1) { for (let q = 0; q < 3 && sorte() < .7; q++) { const l = [...podeR().map(o => () => C.buy(S, o.k)), ...podeU().map(o => () => C.buyUp(S, o.k)), ...podeI().map(id => () => C.buyItem(S, id))]; if (!l.length) break; um(l)(); } return S; }
    if (P.ordem === 2) { for (let q = 0; q < 4; q++) { const r = podeR(), i = podeI(), u = podeU(); if (r.length && sorte() < .85) { r.sort((a, b) => RELICS[b.id].price - RELICS[a.id].price); C.buy(S, (sorte() < .6 ? r[0] : um(r)).k); } else if (i.length && sorte() < .4) C.buyItem(S, um(i)); else if (u.length && sorte() < .7) C.buyUp(S, um(u).k); else break; } return S; }
    // do intermediário pra cima: compra o que mais aumenta os pontos de uma limpeza por moeda gasta
    for (let q = 0; q < 6; q++) {
      const antes = poder(S), l = []; for (const o of podeR()) { const T = imagina(S); T.relics.push({ id: o.id, x: o.id === 'domino' ? 2 : 0 }); T.coins -= RELICS[o.id].price; l.push({ v: poder(T) / antes - 1, p: RELICS[o.id].price, f: () => C.buy(S, o.k) }); } for (const o of podeU()) { const T = imagina(S); T.levels = { ...T.levels, [o.id]: T.levels[o.id] + 1 }; T.coins -= CONFIG.upPrice; l.push({ v: poder(T) / antes - 1, p: CONFIG.upPrice, f: () => C.buyUp(S, o.k) }); }
      if (P.ordem === 3) for (const o of l) o.v *= .6 + sorte() * .8; l.sort((a, b) => b.v / b.p - a.v / a.p || b.v - a.v); const m = l[0]; if (m && m.v > .04) { m.f(); continue; }
      if (P.ordem > 3 && C.canBuyItem(S, 'molde') && !C.hasItem(S, 'molde')) { C.buyItem(S, 'molde'); continue; } if (P.ordem > 3 && !S.shop.rerolls && S.coins >= C.rerollCost(S) + 5) { C.reroll(S); continue; } break;
    }
    return S;
  }

  // ==================== Forja e Baú ====================
  // Iniciante e Casual vão no palpite. Do Intermediário pra cima fica o que mais aumenta uma limpeza típica, e o Baú é recusado se nada melhora
  function premio(S, perfil, sorte) {
    const p = M.premio(S), bom = PERFIS[perfil].ordem > 2, um = l => l[Math.floor(sorte() * l.length)]; if (!p) return false; const forja = M.tipo(S, M.aqui(S)).tela === 'forja', cheia = M.cheia(S);
    if (!bom) return forja || !cheia ? M.aceita(S, um(p.ofertas)) : sorte() < .5 ? M.aceita(S, um(p.ofertas), Math.floor(sorte() * S.relics.length)) : M.aceita(S, null);
    let v = forja ? -1 : poder(S) * 1.02, m = [null]; for (const id of p.ofertas) for (const j of forja || !cheia ? [-1] : S.relics.keys()) { const T = imagina(S); if (forja) { T.levels = { ...S.levels, [id]: S.levels[id] + 1 }; } else T.relics.splice(j < 0 ? T.relics.length : j, j < 0 ? 0 : 1, { id, x: id === 'domino' ? 2 : 0 }); const q = poder(T); if (q > v) { v = q; m = [id, j]; } }
    return M.aceita(S, ...m);
  }

  // ==================== A Caixa de Peças ====================
  // Nenhum robô sabe o que é divertido. Iniciante e Casual pegam qualquer carta (e às vezes pulam); os outros ficam com a que combina, se houver
  function caixa(S, perfil, sorte) {
    const K = node ? require('../../caixa/caixa.js') : root.Caixa, o = K.oferta(S), l = o.cartas, bom = PERFIS[perfil].ordem > 2; if (S.gosto && l.some(c => c.m === S.gosto)) return K.escolhe(S, l.findIndex(c => c.m === S.gosto)); if (!bom && sorte() < .1) return K.escolhe(S, null);
    const j = bom ? l.findIndex(c => c.laco) : -1; return K.escolhe(S, j >= 0 ? j : Math.floor(sorte() * l.length));
  }

  const Robos = { caixa, PERFIS, PESO, premio, fase, compra, sorteio, imagina, poder, forma, planos };
  if (node) module.exports = Robos; else (root.Lab = root.Lab || {}).Robos = Robos;
})(typeof globalThis !== 'undefined' ? globalThis : this);
