/** Small WebGL2 helpers: a program compiler and a camera for looking across a ground plane. */

export function getContext(canvas) {
  return canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' })
}

/** Compile a program and look up the named uniforms. Returns null if the shader is rejected. */
export function createProgram(gl, vertex, fragment, uniforms) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Shader failed:', gl.getProgramInfoLog(program))
    return null
  }
  return { program, at: Object.fromEntries(uniforms.map((name) => [name, gl.getUniformLocation(program, name)])) }
}

const sub = (a, b) => a.map((v, i) => v - b[i])
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => a.map((v) => v / Math.hypot(...a))

/**
 * Size the canvas and aim at the ground plane so that it fades out `top` pixels
 * below the canvas edge. Returns the matrix, the camera axes, and `ground`,
 * which turns a point in -1..1 screen coordinates into [x, z] on the plane.
 */
export function aim(gl, canvas, { eye, target, fov, fog }, top) {
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  const ratio = Math.min(devicePixelRatio, 2)
  canvas.width = width * ratio
  canvas.height = height * ratio
  gl.viewport(0, 0, canvas.width, canvas.height)

  const forward = unit(sub(target, eye))
  const right = unit(cross(forward, [0, 1, 0]))
  const up = cross(right, forward)
  const tan = Math.tan((fov * Math.PI) / 360)
  const aspect = width / height

  // Shift the lens so the last visible row lands on `top`.
  const reach = fog[1] * 0.94
  const edge = [0, -eye[1], -Math.sqrt(reach * reach - eye[1] * eye[1])]
  const horizon = Math.max(-1.1, 1 - (2 * top) / height - dot(up, edge) / (dot(forward, edge) * tan))

  const near = 1
  const far = 200
  const depth = (far + near) / (near - far)
  // Projection times view, column-major.
  const column = (r, u, f, w) => [r / (tan * aspect), u / tan + horizon * f, -depth * f + (w ? (2 * far * near) / (near - far) : 0), f]
  const matrix = [
    ...[0, 1, 2].flatMap((i) => column(right[i], up[i], forward[i], 0)),
    ...column(-dot(right, eye), -dot(up, eye), -dot(forward, eye), 1),
  ]

  const ground = (sx, sy) => {
    const v = (sy - horizon) * tan
    const ray = forward.map((f, i) => f + right[i] * sx * tan * aspect + up[i] * v)
    if (ray[1] > -0.02) return null
    const t = -eye[1] / ray[1]
    return [eye[0] + ray[0] * t, eye[2] + ray[2] * t]
  }
  return { matrix, right, up, forward, ground }
}
