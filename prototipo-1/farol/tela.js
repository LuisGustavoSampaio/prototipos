// A gravação do Farol, e a ligação da obra com o jogo. As contas estão em farol.js; o que aparece no mapa, em cenas.js.
// Cada mudança lê o que está guardado, mexe e grava na mesma hora: com o jogo aberto em duas abas, uma não apaga o que a outra construiu.
(function (root) {
  'use strict';
  const F = root.Farol, M = root.Mapa;
  // J, o que o jogo empresta:
  //   le(gaveta), poe(gaveta, d) o que está guardado neste aparelho   estado() a partida de agora, ou null   deTeste(S) ela saiu do laboratório?
  //   guarda() salva a partida
  root.FarolTela = function (J) {
    // As partidas do laboratório constroem numa obra só delas: nada do que se joga lá encosta na da pessoa
    const REAL = 'farol', TESTE = 'farol-lab', gaveta = S => S && J.deTeste(S) ? TESTE : REAL, abre = S => F.arruma(J.le(gaveta(S))), muda = (S, f) => { const d = abre(S), r = f(d); J.poe(gaveta(S), d); return r; };
    const conta = S => !!S && !!S.mapa && (J.deTeste(S) || F.vale(S)), eu = J.estado;
    return {
      // Uma jogada: as linhas viram blocos e ficam guardadas aqui, antes de qualquer animação começar
      jogada: (S, ev) => conta(S) && ev && ev.steps.length ? muda(S, d => F.jogada(d, S, ev)) : 0,
      // Ao abrir a página: se ela fechou entre uma gravação e outra, a conta se acerta. Os blocos que faltavam, e o presente que já foi usado
      acerta(S) { if (!conta(S)) return 0; const n = S.obra ? muda(S, d => F.credita(d, S)) : 0, d = abre(S); if (F.risca(d, S)) J.poe(gaveta(S), d); F.presenteia(d, S); return n; },
      termina: S => { if (conta(S) && S.obra) muda(S, d => F.termina(d, S)); },
      comeca: S => S && S.mapa ? F.comeca(abre(S), S) : S,
      // Atravessar a ponte: confere o preço, paga, entrega a relíquia, guarda a partida e risca o presente, tudo antes de qualquer animação.
      // O preço é lido da gaveta agora: se outra aba já gastou o presente, ele não vale mais aqui. visto: o preço que estava na tela. Se mudou,
      // nada acontece, e a pessoa decide de novo sabendo o preço certo. Devolve true se atravessou
      atravessa(S, qual, sai, visto) {
        if (conta(S)) F.presenteia(abre(S), S); const p = M.ponte(S); if (!p || p.custo !== visto || !M.atravessaPonte(S, qual, sai)) return false;
        J.guarda(); if (conta(S)) { const d = abre(S); if (F.risca(d, S)) J.poe(gaveta(S), d); } return true;   // a partida primeiro: é ela que sabe se foi de presente
      },
      frase: S => conta(S) ? F.frase(abre(S), S) : null,
      // o que o mapa precisa saber, sempre da gaveta da partida de agora
      obra: { pendente: () => F.pendente(abre(eu())), desenho: n => F.desenho(abre(eu()), n), placa: () => F.placa(abre(eu()), eu()), chegaram: () => muda(eu(), F.chegaram), acendeu: () => muda(eu(), F.acendeu),
        // a travessia grátis ainda está guardada pra esta aventura? Olha a gaveta e acerta a partida: noutra aba ela pode ter sido usada
        presente() { const S = eu(); return !!S && conta(S) && !!F.presenteia(abre(S), S).presente; } },
      // laboratório: ver as duas obras, e montar a de lá do jeito que quiser
      dados: teste => F.arruma(J.le(teste ? TESTE : REAL)), monta: d => J.poe(TESTE, F.arruma(d)),
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
