// ---------- A volta pra casa: dá seis horas, desce o elevador, pega o fretado, a viagem e a chegada. Depois vem a noite (casa.js) ----------
// Cada noite conta a mesma volta de um jeito, e deixa pronta a piada que vem depois:
// segunda ele cochila e dorme; terça sai na frente de todo mundo, doido pra jogar bola; quarta o Fred manda trabalho pra casa; quinta o Fred vai junto
const Volta = (() => {
  const { liso, entre } = Px, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, pisca = (k, t = 2.3) => k % t > t - .12;

  // ================= 1. fim do expediente =================
  // o ritmo de cada noite. LUZ: quando as fileiras começam a apagar, do fundo pra cá
  const RITMO = [1, 1.3, 1, 1.18], LUZ = 1.80, FILEIRA = .095, FALA = [1.0, 2.7, 'Termina em casa.', 'Fred'], EXPEDIENTE = [2.95, 2.95 / 1.3, 2.95, 2.95 / 1.18];
  function expediente(g, n, k, vida) {
    const dura = EXPEDIENTE[n], u = k * RITMO[n], q = { zoom: (1 - liso(0, .85, u)) * .999 + (u < .85 ? .001 : 0), aberta: 1, hora: 1, tela: 'hora', cara: u > .5 ? 'feliz' : undefined };
    if (u > .95) q.saem = Math.round(Math.max(0, u - 1.08) * 64);
    if (n === 2) {
      // o Fred já estava ali do lado, com o notebook na mão
      const deu = u > 1.95, est = liso(.98, 1.24, u), volta = liso(1.95, 2.16, u); q.fred = { olha: 1, testa: u > .95 && u < 1.9 ? 1 : 0, boca: u > 1.0 && u < 1.55 && Math.floor(u * 9) % 2 ? 1 : 0, pisca: pisca(u + .6, 2.9), nota: !deu, mao: [Math.round(entre(entre(53, 59, est), 52, volta)), Math.round(entre(entre(53, 47, est), 30, volta))], dedo: volta > .6 ? 'joinha' : undefined };
      q.cara = u < .5 ? undefined : u < 1.12 ? 'feliz' : deu ? 'triste' : 'normal'; q.olha = u > 1.12 ? -1 : 0; q.nota = deu;
    } else {
      // desce da cadeira e vai embora por trás da mesa; os colegas levantam todos juntos
      const t = u - 1.24; if (u > 1.02) { const s = Math.min(1, (u - 1.02) / .22); q.foge = t < 0 ? [Math.round(-9 * s), Math.round(12 * s - Math.sin(s * Math.PI) * 8)] : [Math.round(-9 - t * (n === 1 ? 104 : 92)), 12 - Math.round(Math.abs(Math.sin(t * Math.PI * (n === 1 ? 4.6 : 4.1))) * (n === 1 ? 7 : 4))]; q.olha = -1; }
      if (u > LUZ) { const f = 4 - Math.floor((u - LUZ) / FILEIRA); if (f < -2) q.escuro = true; else q.acesas = f; }
    }
    Fred.visita(g, vida, q); Elevador.portas(g, 1 - liso(dura - .30, dura - .03, k));
  }
  const sonsDoExpediente = (n, S) => { const r = RITMO[n], l = [[.42, S.sinal]]; if (n === 2) l.push([1.95, S.prende]); else { l.push([1.02, S.agarra]); for (let i = 0; i < 5; i++) l.push([1.26 + i * .235, S.patinha]); for (let i = 0; i < 8; i++) l.push([LUZ + i * FILEIRA, S.chave]); } return [...l.map(([t, f]) => [t / r, f]), [EXPEDIENTE[n] - .30, S.porta]]; };

  // ================= 2. o elevador, do segundo andar até o térreo =================
  const ANDA = .48, CHEGA = [1.78, 1.55, 1.70, 2.20], ELEVADOR = CHEGA.map(c => c + .78);
  function elevador(g, n, k, vida) {
    const c = CHEGA[n], dura = ELEVADOR[n], anda = k > ANDA && k < c, tranco = k >= ANDA && k < ANDA + .1 ? -1 : k >= c && k < c + .1 ? 1 : 0, q = { andar: entre(2, 0, liso(ANDA, c, k)), destino: 0, subindo: anda ? -1 : 0, vida, pulo: tranco };
    if (n < 2) { q.colegas = 'juntos'; q.olham = k < c ? 'cima' : undefined; }
    if (n === 0) q.cara = k > c + .08 ? 'feliz' : pisca(k + .9) ? 'piscando' : 'normal'; if (n === 1) { q.cara = 'feliz'; q.salta = Math.round(Math.abs(Math.sin(k * 7.4)) * 5); }
    if (n === 2) { q.nota = 1; q.cara = k > .9 && k < 1.05 ? 'piscando' : 'triste'; }
    // na quinta ninguém fala nada. O Fred vira o olho, o Bob olha, desvia e não olha mais
    if (n === 3) { q.fred = { olha: k > .78 ? -1 : 0, testa: k > 1.5 ? 1 : 0, pisca: k > 1.36 && k < 1.46 }; q.olha = k > 1.02 && k < 1.34 ? 1 : k > 1.34 ? -1 : 0; q.cara = k > .5 && k < .6 ? 'piscando' : 'normal'; }
    Elevador.pinta(g, q); Elevador.portas(g, Math.min(liso(0, .32, k), 1 - liso(dura - .30, dura - .02, k)));
  }
  const sonsDoElevador = (n, S) => { const c = CHEGA[n], l = [[.01, S.porta], [ANDA, () => S.motor(c - ANDA)], [entre(ANDA, c, .5), () => S.degrau(0)], [c, S.chega], [ELEVADOR[n] - .30, S.porta]]; if (n < 3) for (let i = 0; i < 8; i++) { const t = .34 + i * .19; if (t < c + .1) l.push([t, () => S.musiquinha(i + n * 8)]); } return l; };

  // ================= os planos, na ordem =================
  // parado: o instante que aparece pra quem pediu menos movimento
  function planos(n, S) {
    const l = [
      { dura: EXPEDIENTE[n], pinta: expediente, parado: n === 2 ? 1.6 : 1.0, sons: sonsDoExpediente, ar: [0, .05], falas: n === 2 ? [FALA] : [] },
      { dura: ELEVADOR[n], pinta: elevador, parado: 1.2, sons: sonsDoElevador, ar: [0, .09] },
      { dura: Saguao.DURA(n), pinta: (g, n, k, vida) => { Saguao.pinta(g, n, k, vida); if (!calmo) Elevador.portas(g, liso(0, .32, k)); }, parado: .8, sons: Saguao.sons, ar: [.05, .04] },
      { dura: Viagem.DURA(n), pinta: Viagem.pinta, parado: 2.2, sons: Viagem.sons, ar: [.09, .11] },
      { dura: Rua.VOLTA(n), pinta: Rua.volta, parado: Rua.parada(n), sons: Rua.sonsDaVolta, ar: [0, .02] }];
    let de = 0; for (const p of l) { if (calmo) { const f = p.pinta, x = p.parado; p.pinta = (g, n, k, vida) => f(g, n, x, vida); p.dura = p.falas && p.falas.length ? 2.4 : 1.4; p.falas = (p.falas || []).map(([, , s, q]) => [.1, p.dura, s, q]); } p.de = de; de += p.dura; p.ate = de; }
    return { lista: l, dura: de, falas: l.flatMap(p => (p.falas || []).map(([a, b, s, q]) => [p.de + a, p.de + b, s, q])), sons: calmo ? [] : l.flatMap(p => p.sons(n, S).map(([t, f]) => [p.de + t + .001, f])), em: u => l.find(p => u < p.ate) };
  }
  // enquanto um plano passa, adianta a pintura dos próximos, uma peça por quadro
  const aquece = n => Colegas.aquece() || Saguao.aquece(n) || Viagem.aquece(n) || Rua.aquece(false);
  return { planos, aquece, expediente };
})();
