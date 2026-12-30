// node video/grabar.cjs carpeta [cuadros sueltos: 10,60,...]   Graba la página cuadro por cuadro, 4 navegadores a la vez
const { chromium } = require('G:/Desarrollo/Proyectos/MoodleBot/node_modules/playwright-core'), http = require('http'), fs = require('fs'), path = require('path');
const [, , sal, sueltos] = process.argv, raiz = path.join(__dirname, '..'), T = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', json: 'application/json' };
const s = http.createServer((q, r) => { const f = path.join(raiz, decodeURI(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); r.end(d || ''); }); });
s.listen(0, async () => {
  const t0 = Date.now(), N = 4, b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
  await Promise.all([...Array(N).keys()].map(async w => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('ERROR', e.message)); p.on('console', m => m.type() === 'error' && !/favicon/.test(m.text()) && console.log(m.text()));
    await p.goto(`http://127.0.0.1:${s.address().port}/video/video.html`); const total = await p.evaluate(async () => { await prepara(); return TOTAL; });
    const mios = (sueltos ? sueltos.split(',').map(Number) : [...Array(total).keys()]).filter((_, k, a) => Math.floor(k / a.length * N) === w); let hecho = -1;
    for (const i of mios) { await p.evaluate(([a, i]) => { for (let k = a + 1; k <= i; k++) paso(k); pinta(i); }, [hecho, i]); hecho = i; await p.screenshot({ path: `${sal}/${String(i).padStart(4, '0')}.jpg`, quality: 95, type: 'jpeg' }); }
  }));
  await b.close(); s.close(); console.log('segundos', (Date.now() - t0) / 1000);
});
