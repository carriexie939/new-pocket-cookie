// Brings the still cat pictures to life by bending small areas (ears, tail, paws, eyes) in a shader.
import { CATS } from './cats.js'
export const W = 440, H = 420, BASE = 404
const N = 9
let gl, loc, buf = {}
function setup() {
buf = {}; let prog
gl = document.createElement('canvas').getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true })
if (gl) {
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x }
  prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}'))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 p;uniform sampler2D t;uniform vec2 sz,off;uniform vec4 body,area[${N}],move[${N}];uniform vec2 piv[${N}];
void main(){vec2 q=p*vec2(${W}.,${H}.)-off;vec2 b=vec2(sz.x*.5,sz.y);
q-=vec2(0.,body.w);float k=body.z*(1.-clamp(q.y/sz.y,0.,1.));float c0=cos(-k),s0=sin(-k);q=b+mat2(c0,s0,-s0,c0)*(q-b);q=b+(q-b)/body.xy;
vec2 f1=q,f2=q;float up=0.,dn=0.,ln=0.;for(int i=0;i<${N};i++){if(area[i].z<=0.)continue;float r=length((q-area[i].xy)/area[i].zw);if(r>=1.)continue;vec4 m=move[i];
if(m.w>1.){float w=1.-smoothstep(.62,1.,r);q.y=area[i].y+(q.y-area[i].y)/mix(1.,m.w,w);}
else if(m.w>0.){vec2 e=area[i].zw*.86;vec2 o=q-area[i].xy;float x=o.x/e.x;if(abs(x)<1.){float s=sqrt(1.-x*x),a=1.-m.w;float tp=-e.y*s,bt=e.y*s*.42,y=mix(tp,bt,a);
float ed=smoothstep(1.,.8,abs(x));f1=vec2(q.x,area[i].y+tp-(o.y-tp)*.45-1.);f2=vec2(q.x,area[i].y+e.y*s+(e.y*s-o.y)*.45+1.);
up=ed*smoothstep(tp-2.,tp+2.,o.y)*(1.-smoothstep(y-1.,y+1.,o.y));dn=ed*smoothstep(.6,.9,a)*smoothstep(y-1.,y+1.,o.y)*(1.-smoothstep(e.y*s-2.,e.y*s+2.,o.y));
ln=smoothstep(.28,.45,a)*smoothstep(1.,.7,abs(x))*(1.-smoothstep(.9,2.3,abs(o.y-y)));}}
else{float w=1.-smoothstep(.15,1.,r);float g=-m.z*w;float c=cos(g),s=sin(g);q=piv[i]+mat2(c,s,-s,c)*(q-piv[i])-m.xy*w;}}
vec2 u=q/sz;vec4 c=(u.x<0.||u.y<0.||u.x>1.||u.y>1.)?vec4(0.):texture2D(t,u);c=mix(c,texture2D(t,f1/sz),up);c=mix(c,texture2D(t,f2/sz),dn);gl_FragColor=mix(c,vec4(.2,.16,.15,1.),ln*.9);}`))
  gl.linkProgram(prog); gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0)
  loc = n => gl.getUniformLocation(prog, n)
}
}
setup()
const load = n => buf[n] ||= new Promise((ok, no) => {
  const im = new Image(); im.onerror = no
  im.onload = () => {
    if (!gl) return ok({ im })
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im)
    for (const [a, b] of [[10242, 33071], [10243, 33071], [10240, 9729], [10241, 9729]]) gl.texParameteri(gl.TEXTURE_2D, a, b)
    ok({ im, t })
  }
  im.src = CATS[n][2]
})

const { sin, cos, PI, max, min, abs } = Math
const S = (t, p, o = 0) => sin((t / p + o) * 2 * PI)                       // smooth swing
const hit = (t, p, at, d) => { const x = ((t % p) - at) / d; return x > 0 && x < 1 ? sin(x * PI) : 0 } // one short beat per loop
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)
// a part: [x, y, rx, ry, pivotX, pivotY, rot, dx, dy]; an eye: [x, y, rx, ry, openness]
const eye = (x, y, t, p = 3.6, at = 2.9, r = 27) => [x, y, r, r * .95, max(.01, 1 - hit(t, p, at, .26) * 1.15)]
const breath = t => [1 + .008 * S(t, 3), 1 + .014 * S(t, 3), 0, 0]
const M = {
  wave: t => { const u = t % 3.2, on = ease(u / .4) * (1 - ease((u - 2.4) / .6)); return { b: [1, 1 + .01 * S(t, 3.2), .05 * on, 0], a: [
    [62, 150, 78, 95, 105, 225, on * .3 * S(u, .62), 0, 0], [35, 280, 60, 85, 75, 335, .10 * S(t, 1.6), 0, 0], eye(150, 105, t, 3.2, .1), eye(225, 118, t, 3.2, .1)] } },
  happy: t => { const j = abs(S(t, 1.3)); return { b: [1 + .025 * (1 - j), .97 + .04 * j, .035 * S(t, 1.3), -11 * j], a: [
    [35, 270, 65, 85, 80, 325, .2 * S(t, .65), 0, 0], [85, 60, 40, 45, 95, 90, .1 * S(t, .65), 0, 0], [212, 35, 40, 48, 205, 75, -.1 * S(t, .65), 0, 0]] } },
  angry: t => { const slap = abs(S(t, 1.1)) ** 3; return { b: [1 + .012 * S(t, .9), 1 - .012 * S(t, .9), 0, 0], a: [
    [32, 215, 70, 75, 85, 255, .34 * slap, 0, 0], [88, 40, 55, 45, 120, 60, -.16 - .07 * S(t, .55), 0, 5], [285, 35, 55, 45, 245, 60, .16 + .07 * S(t, .55), 0, 5],
    [154, 107, 36, 30, 1 - .5 * hit(t, 2.2, 1, .8)], [236, 105, 36, 30, 1 - .5 * hit(t, 2.2, 1, .8)], [196, 140, 120, 90, 196, 140, 0, 1.4 * sin(t * 42) * hit(t, 2.2, .9, .9), 0]] } },
  shocked: t => { const u = t % 2.8, p = ease(u / .16) * (1 - ease((u - 1.7) / .8)); return { b: [1 - .035 * p, 1 + .055 * p, .07 * p, -14 * hit(t, 2.8, 0, .4)], a: [
    [116, 94, 30, 28, 1 + .22 * p], [186, 90, 30, 28, 1 + .22 * p], [158, 136, 18, 20, 1 + .55 * p], [82, 45, 42, 52, 90, 85, .07 * p, 0, -7 * p], [208, 35, 42, 52, 200, 80, -.07 * p, 0, -7 * p], [35, 270, 60, 80, 75, 325, .2 * p, 0, 0]] } },
  beg: t => { const u = t % 4, d = ease(u / .7) * (1 - ease((u - 1.5) / .7)); return { b: [1, 1 - .02 * d, 0, 0], a: [
    [165, 95, 130, 115, 165, 190, .05 * S(t, 4), 0, 12 * d], [172, 210, 70, 60, 172, 250, 0, 0, 5 * S(t, .8) * (1 - d)], [118, 96, 30, 28, max(.3, 1 - .7 * d) + .04 * S(t, .5) - .04], [198, 90, 30, 28, max(.3, 1 - .7 * d) + .04 * S(t, .5) - .04], [30, 260, 55, 80, 70, 310, .08 * S(t, 2), 0, 0]] } },
  sad: t => { const sob = hit(t, 2.4, .2, .28) + hit(t, 2.4, .6, .28); return { b: [1, 1 - .018 * sob, 0, 3 * sob], tear: [160, 172, (t % 2.4) / 2.4], a: [
    [85, 75, 50, 45, 110, 80, -.12 - .07 * sob, 0, 3], [275, 42, 50, 45, 250, 55, .12 + .07 * sob, 0, 3], [168, 137, 32, 24, 1 - .5 * hit(t, 2.4, 1.2, .5)], [250, 122, 32, 24, 1 - .5 * hit(t, 2.4, 1.2, .5)], [45, 265, 70, 55, 105, 290, .05 * S(t, 2.4), 0, 0]] } },
  cheer: t => { const p = max(0, S(t % 2.4, .8)) * (t % 2.4 < 1.6 ? 1 : 0); return { stars: t, b: [1, 1 + .025 * p, -.02 * p, -5 * p], a: [
    [278, 115, 70, 85, 235, 190, -.1 * p, 0, -24 * p + 8], [30, 260, 60, 80, 75, 315, .16 * S(t, .8), 0, 0], [177, 150, 34, 30, 1 + .18 * p]] } },
  comfort: t => { const u = t % 3, on = ease(u / .5) * (1 - ease((u - 2.3) / .6)); return { b: [1 + .008 * on, 1 + .008 * S(t, 3), .045 * on, 0], a: [
    [268, 190, 80, 80, 210, 235, .02, 10 * on, on * 11 * S(u, .75)], [286, 78, 36, 36, 286, 78, .18 * S(t, 1), 0, 5 * S(t, 1.5)], [32, 270, 60, 80, 80, 320, .12 * S(t, 1.5), 0, 0], eye(125, 148, t, 3, 1.2), eye(203, 115, t, 3, 1.2)] } },
  love: t => ({ b: [1, 1 + .01 * S(t, 1.8), .05 * S(t, 1.8), 0], a: [
    [160, 110, 130, 100, 170, 190, .07 * S(t, .9), 0, 0], [220, 225, 100, 100, 220, 235, 0, 0, 3 * S(t, .9)], [277, 52, 34, 34, 277, 52, .2 * S(t, 1.2), 0, 8 * S(t, 1.8)], [302, 85, 26, 26, 302, 85, -.2 * S(t, 1.2), 0, 8 * S(t, 1.8, .4)], [35, 285, 60, 85, 75, 340, .14 * S(t, 1.8), 0, 0]] }),
  sleep: t => ({ zzz: t, b: [1 + .006 * S(t, 3.6), 1 + .028 * S(t, 3.6), 0, 0], a: [
    [120, 90, 150, 110, 120, 200, 0, 0, -5 * S(t, 3.6)], [225, 60, 40, 50, 225, 100, .3 * (hit(t, 3.6, 1.8, .16) + hit(t, 3.6, 2.05, .16)), 0, 0], [340, 125, 42, 36, 310, 130, -.24 * hit(t, 3.6, 1.95, .2), 0, 0]] }),
  think: t => { const g = 7 * sin(S(t, 4) * 1.5); return { b: [1, 1 + .008 * S(t, 4), .05 * S(t, 4), 0], a: [
    [107, 94, 25, 22, 107, 94, 0, g * .75, 0], [171, 76, 25, 22, 171, 76, 0, g * .75, 0], eye(107, 94, t, 4, 1.9), eye(171, 76, t, 4, 1.9), [160, 170, 50, 60, 165, 240, .06 * S(t, 1), 0, 0], [175, 30, 40, 45, 165, 70, .16 * hit(t, 4, 3, .25), 0, 0]] } },
  bag: t => { const u = t % 4.2, up = ease((u - .2) / 1) * (1 - ease((u - 3.3) / .5)); return { b: [1, 1, 0, 178 * (1 - up)], a: [
    eye(140, 168, t, 4.2, 1.7), eye(200, 164, t, 4.2, 1.7), [170, 165, 110, 110, 170, 250, .07 * S(u - 1.2, 2.1), 0, 0]] } },
  eat: t => ({ b: [1 + .004 * S(t, 1.8), 1 + .01 * S(t, 1.8), 0, 0], a: [
    [240, 195, 115, 100, 235, 150, 0, 0, -5 + 5 * S(t, .55)], [237, 243, 16, 14, 1 + .35 * S(t, .55)], [160, 115, 40, 45, 165, 145, .14 * S(t, 1.1), 0, 0], [300, 110, 42, 40, 285, 130, -.12 * S(t, 1.1), 0, 0]] }),
  party: t => { const j = abs(S(t, 1)); return { confetti: t, b: [1 + .02 * (1 - j), .975 + .035 * j, .03 * S(t, 1), -15 * j], a: [
    [52, 115, 60, 85, 95, 210, .12 * S(t, .5), 0, 0], [278, 85, 60, 85, 245, 180, -.12 * S(t, .5), 0, 0], [184, 125, 32, 32, 1 + .2 * S(t, .5)]] } },
  lie: t => ({ b: [1 + .005 * S(t, 3.4), 1 + .022 * S(t, 3.4), 0, 0], a: [
    [177, 145, 30, 26, max(.01, 1 - 1.12 * hit(t, 4.4, 2.2, .9))], [257, 141, 30, 26, max(.01, 1 - 1.12 * hit(t, 4.4, 2.2, .9))], [130, 72, 44, 44, 140, 100, .2 * hit(t, 4.4, 3.5, .2), 0, 0], [305, 62, 44, 44, 290, 95, -.2 * hit(t, 4.4, 3.8, .2), 0, 0], [30, 160, 55, 45, 80, 170, .16 * S(t, 2.2), 0, 0]] }),
}
export const NAMES = Object.keys(M)

function layer(ctx, n, pose, scale) {
  const { im, t } = buf[n].done, [w, h] = CATS[n], ox = (W - w) / 2, oy = BASE - h, c = ctx.canvas
  if (!gl) { ctx.drawImage(im, ox * scale, (oy + pose.b[3]) * scale, w * scale, h * scale); return }
  if (gl.canvas.width !== c.width || gl.canvas.height !== c.height) { gl.canvas.width = c.width; gl.canvas.height = c.height }
  gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(16384); gl.bindTexture(gl.TEXTURE_2D, t)
  gl.uniform2f(loc('sz'), w, h); gl.uniform2f(loc('off'), ox, oy); gl.uniform4fv(loc('body'), pose.b)
  const A = new Float32Array(N * 4), V = new Float32Array(N * 4), P = new Float32Array(N * 2)
  ;(pose.a || []).forEach((x, i) => { A.set(x.slice(0, 4), i * 4); if (x.length === 5) V.set([0, 0, 0, x[4]], i * 4); else { V.set([x[7], x[8], x[6], 0], i * 4); P.set([x[4], x[5]], i * 2) } })
  gl.uniform4fv(loc('area'), A); gl.uniform4fv(loc('move'), V); gl.uniform2fv(loc('piv'), P)
  gl.drawArrays(5, 0, 4); ctx.drawImage(gl.canvas, 0, 0)
}
const CONF = ['#e8748c', '#e0b93f', '#6a9ce8']
function extras(ctx, n, p, k) {
  if (!CATS[n]) return
  const ox = (W - CATS[n][0]) / 2, oy = BASE - CATS[n][1]
  ctx.save(); ctx.scale(k, k)
  if (p.tear) { const [x, y, f] = p.tear, a = min(1, f * 6, (1 - f) * 5); ctx.globalAlpha = max(0, a); ctx.translate(ox + x - 4 * f, oy + y + 78 * f * f); ctx.fillStyle = '#cfe0e2'; ctx.strokeStyle = '#93aeb0'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -11); ctx.bezierCurveTo(8, 0, 7, 9, 0, 9); ctx.bezierCurveTo(-7, 9, -8, 0, 0, -11); ctx.fill(); ctx.stroke() }
  if (p.zzz != null) for (let i = 0; i < 3; i++) { const f = (p.zzz / 3.6 + i / 3) % 1; ctx.globalAlpha = sin(f * PI); ctx.fillStyle = '#5b9bd8'; ctx.font = `600 ${18 + 20 * f}px Fredoka,system-ui`; ctx.fillText('z', ox + 315 + 45 * f + 5 * sin(f * 9), oy + 70 - 90 * f) }
  if (p.stars != null) for (const [x, y, z, o] of [[262, 18, 19, 0], [300, 52, 15, .4], [236, 46, 10, .7]]) { const f = z * (.75 + .3 * S(p.stars, .9, o)), g = f * .16; ctx.save(); ctx.translate(ox + x, oy + y); ctx.globalAlpha = .75 + .25 * S(p.stars, .9, o); ctx.fillStyle = '#e3b341'; ctx.beginPath(); ctx.moveTo(0, -f); ctx.quadraticCurveTo(g, -g, f * .75, 0); ctx.quadraticCurveTo(g, g, 0, f); ctx.quadraticCurveTo(-g, g, -f * .75, 0); ctx.quadraticCurveTo(-g, -g, 0, -f); ctx.fill(); ctx.restore() }
  if (p.confetti != null) for (let i = 0; i < 14; i++) { const f = (p.confetti / 3 + i * .37) % 1; ctx.save(); ctx.globalAlpha = min(1, (1 - f) * 4); ctx.fillStyle = CONF[i % 3]; ctx.translate((i * 97 % 400) + 20 + 12 * sin(f * 7 + i), f * 380); ctx.rotate(f * 8 + i); ctx.fillRect(-7, -3, 14, 6); ctx.restore() }
  ctx.restore()
}
export async function play(canvas, name, { still = matchMedia('(prefers-reduced-motion:reduce)').matches, wanted = () => true, lost = () => {} } = {}) {
  if (gl?.isContextLost()) setup()
  for (const n of name === 'bag' ? ['bagBack', 'bagHead', 'bagFront'] : [name]) { const b = buf, r = await load(n); b[n].done = r }
  if (!wanted()) return null
  const ctx = canvas.getContext('2d'); let on = true, t0 = performance.now(), seen = true
  const draw = t => {
    const k = canvas.width / W, p = M[name](t); ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (name === 'bag') { layer(ctx, 'bagBack', { b: [1, 1, 0, 0] }, k); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, canvas.width, (BASE - 40) * k); ctx.clip(); layer(ctx, 'bagHead', p, k); ctx.restore(); layer(ctx, 'bagFront', { b: [1, 1, 0, 0] }, k) } else layer(ctx, name, p, k)
    extras(ctx, name, p, k)
  }
  const io = new IntersectionObserver(e => seen = e[0].isIntersecting)
  const stop = () => { on = false; io.disconnect() }
  // phones drop the drawing context of a page left in the background
  const step = now => { if (!on) return; if (gl?.isContextLost()) { stop(); return lost() } if (seen) draw((now - t0) / 1000); requestAnimationFrame(step) }
  draw(still ? 1.4 : 0)
  if (!still) { io.observe(canvas); requestAnimationFrame(step) }
  return { draw, stop }
}
