import { Color } from 'three/webgpu'

/**
 * Uma forma pronta para a animação. `normal` é a direção da superfície da forma inteira naquele
 * ponto: com ela o reflexo corre de uma peça para a outra, como em metal polido.
 */
export type Shape = { position: Float32Array; scale: Float32Array; color: Float32Array; normal: Float32Array }
export type ShapeName =
  | 'cube' | 'layers' | 'satellite' | 'gamepad' | 'car'
  | 'terminals' | 'network' | 'stairs' | 'bubble'

const C = {
  night: '#136058', jade: '#25c79c', mint: '#c9ffe6', aqua: '#35c3f0',
  lime: '#a5ec7a', gold: '#ffa24f', ember: '#ff6f3c', white: '#ffffff',
}
type Paint = string | null

const { abs, hypot, max, min, sin, cos, atan2, floor, PI } = Math
const box = (x: number, y: number, z: number, hx: number, hy: number, hz: number) =>
  abs(x) <= hx && abs(y) <= hy && abs(z) <= hz

function segment(x: number, y: number, z: number, a: number[], b: number[]) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
  const t = min(1, max(0, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)))
  return hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t)
}

function spectrum(t: number) {
  const stops = [C.aqua, C.jade, C.lime, C.gold]
  const p = min(0.9999, max(0, t)) * 3
  return `#${new Color(stops[floor(p)]).lerp(new Color(stops[floor(p) + 1]), p % 1).getHexString()}`
}

/** `paint` devolve a cor da peça naquele ponto, ou null onde a forma é vazia. `h` é o lado da peça. */
type Model = { size: [number, number, number]; paint: (x: number, y: number, z: number, h: number) => Paint }

const relief = (x: number, z: number) => 0.13 * sin(x * 2.6 + 0.6) * cos(z * 3.1) + 0.07 * sin(x * 5.1 - z * 4.2)

const agents = [[-1.2, 0.75, 0.1], [0.1, 1.2, -0.3], [1.25, 0.6, 0.2], [1, -0.85, -0.2], [-0.25, -1.2, 0.3], [-1.25, -0.5, -0.25]]
const agentColors = [C.aqua, C.lime, C.gold, C.ember, C.aqua, C.gold]

const models: Record<Exclude<ShapeName, 'cube' | 'layers'>, Model> = {
  satellite: {
    size: [1.7, 1.5, 0.95],
    paint(x, y, z, h) {
      const ground = -1.15 + relief(x, z)
      if (abs(y - ground) <= h / 2 && abs(x) < 1.55 && abs(z) < 0.9) {
        const mine = hypot(x - 0.45, (z - 0.1) * 1.3) < 0.3 || hypot(x + 0.75, z + 0.35) < 0.17
        return mine ? C.gold : relief(x, z) > 0.04 ? C.jade : C.night
      }
      const sy = y - 0.95
      if (box(x, sy, z, 0.27, 0.3, 0.27)) return abs(sy) < 0.08 ? C.gold : C.mint
      if (hypot(x, z) < 0.2 && sy < -0.3 && sy > -0.46) return C.white
      if (abs(x) > 0.45 && abs(x) < 1.55 && abs(sy) <= h / 2 && abs(z) < 0.36) return abs((abs(x) - 0.45) % 0.37) < h ? C.mint : C.aqua
      if (abs(x) <= 0.45 && hypot(sy, z) < max(0.05, h * 0.75)) return C.white
      return null
    },
  },
  gamepad: {
    size: [1.65, 1.15, 0.45],
    paint(x, y, z) {
      const ax = abs(x)
      const top = (r: number, cx: number, cy: number) => hypot(x - cx, y - cy) < r && z > 0 && z < 0.38
      if (top(0.105, 0.78, 0.42)) return C.aqua
      if (top(0.105, 0.78, 0.02)) return C.gold
      if (top(0.105, 0.58, 0.22)) return C.jade
      if (top(0.105, 0.98, 0.22)) return C.ember
      if (z > 0 && z < 0.36 && ((abs(x + 0.78) < 0.075 && abs(y - 0.22) < 0.24) || (abs(y - 0.22) < 0.075 && abs(x + 0.78) < 0.24))) return C.night
      if (top(0.18, 0.34, -0.14) || top(0.18, -0.34, -0.14)) return C.night
      const grip = segment(ax, y, 0, [0.95, 0.15, 0], [1.2, -0.75, 0])
      const body = max(ax - 0.95, 0) ** 2 + max(abs(y - 0.18) - 0.2, 0) ** 2 < 0.3 ** 2
      const bulge = 0.25 * (1 - 0.35 * min(1, grip / 0.4))
      if ((body && abs(z) < 0.22) || (grip < 0.37 && abs(z) < 0.12 + bulge * 0.6)) return y > 0.5 ? C.jade : C.mint
      return null
    },
  },
  car: {
    size: [1.6, 0.95, 0.75],
    paint(x, y, z, h) {
      const wheel = (cx: number) => hypot(x - cx, y + 0.45)
      const w = min(wheel(-0.88), wheel(0.88))
      if (w < 0.31 && abs(z) < 0.72 && abs(z) > 0.4) return w < 0.13 ? C.white : C.night
      if (w < 0.38) return null
      const roof = y > 0.08
      if (!roof) {
        const nose = 1.42 - max(0, y + 0.05) * 0.8
        if (y < -0.48 || x > nose || x < -1.35 || abs(z) > 0.66) return null
        if (x > nose - h * 1.6 && y > -0.2 && abs(z) > 0.34) return C.white
        if (x < -1.35 + h * 1.6 && y > -0.2 && abs(z) > 0.4) return C.ember
        return y < -0.36 ? C.night : C.gold
      }
      const t = (y - 0.08) / 0.66
      const back = -1.22 + t * 0.32
      const front = 1.02 - t * 0.68
      const side = 0.64 - t * 0.12
      if (t > 1 || x < back || x > front || abs(z) > side) return null
      const pillar = abs(x + 0.18) < 0.05 || x - back < 0.14 || front - x < 0.12
      const sideGlass = abs(z) > side - h * 1.2 && !pillar
      const endGlass = (front - x < h * 1.6 || x - back < h * 1.6) && abs(z) < side - 0.1
      return t > 0.12 && t < 0.8 && (sideGlass || endGlass) ? C.aqua : C.gold
    },
  },
  terminals: {
    size: [1.65, 1.1, 0.12],
    paint(x, y, z, h) {
      const px = abs(x) - 0.79
      const py = abs(y) - 0.53
      if (abs(px) > 0.72 || abs(py) > 0.46) return null
      const u = x > 0 ? px : -px
      const v = y > 0 ? py : -py
      const waiting = x > 0 && y > 0
      const prompt = x < 0 && y > 0
      const raised = (c: Paint) => (abs(z - h) <= h / 2 ? c : null)
      if (v > 0.33) {
        const dot = [-0.6, -0.48, -0.36].findIndex((d) => abs(u - d) < 0.045 && abs(v - 0.395) < 0.045)
        return raised(dot >= 0 ? [C.gold, C.white, C.aqua][dot] : waiting ? C.ember : C.jade)
      }
      let ink: Paint = null
      if (prompt) {
        const arrow = abs(abs(v + 0.05) - (-0.05 - u) * 0.9) < 0.07 && u > -0.42 && u < -0.02
        if (arrow || (u > 0.08 && u < 0.45 && abs(v + 0.27) < 0.04)) ink = C.white
      } else if (waiting) {
        if (abs(u) < 0.055 && ((v > -0.14 && v < 0.24) || (v < -0.22 && v > -0.33))) ink = C.white
      } else {
        const row = floor((0.28 - v) / 0.125)
        const inRow = (0.28 - v) % 0.125 < 0.055
        const width = [0.9, 0.55, 1.05, 0.7, 0.4, 0.8][(row + (x > 0 ? 2 : 0)) % 6]
        const indent = [0, 0.14, 0.14, 0.28, 0.14, 0][row % 6]
        if (inRow && u > -0.6 + indent && u < min(0.62, -0.6 + indent + width)) ink = row % 3 ? C.mint : C.aqua
      }
      if (ink) return raised(ink)
      return abs(z) <= h / 2 ? (waiting ? '#8a3f14' : C.night) : null
    },
  },
  network: {
    size: [1.6, 1.55, 0.65],
    paint(x, y, z, h) {
      if (hypot(x, y, z) < 0.46) return C.mint
      for (let i = 0; i < agents.length; i++) {
        const [ax, ay, az] = agents[i]
        if (hypot(x - ax, y - ay, z - az) < 0.27) return agentColors[i]
      }
      const near = min(...agents.map((a, i) => min(segment(x, y, z, [0, 0, 0], a), i % 2 ? 9 : segment(x, y, z, a, agents[(i + 1) % 6]))))
      return near < max(0.04, h * 0.7) ? C.jade : null
    },
  },
  stairs: {
    size: [1.25, 1.6, 1.25],
    paint(x, y, z, h) {
      const r = hypot(x, z)
      if (r < 0.15) return C.mint
      if (r > 1.2) return null
      const steps = 14
      const turn = (atan2(z, x) + PI) / (2 * PI)
      for (let k = 0; k < 2; k++) {
        const s = floor((turn + k) * steps)
        const top = -1.5 + (s / (2 * steps - 1)) * 3
        if (abs(y - top) <= max(0.05, h * 0.6)) return spectrum(s / (2 * steps - 1))
      }
      return null
    },
  },
  bubble: {
    size: [1.5, 1.3, 0.35],
    paint(x, y, z) {
      const dot = [-0.55, 0, 0.55].findIndex((d) => hypot(x - d, y - 0.25) < 0.16)
      if (dot >= 0 && abs(z) < 0.34) return [C.aqua, C.white, C.gold][dot]
      if (abs(z) > 0.24) return null
      const body = hypot(max(abs(x) - 0.9, 0), max(abs(y - 0.25) - 0.35, 0)) < 0.48
      const tail = y < -0.4 && y > -1.15 && x > -0.95 && x < -0.95 + (y + 1.15) * 0.95
      return body || tail ? spectrum((x + 1.4) / 2.8) : null
    },
  },
}

type Vec = [number, number, number]
type Piece = [x: number, y: number, z: number, size: number, color: string, normal?: Vec]

/** Soma das direções vazias em volta da peça. Em placa fina os lados se anulam e sobra a face da peça. */
function surface({ paint }: Model, h: number, x: number, y: number, z: number): Vec {
  let nx = 0, ny = 0, nz = 0
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++)
      for (let k = -2; k <= 2; k++) {
        if (paint(x + i * h, y + j * h, z + k * h, h)) continue
        nx += i; ny += j; nz += k
      }
  const l = hypot(nx, ny, nz)
  return l < 12 ? [0, 0, 0] : [nx / l, ny / l, nz / l]
}

/** Só a casca: peça cercada pelos seis lados nunca aparece. */
function voxelize({ size, paint }: Model, h: number, limit: number): Piece[] | null {
  const [nx, ny, nz] = size.map((s) => Math.ceil(s / h))
  const pieces: Piece[] = []
  for (let i = -nx; i <= nx; i++)
    for (let j = -ny; j <= ny; j++)
      for (let k = -nz; k <= nz; k++) {
        const x = i * h, y = j * h, z = k * h
        const c = paint(x, y, z, h)
        if (!c) continue
        const buried =
          paint(x + h, y, z, h) && paint(x - h, y, z, h) && paint(x, y + h, z, h) &&
          paint(x, y - h, z, h) && paint(x, y, z + h, h) && paint(x, y, z - h, h)
        if (buried) continue
        if (pieces.length === limit) return null
        pieces.push([x, y, z, h * 0.97, c])
      }
  return pieces
}

function cube(n: number): Piece[] {
  const side = floor(Math.cbrt(n) + 1e-6)
  const h = 2.5 / side
  const pieces: Piece[] = []
  for (let k = 0; k < side; k++)
    for (let i = 0; i < side; i++)
      for (let j = 0; j < side; j++) {
        const at = (v: number) => (v - (side - 1) / 2) * h
        // miolo oco; embaixo e em cima fica uma camada a mais, que aparece quando a banda sobe
        const last = side - 1
        if (i % last && k % last && j > 1 && j < last - 1) continue
        pieces.push([at(i), at(j), at(k), h * 0.96, spectrum(k / (side - 1))])
      }
  return pieces
}

/** Cinco bandas abertas; o mesmo pixel atravessa todas e mostra o espectro inteiro. */
function layers(n: number): Piece[] {
  const bands = 5
  const side = floor(Math.sqrt((n * 0.94) / bands))
  const h = 2.2 / side
  const pieces: Piece[] = []
  const pi = floor(side * 0.62), pj = floor(side * 0.6)
  const at = (v: number) => (v - (side - 1) / 2) * h
  for (let k = 0; k < bands; k++)
    for (let i = 0; i < side; i++)
      for (let j = 0; j < side; j++) {
        if (abs(i - pi) <= 1 && abs(j - pj) <= 1) continue
        const sample = hypot(at(i), at(j)) < 0.95
        pieces.push([at(i), at(j), (k - 2) * 0.8, h * (sample ? 0.92 : 0.34), sample ? spectrum(k / 4) : C.night])
      }
  const rest = min(n - pieces.length, 60)
  for (let k = 0; k < rest; k++) {
    const t = k / (rest - 1)
    pieces.push([at(pi), at(pj), (t - 0.5) * 4.5, 0.13, C.white])
  }
  return pieces
}

function pack(pieces: Piece[], n: number): Shape {
  // ordem parecida em todas as formas: as peças fluem em vez de se cruzar ao acaso
  pieces.sort((a, b) => a[0] + a[1] * 0.35 - b[0] - b[1] * 0.35)
  const shape = { position: new Float32Array(n * 3), scale: new Float32Array(n), color: new Float32Array(n * 3), normal: new Float32Array(n * 3) }
  const cache = new Map<string, Color>()
  for (let i = 0; i < n; i++) {
    const src = floor((i * pieces.length) / n)
    const [x, y, z, size, hex] = pieces[src]
    // sobraram peças: a repetida fica com tamanho zero, escondida no mesmo lugar
    const repeated = i > 0 && floor(((i - 1) * pieces.length) / n) === src
    let c = cache.get(hex)
    if (!c) cache.set(hex, (c = new Color(hex)))
    shape.position.set([x, y, z], i * 3)
    shape.scale[i] = repeated ? 0 : size
    shape.color.set([c.r, c.g, c.b], i * 3)
    // um pouco de curvatura até nas faces planas, para o reflexo não ficar chapado
    const [nx, ny, nz] = pieces[src][5] ?? [0, 0, 0]
    shape.normal.set([nx + x * 0.42, ny + y * 0.42, nz + z * 0.42], i * 3)
  }
  return shape
}

export function buildShape(name: ShapeName, n: number): Shape {
  if (name === 'cube') return pack(cube(n), n)
  if (name === 'layers') return pack(layers(n), n)
  // a menor peça que ainda cabe no total disponível
  let best: Piece[] = []
  let step = 0
  for (let h = 0.16; h > 0.03; h *= 0.94) {
    const pieces = voxelize(models[name], h, n)
    if (!pieces) break
    best = pieces
    step = h
  }
  for (const piece of best) piece[5] = surface(models[name], step, piece[0], piece[1], piece[2])
  return pack(best, n)
}
