// Os gráficos do laboratório. Recebem números prontos e devolvem elementos; não sabem o que é uma partida.
// Barras finas a partir de uma linha só, rótulo de texto do lado (nunca na cor do dado), dica ao passar o dedo ou o mouse, e a
// tabela com os mesmos números logo abaixo, montada por quem chama.
(function (root) {
  'use strict';
  const L = root.Lab;
  const h = (tag, o = {}, ...f) => { const e = document.createElement(tag); for (const k in o) { if (o[k] == null || o[k] === false) continue; if (k === 'class') e.className = o[k]; else if (k === 'style') e.style.cssText = o[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), o[k]); else e.setAttribute(k, o[k] === true ? '' : o[k]); } for (const x of f.flat(9)) if (x != null && x !== false) e.append(x instanceof Node ? x : document.createTextNode(String(x))); return e; };
  const n1 = v => v == null ? '–' : (Math.round(v * 10) / 10).toLocaleString('pt-BR'), n0 = v => v == null ? '–' : Math.round(v).toLocaleString('pt-BR'), pc = v => v == null ? '–' : (v > 0 && v < .005 ? '<1' : v < 1 && v > .995 ? '>99' : Math.round(v * 100)) + '%', seg = v => v == null ? '–' : (v >= 90 ? Math.floor(v / 60) + ' min ' + String(Math.round(v % 60)).padStart(2, '0') : n1(v)) + ' s';

  // ---------- Dica ----------
  // [[valor, nome, cor], ...] com um título. Aparece com mouse, dedo ou foco do teclado
  let balao = null; const caixa = r => { if (!balao || balao.parentNode !== r) { balao = h('div', { class: 'dica', role: 'status', hidden: true }); r.append(balao); } return balao; };
  function dica(el, titulo, linhas) {
    el.tabIndex = 0; el.setAttribute('aria-label', titulo + ': ' + linhas.map(([v, n]) => n + ' ' + v).join(', '));
    const abre = (x, y) => { const b = caixa(el.closest('dialog') || el.getRootNode()); b.replaceChildren(h('b', {}, titulo), ...linhas.map(([v, n, c]) => h('div', {}, c && h('i', { style: 'background:' + c }), h('strong', {}, v), h('span', {}, n)))); b.hidden = false; const q = b.getBoundingClientRect(); b.style.left = Math.max(6, Math.min(innerWidth - q.width - 6, x - q.width / 2)) + 'px'; b.style.top = (y - q.height - 12 < 6 ? y + 18 : y - q.height - 12) + 'px'; }, fecha = () => { if (balao) balao.hidden = true; };
    el.addEventListener('pointermove', e => abre(e.clientX, e.clientY)); el.addEventListener('pointerdown', e => abre(e.clientX, e.clientY)); el.addEventListener('pointerleave', fecha); el.addEventListener('focus', () => { if (el.matches(':focus-visible')) { const q = el.getBoundingClientRect(); abre(q.left + q.width / 2, q.top); } }); el.addEventListener('blur', fecha); return el;
  }
  const legenda = l => h('div', { class: 'legenda' }, l.map(([nome, cor]) => h('span', {}, h('i', { style: 'background:' + cor }), nome)));
  const cartao = (titulo, sub, ...f) => h('section', { class: 'grafico' }, h('h3', {}, titulo), sub && h('p', { class: 'sub' }, sub), ...f);

  // ---------- Barras deitadas, em grupos ----------
  // grupos: [{ nome, itens: [{ nome, valor, cor, de, ate, dica: [[v, n], ...] }] }]. de e ate: o intervalo de confiança
  function barras({ grupos, max, fmt = n1, solto }) {
    const M = max || Math.max(1e-9, ...grupos.flatMap(g => g.itens.map(i => i.ate || i.valor || 0)));
    return h('div', { class: 'barras' + (solto ? ' solto' : '') }, grupos.map(g => h('div', { class: 'grupo' }, g.nome && h('div', { class: 'gnome' }, g.nome), g.itens.map(i => { const p = Math.max(0, (i.valor || 0) / M * 100), l = h('div', { class: 'barra' }, h('span', { class: 'bnome' }, i.nome), h('div', { class: 'trilho' }, h('i', { class: 'cheio', style: 'width:' + p + '%;background:' + i.cor }), i.ate != null && h('i', { class: 'ic', style: 'left:' + i.de / M * 100 + '%;width:' + (i.ate - i.de) / M * 100 + '%' })), h('span', { class: 'bval' }, i.valor == null ? '–' : fmt(i.valor))); return dica(l, (g.nome ? g.nome + ' · ' : '') + i.nome, i.dica || [[fmt(i.valor), '']]); }))));
  }
  // ---------- Faixa: do 10% menor ao 10% maior, com a mediana marcada ----------
  function faixas({ grupos, max, marcas, fmt = n0 }) {
    const x = v => Math.max(0, Math.min(100, v / max * 100)); return h('div', { class: 'barras faixas' }, h('div', { class: 'eixo' }, h('span', { class: 'bnome' }), h('div', { class: 'trilho' }, marcas.filter(m => x(m) < 96).map(m => h('span', { style: 'left:' + x(m) + '%' }, fmt(m)))), h('span', { class: 'bval' })),
      grupos.map(g => h('div', { class: 'grupo' }, g.nome && h('div', { class: 'gnome' }, g.nome), g.itens.map(i => dica(h('div', { class: 'barra' }, h('span', { class: 'bnome' }, i.nome), h('div', { class: 'trilho' }, marcas.map(m => h('i', { class: 'grade', style: 'left:' + x(m) + '%' })), i.med != null && h('i', { class: 'vai', style: 'left:' + x(i.p10) + '%;width:' + Math.max(.6, x(i.p90) - x(i.p10)) + '%;background:' + i.cor }), i.med != null && h('i', { class: 'bola', style: 'left:' + x(i.med) + '%;background:' + i.cor })), h('span', { class: 'bval' }, i.med == null ? '–' : fmt(i.med))), (g.nome ? g.nome + ' · ' : '') + i.nome, i.dica)))));
  }
  // ---------- Pontos: uma bolinha por partida, com uma faixa de referência ----------
  function pontos({ linhas, max, marcas, ref, fmt = seg }) {
    const x = v => Math.max(0, Math.min(100, v / max * 100)); return h('div', { class: 'barras faixas' }, h('div', { class: 'eixo' }, h('span', { class: 'bnome' }), h('div', { class: 'trilho' }, marcas.filter(m => x(m) < 96).map(m => h('span', { style: 'left:' + x(m) + '%' }, fmt(m)))), h('span', { class: 'bval' }, 'mediana')),
      linhas.map(l => h('div', { class: 'barra alta' }, h('span', { class: 'bnome' }, l.nome), h('div', { class: 'trilho' }, ref && h('i', { class: 'ref', style: 'left:' + x(ref[0]) + '%;width:' + (x(ref[1]) - x(ref[0])) + '%' }), marcas.map(m => h('i', { class: 'grade', style: 'left:' + x(m) + '%' })), l.valores.map((v, k) => dica(h('i', { class: 'bola' + (v.oco ? ' oca' : ''), style: 'left:' + x(v.v) + '%;top:' + (30 + (k * 37 % 41)) + '%;' + (v.oco ? 'border-color:' : 'background:') + l.cor }), l.nome, [[fmt(v.v), v.nome]])), l.mediana != null && h('i', { class: 'mediana', style: 'left:' + x(l.mediana) + '%' })), h('span', { class: 'bval' }, fmt(l.mediana)))));
  }
  // ---------- Pilha: partes de um todo, uma linha por configuração ----------
  function pilhas({ linhas, partes, fmt = pc, total }) {
    return h('div', {}, legenda(partes.map(p => [p.nome, p.cor])), h('div', { class: 'barras pilhas' }, linhas.map(l => { const T = total || partes.reduce((a, p) => a + (l.valores[p.id] || 0), 0) || 1; return h('div', { class: 'barra' }, h('span', { class: 'bnome' }, l.nome), h('div', { class: 'trilho' }, partes.filter(p => l.valores[p.id] > 0).map(p => { const v = l.valores[p.id], w = v / T * 100; return dica(h('i', { class: 'parte', style: 'width:' + w + '%;background:' + p.cor }, w > 13 ? h('span', {}, fmt(v)) : null), l.nome, partes.map(q => [fmt(l.valores[q.id] || 0), q.nome, q.cor])); })), h('span', { class: 'bval' }, l.fim || '')); })));
  }
  // ---------- Calor: distribuição por linha, uma cor só, com o número dentro ----------
  function calor({ linhas, colunas, canto, fmt = pc }) {
    const tom = v => v < .005 ? 'transparent' : 'rgba(51,140,237,' + (.14 + Math.min(1, v) * .86).toFixed(2) + ')';
    return h('div', { class: 'rola' }, h('table', { class: 'calor' }, h('thead', {}, h('tr', {}, h('th', {}, canto || ''), colunas.map(c => h('th', {}, c)))), h('tbody', {}, linhas.map(l => h('tr', {}, h('th', {}, l.nome), l.valores.map((v, k) => { const td = h('td', { style: 'background:' + (v == null ? 'transparent' : tom(v)) }, v == null ? '–' : v < .005 ? '·' : fmt(v)); return v == null ? td : dica(td, l.nome, [[fmt(v), (l.que || '') + ' ' + colunas[k], '#338ced']]); }))))));
  }
  // ---------- Opinião: o ideal no meio, curto pra um lado e longo pro outro ----------
  const OPINIAO = [['Muito curta', '#2370cd'], ['Curta', '#6aabf1'], ['Ideal', '#5d7072'], ['Longa', '#ef9a86'], ['Muito longa', '#dc5b48']];
  function opiniao(linhas) { return h('div', {}, legenda(OPINIAO), h('div', { class: 'barras opiniao' }, linhas.map(l => { const n = l.valores.reduce((a, b) => a + b, 0) || 1, meio = l.valores[2] / 2, esq = l.valores[0] + l.valores[1] + meio; return h('div', { class: 'barra' }, h('span', { class: 'bnome' }, l.nome), h('div', { class: 'trilho' }, h('i', { class: 'meio' }), h('div', { class: 'desliza', style: 'left:' + (50 - esq / n * 50) + '%' }, l.valores.map((v, k) => v ? dica(h('i', { class: 'parte', style: 'width:' + v / n * 100 + '%;background:' + OPINIAO[k][1] }, v / n > .14 ? h('span', {}, v) : null), l.nome, l.valores.map((q, j) => [q, OPINIAO[j][0], OPINIAO[j][1]])) : null))), h('span', { class: 'bval' }, l.valores.reduce((a, b) => a + b, 0) || '–')); }))); }
  // ---------- Tabela ----------
  function tabela(cab, linhas, cls) { return h('div', { class: 'rola' }, h('table', { class: 'tab ' + (cls || '') }, h('thead', {}, h('tr', {}, cab.map(c => h('th', {}, c)))), h('tbody', {}, linhas.map(l => h('tr', {}, l.map((c, k) => k ? h('td', {}, c) : h('th', {}, c))))))); }

  L.Graficos = { h, n0, n1, pc, seg, dica, legenda, cartao, barras, faixas, pontos, pilhas, calor, opiniao, OPINIAO, tabela, PERFIL: { iniciante: '#cce3fd', casual: '#9dc8f7', intermediario: '#6aabf1', experiente: '#338ced', avancado: '#2370cd' }, COR: { azul: '#338ced', laranja: '#e76624', agua: '#00a888', amarelo: '#d28e05' } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
