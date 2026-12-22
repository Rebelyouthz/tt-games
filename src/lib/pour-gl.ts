/**
 * The page change: the TT Games mark comes down on a sheet of blood and gold, covers the screen,
 * and drains off the bottom. One full-screen WebGL2 pass. The liquid is a distance field (a sheet
 * whose lower edge grows drips, merged with a smooth minimum), and its rounded thickness gives
 * the normals that a small painted studio light is reflected in.
 */

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`

const FRAG = `#version 300 es
precision highp float;
uniform vec2 res; uniform float time, front, back, logoY, melt, logoA; uniform sampler2D mark;
out vec4 o;

float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
float smin(float a, float b, float k){ float h = max(k - abs(a-b), 0.) / k; return min(a, b) - h*h*k*.25; }

/* Distance with a rounded centre line, so the surface has no crease along the middle. */
float soft(vec2 v){ return sqrt(dot(v, v) + 4.9e-5) - .007; }

/* One drip: a root of half-width r0 at y0 that narrows and ends in a bulb at y1. */
float drip(vec2 p, float x, float y0, float y1, float r0, float bulb){
  float t = clamp((p.y - y0) / max(y1 - y0, 1e-3), 0., 1.);
  float neck = mix(r0, bulb * .38, smoothstep(0., .55, t));
  float d = soft(vec2(p.x - x, p.y - mix(y0, y1, t))) - neck;
  return smin(d, soft((p - vec2(x, y1)) * vec2(1., .86)) - bulb, .03);
}

/* Sheet with a dripping lower edge at y = e; dir = -1 turns it round for the trailing edge. */
float sheet(vec2 p, float e, float dir, float w, float len, float seed){
  float wob = (noise(vec2(p.x * 3. + seed, 1.)) - .5) * .09;
  float d = dir * (p.y - e - wob);
  float c = floor(p.x / w);
  for (float k = -1.; k < 1.5; k++){
    float i = c + k, r = h1(i + seed), q = h1(i * 1.7 + seed + 9.);
    float x = (i + .5 + (q - .5) * .5) * w;
    float l = len * (.18 + r * r) * (dir > 0. ? 1. : .8);
    float b = w * (.075 + .12 * q);
    vec2 g = vec2(p.x, e + dir * (p.y - e));
    // Falling drips end in a bulb; the strings left behind on the way out only taper.
    d = smin(d, dir > 0. ? drip(g, x, e - .03, e + l, b * 1.5, b)
      : soft(vec2(g.x - x, g.y - clamp(g.y, e - .03, e + l))) - b * 1.1 * (1. - clamp((g.y - e) / max(l, .01), 0., 1.) * .93), .06);
  }
  return d;
}

float red(vec2 p){ return max(sheet(p, front, 1., .13, .34, 3.), sheet(p, back, -1., .1, .26, 41.)); }

/* A few heavier drops of gold run ahead of the sheet, as on the mark. */
float gold(vec2 p){
  float w = .37, c = floor(p.x / w), d = 1.;
  for (float k = -1.; k < 1.5; k++){
    float i = c + k, r = h1(i * 3.1 + 17.), q = h1(i + 71.);
    float x = (i + .5 + (q - .5) * .55) * w + sin(p.y * 5. + i * 2. + time) * .006;
    float tip = front + .06 + .3 * r;
    float rad = .011 + .013 * q, from = tip - .34 - .16 * r;
    float thin = smoothstep(from, tip, p.y);
    d = min(d, drip(p, x, from, tip, rad * (.1 + .32 * thin), rad * 1.45) );
  }
  return max(d, sheet(p, back - .03, -1., .1, .26, 41.));
}

float dome(float d, float r){ float s = clamp(-d / r, 0., 1.); return sqrt(1. - (1.-s)*(1.-s)) * r; }
float relief(vec2 p){
  float sway = noise(vec2(p.x * 2.3, p.y * 1.1 - time * .8)) * .9;
  float n = noise(vec2(p.x * 6.5 + sway, p.y * .85 - time * 1.1));
  float fine = noise(vec2(p.x * 17. + sway * 2.2, p.y * 2.1 - time * 2.1));
  float wet = noise(vec2(p.x * 38. + n * 3., p.y * 5. - time * 3.2));
  return n * n * .075 + fine * fine * .024 + wet * .0035;
}
float hRed(vec2 p){ float d = red(p); return dome(d, .034) * .8 + relief(p) * smoothstep(0., .08, -d); }
float hGold(vec2 p){ return dome(gold(p), .024); }

float band(float v, float at, float w){ v = (v - at) / w; return exp(-v * v); }

void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / res.y;
  float a = res.x / res.y, px = 1.2 / res.y;
  float dr = red(p), dg = gold(p), d = min(dr, dg);
  vec2 e = vec2(.0022, 0.);
  vec3 col = vec3(0.); float alpha = 0.;

  /* Shadow the liquid throws on the page below it. */
  alpha = .55 * exp(-max(red(p - vec2(0., .012)), 0.) * 42.);

  if (d < px * 2.) {
    float cr = smoothstep(px, -px, dr), cg = smoothstep(px, -px, dg);
    vec3 n = normalize(vec3(-(hRed(p+e) - hRed(p-e)), (hRed(p+e.yx) - hRed(p-e.yx)), .0044 * .62));
    /* Painted light, the way the mark is lit: a long softbox high left, a low warm bounce. */
    float v = n.y * .8 - n.x * .45;
    float depth = noise(vec2(p.x * 2.2, p.y * .8 - time * .5));
    vec3 blood = mix(vec3(.05, .0, .004), vec3(.3, .004, .014), smoothstep(-.6, .6, v + .35 * depth));
    blood += vec3(.42, .02, .025) * band(v, .36, .17);
    blood += vec3(1., .78, .72) * band(v, .47, .05) * mix(.32, .8, smoothstep(.05, .1, abs(p.y - back)));
    blood += vec3(.5, .05, .02) * band(v, -.62, .13) * .55;
    col = blood;

    vec3 m = normalize(vec3(-(hGold(p+e) - hGold(p-e)), (hGold(p+e.yx) - hGold(p-e.yx)), .0044 * .7));
    float g = m.y * .55 - m.x * .85 + (noise(vec2(p.x * 30., p.y * 7. - time * 1.5)) - .5) * .3;
    vec3 au = mix(vec3(.11, .035, .004), vec3(.8, .46, .1), smoothstep(-.85, .35, g));
    au += vec3(1., .8, .42) * band(g, .38, .16) * .75 + vec3(.95, .5, .14) * band(g, -.66, .1) * .7;
    /* Dark seam where gold sits on blood. */
    col *= 1. - .55 * exp(-max(dg, 0.) * 130.) * step(0., dg);
    col = mix(col, au, cg);
    alpha = mix(alpha, 1., max(cr, cg));
    col *= max(cr, cg);
  }

  /* The mark itself, riding on the sheet; it stretches and runs when everything lets go. */
  float w = min(a * .86, 1.02), hgt = w * 939. / 1400.;
  vec2 uv = (p - vec2(a * .5, logoY)) / vec2(w, hgt) + .5;
  float run = noise(vec2(uv.x * 17., 3.)) * .75 + noise(vec2(uv.x * 43., 8.)) * .35;
  uv.y -= melt * run * smoothstep(-.1, 1.1, uv.y + .25);
  if (logoA > 0. && uv.x > 0. && uv.x < 1. && uv.y > -.05 && uv.y < 1.05) {
    vec2 rim = smoothstep(vec2(0.), vec2(.09), uv) * smoothstep(vec2(1.), vec2(.91), uv);
    col *= 1. - .6 * texture(mark, uv - vec2(0., .015), 4.).a * rim.x * rim.y * logoA;
    vec4 t = texture(mark, clamp(uv, 0., 1.)) * step(0., uv.y) * step(uv.y, 1.);
    float glint = exp(-pow((uv.x + uv.y * .35 - fract(time * .62) * 1.9 + .25) * 9., 2.));
    t.rgb += t.rgb * glint * 1.1;
    float on = logoA * smoothstep(px * 3., -px * 3., back - p.y - .02);
    col = col * (1. - t.a * on) + t.rgb * on;
    alpha = max(alpha, t.a * on);
  }
  o = vec4(col, alpha);
}`

export type Pour = { draw: (s: { time: number; front: number; back: number; logoY: number; melt: number; logo: number }) => void; resize: () => void }

export function createPour(canvas: HTMLCanvasElement, logo: HTMLImageElement): Pour | null {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "high-performance" })
  if (!gl) return null
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(prog, "a")
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, logo)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const u = (n: string) => gl.getUniformLocation(prog, n)
  const loc = { res: u("res"), time: u("time"), front: u("front"), back: u("back"), logoY: u("logoY"), melt: u("melt"), logoA: u("logoA") }

  const resize = () => {
    // Liquid is soft, so 1.5 device pixels is plenty and keeps phones at full frame rate.
    const k = Math.min(devicePixelRatio || 1, 1.5, 1920 / innerWidth)
    const w = Math.round(innerWidth * k)
    const h = Math.round(innerHeight * k)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    gl.viewport(0, 0, w, h)
    gl.uniform2f(loc.res, w, h)
  }
  resize()
  return {
    resize,
    draw(s) {
      gl.uniform1f(loc.time, s.time)
      gl.uniform1f(loc.front, s.front)
      gl.uniform1f(loc.back, s.back)
      gl.uniform1f(loc.logoY, s.logoY)
      gl.uniform1f(loc.melt, s.melt)
      gl.uniform1f(loc.logoA, s.logo)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
