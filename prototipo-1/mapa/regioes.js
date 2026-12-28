// As regiões do mapa: só dados. Pra mudar o caminho, os encontros ou os valores do elite, é aqui.
(function (root) {
  'use strict';

  // ---------- Tipos de encontro ----------
  // nome: como o painel chama. curto: o mesmo nome no alto do tabuleiro. tela: quem cuida quando o jogador entra ('fase' = o tabuleiro, 'loja' = a loja do Bob).
  // cor: a luz do lugar. botao: o verbo do painel. aviso: uma frase curta no painel. perigo: de 1 a 4 bloquinhos de dificuldade.
  //
  // Pra criar um tipo novo (cofre, tesouro, ferreiro, evento, santuário, ponte quebrada, caminho secreto):
  //   1. escreva o tipo aqui, com uma `tela` só dele;
  //   2. diga o que essa tela faz em index.html, no objeto TELAS (procure por "Telas dos encontros");
  //   3. ponha um lugar desse tipo no mapa da região, aí embaixo;
  //   4. desenhe o lugar dele em cena.js, no objeto LUGARES. Sem desenho ele aparece como uma fase comum, já dá pra testar.
  // O caminho, o personagem, o painel, as escolhas e o salvamento funcionam sozinhos com qualquer tipo.
  const TIPOS = {
    inicio: { nome: 'Início', cor: '#ffc53d' },
    fase: { nome: 'Fase normal', curto: 'Normal', tela: 'fase', cor: '#4fb3ff', botao: 'Jogar', perigo: 2 },
    elite: { nome: 'Fase de elite', curto: 'Elite', tela: 'fase', cor: '#ff6b57', botao: 'Encarar', perigo: 3 },
    loja: { nome: 'Loja do Bob', curto: 'Loja', tela: 'loja', cor: '#ffc53d', botao: 'Entrar', aviso: 'Relíquias, melhorias e itens' },
    chefe: { nome: 'Chefe', tela: 'fase', cor: '#b48cff', botao: 'Enfrentar', perigo: 4 },
  };

  // ---------- Regiões ----------
  // Medidas em pixels da arte, no mundo que vale.js desenha: x = 0 na esquerda da coluna do meio (que tem 224), y do alto até o chão.
  // vai: pra onde dá pra seguir. Dois destinos = bifurcação, e quem não for escolhido fica pra trás.
  // nivel e fase apontam pra uma fase que já existe no core.js (nível 0 a 3; fase 0 pequena, 1 grande, 2 chefe):
  // a meta, as peças, a recompensa e a condição do chefe vêm de lá. O lugar pode mudar só o que é dele:
  //   pecas: quantas peças a fase tem. moedas: prêmio a mais por vencer.
  // Na tela: quadro é o que precisa aparecer junto quando o jogador está ali [de que altura, até que altura], e ve é até onde a
  //   névoa deixa enxergar [antes de concluir o lugar, depois].
  // constroi: os trechos em que a vitória faz a ponte com a última jogada e leva o jogador até o outro lado.
  //   Neste teste é só o primeiro. Pra levar a ideia ao segundo rio, basta pôr 'normal>loja2' e 'elite>loja2' na lista.
  const REGIOES = [
    {
      id: 'vale', nome: 'Região 1',
      nos: {
        inicio: { tipo: 'inicio', x: -12, y: 668, vai: ['primeira'], quadro: [414, 614], ve: [512, 512] },   // a estrada por onde o jogador chega
        primeira: { tipo: 'fase', nome: 'Fase inicial', curto: 'Inicial', perigo: 1, nivel: 0, fase: 0, x: 76, y: 602, vai: ['loja1'], quadro: [414, 614], ve: [512, 512] },
        loja1: { tipo: 'loja', x: 108, y: 459, vai: ['normal', 'elite'], quadro: [314, 612], ve: [402, 258] },
        normal: { tipo: 'fase', nivel: 0, fase: 1, x: 54, y: 352, vai: ['loja2'], quadro: [164, 366], ve: [258, 168] },
        // Elite: dificuldade provisória, a mesma meta da fase normal com 12 peças em vez de 21. O ajuste fino vem depois das mecânicas.
        elite: { tipo: 'elite', nivel: 0, fase: 1, pecas: 12, moedas: 5, x: 170, y: 352, vai: ['loja2'], quadro: [164, 366], ve: [258, 168] },
        loja2: { tipo: 'loja', x: 93, y: 218, vai: ['chefe'], quadro: [44, 250], ve: [150, 60] },
        // O chefe usa a meta do chefe do Nível 2. Com a do Nível 1 (nivel: 0) ele cai em uma ou duas jogadas,
        // e as moedas a mais do elite não fazem falta.
        chefe: { tipo: 'chefe', nivel: 1, fase: 2, x: 112, y: 110, vai: [], quadro: [44, 250], ve: [-90, -90] },
      },
      // O traçado de cada trecho: curva de Bézier [começo, dois puxões, fim]
      caminhos: {
        'inicio>primeira': [[-12, 668], [61, 666], [21, 621], [76, 602]],
        'primeira>loja1': [[76, 602], [186, 597], [161, 506], [108, 459]],
        'loja1>normal': [[108, 459], [51, 451], [45, 408], [54, 352]],
        'loja1>elite': [[108, 459], [166, 451], [180, 396], [170, 352]],
        'normal>loja2': [[54, 352], [50, 285], [32, 247], [93, 218]],
        'elite>loja2': [[170, 352], [181, 284], [176, 237], [93, 218]],
        'loja2>chefe': [[93, 218], [171, 211], [147, 132], [112, 110]],
      },
      constroi: ['primeira>loja1'],
    },
  ];

  const Regioes = { TIPOS, REGIOES };
  if (typeof module !== 'undefined' && module.exports) module.exports = Regioes;
  else root.Regioes = Regioes;
})(typeof globalThis !== 'undefined' ? globalThis : this);
