// As regiões do mapa: só dados. Pra mudar o caminho, os encontros ou os valores do elite, é aqui.
(function (root) {
  'use strict';

  // ---------- Tipos de encontro ----------
  // nome: como o painel chama. curto: o mesmo nome no alto do tabuleiro. tela: quem cuida quando o jogador entra ('fase' = o tabuleiro, 'loja' = a loja do Bob).
  // cor: a luz do lugar. botao: o verbo do painel. aviso: uma frase curta no painel. perigo: de 1 a 4 bloquinhos de dificuldade.
  // gratis: um prêmio à escolha, sem gastar moedas (as ofertas e a entrega ficam em mapa.js, em PREMIOS).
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
    forja: { nome: 'Forja', tela: 'forja', cor: '#ff9a3d', botao: 'Entrar', aviso: 'Melhore uma jogada', gratis: true },
    bau: { nome: 'Baú', tela: 'bau', cor: '#3fe0d0', botao: 'Abrir', aviso: 'Escolha 1 de 3 relíquias', gratis: true },
    // a ponte abandonada: uma relíquia, à escolha entre três, paga com peças da fase seguinte (`custo`, no lugar). Dá pra olhar antes, de graça
    ponte: { nome: 'Ponte abandonada', curto: 'Ponte', tela: 'ponte', cor: '#3fe0d0', botao: 'Ver as três', aviso: 'Do outro lado, 1 de 3 relíquias.' },
    // o fim de uma região que tem outra depois. Atravessar é trocar de região (atravessa, em mapa.js)
    portao: { nome: 'Portão da mina', tela: 'portao', cor: '#3fe0d0', botao: 'Entrar na mina', aviso: 'Sua última jogada acendeu os cristais.' },
    // a passagem da mina pra Cidade: a mesma coisa, com outro desenho
    subida: { nome: 'Escada de peças', tela: 'portao', cor: '#ffd98a', botao: 'Subir', aviso: 'Sua última jogada virou degrau. Tem alguma coisa lá em cima.' },
    // uma construção da Cidade: a fase começa com ela no tabuleiro, e o mapa mostra ela em miniatura
    predio: { nome: 'Construção', curto: 'Construção', tela: 'fase', cor: '#ffb36b', botao: 'Entrar', perigo: 3 },
  };

  // ---------- Regiões ----------
  // Medidas em pixels da arte, no mundo que vale.js (ou mina.js, pelo campo `mundo`) desenha: x = 0 na esquerda da coluna do meio (que tem 224), y do alto até o chão.
  // vai: pra onde dá pra seguir. Dois destinos = bifurcação, e quem não for escolhido fica pra trás.
  // nivel e fase apontam pra uma fase que já existe no core.js (nível 0 a 3; fase 0 pequena, 1 grande, 2 chefe):
  // a meta, as peças, a recompensa e a condição do chefe vêm de lá. O lugar pode mudar só o que é dele:
  //   pecas: quantas peças a fase tem. moedas: prêmio a mais por vencer.
  //   chefe: um chefe só deste lugar, fora do sorteio. cristais: quantas casas marcadas a fase tem, uma por vez (só na mina).
  // Só o chefe da última região acaba a aventura. Nas outras, o caminho segue até o portão e a próxima região começa.
  // Na tela: quadro é o que precisa aparecer junto quando o jogador está ali [de que altura, até que altura] (depois: o mesmo, já com o
  //   lugar concluído, se o que interessa muda), e ve é até onde a
  //   névoa deixa enxergar [antes de concluir o lugar, depois].
  // pede: o lugar só existe quando a partida tem isso. 'luz' = o Farol pronto, desde o começo da aventura (farol/farol.js). Sem, ninguém vê nem alcança
  // custo: quantas peças da próxima fase o lugar cobra (só na ponte).
  // predio: a construção com que a fase começa (cidade/regras.js), ou uma lista: a semente escolhe, sem repetir entre os lugares da mesma lista.
  // ombro: de quantas em quantas mãos o Carregador troca de ombro.   faixas: a meta em cada faixa (S.faixa), no lugar de `alvo`.
  // guarda: o prêmio que vem logo depois, pra mostrar na escolha.
  // obra: onde fica a construção da pessoa nesta região (farol/): o meio da base, no chão.
  // constroi: os trechos em que a vitória faz a ponte com a última jogada e leva o jogador até o outro lado.
  //   Neste teste é só o primeiro. Pra levar a ideia ao segundo rio, basta pôr 'normal>loja2' e 'elite>loja2' na lista.
  // A trilha original continua valendo para uma aventura já em andamento (mapa v2).
  const ANTERIORES = [
    {
      id: 'vale', nome: 'Região 1',
      nos: {
        // De baixo pra cima. Cada fase usa um par nível/fase do core.js só dela: é dele que sai o sorteio das peças e da loja seguinte.
        // alvo: a meta deste lugar no Normal (a dificuldade multiplica). As da segunda bifurcação em diante são provisórias: com quatro lojas a build chega forte, e os
        // 3.260 pontos de antes faziam o chefe ser a fase mais fácil da região
        inicio: { tipo: 'inicio', x: -12, y: 1114, vai: ['primeira'], quadro: [860, 1060], ve: [958, 958] },   // a estrada por onde o jogador chega
        primeira: { tipo: 'fase', nome: 'Fase inicial', curto: 'Inicial', perigo: 1, nivel: 0, fase: 0, x: 76, y: 1048, vai: ['loja1'], quadro: [860, 1060], ve: [958, 958] },
        loja1: { tipo: 'loja', x: 108, y: 905, vai: ['normal', 'elite'], quadro: [760, 1058], ve: [848, 704] },
        normal: { tipo: 'fase', nivel: 0, fase: 1, x: 54, y: 798, vai: ['loja2', 'ponte'], quadro: [610, 812], ve: [704, 614] },
        elite: { tipo: 'elite', nivel: 0, fase: 1, pecas: 12, moedas: 5, x: 170, y: 798, vai: ['loja2', 'ponte'], quadro: [610, 812], ve: [704, 614] },   // a mesma meta da normal, com menos peças
        loja2: { tipo: 'loja', x: 93, y: 664, vai: ['normal2', 'elite2'], quadro: [519, 774], ve: [607, 463] },
        // no meio do segundo rio, entre as duas pontes de sempre. Quem vai por ela não passa na loja
        ponte: { tipo: 'ponte', pede: 'luz', custo: 6, x: 121, y: 700, vai: ['normal2', 'elite2'], quadro: [519, 774], ve: [607, 463] },
        // na segunda bifurcação os lados se invertem: o elite fica à esquerda
        normal2: { tipo: 'fase', nivel: 1, fase: 0, alvo: 1500, pecas: 21, premio: 4, x: 170, y: 557, vai: ['loja3'], quadro: [369, 571], ve: [463, 373] },
        elite2: { tipo: 'elite', nivel: 1, fase: 0, alvo: 1500, pecas: 13, premio: 4, moedas: 5, x: 54, y: 557, vai: ['loja3'], quadro: [369, 571], ve: [463, 373] },
        loja3: { tipo: 'loja', x: 84, y: 423, vai: ['quarta'], quadro: [262, 470], ve: [366, 255] },
        quarta: { tipo: 'fase', nome: 'Última fase', curto: 'Última', perigo: 3, nivel: 1, fase: 1, alvo: 3000, x: 140, y: 323, vai: ['loja4'], quadro: [135, 345], ve: [240, 160] },
        loja4: { tipo: 'loja', x: 93, y: 218, vai: ['chefe'], quadro: [44, 250], ve: [150, 60] },
        chefe: { tipo: 'chefe', nivel: 1, fase: 2, alvo: 6000, x: 112, y: 110, vai: ['portao'], quadro: [44, 250], ve: [-90, -90] },   // a condição do chefe ainda multiplica (Encolhe ×1,4, Pressa ×0,25)
        portao: { tipo: 'portao', x: 112, y: 93, vai: [], quadro: [0, 206], ve: [-90, -90] },
      },
      // O traçado de cada trecho: curva de Bézier [começo, dois puxões, fim]. Um trecho em pedaços é { partes: [curvas ou retas], segue: o trecho
      // que ele alcança e acompanha até o fim }
      caminhos: {
        'inicio>primeira': [[-12, 1114], [61, 1112], [21, 1067], [76, 1048]],
        'primeira>loja1': [[76, 1048], [186, 1043], [161, 952], [108, 905]],
        'loja1>normal': [[108, 905], [51, 897], [45, 854], [54, 798]],
        'loja1>elite': [[108, 905], [166, 897], [180, 842], [170, 798]],
        'normal>loja2': [[54, 798], [50, 731], [32, 693], [93, 664]],
        'elite>loja2': [[170, 798], [181, 730], [176, 683], [93, 664]],
        'normal>ponte': { partes: [[[54, 798], [66, 772], [112, 790], [121, 752]], [[121, 752], [121, 712]], [[121, 712], [121, 703], [110, 706], [97, 706]]] },
        'elite>ponte': { partes: [[[170, 798], [160, 772], [130, 790], [121, 752]], [[121, 752], [121, 712]], [[121, 712], [121, 703], [110, 706], [97, 706]]] },
        'ponte>normal2': { partes: [[[97, 706], [122, 716], [142, 700], [136, 650]]], segue: 'loja2>normal2' },
        'ponte>elite2': { partes: [[[97, 706], [80, 706], [62, 690], [58, 644]]], segue: 'loja2>elite2' },
        'loja2>normal2': [[93, 664], [160, 656], [180, 601], [170, 557]],
        'loja2>elite2': [[93, 664], [42, 656], [44, 613], [54, 557]],
        'normal2>loja3': [[170, 557], [181, 489], [170, 440], [84, 423]],
        'elite2>loja3': [[54, 557], [50, 490], [26, 452], [84, 423]],
        'loja3>quarta': [[84, 423], [152, 416], [168, 366], [140, 323]],
        'quarta>loja4': [[140, 323], [118, 275], [48, 266], [93, 218]],
        'loja4>chefe': [[93, 218], [171, 211], [147, 132], [112, 110]],
        'chefe>portao': [[132, 147], [130, 128], [112, 122], [112, 97]],   // por cima do planalto: não é estrada (vale.js não pinta)
      },
      constroi: ['primeira>loja1'],
      obra: { x: 102, y: 1000 },   // entre a cachoeira e a primeira ponte
    },
    {
      id: 'mina', nome: 'Minas do Eco', mundo: 'mina',
      // As metas e as peças são a terceira linha do core.js (5.360 com 18, 8.090 com 21, 11.310 com 18): hipótese de teste, no Normal
      nos: {
        inicio: { tipo: 'inicio', x: 112, y: 762, vai: ['galeria'], quadro: [596, 812], ve: [560, 560] },   // atrás do portão
        galeria: { tipo: 'fase', nome: 'Galeria', curto: 'Galeria', perigo: 2, nivel: 2, fase: 0, cristais: 1, x: 78, y: 654, vai: ['forja', 'bau'], quadro: [596, 812], depois: [456, 676], ve: [560, 448] },
        forja: { tipo: 'forja', x: 54, y: 520, vai: ['camara'], quadro: [330, 536], ve: [448, 330] },
        bau: { tipo: 'bau', x: 170, y: 520, vai: ['camara'], quadro: [330, 536], ve: [448, 330] },
        camara: { tipo: 'fase', nome: 'Câmara Profunda', curto: 'Câmara', perigo: 3, nivel: 2, fase: 1, cristais: 1, x: 122, y: 390, vai: ['loja5'], quadro: [204, 408], ve: [330, 200] },
        loja5: { tipo: 'loja', x: 82, y: 262, vai: ['guardiao'], quadro: [44, 288], ve: [190, 60] },
        guardiao: { tipo: 'chefe', nome: 'Guardião', curto: 'Guardião', nivel: 2, fase: 2, chefe: 'guardiao', cristais: 3, x: 112, y: 124, vai: ['subida'], quadro: [44, 262], ve: [-90, -90] },
        // só existe na aventura que segue até a Cidade (S.cidade). Sem ela, o Guardião é o fim, como era antes
        subida: { tipo: 'subida', pede: 'cidade', x: 112, y: 70, vai: [], quadro: [0, 218], ve: [-90, -90] },
      },
      caminhos: {
        'inicio>galeria': [[112, 762], [112, 700], [66, 704], [78, 654]],
        'galeria>forja': [[78, 654], [92, 604], [42, 590], [54, 520]],
        'galeria>bau': [[78, 654], [98, 606], [178, 616], [170, 520]],
        'forja>camara': [[54, 520], [46, 452], [74, 416], [122, 390]],
        'bau>camara': [[170, 520], [184, 456], [170, 410], [122, 390]],
        'camara>loja5': [[122, 390], [178, 366], [160, 296], [82, 262]],
        'loja5>guardiao': [[82, 262], [34, 238], [58, 160], [112, 124]],
        'guardiao>subida': [[132, 150], [138, 118], [118, 104], [112, 74]],
      },
    },
    // ---------- A Cidade Suspensa ----------
    // Em sequência, depois das Minas. pede: a região só entra na conta da aventura que tem S.cidade.
    // Pra experimentar um dia a Cidade ao lado das Minas, e não depois, bastaria o portão do Vale ter dois destinos: atravessa(), em mapa.js, já recebe
    // a passagem escolhida, e a região de destino é o campo `para` dela (sem ele, a próxima da lista)
    {
      id: 'cidade', nome: 'Cidade Suspensa', mundo: 'cidade', pede: 'cidade',
      // As metas, em três faixas. O jogo usa a B (HOJE, em mapa.js); no laboratório dá pra escolher. A: as mesmas das Minas. B: a quarta linha de CONFIG.targets, no core.js, que nunca tinha sido usada.
      // C: perto de quatro vezes a A. Medido com robôs: na A uma construção se resolve em 2 ou 3 peças, na B em 8 a 13, na C em 13 a 17
      nos: {
        inicio: { tipo: 'inicio', x: 112, y: 762, vai: ['telhados'], quadro: [596, 812], ve: [560, 560] },   // o fim da escada
        telhados: { tipo: 'predio', nome: 'Os Telhados', curto: 'Telhados', perigo: 2, nivel: 3, fase: 0, predio: 'chamine', faixas: { A: 5360, B: 15650, C: 22500 }, x: 80, y: 654, vai: ['torreE', 'torreD'], quadro: [596, 812], depois: [456, 676], ve: [560, 448] },
        torreE: { tipo: 'predio', nivel: 3, fase: 1, predio: null, faixas: { A: 8090, B: 23120, C: 34000 }, guarda: 'forja', x: 54, y: 524, vai: ['forja2'], quadro: [344, 556], ve: [448, 344] },
        torreD: { tipo: 'predio', nivel: 3, fase: 1, predio: null, faixas: { A: 8090, B: 23120, C: 34000 }, guarda: 'bau', x: 170, y: 524, vai: ['bau2'], quadro: [352, 548], ve: [448, 344] },
        forja2: { tipo: 'forja', x: 54, y: 410, vai: ['loja6'], quadro: [232, 440], ve: [344, 232] },
        bau2: { tipo: 'bau', x: 170, y: 410, vai: ['loja6'], quadro: [232, 440], ve: [344, 232] },
        loja6: { tipo: 'loja', x: 112, y: 300, vai: ['carregador'], quadro: [60, 324], ve: [214, 60] },
        carregador: { tipo: 'chefe', nome: 'O Carregador', curto: 'Carregador', nivel: 3, fase: 2, chefe: 'carregador', predio: 'ombros', ombro: 2, faixas: { A: 11310, B: 31280, C: 47000 }, x: 112, y: 150, vai: [], quadro: [22, 286], ve: [-90, -90] },
      },
      caminhos: {
        'inicio>telhados': [[112, 762], [112, 704], [66, 706], [80, 654]],
        'telhados>torreE': [[80, 654], [92, 610], [42, 594], [54, 524]],
        'telhados>torreD': [[80, 654], [102, 606], [178, 620], [170, 524]],
        'torreE>forja2': [[54, 524], [40, 486], [46, 444], [54, 410]],
        'torreD>bau2': [[170, 524], [184, 486], [178, 444], [170, 410]],
        'forja2>loja6': [[54, 410], [58, 366], [72, 322], [112, 300]],
        'bau2>loja6': [[170, 410], [166, 366], [152, 322], [112, 300]],
        'loja6>carregador': [[112, 300], [160, 278], [146, 206], [122, 172]],
      },
    },
  ];

  // os dois lados da bifurcação dividem a mesma lista de propósito: é assim que mapa.js sabe que eles não podem repetir a construção
  { const lista = ['gemeas', 'jardins', 'instavel', 'campanario'], nos = ANTERIORES[2].nos; nos.torreE.predio = nos.torreD.predio = lista; }

  // Insere uma fase entre uma ou mais entradas e a próxima parada. O alto do mapa
  // fica no lugar. O trecho inferior sobe de tamanho com as curvas, a câmera e a névoa.
  function amplia(reg, destino, id, encontro, entradas, volta, metas = {}) {
    const salto = 136, nos = {}, caminhos = {}, abaixo = valores => valores.map(v => v + salto);
    const movidos = new Set();
    for (const [chave, original] of Object.entries(reg.nos)) {
      if (chave === destino) nos[id] = { ...encontro, vai: [destino] };
      const n = nos[chave] = { ...original };
      if (!nos[id]) {
        movidos.add(chave);
        n.y += salto; n.quadro = abaixo(n.quadro); n.ve = abaixo(n.ve);
        if (n.depois) n.depois = abaixo(n.depois);
      }
      if (entradas[chave]) {
        n.vai = n.vai.map(x => x === destino ? id : x);
        // A maquete reserva mais espaço no painel. Enquadra as duas pontas da passagem no celular.
        if (encontro.enquadra) n.depois = encontro.enquadra;
      }
      if (metas[chave]) n.faixas = { ...n.faixas, B: metas[chave] };
    }
    for (const [k, curva] of Object.entries(reg.caminhos)) {
      const [de, para] = k.split('>');
      if (entradas[de] && para === destino) caminhos[de + '>' + id] = entradas[de];
      else caminhos[k] = movidos.has(de) ? curva.map(([x, y]) => [x, y + salto]) : curva;
    }
    caminhos[id + '>' + destino] = volta;
    return { ...reg, extra: (reg.extra || 0) + salto, nos, caminhos };
  }

  // As versões 2 e 3 continuam inteiras para quem já começou uma aventura.
  const TREZE = [
    ANTERIORES[0],
    amplia(ANTERIORES[1], 'guardiao', 'salao', {
      tipo: 'fase', nome: 'Salão dos Cristais', curto: 'Salão', perigo: 3, nivel: 2, fase: 1, pecas: 18, alvo: 11000, cristais: 2, premio: 0,
      aviso: 'Quebre os 2 cristais para ganhar +1 peça contra o Guardião. A marca clara indica o próximo.',
      x: 134, y: 262, quadro: [44, 288], ve: [190, 60],
    }, { loja5: [[82, 398], [34, 354], [88, 310], [134, 262]] }, [[134, 262], [183, 212], [142, 164], [112, 124]]),
    amplia(ANTERIORES[2], 'carregador', 'distrito', {
      tipo: 'predio', nome: 'Distrito Suspenso', curto: 'Distrito', perigo: 3, nivel: 3, fase: 1, pecas: 18, faixas: { A: 11000, B: 31000, C: 40000 },
      predio: 'distrito', ombro: 3, premio: 0, x: 78, y: 300, quadro: [60, 324], ve: [214, 60],
    }, { loja6: [[112, 436], [165, 396], [118, 353], [78, 300]] }, [[78, 300], [32, 258], [71, 199], [111, 156]],
    { telhados: 17500, torreE: 26000, torreD: 26000, carregador: 42000 }),
  ];

  const REGIOES = [
    TREZE[0],
    amplia(TREZE[1], 'loja5', 'quartzo', {
      tipo: 'predio', nome: 'Veio de Quartzo', curto: 'Quartzo', perigo: 3, nivel: 2, fase: 1, pecas: 18, alvo: 9800,
      predio: 'quartzo', cristais: 1, premio: 2, enquadra: [482, 688], aviso: 'Linha ou coluna no cristal vale +50%.',
      x: 144, y: 526, quadro: [340, 550], ve: [326, 196],
    }, { camara: [[122, 662], [78, 626], [96, 566], [144, 526]] },
    [[144, 526], [180, 486], [132, 436], [82, 398]]),
    amplia(TREZE[2], 'loja6', 'aqueduto', {
      tipo: 'predio', nome: 'Aqueduto', curto: 'Aqueduto', perigo: 3, nivel: 3, fase: 1, pecas: 18,
      faixas: { A: 9800, B: 28500, C: 37000 }, predio: 'aqueduto', premio: 2,
      enquadra: [511, 706], aviso: 'Preencha os dois arcos para fazer uma dupla.',
      x: 112, y: 546, quadro: [368, 576], ve: [350, 196],
    }, {
      forja2: [[54, 682], [40, 623], [69, 591], [112, 546]],
      bau2: [[170, 682], [184, 623], [155, 591], [112, 546]],
    }, [[112, 546], [171, 516], [162, 466], [112, 436]]),
  ];

  const Regioes = { TIPOS, REGIOES, TREZE, ANTERIORES };
  if (typeof module !== 'undefined' && module.exports) module.exports = Regioes;
  else root.Regioes = Regioes;
})(typeof globalThis !== 'undefined' ? globalThis : this);
