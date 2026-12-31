// O jogo com as relíquias de antes da Atualização 1: 18 no catálogo e o Prumo dando +4. Serve pros replays gravados naquela época: se alguma coisa além das
// relíquias novas tivesse mudado, eles deixariam de bater. antigo(C, f) devolve uma função que roda f assim e depois põe tudo de volta
module.exports = (C, f) => () => { const q = [C.VALOR.prumo, C.CONFIG.catalogo]; C.VALOR.prumo = 4; C.CONFIG.catalogo = 1; try { return f(); } finally { [C.VALOR.prumo, C.CONFIG.catalogo] = q; } };
