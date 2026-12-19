// components/ascii/gl/renderer.js
// One full-screen WebGL2 pass that draws the whole ASCII grid:
//   underlay (soft, blurred image)  +  glyphs (atlas lookup, ink per cell)
//   +  bloom  +  optional frosted glass with a wipe mask  +  vignette & grain.
// The CPU only uploads small per-cell textures each frame.

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uCells;   // rgb ink + glyph code (NEAREST)
uniform sampler2D uSoft;    // same image, LINEAR (underlay)
uniform sampler2D uBlur;    // wide blur of the image (frost)
uniform sampler2D uBloom;   // bright-pass blur (glow)
uniform sampler2D uMask;    // frost clearance, 1 = clear glass
uniform sampler2D uAtlas;   // glyph atlas, 16 x 6 tiles, ASCII 32..127
uniform sampler2D uPaint;   // full-res painting (canvas mode)
uniform vec2 uRes;          // canvas px
uniform float uDpr;
uniform vec2 uGrid;         // cols, rows
uniform vec2 uCell;         // css px per cell
uniform vec2 uOrigin;       // css px offset of grid
uniform float uTime;
uniform float uMode;        // 0 glyphs, 1 mosaic tiles
uniform float uUnder;       // underlay strength
uniform float uBloomK;      // bloom strength
uniform float uFrost;       // 0 = no frost, 1 = frosted glass enabled
uniform float uGridDots;    // faint dot in empty cells
out vec4 outColor;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int k = 0; k < 5; k++) { s += a * noise(p); p *= 2.07; a *= 0.5; } return s; }

void main() {
  vec2 css = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 g = (css - uOrigin) / uCell;           // position in cell units
  if (uMode > 1.5) g = clamp(g, vec2(0.0), uGrid - 0.001); // painted canvas fills the frame
  vec2 uv = g / uGrid;                        // 0..1 over the grid
  vec3 col = vec3(0.0);

  if (all(greaterThanEqual(g, vec2(0.0))) && all(lessThan(g, uGrid))) {
    ivec2 cell = ivec2(floor(g));
    vec2 local = fract(g);
    vec4 c = texelFetch(uCells, cell, 0);
    float code = floor(c.a * 255.0 + 0.5);
    vec3 ink = c.rgb;

    // soft underlay of the image itself
    col = texture(uSoft, uv).rgb * uUnder;

    vec3 glyphs = col;
    if (code > 32.0) {
      float idx = code - 32.0;
      vec2 tile = vec2(mod(idx, 16.0), floor(idx / 16.0));
      vec2 auv = (tile + local) / vec2(16.0, 6.0);
      glyphs += ink * texture(uAtlas, auv).r * 1.15;
    } else if (uGridDots > 0.0) {
      float d = length((local - 0.5) * uCell);
      glyphs += vec3(0.55, 0.62, 0.8) * uGridDots * smoothstep(0.9, 0.3, d);
    }

    if (uMode < 0.5) {
      col = glyphs;
    } else if (uMode < 1.5) {
      // mosaic: rounded tiles with dark gutters
      vec2 q = abs(local - 0.5) * uCell;
      vec2 h = uCell * 0.5 - 0.9;
      float r = 1.2;
      float dd = length(max(q - h + r, 0.0)) - r;
      float a = smoothstep(0.6, -0.4, dd);
      col = mix(col * 0.5, ink * 1.05, a);
    } else {
      // painted canvas: matte gouache over a woven ground; the ASCII "source" shows where you hover
      vec3 paint = texture(uPaint, uv).rgb;
      paint = floor(paint * 40.0 + 0.5) / 40.0;                       // flat, matte paint
      // canvas weave: threads go over/under in a checker, each thread rounded across its width
      vec2 w = css / 2.6;
      vec2 cellw = floor(w), fw = fract(w);
      float over = mod(cellw.x + cellw.y, 2.0);
      float threadV = sin(fw.x * 3.14159), threadH = sin(fw.y * 3.14159);
      float weave = mix(threadH, threadV, over) * (0.85 + 0.3 * hash(cellw));
      float brush = fbm(vec2(css.x * 0.01, css.y * 0.035)) - 0.5;      // horizontal brush drag
      float blotch = fbm(css * 0.004) - 0.5;                           // uneven coverage
      vec3 canvasCol = paint * (0.92 + 0.1 * weave + 0.05 * brush + 0.04 * blotch) + (noise(css * 0.9) - 0.5) * 0.018;
      float m = texture(uMask, uv).r;
      float reveal = smoothstep(0.12, 0.6, m);
      vec3 under = glyphs * 0.85 + texture(uBloom, uv).rgb * uBloomK * 0.6 + paint * 0.06;
      float rim = smoothstep(0.02, 0.2, m) * smoothstep(0.55, 0.2, m);
      col = mix(canvasCol, under, reveal) + vec3(1.0, 0.95, 0.85) * rim * 0.08;
      outColor = vec4(col, 1.0);
      return;
    }

    // bloom
    col += texture(uBloom, uv).rgb * uBloomK;

    // glass: mostly clear, with condensation patches, droplets and a glossy sheen
    if (uFrost > 0.0) {
      float m = texture(uMask, uv).r;                 // 1 = clear, 0 = fogged
      vec3 blur = texture(uBlur, uv).rgb;
      vec3 bl = texture(uBloom, uv).rgb;
      // fog: soft, slightly milky, with breath-like texture
      float tex = fbm(css * 0.02 + vec2(uTime * 0.004, 0.0));
      float fine = noise(css * 0.5);
      vec3 fogged = blur * 0.7 + bl * 0.25 + vec3(0.55, 0.62, 0.72) * (0.04 + 0.06 * tex) + fine * 0.012;
      float fog = 1.0 - smoothstep(0.2, 0.85, m);
      col = mix(col, fogged, fog * 0.92);

      // droplets live in the fogged areas: refract (flip) the scene, bright cap, dark rim
      vec2 dc = floor(css / 22.0);
      vec2 dl = fract(css / 22.0) - 0.5;
      float rnd = hash(dc);
      if (rnd > 0.72) {
        vec2 off = vec2(hash(dc + 3.1), hash(dc + 7.7)) - 0.5;
        float rad = 0.07 + 0.22 * pow(hash(dc + 1.3), 2.0);
        vec2 q = dl - off * 0.5;
        float d = length(q * vec2(1.0, 0.92));
        float inside = smoothstep(rad, rad - 0.05, d) * fog;
        vec3 refr = texture(uSoft, uv - q * 0.08 * vec2(1.0, -1.0)).rgb * 0.9 + texture(uBloom, uv).rgb * 0.3;
        col = mix(col, refr, inside * 0.85);
        col += vec3(1.0) * inside * smoothstep(0.06, 0.0, length(q - vec2(-rad * 0.35, -rad * 0.4))) * 0.5;
        col *= 1.0 - fog * 0.25 * smoothstep(rad - 0.05, rad, d) * smoothstep(rad + 0.04, rad, d);
      }

      // glossy reflections across the whole pane
      float diag = uv.x * 0.9 + uv.y * 0.55;
      float sheen = exp(-pow((diag - 0.32) / 0.07, 2.0)) * 0.05 + exp(-pow((diag - 0.43) / 0.02, 2.0)) * 0.035
                  + exp(-pow((diag - 1.05) / 0.12, 2.0)) * 0.025;
      col += vec3(0.85, 0.9, 1.0) * sheen;
      col += vec3(0.8, 0.86, 1.0) * smoothstep(0.06, 0.0, uv.y) * 0.025; // top edge catchlight
    }
  }

  // vignette + grain
  vec2 v = gl_FragCoord.xy / uRes - 0.5;
  col *= 1.0 - dot(v, v) * 0.12;
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.018;
  outColor = vec4(col, 1.0);
}`

function compile(gl, type, src) {
  const s = gl.createShader(type)
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
  return s
}

function makeTex(gl, filter) {
  const t = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return t
}

export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true })
  if (!gl) return null
  const prog = gl.createProgram()
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog))
  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'aPos')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const U = (n) => gl.getUniformLocation(prog, n)
  const u = Object.fromEntries(
    ['uCells', 'uSoft', 'uBlur', 'uBloom', 'uMask', 'uAtlas', 'uPaint', 'uRes', 'uDpr', 'uGrid', 'uCell', 'uOrigin', 'uTime', 'uMode', 'uUnder', 'uBloomK', 'uFrost', 'uGridDots'].map((n) => [n, U(n)])
  )
  const tex = {
    cells: makeTex(gl, gl.NEAREST), soft: makeTex(gl, gl.LINEAR), blur: makeTex(gl, gl.LINEAR),
    bloom: makeTex(gl, gl.LINEAR), mask: makeTex(gl, gl.LINEAR), atlas: makeTex(gl, gl.LINEAR),
    paint: makeTex(gl, gl.LINEAR),
  }
  ;['uCells', 'uSoft', 'uBlur', 'uBloom', 'uMask', 'uAtlas', 'uPaint'].forEach((n, i) => gl.uniform1i(u[n], i))
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)

  function upload(t, w, h, data, format = gl.RGBA) {
    gl.bindTexture(gl.TEXTURE_2D, t)
    const internal = format === gl.RGBA ? gl.RGBA8 : format === gl.RGB ? gl.RGB8 : gl.R8
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, gl.UNSIGNED_BYTE, data)
  }

  let atlasKey = ''
  function buildAtlas(cellW, cellH, dpr, family) {
    const key = `${cellW}|${cellH}|${dpr}|${family}`
    if (key === atlasKey) return
    atlasKey = key
    const tw = Math.ceil(cellW * dpr * 2), th = Math.ceil(cellH * dpr * 2)
    const c = document.createElement('canvas')
    c.width = tw * 16; c.height = th * 6
    const x = c.getContext('2d')
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height)
    x.fillStyle = '#fff'
    x.textAlign = 'center'; x.textBaseline = 'middle'
    x.font = `${Math.round(th * 0.82)}px ${family}`
    for (let i = 0; i < 96; i++) {
      const ch = String.fromCharCode(32 + i)
      x.fillText(ch, (i % 16) * tw + tw / 2, Math.floor(i / 16) * th + th * 0.54)
    }
    const img = x.getImageData(0, 0, c.width, c.height).data
    const r = new Uint8Array(c.width * c.height)
    for (let i = 0; i < r.length; i++) r[i] = img[i * 4]
    gl.activeTexture(gl.TEXTURE5)
    upload(tex.atlas, c.width, c.height, r, gl.RED)
  }

  return {
    gl,
    buildAtlas,
    draw(f) {
      const { cols, rows } = f
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.activeTexture(gl.TEXTURE0); upload(tex.cells, cols, rows, f.cells)
      gl.activeTexture(gl.TEXTURE1); upload(tex.soft, cols, rows, f.soft, gl.RGB)
      gl.activeTexture(gl.TEXTURE2); upload(tex.blur, cols, rows, f.blur, gl.RGB)
      gl.activeTexture(gl.TEXTURE3); upload(tex.bloom, cols, rows, f.bloom, gl.RGB)
      gl.activeTexture(gl.TEXTURE4); upload(tex.mask, cols, rows, f.mask, gl.RED)
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tex.atlas)
      if (f.paint && f.mode === 2) {
        gl.activeTexture(gl.TEXTURE6)
        gl.bindTexture(gl.TEXTURE_2D, tex.paint)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, f.paint)
      }
      gl.uniform2f(u.uRes, canvas.width, canvas.height)
      gl.uniform1f(u.uDpr, f.dpr)
      gl.uniform2f(u.uGrid, cols, rows)
      gl.uniform2f(u.uCell, f.cellW, f.cellH)
      gl.uniform2f(u.uOrigin, f.ox, f.oy)
      gl.uniform1f(u.uTime, f.t)
      gl.uniform1f(u.uMode, f.mode || 0)
      gl.uniform1f(u.uUnder, f.under ?? 0.22)
      gl.uniform1f(u.uBloomK, f.bloomK ?? 0.9)
      gl.uniform1f(u.uFrost, f.frost && f.mode !== 2 ? 1 : 0)
      gl.uniform1f(u.uGridDots, f.gridDots ?? 0.05)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
