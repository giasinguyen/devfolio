import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox, useTexture } from '@react-three/drei'
import { Color, MathUtils, Object3D, SRGBColorSpace } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { featured, picture } from '../data/projects'
import { usePortrait } from '../components/usePortrait'
import { portraits } from '../data/profile'

gsap.registerPlugin(ScrollTrigger)

const FOV = 28
const SCREEN = { w: 4, h: 2.5, y: 2.12, z: -0.42 }
const REST = { px: -4.3, py: 4.5, pz: 10.6, tx: -0.18, ty: 1.42, tz: 0.35 }
const FRONT = { px: 0, py: 2.5, pz: 9.4, tx: 0, ty: 1.75, tz: 0 }

// Narrow stages see less from side to side, so the camera steps back.
const backOff = (aspect) => Math.max(1, 1.22 / aspect)

function CameraRig({ wrap, shot, scroll }) {
  const { camera, size, invalidate } = useThree()
  const aspect = size.width / size.height
  const view = useRef({ ...REST })

  useLayoutEffect(() => {
    const v = view.current
    const k = backOff(aspect)
    Object.assign(v, REST, { px: REST.px * k, py: REST.py * k, pz: REST.pz * k })
    invalidate()
    if (!scroll) return
    // Stop where the screen covers the stage, the same rule as object-fit: cover in the page.
    const visible = Math.min(SCREEN.h, SCREEN.w / aspect)
    const distance = visible / 2 / Math.tan(MathUtils.degToRad(FOV / 2))
    const ctx = gsap.context(() => {
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: wrap.current, start: 'top top+=64', end: 'bottom bottom', scrub: true },
          onUpdate: invalidate,
        })
        .to(v, { ...FRONT, py: FRONT.py * k, pz: FRONT.pz * k, duration: 0.45, ease: 'power1.inOut' })
        .to(v, { px: 0, py: SCREEN.y, pz: SCREEN.z + 0.005 + distance, tx: 0, ty: SCREEN.y, tz: SCREEN.z, duration: 0.43, ease: 'power1.inOut' })
        .to(shot.current, { opacity: 1, duration: 0.1 })
        .to({}, { duration: 0.04 }) // hold, so the handover is complete before the hero scrolls away
    })
    return () => ctx.revert()
  }, [aspect, scroll, wrap, shot, invalidate])

  useFrame(() => {
    const v = view.current
    camera.position.set(v.px, v.py, v.pz)
    camera.lookAt(v.tx, v.ty, v.tz)
  })
  return null
}

// Follows the pointer by a few degrees and settles back. Fades out as the camera moves in.
function Tilt({ children }) {
  const group = useRef(null)
  const { gl, camera, invalidate } = useThree()
  const target = useRef(0)
  useEffect(() => {
    const el = gl.domElement
    const move = (e) => {
      const r = el.getBoundingClientRect()
      target.current = ((e.clientX - r.left) / r.width - 0.5) * 2 * MathUtils.degToRad(4)
      invalidate()
    }
    const leave = () => { target.current = 0; invalidate() }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [gl, invalidate])
  useFrame((_, dt) => {
    const room = MathUtils.clamp((camera.position.z - 6.5) / 2.5, 0, 1)
    const goal = target.current * room
    const now = group.current.rotation.y
    if (Math.abs(goal - now) < 0.0004) { group.current.rotation.y = goal; return }
    group.current.rotation.y = room === 0 ? 0 : MathUtils.damp(now, goal, 5, Math.min(dt, 0.05))
    invalidate()
  })
  return <group ref={group}>{children}</group>
}

const ROWS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
]
const UNIT = 0.172

function Keyboard() {
  const mesh = useRef(null)
  const geometry = useMemo(() => new RoundedBoxGeometry(1, 0.1, 0.145, 3, 0.025), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  const keys = useMemo(() => ROWS.flatMap((row, r) => {
    let x = -7.5
    return row.map((w) => {
      const key = { x: (x + w / 2) * UNIT, z: (r - 2) * UNIT, w: w * UNIT - 0.026, dark: w > 1 && w < 6 }
      x += w
      return key
    })
  }), [])
  useLayoutEffect(() => {
    const o = new Object3D()
    keys.forEach((k, i) => {
      o.position.set(k.x, 0.14, k.z)
      o.scale.set(k.w, 1, 1)
      o.updateMatrix()
      mesh.current.setMatrixAt(i, o.matrix)
      mesh.current.setColorAt(i, new Color(k.dark ? '#d9d2cc' : '#ffffff'))
    })
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.instanceColor.needsUpdate = true
  }, [keys])
  return (
    <group position={[-0.55, 0, 1.45]} rotation={[0.045, 0, 0]}>
      <RoundedBox args={[2.76, 0.13, 1.04]} radius={0.05} smoothness={4} position={[0, 0.07, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#26201c" roughness={0.6} />
      </RoundedBox>
      <instancedMesh ref={mesh} args={[geometry, undefined, keys.length]} castShadow receiveShadow>
        <meshStandardMaterial roughness={0.55} />
      </instancedMesh>
    </group>
  )
}

function ProjectKey({ index, texture, active, onSelect }) {
  const cap = useRef(null)
  const push = useRef(0)
  const { invalidate, gl } = useThree()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (active) push.current = 1
    invalidate()
  }, [active, invalidate])
  useFrame((_, dt) => {
    const goal = 0.2 - (active ? 0.025 : 0) - push.current * 0.06
    push.current = MathUtils.damp(push.current, 0, 9, Math.min(dt, 0.05))
    const y = cap.current.position.y
    cap.current.position.y = Math.abs(goal - y) < 0.0005 ? goal : MathUtils.damp(y, goal, 22, Math.min(dt, 0.05))
    if (push.current > 0.004 || cap.current.position.y !== goal) invalidate()
  })
  const cursor = (value) => () => { gl.domElement.style.cursor = value }
  return (
    <group
      ref={cap}
      position={[0, 0.2, (index - 1) * 0.34]}
      onClick={(e) => { e.stopPropagation(); onSelect() }}
      onPointerOver={cursor('pointer')}
      onPointerOut={cursor('auto')}
    >
      <RoundedBox args={[0.3, 0.17, 0.3]} radius={0.05} smoothness={4} castShadow>
        <meshStandardMaterial color={active ? '#ff6a13' : '#ffffff'} roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0.0865, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.19, 0.19]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}

function Monitor({ texture }) {
  return (
    <group>
      <RoundedBox args={[4.24, 2.74, 0.12]} radius={0.055} smoothness={5} position={[0, SCREEN.y, -0.49]} castShadow>
        <meshStandardMaterial color="#15110e" roughness={0.42} />
      </RoundedBox>
      <mesh position={[0, SCREEN.y, SCREEN.z]}>
        <planeGeometry args={[SCREEN.w, SCREEN.h]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <RoundedBox args={[0.62, 1.3, 0.1]} radius={0.04} smoothness={4} position={[0, 0.72, -0.68]} rotation={[-0.09, 0, 0]} castShadow>
        <meshStandardMaterial color="#c9c4bf" metalness={0.55} roughness={0.38} />
      </RoundedBox>
      <RoundedBox args={[1.7, 0.07, 1.02]} radius={0.034} smoothness={4} position={[0, 0.036, -0.5]} castShadow receiveShadow>
        <meshStandardMaterial color="#d6d1cc" metalness={0.5} roughness={0.4} />
      </RoundedBox>
    </group>
  )
}

const PHOTO = { w: 0.9, h: 1.125 }

function Frame({ texture, crop }) {
  const map = useMemo(() => {
    const t = texture.clone()
    // The photo is square, so show the 4:5 part around the person. A drawing is shown whole.
    if (crop) {
      t.repeat.set(0.44, 0.55)
      t.offset.set(0.345, 0.1)
    }
    t.needsUpdate = true
    return t
  }, [texture, crop])
  useEffect(() => () => map.dispose(), [map])
  const { width, height } = texture.image
  const fit = Math.min(PHOTO.w / width, PHOTO.h / height)
  const size = crop ? [PHOTO.w, PHOTO.h] : [width * fit, height * fit]
  return (
    <group position={[-2.62, 0.03, 0.5]} rotation={[0, 0.12, 0]}>
      <group rotation={[-0.2, 0, 0]} position={[0, 0.62, 0]}>
        <RoundedBox args={[1.02, 1.25, 0.07]} radius={0.03} smoothness={4} castShadow>
          <meshStandardMaterial color="#1b1410" roughness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0, 0.0365]}>
          <planeGeometry args={[PHOTO.w, PHOTO.h]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.038]}>
          <planeGeometry args={size} />
          <meshBasicMaterial map={map} transparent toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function Mouse() {
  return (
    <group position={[2.45, 0.075, 1.5]} rotation={[0, -0.12, 0]} scale={[0.19, 0.13, 0.31]}>
      <mesh castShadow>
        <sphereGeometry args={[1, 32, 20]} />
        <meshStandardMaterial color="#ffffff" roughness={0.45} />
      </mesh>
    </group>
  )
}

function Desk({ wrap, shot, scroll, selected, onSelect, onReady }) {
  const portrait = usePortrait()
  const textures = useTexture([...featured.map((p) => picture(p).src), ...featured.map((p) => p.logo), portrait.src])
  const { invalidate, gl } = useThree()
  const active = featured.findIndex((p) => p.slug === selected)
  const drawn = useRef(false)

  useLayoutEffect(() => {
    textures.forEach((t) => {
      t.colorSpace = SRGBColorSpace
      t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
      t.needsUpdate = true
    })
    invalidate()
  }, [textures, gl, invalidate])
  useEffect(() => { invalidate() }, [active, invalidate])
  useFrame(() => {
    if (drawn.current) return
    drawn.current = true
    requestAnimationFrame(() => requestAnimationFrame(onReady))
  })

  return (
    <>
      <CameraRig wrap={wrap} shot={shot} scroll={scroll} />
      <hemisphereLight args={['#ffffff', '#ff9a5c', 1.45]} />
      <directionalLight
        position={[-3.5, 7, 5]} intensity={1.75} castShadow
        shadow-mapSize={[1024, 1024]} shadow-radius={6} shadow-bias={-0.0004} shadow-normalBias={0.03}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-4}
      />
      <directionalLight position={[5, 3, 3]} intensity={0.45} color="#ffd9c0" />
      <Tilt>
        <RoundedBox args={[7.6, 0.2, 4]} radius={0.09} smoothness={5} position={[0, -0.1, 0.45]} receiveShadow>
          <meshStandardMaterial color="#fff6ef" roughness={0.8} />
        </RoundedBox>
        <Monitor texture={textures[active]} />
        <Keyboard />
        <group position={[1.42, 0, 1.45]} rotation={[0.045, 0, 0]}>
          <RoundedBox args={[0.46, 0.13, 1.14]} radius={0.05} smoothness={4} position={[0, 0.07, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#26201c" roughness={0.6} />
          </RoundedBox>
          {featured.map((p, i) => (
            <ProjectKey key={p.slug} index={i} texture={textures[featured.length + i]} active={i === active} onSelect={() => onSelect(p.slug)} />
          ))}
        </group>
        <Mouse />
        <Frame texture={textures.at(-1)} crop={portrait === portraits.photo} />
      </Tilt>
    </>
  )
}

export default function DeskScene({ onFail, ...rest }) {
  return (
    <Canvas
      aria-hidden="true"
      className="!absolute inset-0"
      style={{ touchAction: 'pan-y' }}
      frameloop="demand"
      dpr={[1, 1.5]}
      flat
      shadows="percentage"
      camera={{ fov: FOV, near: 0.1, far: 60, position: [REST.px, REST.py, REST.pz] }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', onFail, { once: true })}
    >
      <Desk {...rest} />
    </Canvas>
  )
}
