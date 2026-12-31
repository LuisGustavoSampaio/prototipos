// Os desafios que a pessoa já cumpriu e o que cada um abriu. Só dados e contas: o que conta em cada jogada está em core.js (DESAFIOS, contaDesafios), e quem
// guarda no aparelho é o index.html. Roda igual no navegador e no Node.
//
// Vale pra sempre, entre aventuras, ganhando ou perdendo. Cada aventura leva em S.desafio quanto andou nela, e aqui fica anotado quanto dela já entrou: a conta
// pode ser refeita à vontade. Recarregar, abrir duas abas ou voltar pra um salvamento de antes não perde nem repete nada. É a mesma ideia do Farol.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, C = node ? require('./core.js') : root.Core, B = node ? require('./broches/broches.js') : root.Broches, { DESAFIOS } = C, IDS = Object.keys(DESAFIOS), LEMBRA = 12;

  // prog: quanto já foi feito de cada um   partes: de que aventura veio ({ m: a marca dela, n: quanto dela já entrou })
  // abertas: as relíquias que já podem aparecer   encomendas: as que o Bob ainda vai reservar numa loja
  const vazio = () => ({ v: 1, prog: {}, partes: {}, abertas: [], encomendas: [] }), inteiro = v => Math.max(0, Math.floor(+v) || 0), lista = l => [...new Set(Array.isArray(l) ? l : [])];
  // O que veio do navegador pode estar velho ou estragado: só passa o que faz sentido hoje. Desafio completo sempre abre o que promete
  function arruma(d) {
    const o = vazio(); if (!d || typeof d !== 'object') return o; const trancadas = IDS.map(id => DESAFIOS[id].relic), ob = x => x && typeof x === 'object' ? x : {};
    for (const id of IDS) { const n = Math.min(DESAFIOS[id].de, inteiro(ob(d.prog)[id])); if (n) o.prog[id] = n; const p = ob(d.partes)[id]; o.partes[id] = (Array.isArray(p) ? p : []).filter(x => x && x.m && typeof x.m === 'string').map(x => ({ m: x.m, n: inteiro(x.n) })).slice(-LEMBRA); if (!o.partes[id].length) delete o.partes[id]; }
    o.abertas = lista(d.abertas).filter(r => trancadas.includes(r)); for (const id of IDS) if (o.prog[id] >= DESAFIOS[id].de && !o.abertas.includes(DESAFIOS[id].relic)) o.abertas.push(DESAFIOS[id].relic);
    o.encomendas = lista(d.encomendas).filter(r => o.abertas.includes(r)); return o;
  }
  const doId = (d, id) => d.partes[id] || (d.partes[id] = []), daAventura = (d, id, m) => ((d.partes[id] || []).find(x => x.m === m) || { n: 0 }).n;
  // Passa pra pessoa o que a aventura andou, e tira da lista a encomenda que já foi mostrada ou que ela conseguiu por outro caminho. Devolve true se algo mudou
  function confere(d, S) {
    if (!S || !S.desafio) return false; const antes = JSON.stringify(d), m = B.marca(S);
    for (const id of IDS) {
      const q = S.desafio[id], D = DESAFIOS[id]; if (!q || !q.foi) continue; const l = doId(d, id); let p = l.find(x => x.m === m); if (!p) l.push(p = { m, n: 0 });
      if (q.foi > p.n) { d.prog[id] = Math.min(D.de, inteiro(d.prog[id]) + q.foi - p.n); p.n = q.foi; } if (l.length > LEMBRA) l.splice(0, l.length - LEMBRA);
      if (d.prog[id] >= D.de && !d.abertas.includes(D.relic)) { d.abertas.push(D.relic); d.encomendas.push(D.relic); }
    }
    d.encomendas = d.encomendas.filter(r => !(S.encomendou || []).includes(r) && !C.hasRelic(S, r)); return JSON.stringify(d) !== antes;
  }
  // Põe na aventura o que a pessoa já tem. nova: ela está começando agora. Pode ser chamado à vontade
  function prepara(d, S, nova) {
    confere(d, S); const m = B.marca(S), velho = S.desafio || {}; S.desafio = {};
    for (const id of IDS) S.desafio[id] = { foi: 0, ...velho[id], tinha: Math.max(0, inteiro(d.prog[id]) - daAventura(d, id, m)) };
    S.abertas = d.abertas.slice(); if (nova) S.noInicio = d.abertas.slice(); const e = d.encomendas.find(r => !(S.encomendou || []).includes(r) && !C.hasRelic(S, r)); if (e) S.encomenda = e; else delete S.encomenda; return S;
  }
  // Como está cada um, pra Coleção: { foi, de, aberta, texto, pista }, pela relíquia que ele abre. null = ela não depende de desafio
  function de(d, relic) { const id = IDS.find(x => DESAFIOS[x].relic === relic), D = DESAFIOS[id]; return D ? { id, foi: inteiro(d.prog[id]), de: D.de, aberta: d.abertas.includes(relic), texto: D.texto, pista: D.pista } : null; }
  // O que esta aventura andou, pro resumo do fim: [{ relic, foi, de, abriu }]
  const resumo = S => IDS.filter(id => S && S.desafio && S.desafio[id] && S.desafio[id].foi > 0).map(id => ({ relic: DESAFIOS[id].relic, foi: Math.min(DESAFIOS[id].de, S.desafio[id].tinha + S.desafio[id].foi), de: DESAFIOS[id].de, abriu: !!S.desafio[id].abriu }));

  const Desafios = { vazio, arruma, confere, prepara, de, resumo, IDS };
  if (node) module.exports = Desafios; else root.Desafios = Desafios;
})(typeof globalThis !== 'undefined' ? globalThis : this);
