// Copied from FISH MAN by scripts/fishman/build.ts. Change it there, not here.
import type { Surface } from "./surface.ts";
import { depths, theme } from "./theme.ts";

/** One ball of liquid. Balls that touch run together into one shape. */
export interface Ball { x: number; y: number; r: number; water: boolean }
/** A straight-sided body of your liquid: its middle and its half width and height. Drops merge with it and its edges stay exact. */
export interface Slab { x: number; y: number; w: number; h: number; /** How full it is: 1 is solid, 0 is only an outline. */ fill: number }

const MOST = 1000;
/** Hex colours as the shader wants them. */
const rgb = (...hex: string[]) => hex.flatMap((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
/** A ball's field reaches this far past its visible edge, which is where necks form. */
const REACH = 1.9;
/** Half the width, in pixels, of the soft edge that lets a slab or the lake run together with a ball. */
const SOFT = 9;

const DOT_V = `#version 300 es
in vec2 q; in vec4 ball; uniform vec2 size; out vec2 p; out float ink;
void main() {
  p = q; ink = ball.w;
  vec2 at = (ball.xy + q * ball.z * ${REACH.toFixed(1)}) / size * 2. - 1.;
  gl_Position = vec4(at.x, -at.y, 0, 1);
}`;
const DOT_F = `#version 300 es
precision mediump float; in vec2 p; in float ink; out vec4 o;
void main() {
  float f = max(0., 1. - dot(p, p)); f = f * f * .95;
  o = vec4(f * (1. - ink), f * ink, 0, 1);
}`;
const SKIN_V = `#version 300 es
in vec2 q; out vec2 uv;
void main() { uv = q * .5 + .5; gl_Position = vec4(q, 0, 1); }`;
// the edge is where the field crosses .5; its slope turns that into pixels for an even outline
const SKIN_F = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D field, wave; uniform vec2 px, size, lake, cols; uniform float line; uniform vec3 edge; uniform vec3 yours[3]; uniform vec3 water[3];
uniform vec4 slab[2]; uniform float fill[2];
float box(vec2 p, vec4 b) {
  if (b.z <= 0.) return 0.;
  float r = min(12., min(b.z, b.w));
  vec2 d = abs(p - b.xy) - b.zw + r;
  return clamp(.5 - (length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r) / ${(2 * SOFT).toFixed(1)}, 0., 1.);
}
// how hollow a slab is here: it empties from the top down
float dry(vec2 p, vec4 b, float full) { return 1. - smoothstep(-1.5, 1.5, p.y - b.y - b.w * (1. - 2.1 * full)); }
// x is your liquid, y the lake, z how much of your liquid is hollow
vec3 at(vec2 uv) {
  vec2 p = vec2(uv.x, 1. - uv.y) * size, balls = texture(field, uv).rg;
  float a = box(p, slab[0]), b = box(p, slab[1]);
  float top = lake.x + texture(wave, vec2((p.x / cols.x + .5) / cols.y, .5)).r;
  return vec3(balls.r + a + b, balls.g + clamp(.5 + (p.y - top) / ${(2 * SOFT).toFixed(1)}, 0., 1.), a * dry(p, slab[0], fill[0]) + b * dry(p, slab[1], fill[1]));
}
vec4 skin(float f, vec2 g, vec3 light, vec3 mid, vec3 deep, float hollow) {
  float d = (f - .5) / max(length(g), .0005);
  float body = smoothstep(-.7, .7, d);
  float rim = 1. - smoothstep(line - .7, line + .7, d);
  float lit = dot(normalize(g + vec2(1e-5)), vec2(-.6, .8)) * (1. - smoothstep(.55, 1., f));
  vec3 c = lit > 0. ? mix(mid, deep, lit * .9) : mix(mid, light, -lit);
  c = mix(c, edge, rim);
  body *= max(rim, 1. - hollow);
  return vec4(c * body, body);
}
void main() {
  vec3 a = at(uv);
  vec2 dx = vec2(px.x, 0), dy = vec2(0, px.y);
  vec3 l = at(uv - dx), r = at(uv + dx), b = at(uv - dy), t = at(uv + dy);
  vec4 hot = skin(a.x, vec2(r.x - l.x, t.x - b.x) * .5, yours[0], yours[1], yours[2], min(1., a.z * 2.));
  float deep = clamp(((1. - uv.y) * size.y - lake.x) / max(1., lake.y - lake.x), 0., 1.);
  vec4 cold = skin(a.y, vec2(r.y - l.y, t.y - b.y) * .5, water[0], mix(water[1], water[2], deep), water[2], 0.);
  o = hot + cold * (1. - hot.a);
}`;

/**
 * Liquid that merges, as on the website and in SQUAD. Each ball adds a soft field to a half-size texture, the lake and the
 * slabs add theirs as sums, and one pass draws the skin where the fields add up. Without WebGL they are plain shapes.
 */
export class Liquid {
  canvas = document.createElement("canvas");
  private gl: WebGL2RenderingContext | null;
  private dot!: WebGLProgram;
  private skin!: WebGLProgram;
  private field!: WebGLTexture;
  private wave!: WebGLTexture;
  private frame!: WebGLFramebuffer;
  private spots!: WebGLBuffer;
  private vao: WebGLVertexArrayObject[] = [];
  private data = new Float32Array(MOST * 4);
  private w = 0;
  private h = 0;
  private scale = 1;

  constructor() {
    this.gl = this.canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
    if (this.gl) this.build(this.gl);
    // a lost context falls back to plain shapes until the browser hands it back
    this.canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.gl = null; });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.gl = this.canvas.getContext("webgl2");
      if (this.gl) { this.build(this.gl); this.resize(this.w, this.h, this.scale); }
    });
  }

  private build(gl: WebGL2RenderingContext): void {
    const program = (vs: string, fs: string) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
        gl.attachShader(p, s);
      }
      gl.bindAttribLocation(p, 0, "q");
      gl.bindAttribLocation(p, 1, "ball");
      gl.linkProgram(p);
      return p;
    };
    this.dot = program(DOT_V, DOT_F);
    this.skin = program(SKIN_V, SKIN_F);
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.spots = gl.createBuffer();
    this.vao = [gl.createVertexArray(), gl.createVertexArray()];
    this.vao.forEach((vao, i) => {
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      if (i) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.spots);
      gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(1, 1);
    });
    this.field = gl.createTexture();
    this.wave = gl.createTexture();
    this.frame = gl.createFramebuffer();
  }

  resize(w: number, h: number, scale: number): void {
    this.w = w;
    this.h = h;
    this.scale = scale;
    this.canvas.width = Math.round(w * scale);
    this.canvas.height = Math.round(h * scale);
    const gl = this.gl;
    if (!gl) return;
    for (const tex of [this.wave, this.field]) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const)
        gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, Math.max(1, this.canvas.width >> 1), Math.max(1, this.canvas.height >> 1), 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.field, 0);
  }

  /** Draw the lake, up to two slabs and every ball onto a canvas whose units are CSS pixels. The lake is still at `level` and darkest at `deep`. */
  paint(to: CanvasRenderingContext2D, balls: Ball[], slabs: Slab[], lake: Surface, level: number, deep: number, line: number): void {
    const gl = this.gl;
    if (!gl) { this.plain(to, balls, slabs, lake, level, line); return; }
    const n = Math.min(MOST, balls.length);
    for (let i = 0; i < n; i++) {
      const b = balls[i];
      this.data.set([b.x, b.y, Math.max(0.1, b.r), b.water ? 1 : 0], i * 4);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.spots);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data.subarray(0, n * 4));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    gl.viewport(0, 0, this.canvas.width >> 1, this.canvas.height >> 1);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(this.dot);
    gl.uniform2f(gl.getUniformLocation(this.dot, "size"), this.w, this.h);
    gl.bindVertexArray(this.vao[0]);
    if (n) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.BLEND);
    const at = (name: string) => gl.getUniformLocation(this.skin, name);
    gl.useProgram(this.skin);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.wave);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, lake.top.length, 1, 0, gl.RED, gl.FLOAT, lake.top);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.field);
    gl.uniform1i(at("field"), 0);
    gl.uniform1i(at("wave"), 1);
    gl.uniform2f(at("px"), 1 / this.canvas.width, 1 / this.canvas.height);
    gl.uniform2f(at("size"), this.w, this.h);
    gl.uniform2f(at("lake"), level, deep);
    gl.uniform2f(at("cols"), lake.gap, lake.top.length);
    gl.uniform1f(at("line"), line * this.scale);
    gl.uniform4fv(at("slab"), [0, 1].flatMap((i) => { const s = slabs[i]; return s ? [s.x, s.y, s.w, s.h] : [0, 0, 0, 0]; }));
    gl.uniform1fv(at("fill"), [0, 1].map((i) => slabs[i]?.fill ?? 1));
    gl.uniform3fv(at("edge"), rgb(theme.line));
    gl.uniform3fv(at("yours"), rgb(...theme.yours));
    gl.uniform3fv(at("water"), rgb(...depths(theme)));
    gl.bindVertexArray(this.vao[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    to.drawImage(this.canvas, 0, 0, this.w, this.h);
  }

  private plain(to: CanvasRenderingContext2D, balls: Ball[], slabs: Slab[], lake: Surface, level: number, line: number): void {
    const show = (colour: string, fill = 1) => { to.fillStyle = colour; to.globalAlpha = fill; to.fill(); to.globalAlpha = 1; to.strokeStyle = theme.line; to.lineWidth = line; to.stroke(); };
    to.beginPath();
    to.moveTo(-9, this.h + 9);
    lake.top.forEach((y, i) => to.lineTo(i * lake.gap, level + y));
    to.lineTo(this.w + 9, this.h + 9);
    show(theme.water);
    for (const s of slabs) { to.beginPath(); to.roundRect(s.x - s.w, s.y - s.h, s.w * 2, s.h * 2, 12); show(theme.yours[1], s.fill); }
    for (const b of balls) { to.beginPath(); to.arc(b.x, b.y, b.r, 0, 7); show(b.water ? theme.water : theme.yours[1]); }
  }
}
