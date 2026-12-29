import * as THREE from 'three/webgpu'
import {
  float, floor, fract, hash, mix, mx_fractal_noise_float, rand, rtt, screenSize, screenUV,
  smoothstep, time, uniform, uv, vec2, vec3, vec4,
} from 'three/tsl'

/**
 * `side`: lado em que está o objeto (-1 a 1). O brilho da nebulosa acompanha e deixa o texto no escuro.
 * `travel`: em que forma o scroll está. O céu desliza junto, as estrelas de trás mais devagar.
 * `floor`: onde acaba a faixa do objeto com a tela em pé (0 a 1). Abaixo dela o céu escurece para o texto.
 */
export const stage = { side: uniform(1), travel: uniform(0), floor: uniform(2) }

const color = (hex: string) => vec3(...new THREE.Color(hex).toArray())

/** Estrelas numa grade: uma por célula, em posição sorteada. `cell` é o tamanho da célula em pixels. */
function stars(cell: number, radius: number, chance: number, speed: number, t: THREE.Node<'float'>) {
  const p = screenUV.mul(screenSize).add(vec2(0, stage.travel.mul(speed))).div(cell)
  const id = floor(p)
  const seed = id.x.add(id.y.mul(719)).add(cell * 131)
  const at = vec2(hash(seed), hash(seed.add(0.5).mul(3))).mul(0.7).add(0.15)
  const d = fract(p).sub(at).length().mul(cell)
  const luck = hash(seed.add(9137))
  const shine = luck.div(chance).oneMinus().max(0)
  const twinkle = t.mul(luck.mul(300).add(8)).sin().mul(0.25).add(0.75)
  const core = smoothstep(radius, 0, d)
  const halo = smoothstep(radius * 5, 0, d).pow(3).mul(0.22)
  return core.add(halo).mul(shine).mul(twinkle)
}

/** Fundo: nebulosa verde com faixas de poeira, estrelas e grão de filme. */
export function backdrop(moving: boolean) {
  const t = moving ? time.mul(0.012) : float(0)

  // As nuvens são macias: calculadas em resolução menor, custam uma fração do preço.
  const aspect = screenSize.x.div(screenSize.y)
  const p = vec3(uv().x.mul(aspect), uv().y.add(stage.travel.mul(0.09)), t).mul(vec3(1.25, 1.25, 1))
  const warp = vec3(
    mx_fractal_noise_float(p, 3),
    mx_fractal_noise_float(p.add(vec3(5.2, 1.3, 0)), 3),
    0,
  )
  const gas = mx_fractal_noise_float(p.mul(1.3).add(warp.mul(1.05)), 6, 2.1, 0.56)
  const veil = mx_fractal_noise_float(p.mul(2.4).add(warp.mul(1.7)), 3).abs().oneMinus()
  const dust = mx_fractal_noise_float(p.mul(2.2).add(warp.mul(-1.1)).add(vec3(9, 4, 0)), 5, 2.1, 0.58)
  const clouds = rtt(vec4(gas, veil, dust, warp.x), null, null, { resolutionScale: 0.4 } as object)

  const c = clouds.sample(screenUV)
  const body = smoothstep(-0.35, 0.55, c.r)
  const thread = c.g.saturate().pow(7)
  const dark = smoothstep(-0.05, 0.5, c.b)

  // no celular o objeto fica no alto, e a luz sobe com ele
  const light = vec2(stage.side.mul(0.24).add(0.5), stage.side.abs().mul(0.22).add(0.3))
  const glow = smoothstep(0.78, 0, screenUV.sub(light).mul(vec2(1.1, 0.8)).length())

  const hue = smoothstep(-0.3, 0.4, c.a)
  const mist = mix(color('#0a5a50'), color('#1c8a4a'), hue)
  const hot = mix(color('#3fe0a0'), color('#a8f77a'), hue)
  const power = glow.mul(1.05).add(0.09)
  const cloud = mist.mul(body.pow(1.6)).mul(power).mul(1.15)
    .add(hot.mul(thread).mul(body.pow(2)).mul(power.pow(1.5)).mul(0.75))
    .add(color('#d9ffe6').mul(body.pow(5)).mul(glow.pow(3)).mul(0.35))
  const under = smoothstep(stage.floor.sub(0.06), stage.floor.add(0.14), screenUV.y)
  const shade = dark.mul(0.82).oneMinus().mul(under.mul(0.72).oneMinus())

  const s = moving ? time : float(0)
  const sky = stars(26, 0.95, 0.45, 14, s).mul(0.6)
    .add(stars(80, 1.4, 0.45, 34, s).mul(1.1))
    .add(stars(230, 2.2, 0.5, 70, s).mul(2))
  const lit = color('#020a08').add(cloud.mul(shade))
    .add(color('#dcffee').mul(sky).mul(shade.mul(0.8).add(0.2)).mul(glow.mul(1.6).add(0.3).min(1)))

  const grain = rand(screenUV.mul(screenSize).floor().div(977)).sub(0.5)
  const node = lit.mul(grain.mul(0.16).add(1)).add(grain.mul(0.003)).max(0) as unknown as THREE.Node<'vec3'>
  return { node, dispose: () => clouds.dispose() }
}
