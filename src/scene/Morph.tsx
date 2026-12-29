import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three/webgpu'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  attribute, cameraWorldMatrix, float, mix as blend, normalViewGeometry, pmremTexture, positionViewDirection,
  smoothstep as ramp, transformNormalToView, uniform, uv, varying, vec3,
} from 'three/tsl'
import { trackShapes } from './progress'
import { buildShape, type ShapeName } from './shapes'
import { stage } from './stage'

/** De que lado fica o objeto e de que ângulo ele é visto. */
const poses: Record<ShapeName, { side: 1 | -1; yaw: number; pitch: number; size: number }> = {
  cube: { side: 1, yaw: -0.7, pitch: 0.45, size: 0.9 },
  layers: { side: 1, yaw: -0.88, pitch: 0.26, size: 0.82 },
  satellite: { side: -1, yaw: 0.5, pitch: 0.32, size: 1.05 },
  gamepad: { side: 1, yaw: -0.35, pitch: -0.25, size: 1.05 },
  car: { side: 1, yaw: -0.65, pitch: 0.3, size: 1.08 },
  terminals: { side: 1, yaw: -0.45, pitch: 0.12, size: 1.16 },
  network: { side: 1, yaw: -0.35, pitch: 0.15, size: 1 },
  stairs: { side: 1, yaw: 0.4, pitch: 0.38, size: 0.95 },
  bubble: { side: 1, yaw: -0.4, pitch: 0.08, size: 1 },
}

const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const { lerp, damp, smoothstep } = THREE.MathUtils

/** Estúdio fotográfico em miniatura: são estas luzes que aparecem refletidas no metal. */
function studio(renderer: THREE.WebGPURenderer) {
  const room = new THREE.Scene()
  room.background = new THREE.Color('#46605f')
  const plane = new THREE.PlaneGeometry()
  const lamp = (color: string, power: number, at: [number, number, number], w: number, h: number) => {
    const m = new THREE.Mesh(
      plane,
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    )
    m.position.set(...at)
    m.scale.set(w, h, 1)
    m.lookAt(0, 0, 0)
    room.add(m)
  }
  lamp('#ffffff', 9, [-3, 7, 3], 7, 3)
  lamp('#e9fff5', 5, [-7, 1, 4], 2.5, 8)
  lamp('#ffd08a', 6, [7, 1, 3], 2.5, 8)
  lamp('#6dffb8', 4, [1, -7, 3], 9, 3)
  lamp('#ffffff', 5, [1.5, 2.5, 9], 6, 1)
  lamp('#8fffe0', 3, [-3, -3, 8], 5, 1.4)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const target = pmrem.fromScene(room, 0.03)
  pmrem.dispose()
  return target
}

export function Morph({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const group = useRef<THREE.Group>(null)
  const beam = useRef<THREE.Mesh>(null)
  const { gl, viewport, size: screen } = useThree()

  const track = useMemo(trackShapes, [])
  useEffect(() => track.stop, [track])
  const shapes = useMemo(() => track.names.map((n) => buildShape(n, count)), [track, count])
  const chaos = useMemo(() => Float32Array.from({ length: count * 4 }, () => Math.random()), [count])

  const env = useMemo(() => studio(gl as unknown as THREE.WebGPURenderer), [gl])
  useEffect(() => () => env.dispose(), [env])

  const geometry = useMemo(() => {
    const raw = new RoundedBoxGeometry(1, 1, 1, 1, 0.13)
    raw.deleteAttribute('uv')
    // 324 vértices viram 56: com milhares de peças, é o que mais pesa na placa de vídeo
    const g = mergeVertices(raw)
    for (const name of ['flow', 'tint'])
      g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage))
    return g
  }, [count])
  const material = useMemo(() => {
    // metal feito só de reflexo: uma leitura do estúdio por pixel, em vez da conta completa de luz
    const m = new THREE.MeshBasicNodeMaterial()
    const flow = varying(transformNormalToView(attribute<'vec3'>('flow', 'vec3')))
    const n = blend(normalViewGeometry, flow, 0.62).normalize()
    const eye = positionViewDirection
    const mirror = eye.negate().reflect(n).transformDirection(cameraWorldMatrix)
    const rim = n.dot(eye).saturate().oneMinus().pow(4)
    const tint = varying(attribute<'vec3'>('tint', 'vec3'))
    m.colorNode = pmremTexture(env.texture, mirror, float(0.22)).rgb.mul(blend(tint, vec3(1), rim.mul(0.6))).add(tint.mul(0.1))
    return m
  }, [env])
  const { beamMaterial, beamPower } = useMemo(() => {
    const power = uniform(0)
    const m = new THREE.MeshBasicNodeMaterial({
      color: '#ffcf6e', transparent: true, depthWrite: false,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    })
    m.opacityNode = ramp(0, 1, uv().y).mul(0.3).add(0.04).mul(power)
    return { beamMaterial: m, beamPower: power }
  }, [])
  // a ponta do cone fica no satélite, então a varredura gira a partir dele
  const beamGeometry = useMemo(() => new THREE.ConeGeometry(0.42, 1.75, 40, 1, true).translate(0, -0.875, 0), [])
  useEffect(() => () => { geometry.dispose(); material.dispose(); beamMaterial.dispose(); beamGeometry.dispose() }, [geometry, material, beamMaterial, beamGeometry])

  const tmp = useMemo(() => ({
    p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(),
    axis: new THREE.Vector3(), m: new THREE.Matrix4(), mouse: new THREE.Vector3(),
  }), [])
  const at = useRef(track.read())
  const settled = useRef(-1)
  const zone = useRef<{ top: number; bottom: number } | null>(null)

  useFrame(({ clock, pointer }, delta) => {
    const inst = mesh.current
    const g = group.current
    if (!inst || !g) return
    const dt = Math.min(delta, 0.05)
    const t = still ? 0 : clock.elapsedTime
    const goal = track.read()
    at.current = still ? Math.round(goal) : damp(at.current, goal, 5, dt)

    const last = shapes.length - 1
    const i = Math.min(Math.floor(at.current), last - 1)
    const f = at.current - i
    const A = shapes[i], B = shapes[i + 1]
    const pa = poses[track.names[i]], pb = poses[track.names[i + 1]]
    const mix = smoothstep(f, 0, 1)

    // enquadramento: ao lado do texto com a tela deitada, acima dele com a tela em pé
    const room = track.zone()
    const wide = !room
    if (!room || !zone.current || still) zone.current = room
    else {
      zone.current.top = damp(zone.current.top, room.top, 9, dt)
      zone.current.bottom = damp(zone.current.bottom, room.bottom, 9, dt)
    }
    const { top, bottom } = zone.current ?? { top: 0, bottom: screen.height }
    const unit = viewport.height / screen.height
    const side = lerp(pa.side, pb.side, mix)
    stage.side.value = wide ? side : 0
    stage.travel.value = at.current
    stage.floor.value = wide ? 2 : bottom / screen.height
    const fit = wide ? Math.min(1, viewport.width / 9) : Math.min(0.95, viewport.width / 4.2, ((bottom - top) * unit) / 3.5)
    g.position.set(wide ? side * viewport.width * 0.235 : 0, (screen.height / 2 - (top + bottom) / 2) * unit + Math.sin(t * 0.7) * 0.05 * fit, 0)
    g.scale.setScalar(lerp(pa.size, pb.size, mix) * fit)
    const px = still ? 0 : pointer.x, py = still ? 0 : pointer.y
    g.rotation.y = damp(g.rotation.y, lerp(pa.yaw, pb.yaw, mix) + Math.sin(t * 0.35) * 0.16 + px * 0.25, 4, dt)
    g.rotation.x = damp(g.rotation.x, lerp(pa.pitch, pb.pitch, mix) - py * 0.16, 4, dt)
    if (still) g.rotation.set(lerp(pa.pitch, pb.pitch, mix), lerp(pa.yaw, pb.yaw, mix), 0)

    // feixe do satélite: só existe na seção do ANNA
    const sat = track.names.indexOf('satellite')
    const onAir = Math.max(0, 1 - Math.abs(at.current - sat) * 3)
    if (beam.current) {
      beam.current.visible = onAir > 0
      beam.current.rotation.z = Math.sin(t * 0.9) * 0.5
    }
    beamPower.value = onAir

    // onda que levanta as bandas do cubo, só na abertura
    const wave = Math.max(0, 1 - at.current * 2.5)
    const crest = Math.sin(t * 0.55) * 1.35

    const { p, q, s, axis, m, mouse } = tmp
    mouse.set(px * viewport.width / 2, py * viewport.height / 2, 0.6)
    g.updateMatrixWorld()
    g.worldToLocal(mouse)

    const flow = inst.geometry.getAttribute('flow') as THREE.InstancedBufferAttribute
    const tint = inst.geometry.getAttribute('tint') as THREE.InstancedBufferAttribute
    const changed = settled.current !== at.current
    const touching = !still && (px !== 0 || py !== 0)
    for (let k = 0; k < count; k++) {
      const k3 = k * 3, k4 = k * 4
      // cada peça sai num momento um pouco diferente
      const e = smoothstep(f, chaos[k4] * 0.38, 0.62 + chaos[k4] * 0.38)
      const air = Math.sin(e * Math.PI)
      p.set(
        lerp(A.position[k3], B.position[k3], e) + air * (chaos[k4 + 1] - 0.5) * 1.5,
        lerp(A.position[k3 + 1], B.position[k3 + 1], e) + air * (chaos[k4 + 2] - 0.5) * 1.5,
        lerp(A.position[k3 + 2], B.position[k3 + 2], e) + air * (chaos[k4 + 3] - 0.5) * 2.2,
      )
      if (wave > 0) p.y += wave * 0.34 * Math.exp(-(((p.z - crest) / 0.2) ** 2))
      if (touching) {
        // as peças abrem espaço para o mouse
        const dx = p.x - mouse.x, dy = p.y - mouse.y
        const push = Math.exp(-(dx * dx + dy * dy) / 0.12) * 0.2
        p.z += push * (p.z >= 0 ? 1 : -1)
      }
      const size = lerp(A.scale[k], B.scale[k], e)
      axis.set(chaos[k4 + 1] - 0.5, chaos[k4 + 2] - 0.5, 0.3).normalize()
      q.setFromAxisAngle(axis, air * 3)
      inst.setMatrixAt(k, m.compose(p, q, s.setScalar(size)))
      if (changed) {
        flow.setXYZ(
          k,
          lerp(A.normal[k3], B.normal[k3], e),
          lerp(A.normal[k3 + 1], B.normal[k3 + 1], e),
          lerp(A.normal[k3 + 2], B.normal[k3 + 2], e),
        )
        tint.setXYZ(
          k,
          lerp(A.color[k3], B.color[k3], e),
          lerp(A.color[k3 + 1], B.color[k3 + 1], e),
          lerp(A.color[k3 + 2], B.color[k3 + 2], e),
        )
      }
    }
    if (changed) {
      tint.needsUpdate = true
      flow.needsUpdate = true
    }
    settled.current = Math.abs(at.current - goal) < 0.0005 ? (at.current = goal) : at.current
    inst.instanceMatrix.needsUpdate = true
  })

  return (
    <group ref={group}>
      <instancedMesh
        ref={mesh}
        args={[geometry, material, count]}
        frustumCulled={false}
      />
      <mesh ref={beam} geometry={beamGeometry} material={beamMaterial} position={[0, 0.55, 0]} visible={false} />
    </group>
  )
}
