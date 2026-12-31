// O NOME DO JOGO no letreiro do menu. É só aqui que ele está escrito: troque esta linha e o letreiro se redesenha sozinho.
// Acento, cedilha, número e nome mais comprido funcionam. A última palavra é sempre a maior. Com cedilha, o bloquinho amarelo mora nela; sem, ele senta na última letra.
(function (root) {
  'use strict';
  root.NOME_DO_JOGO = 'Vale das Peças';

  const LIGAS = ['A', 'AS', 'DA', 'DAS', 'DE', 'DO', 'DOS', 'E', 'EM', 'NA', 'NO', 'O', 'OS', 'THE', 'OF', '&'];   // palavras pequenas, que o letreiro escreve menor
  const Nome = {
    inteiro: root.NOME_DO_JOGO, pequena: p => LIGAS.includes(p),
    get palavras() { return Nome.inteiro.trim().toLocaleUpperCase('pt-BR').split(/\s+/).filter(Boolean); },
    // uma linha por palavra, com as pequenas juntas. Nome de muitas palavras vira duas linhas
    get linhas() {
      const l = Nome.palavras.reduce((a, p) => { const u = a[a.length - 1]; if (u && Nome.pequena(p) && u.split(' ').every(Nome.pequena)) a[a.length - 1] = u + ' ' + p; else a.push(p); return a; }, []);
      const grandes = l.filter(p => !p.split(' ').every(Nome.pequena)); if (l.length > 4) return [{ texto: Nome.palavras.slice(0, -1).join(' '), pequena: true }, { texto: Nome.palavras[Nome.palavras.length - 1], pequena: false }]; return (l.length ? l : ['?']).map(texto => ({ texto, pequena: grandes.length > 0 && texto.split(' ').every(Nome.pequena) }));
    },
  };
  root.Nome = Nome;
})(typeof globalThis !== 'undefined' ? globalThis : this);
