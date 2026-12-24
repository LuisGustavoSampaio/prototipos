// ---------- O ritmo da abertura: quanto tempo de verdade cada pedaço da cena fica na tela ----------
// Regras: imagem nova e cheia de detalhe fica uns 3 segundos ou mais; fala fica até umas 13 letras por segundo, que dá pra ler
// e ainda olhar a cena; golpe (carimbo, flash, queda do crachá) corre na velocidade normal. Os cortes caem na batida da música.
const Ritmo = (() => {
  const { CORTE, A, D0, C0, BATE, ASSINA, TINTA, TEMPO } = Contrato, PREDIO = CORTE, FIM = CORTE + Predio2D.DURA, FRED = FIM + 2.5;
  // [instante da cena, segundos de verdade desde o ponto anterior]
  const PONTOS = [[0, 0],
    // a entrevista: a câmera desce pela janela, a pergunta, os blocos, o latido, "Serve."
    [1.7, 2.8], [3.05, 2.1], [4.55, 1.75], [4.9, .7], [A, 1.05],
    // o contrato: a mesa, os campos sendo preenchidos, a pata na tinta, a assinatura, o carimbo e o papel pronto
    [A + .56, 1.05], [A + TINTA, 1.4], [A + ASSINA, 1.05], [A + BATE, .7], [D0, 2.1],
    // a dúvida e a resposta do agente
    [D0 + .74, 1.05], [C0, 3.15],
    // a pose, o flash, o crachá caindo e o tempo de ler o crachá
    [C0 + .7, 1.4], [C0 + 1.05, .35], [C0 + 1.4, .35], [CORTE, 2.8],
    // o prédio: o topo com o título, a descida, a parada, a entrada pela janela e a sala
    [PREDIO + 3, 4.4], [PREDIO + 15.6, 15], [PREDIO + 16.1, .7], [FIM, 3.2], [FRED, 3.2],
    // o Fred: chega, se apresenta, explica, e a câmera entra no monitor
    [FRED + 3.2, 3.5], [FRED + 6.45, 4.1], [FRED + Fred.ZOOM, 5.7], [FRED + Fred.DUR, 1.4]];
  const X = [], Y = []; let soma = 0; for (const [c, d] of PONTOS) { soma += d; X.push(soma); Y.push(c); }
  // curva suave que passa por todos os pontos sem nunca voltar: a velocidade muda sem tranco
  const n = X.length, s = X.slice(1).map((x, i) => (Y[i + 1] - Y[i]) / (x - X[i])), m = X.map((_, i) => i === 0 ? s[0] : i === n - 1 ? s[n - 2] : 2 / (1 / s[i - 1] + 1 / s[i]));
  function cena(r) { if (r >= X[n - 1]) return Y[n - 1] + (r - X[n - 1]); let i = 0; while (r > X[i + 1]) i++; const h = X[i + 1] - X[i], k = Math.max(0, (r - X[i]) / h), a = k * k, b = a * k; return (2 * b - 3 * a + 1) * Y[i] + (b - 2 * a + k) * h * m[i] + (3 * a - 2 * b) * Y[i + 1] + (b - a) * h * m[i + 1]; }
  // o caminho de volta, pra quem pula
  function real(c) { let a = 0, b = X[n - 1]; for (let i = 0; i < 40; i++) { const k = (a + b) / 2; if (cena(k) < c) a = k; else b = k; } return b; }
  return { cena, real, BATIDAS: Math.round(real(CORTE) / TEMPO), TOTAL: X[n - 1] };
})();
