import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const small = window.matchMedia('(max-width: 720px)').matches
// Performance settings: lower COUNT if your laptop lags
const COUNT = small ? 110 : 230
const REACH = small ? 9 : 7
const PULSES = small ? 14 : 30

// Written by ScrollTrigger, read on every frame
const scroll = { page: 0, about: 0, skills: 0, contact: 0 }

function useScrollValues() {
  useEffect(() => {
    if (still) return
    const bell = (p) => Math.sin(p * Math.PI)
    const ctx = gsap.context(() => {
      const watch = (key, options, shape = (p) => p) => {
        const save = (s) => (scroll[key] = shape(s.progress))
        ScrollTrigger.create({ ...options, onUpdate: save, onRefresh: save })
      }
      watch('page', { start: 0, end: 'max' })
      watch('about', { trigger: '#about', start: 'top bottom', end: 'bottom top' }, bell)
      watch('skills', { trigger: '#skills', start: 'top bottom', end: 'bottom top' }, bell)
      watch('contact', { trigger: '#contact', start: 'top 85%', end: 'max' })
      gsap.utils.toArray('.card').forEach((card) =>
        gsap.fromTo(card, { '--enter': 0 }, { '--enter': 1, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 60%', scrub: 0.5 } }))
    })
    return () => ctx.revert()
  }, [])
}

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  fill.addColorStop(0, 'rgba(255,255,255,1)')
  fill.addColorStop(0.25, 'rgba(255,255,255,.6)')
  fill.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = fill
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

function createNetwork() {
  const colors = [new THREE.Color('#00e5ff'), new THREE.Color('#8b5cf6')]
  const nodes = Array.from({ length: COUNT }, (_, i) => {
    const a = Math.random() * Math.PI * 2
    const r = 3 + Math.random() * 10
    return {
      base: new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.75, 8 - (i / COUNT) * 130),
      core: new THREE.Vector3().randomDirection().multiplyScalar(2 + Math.random() * 5),
      color: colors[i % 3 ? 1 : 0],
      phase: Math.random() * 6.28,
    }
  })
  const links = []
  nodes.forEach((a, i) => {
    let found = 0
    for (let j = i + 1; j < COUNT && found < 3; j++)
      if (a.base.distanceTo(nodes[j].base) < REACH) { links.push([i, j]); found++ }
  })
  const pos = new Float32Array(COUNT * 3)
  const col = new Float32Array(COUNT * 3)
  nodes.forEach((n, i) => n.color.toArray(col, i * 3))
  return { nodes, links, pos, col, linePos: new Float32Array(links.length * 6), lineCol: new Float32Array(links.length * 6), pulsePos: new Float32Array(PULSES * 3) }
}

function Layer({ positions, colors, children }) {
  return (
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      {colors && <bufferAttribute attach="attributes-color" args={[colors, 3]} />}
      {children}
    </bufferGeometry>
  )
}

function Network() {
  const net = useMemo(createNetwork, [])
  const glow = useMemo(glowTexture, [])
  const points = useRef(), lines = useRef(), pulses = useRef(), core = useRef()
  const now = useRef({ page: 0, about: 0, skills: 0, contact: 0 })
  const shared = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }

  useFrame(({ camera, clock, size }, delta) => {
    const s = now.current
    const ease = 1 - Math.exp(-delta * 4)
    for (const key in s) s[key] += (scroll[key] - s[key]) * ease
    const t = still ? 0 : clock.elapsedTime
    // Camera flies forward as you scroll
    camera.position.set(Math.sin(t * 0.15) * 0.6, Math.cos(t * 0.12) * 0.4, 8 - s.page * 100)
    const wide = THREE.MathUtils.clamp(size.width / size.height, 0.6, 1.5)
    const spread = 1 + s.about * 0.35
    const c = s.contact
    const centre = camera.position.z - 18
    const { nodes, links, pos, linePos, lineCol, pulsePos } = net

    nodes.forEach(({ base, core, phase }, i) => {
      const x = base.x * wide * spread + Math.sin(t * 0.5 + phase) * 0.5
      const y = base.y * spread + Math.cos(t * 0.4 + phase * 1.7) * 0.5
      pos[i * 3] = x + (core.x - x) * c
      pos[i * 3 + 1] = y + (core.y - y) * c
      pos[i * 3 + 2] = base.z + (centre + core.z - base.z) * c
    })
    links.forEach(([a, b], i) => {
      const o = i * 6
      for (let k = 0; k < 3; k++) { linePos[o + k] = pos[a * 3 + k]; linePos[o + 3 + k] = pos[b * 3 + k] }
      // Links brighten when their nodes come closer
      const d = Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2])
      const power = Math.max(0.1, 1 - d / (REACH * 1.8)) * 0.7 * (1 - c * 0.55)
      nodes[a].color.toArray(lineCol, o)
      nodes[b].color.toArray(lineCol, o + 3)
      for (let k = 0; k < 6; k++) lineCol[o + k] *= power
    })
    // Signals travelling along the links
    for (let i = 0; i < PULSES && links.length; i++) {
      const [a, b] = links[(i * 37) % links.length]
      const f = (t * 0.4 + i * 0.137) % 1
      for (let k = 0; k < 3; k++) pulsePos[i * 3 + k] = pos[a * 3 + k] + (pos[b * 3 + k] - pos[a * 3 + k]) * f
    }

    points.current.geometry.attributes.position.needsUpdate = true
    points.current.material.opacity = 1 - c * 0.4
    lines.current.geometry.attributes.position.needsUpdate = true
    lines.current.geometry.attributes.color.needsUpdate = true
    pulses.current.geometry.attributes.position.needsUpdate = true
    pulses.current.material.opacity = 0.3 + s.skills * 0.7
    core.current.position.z = centre
    core.current.scale.setScalar(4 + c * 14)
    core.current.material.opacity = c * 0.5
  })

  return (
    <>
      <points ref={points} frustumCulled={false}>
        <Layer positions={net.pos} colors={net.col} />
        <pointsMaterial {...shared} map={glow} size={0.75} vertexColors />
      </points>
      <lineSegments ref={lines} frustumCulled={false}>
        <Layer positions={net.linePos} colors={net.lineCol} />
        <lineBasicMaterial {...shared} vertexColors />
      </lineSegments>
      <points ref={pulses} frustumCulled={false}>
        <Layer positions={net.pulsePos} />
        <pointsMaterial {...shared} map={glow} size={0.55} color="#bff8ff" />
      </points>
      <sprite ref={core}>
        <spriteMaterial {...shared} map={glow} color="#8b5cf6" opacity={0} fog={false} />
      </sprite>
    </>
  )
}

export default function NetworkScene() {
  useScrollValues()
  return (
    <div className="network" aria-hidden="true">
      <Canvas flat camera={{ position: [0, 0, 8], fov: 65, far: 90 }} dpr={[1, small ? 1.25 : 1.5]}
        gl={{ antialias: false, alpha: true }} frameloop={still ? 'demand' : 'always'} style={{ pointerEvents: 'none' }}>
        <fog attach="fog" args={['#09090f', 14, 60]} />
        <Network />
      </Canvas>
    </div>
  )
}
