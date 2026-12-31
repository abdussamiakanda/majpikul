/** Draws a Crystal as shaded molecules, with laser pulses passing over it. */
import { aim, createProgram, getContext } from './gl.js'

const SPACING = 1.32

const ATOM_VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aState; // u, q, stretch energy, lattice energy
uniform mat4 uView;
uniform ivec2 uGrid;
uniform float uSpacing;
uniform vec3 uEye, uRight, uUp;
uniform vec2 uFog;
uniform vec3 uCore, uOuter, uHot, uCold;
out vec2 vCorner;
out vec3 vCenter;
out vec3 vColor;
out float vRadius;
out float vFog;

void main() {
  int molecule = gl_InstanceID / 3;
  int atom = gl_InstanceID % 3 - 1;
  int column = molecule % uGrid.x;
  int row = molecule / uGrid.x;
  vec3 site = uSpacing * vec3(float(column) - float(uGrid.x - 1) * 0.5, 0.0, float(row) - float(uGrid.y - 1) * 0.5);

  // Neighbours lean opposite ways, the herringbone packing of many molecular crystals.
  float side = (column + row) % 2 == 0 ? 1.0 : -1.0;
  vec3 axis = normalize(vec3(0.86, 0.34 * side, 0.52 * side));
  float lift = 0.62 * aState.x / (1.0 + 0.45 * abs(aState.x));
  float stretch = 0.36 + 0.17 * clamp(aState.y, -1.4, 1.4);

  vCenter = site + vec3(0.0, lift, 0.0) + axis * float(atom) * stretch;
  vRadius = atom == 0 ? 0.34 : 0.235;
  vColor = atom == 0 ? uCore : uOuter;
  vColor = mix(vColor, uCold, smoothstep(0.12, 1.1, aState.w));
  vColor = mix(vColor, uHot, smoothstep(0.03, 0.5, aState.z));
  vFog = smoothstep(uFog.x, uFog.y, length(site - uEye));

  vCorner = vec2(gl_VertexID % 2, gl_VertexID / 2) * 2.0 - 1.0;
  gl_Position = uView * vec4(vCenter + (uRight * vCorner.x + uUp * vCorner.y) * vRadius * 1.08, 1.0);
}`

// Each atom is a flat square shaded, and depth-tested, as a true sphere.
const ATOM_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vCorner;
in vec3 vCenter;
in vec3 vColor;
in float vRadius;
in float vFog;
uniform mat4 uView;
uniform vec3 uRight, uUp, uForward, uBackground;
uniform float uAmbient;
out vec4 color;

void main() {
  vec2 p = vCorner * 1.08;
  float r = length(p);
  float edge = fwidth(r);
  float cover = 1.0 - smoothstep(1.0 - edge, 1.0 + edge * 0.5, r);
  if (cover <= 0.0) discard;
  float z = sqrt(max(0.0, 1.0 - r * r));
  vec3 normal = uRight * p.x + uUp * p.y - uForward * z;
  vec4 clip = uView * vec4(vCenter + normal * vRadius, 1.0);
  gl_FragDepth = 0.5 * clip.z / clip.w + 0.5;

  vec3 light = normalize(vec3(-0.45, 0.85, 0.45));
  float diffuse = max(dot(normal, light), 0.0);
  float shine = pow(max(dot(normal, normalize(light - uForward)), 0.0), 40.0);
  vec3 lit = vColor * (uAmbient + (1.15 - uAmbient) * diffuse) + shine * 0.35;
  color = vec4(mix(lit, uBackground, vFog), cover);
}`

const PULSE_VERTEX = `#version 300 es
precision highp float;
uniform mat4 uView;
uniform vec3 uCenter, uAxis, uSide;
uniform vec2 uSize;
out vec2 vPoint;
void main() {
  vPoint = vec2(gl_VertexID % 2, gl_VertexID / 2) * 2.0 - 1.0;
  gl_Position = uView * vec4(uCenter + uAxis * vPoint.x * uSize.x + uSide * vPoint.y * uSize.y, 1.0);
}`

const PULSE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vPoint;
uniform vec3 uColor;
uniform float uWaves, uStrength;
out vec4 color;
void main() {
  float envelope = exp(-vPoint.x * vPoint.x * 7.0);
  float wave = 0.72 * envelope * cos(vPoint.x * uWaves);
  float slope = 0.72 * envelope * uWaves * abs(sin(vPoint.x * uWaves));
  float gap = abs(vPoint.y - wave) / sqrt(1.0 + slope * slope * 0.03);
  float line = (1.0 - smoothstep(0.05, 0.13, gap)) * smoothstep(0.02, 0.3, envelope);
  float glow = 0.42 * exp(-vPoint.x * vPoint.x * 9.0 - vPoint.y * vPoint.y * 5.0) * (1.0 - smoothstep(0.8, 1.0, abs(vPoint.y)));
  float alpha = uStrength * max(line, glow);
  color = vec4(uColor * alpha, alpha);
}`

export function createCrystalRenderer(canvas, crystal) {
  const gl = getContext(canvas)
  if (!gl) return null
  const atoms = createProgram(gl, ATOM_VERTEX, ATOM_FRAGMENT, [
    'uView', 'uGrid', 'uSpacing', 'uEye', 'uRight', 'uUp', 'uForward', 'uFog', 'uCore', 'uOuter', 'uHot', 'uCold', 'uBackground', 'uAmbient',
  ])
  const pulses = createProgram(gl, PULSE_VERTEX, PULSE_FRAGMENT, ['uView', 'uCenter', 'uAxis', 'uSide', 'uSize', 'uColor', 'uWaves', 'uStrength'])
  if (!atoms || !pulses) return null

  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, crystal.state.byteLength, gl.DYNAMIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0)
  gl.vertexAttribDivisor(0, 3)
  const empty = gl.createVertexArray()
  gl.enable(gl.DEPTH_TEST)

  gl.useProgram(atoms.program)
  gl.uniform2i(atoms.at.uGrid, crystal.nx, crystal.ny)
  gl.uniform1f(atoms.at.uSpacing, SPACING)

  let camera = null
  let colors = null
  const world = (x, y) => [(x - (crystal.nx - 1) / 2) * SPACING, (y - (crystal.ny - 1) / 2) * SPACING]

  return {
    resize(view, top) {
      camera = aim(gl, canvas, view, top)
      gl.useProgram(atoms.program)
      gl.uniformMatrix4fv(atoms.at.uView, false, camera.matrix)
      gl.uniform3fv(atoms.at.uEye, view.eye)
      gl.uniform3fv(atoms.at.uRight, camera.right)
      gl.uniform3fv(atoms.at.uUp, camera.up)
      gl.uniform3fv(atoms.at.uForward, camera.forward)
      gl.uniform2fv(atoms.at.uFog, view.fog)
      gl.useProgram(pulses.program)
      gl.uniformMatrix4fv(pulses.at.uView, false, camera.matrix)
    },

    /** `next` holds core, outer, hot, cold, page, ambient, and one colour per pulse kind. */
    setColors(next) {
      colors = next
      gl.useProgram(atoms.program)
      gl.uniform3fv(atoms.at.uCore, next.core)
      gl.uniform3fv(atoms.at.uOuter, next.outer)
      gl.uniform3fv(atoms.at.uHot, next.hot)
      gl.uniform3fv(atoms.at.uCold, next.cold)
      gl.uniform3fv(atoms.at.uBackground, next.page)
      gl.uniform1f(atoms.at.uAmbient, next.ambient)
    },

    /** `beams` are { kind, x, y, dx, dy, height, waves, strength } in lattice units. */
    draw(beams) {
      if (!camera || !colors) return
      gl.clearColor(...colors.page, 1)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

      gl.useProgram(atoms.program)
      gl.bindVertexArray(vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, crystal.sample())
      gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, crystal.n * 3)
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)

      gl.useProgram(pulses.program)
      gl.bindVertexArray(empty)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.depthMask(false)
      for (const beam of beams) {
        if (beam.strength < 0.01) continue
        const [x, z] = world(beam.x, beam.y)
        gl.uniform3f(pulses.at.uCenter, x, beam.height, z)
        gl.uniform3f(pulses.at.uAxis, beam.dx, 0, beam.dy)
        gl.uniform3fv(pulses.at.uSide, camera.up)
        gl.uniform2f(pulses.at.uSize, 8.5, 1.7)
        gl.uniform3fv(pulses.at.uColor, colors[beam.kind])
        gl.uniform1f(pulses.at.uWaves, beam.waves)
        gl.uniform1f(pulses.at.uStrength, beam.strength)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }
      gl.depthMask(true)
      gl.disable(gl.BLEND)
    },

    /** Molecule under a point in -1..1 screen coordinates, or null. */
    pick(sx, sy) {
      const hit = camera?.ground(sx, sy)
      if (!hit) return null
      const x = hit[0] / SPACING + (crystal.nx - 1) / 2
      const y = hit[1] / SPACING + (crystal.ny - 1) / 2
      return x < 0 || y < 0 || x > crystal.nx || y > crystal.ny ? null : { x, y }
    },

    dispose() {
      gl.deleteBuffer(buffer)
      gl.deleteVertexArray(vao)
      gl.deleteVertexArray(empty)
      gl.deleteProgram(atoms.program)
      gl.deleteProgram(pulses.program)
    },
  }
}
