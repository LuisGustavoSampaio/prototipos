// A praça é do perfil local, não da aventura. Só consulta fatos que ainda temos.
(function (root) {
  'use strict';
  const C = typeof module !== 'undefined' && module.exports ? require('../core.js') : root.Core;
  const niveis = Object.keys(C.CONFIG.difficulties);
  const nivel = id => niveis.includes(id);
  const reliquia = id => typeof id === 'string' && Object.hasOwn(C.RELICS, id);
  const inteiro = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
  const paleta = [1, 2, 3, 0, 0, 3, 2, 1];
  const cores = l => Array.isArray(l) && l.length === 8 && l.every(x => Number.isInteger(x) && x >= 0 && x <= 4) ? l.slice() : null;

  // A ponte só usa até cinco faixas. Aqui interessa a última da última cascata,
  // inclusive quando veio do deslize. A coluna é lida de baixo para cima.
  function ultima(ev) {
    for (let i = (ev?.steps?.length || 0) - 1; i >= 0; i--) {
      const s = ev.steps[i], x = s.cols?.at(-1), y = s.rows?.at(-1);
      if (s.before?.length !== 64 || (x == null && y == null)) continue;
      return cores(Array.from({ length: 8 }, (_, j) => s.before[x != null ? (7 - j) * 8 + x : y * 8 + j]));
    }
    return null;
  }
  function le(d, colecao) {
    const p = { v: 1, primeira: null, legado: !!d?.legado, bandeiras: [], coroas: {}, ultima: '' };
    const f = d?.primeira;
    if (f && nivel(f.diff)) {
      const reliquias = Array.isArray(f.reliquias) ? f.reliquias.filter(reliquia).slice(0, C.CONFIG.maxRelics) : [];
      p.primeira = { diff: f.diff, pontos: inteiro(f.pontos), aventuras: inteiro(f.aventuras), cores: cores(f.cores), reliquias,
        destaque: reliquias.includes(f.destaque) ? f.destaque : null, rendeu: inteiro(f.rendeu) };
    }
    // Vitórias antigas só no Guardião não comprovam o pouso da Cidade.
    if (!p.primeira && colecao?.venceu?.includes('carregador')) p.legado = true;
    if (Array.isArray(d?.bandeiras)) p.bandeiras = niveis.filter(id => d.bandeiras.includes(id));
    for (const [id, diff] of Object.entries(d?.coroas || {})) if (reliquia(id) && nivel(diff)) p.coroas[id] = diff;
    if (typeof d?.ultima === 'string') p.ultima = d.ultima;
    return p;
  }
  function vista(p) {
    return p && (p.primeira || p.legado) ? { ...p, cores: p.primeira?.cores || paleta.slice(), diff: p.primeira?.diff || null } : null;
  }
  function venceu(S) {
    return !!S && S.status === 'victory' && S.mapa?.r === 2 && S.mapa.trilha?.at(-1) === 'carregador'
      && S.boss === 'carregador' && nivel(S.diff) && !!S.marca && !S.lab?.atalho && (!S.lab?.cfg || S.lab.cfg.id === 'jogo');
  }
  // Uma única gravação reúne lembrança, bandeira e coroas antes da comemoração.
  function registra(p, S, ev, colecao) {
    if (!venceu(S) || p.ultima === S.marca) return null;
    const inedita = !p.primeira && !p.legado, bandeira = !p.bandeiras.includes(S.diff), novas = [];
    const cartas = (S.relics || []).filter(r => reliquia(r.id));
    if (!p.primeira) {
      const melhor = cartas.filter(r => r.id !== 'juros' && r.pts > 0).sort((a, b) => b.pts - a.pts)[0];
      const n = colecao?.n, contagem = !p.legado && !colecao?.antes && n && n.sabe === n.fim && !n.vitorias;
      p.primeira = { diff: S.diff, pontos: inteiro(S.stats.points), cores: ultima(ev), reliquias: cartas.map(r => r.id),
        destaque: melhor?.id || null, rendeu: inteiro(melhor?.pts), aventuras: contagem ? inteiro(n.fim) + 1 : 0 };
    }
    if (bandeira) p.bandeiras = niveis.filter(id => id === S.diff || p.bandeiras.includes(id));
    for (const { id } of cartas) {
      if (niveis.indexOf(S.diff) > niveis.indexOf(p.coroas[id])) {
        p.coroas[id] = S.diff;
        novas.push(id);
      }
    }
    p.ultima = S.marca;
    return { inedita, bandeira, novas };
  }
  const Praca = { le, vista, ultima, venceu, registra };
  if (typeof module !== 'undefined' && module.exports) module.exports = Praca;
  else root.Praca = Praca;
})(typeof globalThis !== 'undefined' ? globalThis : this);
