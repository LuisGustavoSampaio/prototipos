// Uma partida de robô, do começo ao fim, com a mesma folha de anotações que a gente usa.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, L = node ? { Regras: require('./regras.js'), Registro: require('./registro.js'), Robos: require('./robos.js') } : root.Lab, M = node ? require('../../mapa/mapa.js') : root.Mapa, C = M.nucleo;

  // joga a fase em que a partida está e devolve a folha dela
  function umaFase(S, perfil, sorte) {
    const F = L.Registro.abre(S, M.aqui(S)); L.Robos.fase(S, perfil, sorte, { peca: ev => L.Registro.jogada(F, S, ev), item: (id, ev) => { L.Registro.item(F, id); if (ev) L.Registro.jogada(F, S, ev, false); } }); return L.Registro.fecha(F, S);
  }
  // cfg: configuração (regras.js). i: número da semente do experimento. rep: outra "sorte" do mesmo perfil com as mesmas peças
  function partida(cfg, i, perfil, rep = 0) {
    return L.Regras.com(cfg, () => {
      const semente = L.Regras.semente(i), sorte = L.Robos.sorteio(semente * 31 + L.Robos.PERFIS[perfil].ordem * 7 + rep * 104729), S = L.Regras.monta(cfg, semente), out = { perfil, i, semente, rep, fases: [], venceu: false };
      if (cfg.modo === 'fase') { const F = umaFase(S, perfil, sorte); out.fases.push(F); out.venceu = F.resultado === 'vitoria'; return out; }
      const via = cfg.rota; out.lojas = [];
      for (const id of ['primeira', 'loja1', via, 'loja2', via + '2', 'loja3', 'quarta', 'loja4', 'chefe']) {
        if (M.tipo(S, id).tela === 'loja') { const antes = S.coins; M.entra(S, id); L.Robos.compra(S, perfil, sorte); out.lojas.push({ chegou: antes, saiu: S.coins, reliquias: S.relics.length, itens: S.items.length, melhorias: S.stats.ups }); M.sai(S); continue; }
        M.entra(S, id); const F = umaFase(S, perfil, sorte); out.fases.push(F); if (F.resultado !== 'vitoria') { out.parou = id; return out; }
      }
      out.venceu = true; out.build = S.relics.map(r => r.id); return out;
    });
  }
  const Simula = { partida, umaFase };
  if (node) module.exports = Simula; else (root.Lab = root.Lab || {}).Simula = Simula;
})(typeof globalThis !== 'undefined' ? globalThis : this);
