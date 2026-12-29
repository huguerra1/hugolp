import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three/webgpu'
import { pass } from 'three/tsl'
import { bloom } from 'three/addons/tsl/display/BloomNode.js'
import { Morph } from './Morph'
import { backdrop } from './stage'

const askedWebGL = new URLSearchParams(location.search).has('webgl')
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

function Output() {
  const { gl, scene, camera } = useThree()
  const [pipeline, sky] = useMemo(() => {
    const renderer = gl as unknown as THREE.WebGPURenderer
    renderer.toneMapping = THREE.NeutralToneMapping
    const sky = backdrop(!still)
    ;(scene as unknown as THREE.Scene).backgroundNode = sky.node
    const scenePass = pass(scene, camera)
    const image = scenePass.getTextureNode('output')
    return [new THREE.RenderPipeline(renderer, image.add(bloom(image, 0.22, 0.5, 0.85))), sky] as const
  }, [gl, scene, camera])
  useEffect(() => () => { pipeline.dispose(); sky.dispose() }, [pipeline, sky])
  // prioridade 1: o desenho passa a ser feito aqui, e não pelo R3F
  useFrame(() => { pipeline.render() }, 1)
  return null
}

/** Se a placa não acompanha, baixa a resolução só do 3D; o texto é HTML e continua nítido. */
function AdaptiveResolution() {
  const setDpr = useThree((s) => s.setDpr)
  const dpr = useThree((s) => s.viewport.dpr)
  const sample = useRef({ time: 0, frames: -20 })
  useFrame((_, delta) => {
    const s = sample.current
    if (delta > 0.25) return // aba que acabou de voltar
    if (++s.frames <= 0) return
    s.time += delta
    if (s.frames < 45) return
    const fps = s.frames / s.time
    sample.current = { time: 0, frames: -10 }
    if (fps < 48 && dpr > 0.7) setDpr(Math.max(0.7, dpr * 0.85))
  })
  return null
}

export default function Scene() {
  const small = matchMedia('(max-width: 767px)').matches
  // se o WebGPU cair no meio do caminho, a cena recomeça em WebGL 2
  const [forceWebGL, setForceWebGL] = useState(askedWebGL)
  return (
    <Canvas
      key={forceWebGL ? 'webgl2' : 'auto'}
      flat
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 9], fov: 34 }}
      eventSource={document.getElementById('root')!}
      eventPrefix="client"
      gl={async (props) => {
        const renderer = new THREE.WebGPURenderer({
          ...(props as ConstructorParameters<typeof THREE.WebGPURenderer>[0]),
          antialias: true,
          forceWebGL,
        })
        renderer.onDeviceLost = (info) => {
          console.info('WebGPU perdido, mudando para WebGL 2:', info.message)
          setForceWebGL(true)
        }
        await renderer.init()
        document.documentElement.dataset.backend = 'isWebGPUBackend' in renderer.backend ? 'webgpu' : 'webgl2'
        return renderer
      }}
    >
      <Morph count={small ? 1728 : 2744} />
      <Output />
      <AdaptiveResolution />
    </Canvas>
  )
}
