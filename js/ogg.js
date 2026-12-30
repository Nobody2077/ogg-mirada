// Ogg mira al cursor: una malla lleva la cara de frente hacia cuatro miradas, y la tarjeta de video mezcla las imágenes.
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lienzo = document.getElementById('ogg'), gl = lienzo.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
const TINTES = { manana: [1.03, 1.02, .94], atardecer: [1, 1, 1], noche: [.62, .68, .98] };
const VS = `
attribute vec2 p,dR,dL,dU,dD; uniform vec2 tam,g,ojos,orejas; uniform float respira;
varying vec2 vF,vX,vY;
float cerca(vec2 q,vec2 c){vec2 d=(q-c)/vec2(44.,52.);return exp(-dot(d,d));}
void main(){
  vec2 x=g.x>0.?dR:dL, y=g.y>0.?dD:dU, q=p+abs(g.x)*x+abs(g.y)*y;
  q+=ojos*(cerca(p,vec2(562.,366.))+cerca(p,vec2(782.,366.)));           // los ojos se adelantan a la cabeza
  float i=smoothstep(445.,150.,p.x), d=smoothstep(900.,1195.,p.x), a=step(p.y,520.);
  q.y-=a*(orejas.x*i+orejas.y*d); q.x+=a*.35*(orejas.x*i-orejas.y*d);     // sacudir las orejas
  q.y+=respira*smoothstep(740.,560.,p.y);
  vF=p/tam; vX=(p+x)/tam; vY=(p+y)/tam;
  gl_Position=vec4(q.x/tam.x*2.-1.,1.-q.y/tam.y*2.,0.,1.);
}`;
const FS = `
precision highp float; varying vec2 vF,vX,vY; uniform sampler2D tF,tR,tL,tU,tD,tC; uniform vec2 g; uniform float cierra; uniform vec3 tinte;
void main(){
  float ax=smoothstep(.22,.78,abs(g.x)), ay=smoothstep(.22,.78,abs(g.y))*(1.-ax), f=1.-ax-ay;  // en diagonal manda la imagen de costado
  vec4 X=g.x>0.?texture2D(tR,vX):texture2D(tL,vX), Y=g.y>0.?texture2D(tD,vY):texture2D(tU,vY);
  vec4 c=texture2D(tF,vF)*f+X*ax+Y*ay;
  float a=smoothstep(.3,.7,c.a), m=4.*max(max(f*ax,f*ay),ax*ay);     // a medio giro el borde se afila: sin fantasmas
  a=mix(c.a,a,min(1.,m*3.)); c=vec4(c.rgb/max(c.a,.001)*a,a);
  vec2 q=vF*vec2(1344.,756.); vec2 e=(q-vec2(q.x<672.?561.:783.,366.))/vec2(84.,84.);
  float ojo=smoothstep(1.08,.86,length(e)), borde=mix(276.,452.,cierra);
  c=mix(c,texture2D(tC,vF),ojo*smoothstep(borde+7.,borde-7.,q.y)*step(.001,cierra));
  gl_FragColor=vec4(c.rgb*tinte,c.a);
}`;
const carga = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
const mezcla = (a, b, t) => a + (b - a) * t, tope = (v, m = 1) => Math.max(-m, Math.min(m, v));
const E = { gx: 0, gy: 0, vx: 0, vy: 0, mx: 0, my: 0, ox: 0, oy: 0, cierra: 0, oi: 0, od: 0, tinte: [1, 1, 1] };
let U, n, listo = false, ultimo = -1e9, sacude = [-1e9, -1e9], parpadeo = 1800, antes = 0;

async function empieza() {
  const nombres = ['frente', 'derecha', 'izquierda', 'arriba', 'abajo', 'cerrados'];
  const [m, ...im] = await Promise.all([fetch('js/malla.json').then(r => r.json()), ...nombres.map(k => carga(`img/ogg-${k}.webp`))]);
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(pr, h); }
  gl.linkProgram(pr); gl.useProgram(pr);
  const { cx, cy, w, h } = m, c = (cx + 1) * (cy + 1), v = new Float32Array(c * 10), ind = new Uint16Array(cx * cy * 6);
  for (let k = 0, o = 0; k < c; k++) { v[o++] = (k % (cx + 1)) / cx * w; v[o++] = Math.floor(k / (cx + 1)) / cy * h; for (const z of ['derecha', 'izquierda', 'arriba', 'abajo']) { v[o++] = m[z][k * 2]; v[o++] = m[z][k * 2 + 1]; } }
  for (let j = 0, o = 0; j < cy; j++) for (let i = 0; i < cx; i++) { const a = j * (cx + 1) + i, b = a + cx + 1; ind.set([a, b, a + 1, a + 1, b, b + 1], o); o += 6; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ind, gl.STATIC_DRAW); n = ind.length;
  ['p', 'dR', 'dL', 'dU', 'dD'].forEach((a, i) => { const l = gl.getAttribLocation(pr, a); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 40, i * 8); });
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  im.forEach((g, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, g); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); });
  U = Object.fromEntries(['tam', 'g', 'ojos', 'orejas', 'respira', 'cierra', 'tinte', 'tF', 'tR', 'tL', 'tU', 'tD', 'tC'].map(k => [k, gl.getUniformLocation(pr, k)]));
  ['tF', 'tR', 'tL', 'tU', 'tD', 'tC'].forEach((k, i) => gl.uniform1i(U[k], i)); gl.uniform2f(U.tam, w, h);
  listo = true; dibuja(0); document.body.classList.add('listo'); if (!/manual/.test(location.search)) requestAnimationFrame(cuadro);
}
function dibuja(t) {
  const r = Math.min(devicePixelRatio || 1, 2), a = Math.round(lienzo.clientWidth * r), b = Math.round(lienzo.clientHeight * r);
  if (lienzo.width !== a || lienzo.height !== b) { lienzo.width = a; lienzo.height = b; }
  gl.viewport(0, 0, a, b); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(U.g, E.gx, E.gy); gl.uniform2f(U.ojos, E.ox, E.oy); gl.uniform2f(U.orejas, E.oi, E.od); gl.uniform1f(U.cierra, E.cierra);
  gl.uniform1f(U.respira, quieto ? 0 : Math.sin(t / 1100) * 1.6); gl.uniform3fv(U.tinte, E.tinte);
  gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0);
}
// Avanza dt milisegundos: la cabeza es un resorte y los ojos llegan antes
function avanza(t, dt) {
  const s = dt / 1000;
  if (t - ultimo > 3200 && !quieto) { E.mx = Math.sin(t / 1900) * .8; E.my = Math.sin(t / 1300 + 1) * .45; }
  for (const [g, v, m] of [['gx', 'vx', 'mx'], ['gy', 'vy', 'my']]) { E[v] += ((E[m] - E[g]) * 95 - E[v] * 17) * s; E[g] = tope(E[g] + E[v] * s, 1.04); }
  E.ox = tope((E.mx - E.gx) * 20 + E.gx * 5, 13); E.oy = tope((E.my - E.gy) * 14 + E.gy * 3, 9);
  if (t > parpadeo + 260) parpadeo = t + 1700 + Math.random() * 3300;
  const k = t - parpadeo; E.cierra = k < 0 ? 0 : k < 90 ? k / 90 : k < 120 ? 1 : Math.max(0, 1 - (k - 120) / 140);
  const o = q => { const z = t - q; return z < 0 || z > 900 ? 0 : Math.sin(z / 48) * 26 * Math.exp(-z / 260); }; E.oi = o(sacude[0]); E.od = o(sacude[1]);
  const c = TINTES[document.body.dataset.hora]; E.tinte = E.tinte.map((x, i) => mezcla(x, c[i], 1 - Math.exp(-dt / 220)));
}
function cuadro(t) { const dt = Math.min(34, t - antes || 16); antes = t; for (let i = 0; i < 2; i++) avanza(t, dt / 2); dibuja(t); requestAnimationFrame(cuadro); }

const voz = document.getElementById('voz'), dice = t => { voz.textContent = t; };
function apunta(e) { const r = lienzo.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height * .485); E.mx = tope(x / (innerWidth * .4)); E.my = tope(y / (innerHeight * .42)); ultimo = performance.now(); }
addEventListener('pointermove', apunta, { passive: true }); addEventListener('pointerdown', apunta, { passive: true });
document.querySelector('.escena').addEventListener('click', e => {
  const r = lienzo.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 1344, y = (e.clientY - r.top) / r.height * 756, t = performance.now();
  if (y > 230 && y < 440 && x > 90 && x < 445) { sacude[0] = t; dice('¡Ey! Esa oreja es la buena.'); }
  else if (y > 230 && y < 440 && x > 900 && x < 1255) { sacude[1] = t; dice('Con esa escucho a los jabalíes.'); }
  else if (x > 445 && x < 900 && y > 40 && y < 560) { parpadeo = t; sacude = [t + 90, t + 90]; dice('Sí, te estoy mirando.'); }
});
const FRASES = { manana: 'De mañana junto manzanas en mi canasta.', atardecer: 'Al atardecer subo a la meseta a mirar la aldea.', noche: 'De noche nos juntamos alrededor de la fogata.' };
document.querySelectorAll('[data-h]').forEach(b => b.addEventListener('click', () => { document.body.dataset.hora = b.dataset.h; document.querySelectorAll('[data-h]').forEach(o => o.setAttribute('aria-pressed', o === b)); dice(FRASES[b.dataset.h]); parpadeo = performance.now(); }));
const FOTOS = [['aldea', 'La aldea', 'La aldea de chozas al atardecer'], ['manzanas', 'Buscando manzanas', 'Ogg con su canasta junto a un árbol'], ['arbol', 'La siesta', 'Ogg descansa contra un árbol']]; let f = 0;
document.getElementById('foto').addEventListener('click', () => { f = (f + 1) % FOTOS.length; const [i, p, a] = FOTOS[f], g = document.getElementById('fimg'); g.src = `img/${i}.webp`; g.alt = a; document.getElementById('fpie').textContent = p; });
window.Ogg = { E, avanza, dibuja, parpadea: t => { parpadeo = t; }, sacude: (t, i) => { sacude[i] = t; }, manda: (x, y, t) => { E.mx = x; E.my = y; ultimo = t; } };
if (gl) empieza().catch(e => console.error('Ogg queda quieto:', e));
