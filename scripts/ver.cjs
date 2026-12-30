// Capturas:  node scripts/ver.cjs carpeta
const { chromium } = require(process.env.PLAYWRIGHT || 'G:/Desarrollo/Proyectos/MoodleBot/node_modules/playwright-core'), http = require('http'), fs = require('fs'), path = require('path');
const sal = process.argv[2], raiz = path.join(__dirname, '../sitio'), tipos = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2', json: 'application/json' };
const s = http.createServer((q, r) => { const f = path.join(raiz, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': tipos[f.split('.').pop()] || 'text/plain' }); r.end(d || ''); }); });
s.listen(0, async () => {
  const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const abre = async (n, w, h, extra = {}) => { const p = await b.newPage({ viewport: { width: w, height: h }, ...extra }); p.on('console', m => m.type() === 'error' && console.log(n, m.text())); p.on('pageerror', e => console.log(n, 'ERROR', e.message)); await p.goto(`http://127.0.0.1:${s.address().port}/`); await p.waitForSelector('body.listo', { timeout: 20000 }).catch(() => console.log(n, 'NO LISTO')); console.log(n, 'desborde', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); return p; };
  await Promise.all([(async () => { const p = await abre('pc', 1440, 810);
    for (const [k, x, y] of [['centro', 720, 400], ['medio', 960, 400], ['derecha', 1430, 400], ['arriba-izq', 60, 20], ['abajo-der', 1400, 800]]) { await p.mouse.move(x, y); for (let i = 0; i < 4; i++) { await p.waitForTimeout(400); await p.mouse.move(x, y + i % 2); } await p.evaluate(() => Ogg.parpadea(performance.now() + 9e5)); await p.waitForTimeout(150); await p.screenshot({ path: `${sal}/pc-${k}.png` }); }
    for (const h of ['manana', 'noche']) { await p.click(`[data-h=${h}]`); await p.waitForTimeout(1500); await p.screenshot({ path: `${sal}/pc-${h}.png` }); }
    await p.click('#foto'); console.log('foto:', await p.textContent('#fpie')); await p.mouse.click(280, 330); console.log('oreja:', await p.textContent('#voz')); })(),
  (async () => { const p = await abre('cel', 390, 844, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); await p.waitForTimeout(1200); await p.screenshot({ path: `${sal}/cel.png` }); })(),
  (async () => { const p = await abre('ancha', 1920, 900); await p.waitForTimeout(800); await p.screenshot({ path: `${sal}/ancha.png` }); })()]);
  await b.close(); s.close();
});
