// Uma partida de robô, do começo ao fim, com a mesma folha de anotações que a gente usa.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, L = node ? { Regras: require('./regras.js'), Registro: require('./registro.js'), Robos: require('./robos.js') } : root.Lab, M = node ? require('../../mapa/mapa.js') : root.Mapa, C = M.nucleo;

  // joga a fase em que a partida está e devolve a folha dela
  function umaFase(S, perfil, sorte) {
    const F = L.Registro.abre(S, M.aqui(S)); L.Robos.fase(S, perfil, sorte, { peca: ev => L.Registro.jogada(F, S, ev), item: (id, ev) => { L.Registro.item(F, id); if (ev) L.Registro.jogada(F, S, ev, false); } }); return L.Registro.fecha(F, S);
  }
  // Anda pelo mapa de verdade, de onde a partida está até vencer, perder ou chegar em `para`. Nas bifurcações segue cfg.rota ('normal', 'elite'
  // ou 'mista', que sorteia cada uma) e cfg.premio ('forja', 'bau' ou '', que sorteia)
  function anda(S, cfg, perfil, sorte, out, para) {
    const um = l => l[Math.floor(sorte() * l.length)], qual = l => l.length < 2 ? l[0] : M.tipo(S, l[0]).gratis ? cfg.premio || um(l) : M.lugar(S, l[0]).tipo === 'predio' ? cfg.lado ? 'torre' + cfg.lado : um(l) : cfg.rota === 'mista' ? um(l) : l.find(id => M.lugar(S, id).tipo === (cfg.rota === 'elite' ? 'elite' : 'fase'));
    while (!M.acabou(S)) {
      const id = M.naPorta(S) ? M.aqui(S) : qual(M.livres(S)); if (!id || id === para) return; const antes = S.coins, tela = M.entra(S, id);
      if (tela === 'loja') { L.Robos.compra(S, perfil, sorte); out.lojas.push({ chegou: antes, saiu: S.coins, reliquias: S.relics.length, itens: S.items.length, melhorias: S.stats.ups }); M.sai(S); }
      else if (tela === 'fase') { const F = umaFase(S, perfil, sorte); out.fases.push(F); if (F.resultado !== 'vitoria') { out.parou = id; return; } if (id === 'chefe') out.vale = true; if (id === 'guardiao') out.mina = true; if (S.caixa && S.caixa.oferta) L.Robos.caixa(S, perfil, sorte); }
      else if (tela !== 'portao') { L.Robos.premio(S, perfil, sorte); const p = S.mapa.premios[id]; out.premio = { lugar: id, escolheu: p.escolheu, saiu: p.saiu }; }
    }
  }
  // Uma chegada na mina feita por robô: ele joga o Vale inteiro, com as regras e as lojas de sempre, até vencer. Devolve a partida na entrada, ou null se perdeu
  function chegada(cfg, semente, perfil) {
    return L.Regras.com(cfg, () => { const S = L.Regras.monta(cfg, semente), sorte = L.Robos.sorteio(semente * 31 + 7), out = { fases: [], lojas: [] }; anda(S, cfg, perfil, sorte, out, 'portao'); return out.vale && M.entra(S, 'portao') ? S : null; });
  }
  // A mesma coisa na entrada da Cidade: ele vence o Vale e as Minas de verdade. gosto: o material que ele prefere na Caixa, pra juntar uma estratégia
  function chegadaCidade(cfg, semente, perfil, gosto, receitaAntiga = false) {
    return L.Regras.com(cfg, () => { const S = L.Regras.monta({ ...cfg, cidade: 'sim' }, semente), sorte = L.Robos.sorteio(semente * 31 + 7), out = { fases: [], lojas: [] }; if (receitaAntiga) S.mapa.v = 2; S.gosto = gosto || undefined; anda(S, cfg, perfil, sorte, out, 'subida'); delete S.gosto; return out.mina && M.entra(S, 'subida') ? S : null; });
  }
  // cfg: configuração (regras.js). i: número da semente do experimento. rep: outra "sorte" do mesmo perfil com as mesmas peças
  function partida(cfg, i, perfil, rep = 0) {
    return L.Regras.com(cfg, () => {
      const semente = L.Regras.semente(i), sorte = L.Robos.sorteio(semente * 31 + L.Robos.PERFIS[perfil].ordem * 7 + rep * 104729), S = L.Regras.monta(cfg, semente), out = { perfil, i, semente, rep, fases: [], venceu: false };
      if (cfg.modo === 'fase') { const F = umaFase(S, perfil, sorte); out.fases.push(F); out.venceu = F.resultado === 'vitoria'; return out; }
      out.lojas = []; out.vale = false; anda(S, cfg, perfil, sorte, out); out.rota = M.escolhas(S).map(e => e.id); out.venceu = S.status === 'victory'; out.build = S.relics.map(r => r.id); if (S.caixa) out.caixa = { pecas: S.caixa.pecas, feitas: S.caixa.feitas, rendeu: S.caixa.rendeu }; return out;   // vale: passou da primeira região
    });
  }
  const Simula = { partida, umaFase, anda, chegada, chegadaCidade };
  if (node) module.exports = Simula; else (root.Lab = root.Lab || {}).Simula = Simula;
})(typeof globalThis !== 'undefined' ? globalThis : this);
