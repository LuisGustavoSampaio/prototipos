// O que o laboratório guarda, sempre neste navegador e sempre com nomes que começam com minas-do-eco-2-.
// Nada sai daqui sozinho: exportar baixa um arquivo, importar lê um arquivo que a pessoa escolheu.
(function (root) {
  'use strict';
  const L = root.Lab, PRE = 'minas-do-eco-2-', Regras = L.Regras;
  const le = (k, d) => { try { const v = JSON.parse(localStorage.getItem(PRE + k)); return v == null ? d : v; } catch (e) { return d; } };
  const poe = (k, v) => { try { localStorage.setItem(PRE + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  let partidas = le('partidas', []), configs = le('configs', []).map(Regras.nova), robos = le('robos', []);
  // Chegadas na mina: a partida inteira, guardada na hora em que o portão foi atravessado. Só as 12 mais novas
  let chegadas = le('chegadas', []); if (!Array.isArray(chegadas)) chegadas = [];
  if (!Array.isArray(partidas)) partidas = []; if (!Array.isArray(robos)) robos = [];

  // As combinações prontas não mudam; as outras são de quem usa
  const todas = () => [...Regras.PRONTAS, ...Regras.SOLO, ...Regras.COM_BROCHE, ...Regras.AVENTURA, ...configs], acha = id => todas().find(c => c.id === id);
  // Uma partida guardada pode ser de uma configuração que já foi apagada: ela leva a própria junto
  function guarda(p) { const i = partidas.findIndex(x => x.id === p.id); if (i < 0) partidas.push(p); else partidas[i] = p; Dados.cheio = !poe('partidas', partidas); return p; }

  // ==================== Exportar ====================
  // CSV no padrão brasileiro (ponto e vírgula, vírgula decimal): abre direto no Excel e no Google Planilhas
  const campo = v => v == null ? '' : typeof v === 'number' ? String(Math.round(v * 1000) / 1000).replace('.', ',') : /[";\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
  const tabela = (cols, linhas) => '\ufeff' + [cols.join(';'), ...linhas.map(l => l.map(campo).join(';'))].join('\r\n') + '\r\n', soma = o => Object.values(o || {}).reduce((a, b) => a + b, 0), s = ms => ms == null ? null : ms / 1000;
  function csvPartidas(l = partidas) {
    const cols = ['partida', 'quando', 'configuracao', 'modo', 'semente', 'as_cegas', 'toque', 'fase', 'chefe', 'meta', 'pecas', 'resultado', 'motivo', 'pecas_usadas', 'pecas_restantes', 'pontos', 'pontos_por_jogada', 'limpezas', 'linhas', 'maior_combo', 'maior_jogada', 'ocupacao_maxima', 'reliquias_ativadas', 'consumiveis_usados', 'cadeias', 'blocos_soltos', 'bloquinhos_usados', 'bloquinhos_devolvidos', 'moedas_base', 'moedas_sobra', 'moedas_juros', 'moedas_bonus', 'moedas_total', 'tempo_total_s', 'tempo_ativo_s', 'reflexao_s', 'arrasto_s', 'animacao_bloqueante_s', 'desfecho_s', 'media_entre_jogadas_s', 'mapa_s', 'loja_s', 'placar_s', 'transicoes_s', 'dicas_s', 'pausa_s', 'diversao', 'dificuldade_percebida', 'satisfacao_pontuacao', 'controle', 'jogar_de_novo', 'duracao_percebida', 'mudou_o_jeito', 'comecou_sem_encaixe', 'cristais_quebrados', 'cristais_na_fase', 'pontos_de_eco', 'rota', 'premio', 'premio_escolhido', 'reliquia_que_saiu', 'chegada', 'chegada_feita_por', 'broche', 'construcao', 'tabuleiro_vazio', 'metas', 'pontos_do_que_caiu', 'etapas_da_maior_cascata', 'tabuleiro_esvaziado', 'especiais_usadas', 'trocas_de_ombro', 'trocas_que_fecharam', 'pontos_das_trocas', 'trocas_seguradas', 'fragilidade_versao', 'casa_torta_versao', 'alivio_versao', 'quanto_a_meta_desceu', 'toques_pra_espiar', 'linhas_pela_quebra', 'estilhacos_limpos', 'pontos_da_fragilidade', 'entendi', 'cascata_de_proposito', 'estrategia_poderosa', 'especiais_mudaram', 'construcao_divertida', 'chefe_justo', 'tamanho', 'prefiro', 'vontade_de_novo', 'vi_a_fragilidade_agir', 'usei_a_troca', 'versao_preferida'];
    const linhas = []; for (const p of l) for (const f of p.fases) { const t = f.tempos || {}, m = f.moedas || {}, a = p.avaliacao || {}, g = p.tempos || {}, ativo = (t.reflexao || 0) + (t.arrasto || 0), total = ativo + (t.animacao || 0); linhas.push([p.id, p.quando, p.cfg.nome, p.cfg.modo, p.semente, p.cego ? 'sim' : 'não', p.toque ? 'sim' : 'não', f.lugar, f.chefe, f.meta, f.pecas, f.resultado, f.motivo, f.jogadas, f.restantes, f.pontos, f.jogadas ? f.pontos / f.jogadas : null, f.limpezas, f.linhas, f.maiorCombo, f.maiorJogada, f.ocupMax, soma(f.reliquias), soma(f.itens), f.cadeias, f.soltos, f.bloquinhos, f.devolvidas, m.base, m.sobra, m.juros, m.extra, m.total, s(total), s(ativo), s(t.reflexao), s(t.arrasto), s(t.animacao), s(t.desfecho), f.jogadas ? s(total / f.jogadas) : null, s(g.mapa), s(g.loja), s(g.placar), s(g.transicao), s(g.dicas), s(g.pausa), a.diversao, a.dificuldade, a.satisfacao, a.controle, a.denovo, a.duracao, a.mudou, f.semEncaixe ? 'sim' : 'não', f.cristais || 0, f.cristaisTem || 0, f.eco || 0, (p.rota || []).join(' > '), ...(p.premio ? [p.premio.lugar, p.premio.escolheu || 'recusou', p.premio.saiu] : [null, null, null]), p.chegada, p.chegadaDe, p.cfg.broche, f.predio, p.cfg.vazio ? 'sim' : 'não', p.cfg.cidade ? p.cfg.faixa : null, f.ptsQueda, f.etapas, f.vazios, f.especiais, f.ombros, f.ombroFechou, f.ombroPts, f.ombroSegurou, ...(p.cfg.cidade ? [{ '': 'original', B: 'golpe', D: 'estilhacos' }[p.cfg.fragil || ''], p.cfg.torta ? 'com fragilidade' : 'para todos', { '': 'original', so: 'so reacao', peso: 'meta diminui' }[p.cfg.alivio || '']] : [null, null, null]), f.alivioPts, f.espiadas, f.golpes, f.estilhacos, f.ptsFragil, a.c_entendi, a.c_proposito, a.c_poder, a.c_especiais, a.c_construcao, a.c_chefe, a.c_longa, a.c_prefiro, a.c_denovo, a.c_fragil, a.c_troca, a.c_versao]); }
    return tabela(cols, linhas);
  }
  function csvRobos(grupos) {
    const cols = ['conjunto', 'configuracao', 'perfil', 'fase', 'meta', 'pecas', 'partidas', 'taxa_de_vitoria', 'intervalo_min', 'intervalo_max', 'pecas_usadas_media', 'pecas_usadas_mediana', 'limpezas_media', 'primeira_limpeza_mediana', 'pecas_apos_primeira_limpeza', 'maior_combo_medio', 'maior_jogada_media', 'pontos_por_jogada', 'ocupacao_maxima_media', 'bonus_de_sobra_cheio', 'moedas_media', 'derrota_sem_espaco', 'derrota_sem_pecas'];
    return tabela(cols, grupos.map(g => { const r = g.resumo, v = g.valores[g.config.lugar]; return [g.conjunto, g.config.nome, L.Robos.PERFIS[g.perfil].nome, g.config.lugar, v.meta, v.pecas, r.partidas, r.taxa, r.intervalo[0], r.intervalo[1], r.jogadasV.media, r.jogadasV.mediana, r.limpezasV.media, r.primeira.mediana, r.depois.media, r.maiorCombo.media, r.maiorJogada.media, r.pontosJogada.media, r.ocupMax.media, r.sobraCheia, r.moedas.media, r.motivos.espaco || 0, r.motivos.pecas || 0]; }));
  }
  const json = () => JSON.stringify({ laboratorio: 1, exportado: new Date().toISOString(), configs, partidas, robos, habitos: le('habitos', []) }, null, 1);
  function baixa(nome, texto, tipo) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([texto], { type: tipo + ';charset=utf-8' })); a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
  // Junta o que veio de outro aparelho. O que já está aqui não é repetido nem trocado
  function importa(texto) {
    const o = JSON.parse(texto); if (!o || o.laboratorio !== 1) throw new Error('Este arquivo não é uma exportação do laboratório.'); const n = { partidas: 0, configs: 0, robos: 0 };
    for (const p of o.partidas || []) if (p && p.id && p.cfg && Array.isArray(p.fases) && !partidas.some(x => x.id === p.id)) { p.cfg = Regras.nova(p.cfg); partidas.push(p); n.partidas++; }
    for (const c of o.configs || []) if (c && c.id && !acha(c.id)) { configs.push(Regras.nova(c)); n.configs++; } for (const r of o.robos || []) if (r && r.id && r.resumo && !robos.some(x => x.id === r.id)) { r.config = Regras.nova(r.config); robos.push(r); n.robos++; }
    poe('partidas', partidas); poe('configs', configs); poe('robos', robos); return n;
  }

  const Dados = {
    cheio: false, le, poe, todas, acha, guarda, get partidas() { return partidas; }, get configs() { return configs; }, get robos() { return robos; },
    get chegadas() { return chegadas; }, chegada: id => chegadas.find(c => c.id === id), guardaChegada(c) { chegadas = [c, ...chegadas.filter(x => x.id !== c.id)].slice(0, 12); poe('chegadas', chegadas); return c; }, apagaChegada(id) { chegadas = chegadas.filter(c => c.id !== id); poe('chegadas', chegadas); },
    avalia(id, a) { const p = partidas.find(x => x.id === id); if (p) { p.avaliacao = a; guarda(p); } return p; }, apagaPartida(id) { partidas = partidas.filter(p => p.id !== id); poe('partidas', partidas); }, apagaPartidas() { partidas = []; poe('partidas', partidas); },
    salvaConfig(c) { c = Regras.nova(c); const i = configs.findIndex(x => x.id === c.id); if (i < 0) configs.push(c); else configs[i] = c; poe('configs', configs); return c; }, apagaConfig(id) { configs = configs.filter(c => c.id !== id); poe('configs', configs); },
    guardaRobo(r) { robos = robos.filter(x => !(Regras.assinatura(x.config) === Regras.assinatura(r.config) && x.perfil === r.perfil)); robos.push(r); poe('robos', robos); }, apagaRobos() { robos = []; poe('robos', robos); },
    csvPartidas, csvRobos, json, baixa, importa,
  };
  L.Dados = Dados;
})(typeof globalThis !== 'undefined' ? globalThis : this);
