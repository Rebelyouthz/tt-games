"use client"

import { useMotionPaused } from "@/lib/motion"
import { useEffect, useRef } from "react"

// Raw WebGL2: domain-warped smoke in ember and blood, rising sparks and a
// lantern that follows the pointer. Rendered at reduced resolution (it is all
// soft gradients), capped DPR, paused off-screen, in hidden tabs and when
// motion is paused. Falls back to the CSS gradient behind it.

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uLight;
out vec4 o;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v=0.0, a=0.5; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<5;i++){ v+=a*noise(p); p=m*p; a*=0.5; } return v; }
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5*uRes) / uRes.y;
  float t = uTime*0.035;
  vec2 q = vec2(fbm(p*1.3 + vec2(0.0, t)), fbm(p*1.3 + vec2(5.2, -t)));
  vec2 r = vec2(fbm(p*1.7 + 3.0*q + vec2(1.7, 9.2) + t*1.4), fbm(p*1.7 + 3.0*q + vec2(8.3, 2.8) - t*1.1));
  float f = fbm(p*1.15 + 2.4*r + vec2(0.0, -t*2.0));
  vec3 col = vec3(0.032, 0.028, 0.026);
  vec3 smoke = mix(vec3(0.075, 0.055, 0.045), vec3(0.30, 0.13, 0.07), clamp(f*f*1.7, 0.0, 1.0));
  col = mix(col, smoke, smoothstep(0.28, 0.98, f));
  col += vec3(0.62, 0.10, 0.06) * pow(clamp(r.x, 0.0, 1.0), 6.0) * 0.5;
  vec2 m = (uMouse - 0.5*uRes) / uRes.y;
  float l = exp(-3.2*length(p - m));
  col += vec3(0.95, 0.68, 0.32) * l * 0.16 * uLight * (0.45 + f);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    vec2 g = p*vec2(10.0 + fi*6.0, 6.0 + fi*4.0) + vec2(sin(uTime*0.2 + fi)*0.6, -uTime*(0.45 + fi*0.22));
    vec2 id = floor(g); vec2 gv = fract(g) - 0.5;
    float h = hash(id + fi*7.13);
    if (h > 0.94) {
      vec2 off = vec2(sin(uTime*0.9 + h*40.0)*0.28, cos(uTime*0.7 + h*31.0)*0.2);
      float d = length(gv - off);
      float tw = 0.55 + 0.45*sin(uTime*3.0 + h*50.0);
      col += vec3(1.0, 0.56, 0.22) * smoothstep(0.075 - fi*0.015, 0.0, d) * (h - 0.94) * 16.0 * tw;
    }
  }
  col *= smoothstep(1.35, 0.2, length(p*vec2(0.85, 1.1)));
  col = pow(col, vec3(0.95));
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  o = vec4(col, 1.0);
}`

export function HeroShader({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const paused = useMotionPaused()
  const state = useRef({ paused, kick: () => {} })

  useEffect(() => {
    state.current.paused = paused
    if (!paused) state.current.kick()
  }, [paused])

  useEffect(() => {
    const st = state.current
    const el = canvas.current
    if (!el) return
    const gl = el.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: false })
    if (!gl) return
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
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, "p")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uRes = gl.getUniformLocation(prog, "uRes")
    const uTime = gl.getUniformLocation(prog, "uTime")
    const uMouse = gl.getUniformLocation(prog, "uMouse")
    const uLight = gl.getUniformLocation(prog, "uLight")

    const scale = 0.55 * Math.min(window.devicePixelRatio || 1, 1.5)
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, light: 0, tl: 0 }
    const resize = () => {
      const w = Math.max(1, Math.round(el.clientWidth * scale))
      const h = Math.max(1, Math.round(el.clientHeight * scale))
      if (el.width !== w || el.height !== h) {
        el.width = w
        el.height = h
        gl.viewport(0, 0, w, h)
      }
      if (!mouse.tx) {
        mouse.tx = mouse.x = w * 0.5
        mouse.ty = mouse.y = h * 0.62
      }
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      mouse.tx = (e.clientX - rect.left) * scale
      mouse.ty = (rect.height - (e.clientY - rect.top)) * scale
      mouse.tl = 1
    }
    window.addEventListener("pointermove", onMove, { passive: true })

    let visible = true
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) kick()
    })
    io.observe(el)

    let raf = 0
    let last = performance.now()
    let time = 8
    const draw = () => {
      gl.uniform2f(uRes, el.width, el.height)
      gl.uniform1f(uTime, time)
      gl.uniform2f(uMouse, mouse.x, mouse.y)
      gl.uniform1f(uLight, mouse.light)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const frame = (now: number) => {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      time += dt
      mouse.x += (mouse.tx - mouse.x) * 0.06
      mouse.y += (mouse.ty - mouse.y) * 0.06
      mouse.light += (mouse.tl - mouse.light) * 0.04
      draw()
      if (visible && !st.paused && document.visibilityState === "visible") raf = requestAnimationFrame(frame)
    }
    const kick = () => {
      if (raf || st.paused) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
    const onVis = () => document.visibilityState === "visible" && kick()
    document.addEventListener("visibilitychange", onVis)

    st.kick = kick
    draw()
    el.dataset.ready = "true"
    kick()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("visibilitychange", onVis)
      st.kick = () => {}
      gl.deleteProgram(prog)
      gl.deleteBuffer(buf)
    }
  }, [])

  return <canvas ref={canvas} aria-hidden className={className} />
}
