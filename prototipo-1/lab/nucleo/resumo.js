// As contas: transforma uma pilha de folhas de fase em números que dá pra comparar. Serve pra gente e pra robô.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const quantil = (o, q) => { if (!o.length) return null; const k = (o.length - 1) * q, a = Math.floor(k); return o[a] + (o[Math.min(o.length - 1, a + 1)] - o[a]) * (k - a); };
  function numeros(l) { const o = l.filter(v => v != null && Number.isFinite(v)).sort((a, b) => a - b), n = o.length; if (!n) return { n: 0, media: null, mediana: null, p10: null, p25: null, p75: null, p90: null, min: null, max: null }; return { n, media: o.reduce((a, b) => a + b, 0) / n, mediana: quantil(o, .5), p10: quantil(o, .1), p25: quantil(o, .25), p75: quantil(o, .75), p90: quantil(o, .9), min: o[0], max: o[n - 1] }; }
  // Intervalo de confiança de 95% de uma proporção (Wilson): com poucas partidas ele é largo, e é bom ver isso
  function intervalo(k, n, z = 1.96) { if (!n) return [0, 1]; const p = k / n, d = 1 + z * z / n, m = (p + z * z / 2 / n) / d, e = z * Math.sqrt(p * (1 - p) / n + z * z / 4 / n / n) / d; return [Math.max(0, m - e), Math.min(1, m + e)]; }
  // Conta quantos valores caem em cada faixa: [[de, até, quantos], ...]
  function faixas(l, larg, de = 0, ate = null) { const v = l.filter(x => x != null && Number.isFinite(x)); if (!v.length) return []; const fim = ate == null ? Math.max(...v) : ate, n = Math.max(1, Math.ceil((fim - de + 1e-9) / larg)), o = Array.from({ length: n }, (_, i) => [de + i * larg, de + (i + 1) * larg, 0]); for (const x of v) o[Math.max(0, Math.min(n - 1, Math.floor((x - de) / larg)))][2]++; return o; }
  const conta = l => { const o = {}; for (const x of l) if (x != null) o[x] = (o[x] || 0) + 1; return o; };

  // Resumo de um monte de fases iguais (mesma configuração e mesmo perfil). Abandono não entra na taxa de vitória
  function fases(L) {
    const F = L.filter(f => f.resultado !== 'abandono'), V = F.filter(f => f.resultado === 'vitoria'), D = F.filter(f => f.resultado === 'derrota'), n = F.length, moedas = V.map(f => f.moedas).filter(Boolean);
    return {
      partidas: n, abandonos: L.length - n, semEncaixe: F.filter(f => f.semEncaixe).length, vitorias: V.length, taxa: n ? V.length / n : null, intervalo: intervalo(V.length, n), motivos: conta(D.map(f => f.motivo)),
      jogadas: numeros(F.map(f => f.jogadas)), jogadasV: numeros(V.map(f => f.jogadas)), distJogadas: conta(V.map(f => f.jogadas)), restantes: numeros(V.map(f => f.restantes)),
      pontos: numeros(F.map(f => f.pontos)), pontosJogada: numeros(F.map(f => f.jogadas ? f.pontos / f.jogadas : null)), distPontos: conta(F.map(f => Math.min(3000, Math.floor(f.pontos / 80) * 80))),
      limpezas: numeros(F.map(f => f.limpezas)), limpezasV: numeros(V.map(f => f.limpezas)), distLimpezas: conta(V.map(f => f.limpezas)), linhas: numeros(F.map(f => f.linhas)),
      primeira: numeros(F.filter(f => f.primeira).map(f => f.primeira)), depois: numeros(V.map(f => f.jogadas - f.primeira)),   // peças entre a primeira limpeza e a vitória
      combos: numeros(F.map(f => f.combos)), maiorCombo: numeros(F.map(f => f.maiorCombo)), distCombo: conta(F.map(f => f.maiorCombo)), maiorJogada: numeros(F.map(f => f.maiorJogada)), ocupMax: numeros(F.map(f => f.ocupMax)),
      cristais: numeros(F.map(f => f.cristais || 0)), eco: numeros(F.map(f => f.eco || 0)), temCristal: F.some(f => f.cristaisTem),
      moedas: numeros(moedas.map(m => m.total)), sobra: numeros(moedas.map(m => m.sobra)), sobraCheia: moedas.length ? moedas.filter(m => m.sobra >= 3).length / moedas.length : null,
      itens: numeros(F.map(f => Object.values(f.itens).reduce((a, b) => a + b, 0))), reliquias: numeros(F.map(f => Object.values(f.reliquias).reduce((a, b) => a + b, 0))),
    };
  }
  // Quanto do resultado vem das peças (a semente) e quanto de como se joga: grupos = [[valores da semente 1], [da semente 2], ...], cada um
  // com várias partidas do mesmo perfil. Devolve a fatia explicada pela semente, de 0 a 1 (correlação intraclasse)
  function sorte(grupos) { const g = grupos.filter(x => x.length > 1), k = g[0] ? g[0].length : 0, N = g.length; if (!k || N < 2) return null; const m = g.map(x => x.reduce((a, b) => a + b, 0) / k), G = m.reduce((a, b) => a + b, 0) / N, entre = k * m.reduce((a, x) => a + (x - G) ** 2, 0) / (N - 1), dentro = g.reduce((a, x, i) => a + x.reduce((b, y) => b + (y - m[i]) ** 2, 0), 0) / (N * (k - 1)); return entre + (k - 1) * dentro > 0 ? Math.max(0, (entre - dentro) / (entre + (k - 1) * dentro)) : 0; }

  const Resumo = { numeros, intervalo, faixas, conta, fases, sorte, quantil };
  if (node) module.exports = Resumo; else (root.Lab = root.Lab || {}).Resumo = Resumo;
})(typeof globalThis !== 'undefined' ? globalThis : this);
