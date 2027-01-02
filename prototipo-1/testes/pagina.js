// Abre o jogo num navegador de verdade, sem janela, e joga nele com toques. Usado por navegador.js.
// Não instala nada: procura o Edge ou o Chrome que já está na máquina (ou o caminho em NAVEGADOR) e conversa com ele pela porta de depuração.
// Cada página nasce num espaço separado, como uma aba anônima nova: nenhum teste enxerga o que outro guardou, e nada do seu navegador é tocado.
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { spawn } = require('child_process');
const dorme = ms => new Promise(r => setTimeout(r, ms));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4' };

function acha() {
  const e = process.env, l = [e.NAVEGADOR, ...[e['ProgramFiles(x86)'], e.ProgramFiles, e.LOCALAPPDATA].filter(Boolean).flatMap(p => [path.join(p, 'Microsoft/Edge/Application/msedge.exe'), path.join(p, 'Google/Chrome/Application/chrome.exe')]),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'];
  return l.find(f => f && fs.existsSync(f)) || null;
}

// raiz: a pasta do jogo. Devolve null se não há navegador ou se este Node não fala com ele (precisa do 22 ou mais novo)
async function abre(raiz) {
  const exe = acha(); if (!exe || typeof WebSocket === 'undefined') return null; raiz = path.resolve(raiz);
  const servidor = http.createServer((q, r) => {   // a pasta do jogo, e uma página vazia no mesmo endereço, pra preparar o que está guardado antes de ele abrir
    const u = decodeURIComponent(q.url.split('?')[0]), manda = (n, t, b) => { r.writeHead(n, { 'Content-Type': t, 'Cache-Control': 'no-store' }); r.end(b); }; if (u === '/vazia') return manda(200, TIPOS['.html'], '<!doctype html><meta charset="utf-8">vazia');
    const f = path.join(raiz, u === '/' ? 'index.html' : u); if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return manda(404, 'text/plain', 'nada aqui');
    // O navegador só avança de volta ao ponto da música se o servidor permitir buscar por trecho.
    if (['.mp3', '.m4a'].includes(path.extname(f))) {
      const total = fs.statSync(f).size, parte = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '');
      const inicio = parte ? +parte[1] : 0, fim = parte?.[2] ? Math.min(total - 1, +parte[2]) : total - 1;
      if (inicio > fim) { r.writeHead(416, { 'Content-Range': 'bytes */' + total }); return r.end(); }
      const headers = { 'Content-Type': TIPOS[path.extname(f)], 'Accept-Ranges': 'bytes', 'Content-Length': fim - inicio + 1 };
      if (parte) headers['Content-Range'] = 'bytes ' + inicio + '-' + fim + '/' + total;
      r.writeHead(parte ? 206 : 200, headers);
      return fs.createReadStream(f, { start: inicio, end: fim }).pipe(r);
    }
    manda(200, TIPOS[path.extname(f)] || 'application/octet-stream', fs.readFileSync(f));
  }); await new Promise(ok => servidor.listen(0, '127.0.0.1', ok)); const casa = 'http://127.0.0.1:' + servidor.address().port;
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'farol-teste-')), p = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + perfil, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--mute-audio', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  const aviso = path.join(perfil, 'DevToolsActivePort'); for (let i = 0; !fs.existsSync(aviso); i++) { if (i > 150) throw new Error('o navegador não abriu'); await dorme(100); } await dorme(60);
  const [porta, caminho] = fs.readFileSync(aviso, 'utf8').trim().split('\n'), ws = new WebSocket('ws://127.0.0.1:' + porta + caminho); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let n = 0; const espera = new Map(), ouve = new Map(); ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const e = espera.get(d.id); espera.delete(d.id); if (e) d.error ? e.no(new Error(d.error.message)) : e.ok(d.result); } else if (ouve.has(d.sessionId)) ouve.get(d.sessionId)(d); };
  const manda = (method, params = {}, sessionId) => new Promise((ok, no) => { const id = ++n; espera.set(id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });

  // Uma página nova, com o próprio armazenamento. o: { l, a: largura e altura, calmo: movimento reduzido, nitidez, junto: outra página, pra ser uma
  // segunda aba dela, com o mesmo armazenamento, menu: abrir no menu principal, como a pessoa abre. Sem isso, a página abre direto na aventura, como quando ela recarrega no meio }
  async function pagina(o = {}) {
    const browserContextId = o.junto ? o.junto.contexto : (await manda('Target.createBrowserContext')).browserContextId, { targetId } = await manda('Target.createTarget', { url: 'about:blank', browserContextId, newWindow: true }), { sessionId } = await manda('Target.attachToTarget', { targetId, flatten: true }), c = (m, q) => manda(m, q, sessionId), erros = [], ao = {};
    ouve.set(sessionId, d => { if (d.method === 'Runtime.exceptionThrown') erros.push((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text); if (ao[d.method]) ao[d.method](d.params); });
    await c('Page.enable'); await c('Runtime.enable'); await c('Emulation.setFocusEmulationEnabled', { enabled: true }); await c('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    const P = {
      ao,   // { 'Page.screencastFrame': f }: ouvir um aviso do navegador
      erros, casa, contexto: browserContextId, cdp: c,   // cdp: qualquer comando do navegador
      async tamanho(l, a) { P.l = l; P.a = a; await c('Emulation.setDeviceMetricsOverride', { width: l, height: a, deviceScaleFactor: o.nitidez || 2, mobile: true }); },
      antes: linha => c('Page.addScriptToEvaluateOnNewDocument', { source: linha }),   // roda em toda página, antes do jogo
      calmo: liga => c('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: liga ? 'reduce' : 'no-preference' }] }),
      // roda na página e devolve o valor. f: texto ou função (os argumentos viajam em JSON)
      async js(f, ...args) { const r = await c('Runtime.evaluate', { expression: typeof f === 'string' ? f : '(' + f + ')(' + args.map(a => JSON.stringify(a) || 'undefined').join() + ')', awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text); return r.result.value; },
      async espera(f, nome, ms = 15000) { for (const t = Date.now(); ;) { let v = null; try { v = await P.js(f); } catch (e) {} if (v) return v; if (Date.now() - t > ms) throw new Error('não veio: ' + (nome || f)); await dorme(30); } },
      // guarda: o que já está no aparelho quando o jogo abre, sem o começo dos nomes
      async jogo(guarda, busca = '') { if (guarda) { await P.vai('/vazia'); await P.js(g => { localStorage.clear(); sessionStorage.removeItem('minas-do-eco-2-dentro'); for (const k in g) localStorage.setItem('minas-do-eco-2-' + k, typeof g[k] === 'string' ? g[k] : JSON.stringify(g[k])); }, guarda); } await P.vai('/' + busca); },
      async vai(u) { await P.js('window.__velha = 1').catch(() => {}); await c('Page.navigate', { url: casa + u }); await P.espera('!window.__velha && document.readyState === "complete"', 'abrir ' + u); },
      recarrega: async () => { await P.js('window.__velha = 1'); await c('Page.reload'); await P.espera('!window.__velha && document.readyState === "complete"', 'recarregar'); },
      guardado: k => P.js(k => { try { return JSON.parse(localStorage.getItem('minas-do-eco-2-' + k)); } catch (e) { return null; } }, k),
      // o dedo. toca: um seletor, ou [seletor, texto], ou { x, y }. Só toca no que já parou de se mexer: um painel subindo ainda não está onde vai ficar
      async ponto(q) { if (q.x != null) return q; const [s, t] = Array.isArray(q) ? q : [q], mede = '(() => { const e = [...document.querySelectorAll(' + JSON.stringify(s) + ')].find(e => (e.offsetWidth || e.getBoundingClientRect().width) && !e.disabled && (' + JSON.stringify(t || '') + ' === "" || e.textContent.includes(' + JSON.stringify(t || '') + '))); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()'; let a = await P.espera(mede, 'aparecer ' + q, 8000);
        const dentro = p => p.x >= 0 && p.y >= 0 && p.x < P.l && p.y < P.a; for (let i = 0, firme = 0; i < 60; i++) { await dorme(35); const b = await P.js(mede); firme = b && dentro(b) && Math.hypot(b.x - a.x, b.y - a.y) < .6 ? firme + 1 : 0; if (firme > 1) return b; a = b || a; }   /* parado duas vezes seguidas: uma animação em degraus fica um instante parada no meio do caminho */
        if (!dentro(a)) throw new Error('fora da tela: ' + q); return a; },
      async aperta(x, y) { await c('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); }, async arrasta(x, y) { await c('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }); }, async solta() { await c('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); },
      // vezes: toques seguidos. Vão todos de uma vez, como os de um dedo: ele não espera o aparelho dar conta do primeiro
      async toca(q, vezes = 1) { const { x, y } = await P.ponto(q), l = []; for (let i = 0; i < vezes; i++) l.push(P.aperta(x, y), P.solta()); await Promise.all(l); await dorme(30); },
      // o mouse serve pra arrastar peça: com o dedo, o jogo levanta a peça pra ela não ficar escondida
      mouse: (type, x, y) => c('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 }),
      async tecla(key) { const k = { Escape: 27, Enter: 13, ArrowLeft: 37, ArrowRight: 39 }[key]; for (const type of ['keyDown', 'keyUp']) await c('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: k }); await dorme(30); },
      // clip: { x, y, width, height } em pixels da tela
      async foto(arq, clip) { const r = await c('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { scale: 1, ...clip } } : {}) }); if (arq) { fs.mkdirSync(path.dirname(arq), { recursive: true }); fs.writeFileSync(arq, Buffer.from(r.data, 'base64')); } return r.data; },
      // o que um leitor de tela receberia: [{ papel, nome, apertado, desligado }], na ordem da página
      async leitor() { const { nodes } = await c('Accessibility.getFullAXTree'); return nodes.filter(n => !n.ignored && n.role && n.name && n.name.value).map(n => { const v = k => (n.properties || []).find(p => p.name === k); return { papel: n.role.value, nome: n.name.value, apertado: v('pressed') && String(v('pressed').value.value) === 'true', desligado: !!(v('disabled') && v('disabled').value.value) }; }); },
      fecha: async () => { ouve.delete(sessionId); await manda('Target.closeTarget', { targetId }).catch(() => {}); if (!o.junto) await manda('Target.disposeBrowserContext', { browserContextId }).catch(() => {}); },
    };
    if (!o.menu) await P.antes("try { sessionStorage.setItem('minas-do-eco-2-dentro', Date.now()); } catch (e) {}"); await P.tamanho(o.l || 390, o.a || 844); if (o.calmo) await P.calmo(true); return P;
  }
  return { pagina, exe, casa, async fecha() { try { await Promise.race([manda('Browser.close'), dorme(1500)]); } catch (e) {} try { p.kill(); } catch (e) {} servidor.close(); await dorme(200); for (let i = 0; i < 8; i++) try { fs.rmSync(perfil, { recursive: true, force: true }); break; } catch (e) { await dorme(250); } } };
}
module.exports = { abre, dorme };
