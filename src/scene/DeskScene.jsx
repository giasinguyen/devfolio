import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, RoundedBox, useTexture } from '@react-three/drei'
import { CanvasTexture, Color, ImageLoader, InstancedBufferAttribute, MathUtils, NeutralToneMapping, Object3D, SRGBColorSpace, Vector3 } from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { featured, picture } from '../data/projects'
import { portraits } from '../data/profile'
import { usePortrait } from '../components/usePortrait'
import { capGeometry, COLUMNS, keyboard, legendTexture, LINES } from './keys'
import { deskLayout, distanceFor, FOV, screenBox } from './layout'

gsap.registerPlugin(ScrollTrigger)

const ORANGE = '#d44500'
const SCREEN = { w: 4.16, h: 2.6, y: 2.14, z: -0.5 }
const TARGET = new Vector3(-0.1, 1.42, 0.3)
const ANGLE = new Vector3(-4.0, 2.7, 10.9).normalize()
const FRONT = new Vector3(0, 0.42, 9.6).normalize()
const { damp, clamp, degToRad } = MathUtils

function CameraRig({ wrap, words, shot, hint, scroll, beside }) {
  const { camera, size, gl, invalidate } = useThree()
  const { width: w, height: h } = size
  const view = useRef({ turn: 0, enter: 0, distance: 12, x: 0, y: 0, free: 1 })
  const look = useRef({ yaw: 0, pitch: 0, toYaw: 0, toPitch: 0, ease: 4 })
  const tmp = useMemo(() => ({ at: new Vector3(), arm: new Vector3(), up: new Vector3(0, 1, 0), side: new Vector3(), screen: new Vector3(0, SCREEN.y, SCREEN.z) }), [])

  // Scrolling through the hero turns the desk to the front and brings it to the middle, then into the screen.
  useLayoutEffect(() => {
    const v = view.current
    const rest = deskLayout(w, h, beside)
    Object.assign(v, { turn: 0, enter: 0, distance: rest.distance, x: rest.x, y: rest.y, free: 1 })
    invalidate()
    if (!scroll) return
    const box = screenBox(w, h)
    Object.assign(shot.current.style, { width: `${box.width}px`, height: `${box.height}px`, marginTop: `${box.y}px` })
    const ctx = gsap.context(() => {
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: wrap.current, start: 'top top+=64', end: 'bottom bottom', scrub: 0.35 },
          onUpdate: invalidate,
        })
        .to(v, { turn: 1, free: 0, duration: 0.6, ease: 'power1.inOut' }, 0)
        .to(v, { x: 0, y: box.y, duration: 0.7, ease: 'power2.inOut' }, 0.08)
        .to(words.current, { autoAlpha: 0, x: -70, duration: 0.34, ease: 'power1.in' }, 0.06)
        .to(hint.current, { opacity: 0, duration: 0.15 }, 0.05)
        .to(v, { enter: 1, distance: distanceFor(SCREEN.h, box, h), duration: 0.72, ease: 'power1.inOut' }, 0.14)
        .to(shot.current, { opacity: 1, duration: 0.09 }, 0.87)
        .to({}, { duration: 0.04 }) // hold, so the handover is complete before the hero scrolls away
    })
    return () => ctx.revert()
  }, [w, h, beside, scroll, wrap, words, shot, hint, invalidate])

  // Moving the mouse leans the view a little. Dragging turns it further, and letting go brings it back.
  useEffect(() => {
    const el = gl.domElement
    const l = look.current
    let drag = null
    const hover = (e) => {
      if (drag) return
      const r = el.getBoundingClientRect()
      l.toYaw = -clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5) * degToRad(9)
      l.toPitch = clamp((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5) * degToRad(4)
      l.ease = 4
      invalidate()
    }
    const down = (e) => {
      if (e.button !== 0) return
      drag = { x: e.clientX, y: e.clientY, yaw: l.toYaw, pitch: l.toPitch }
      el.setPointerCapture(e.pointerId)
      el.dataset.dragging = ''
    }
    const move = (e) => {
      if (!drag) { if (e.pointerType === 'mouse') hover(e); return }
      l.toYaw = clamp(drag.yaw - (e.clientX - drag.x) * 0.0045, degToRad(-26), degToRad(38))
      l.toPitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.003, degToRad(-9), degToRad(20))
      l.ease = 12
      invalidate()
    }
    const rest = () => {
      drag = null
      delete el.dataset.dragging
      Object.assign(l, { toYaw: 0, toPitch: 0, ease: 1.8 })
      invalidate()
    }
    const leave = () => { if (!drag) rest() }
    const up = () => { if (drag) rest() }
    const events = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, pointerleave: leave }
    Object.entries(events).forEach(([name, fn]) => el.addEventListener(name, fn))
    return () => Object.entries(events).forEach(([name, fn]) => el.removeEventListener(name, fn))
  }, [gl, invalidate])

  useFrame((_, dt) => {
    const v = view.current
    const l = look.current
    const step = Math.min(dt, 0.05)
    l.yaw = damp(l.yaw, l.toYaw, l.ease, step)
    l.pitch = damp(l.pitch, l.toPitch, l.ease, step)
    tmp.at.lerpVectors(TARGET, tmp.screen, v.enter)
    tmp.arm.lerpVectors(ANGLE, FRONT, v.turn)
    tmp.arm.y *= 1 - v.enter
    tmp.arm.normalize().multiplyScalar(v.distance)
    tmp.arm.applyAxisAngle(tmp.up, l.yaw * v.free)
    tmp.side.crossVectors(tmp.up, tmp.arm).normalize()
    tmp.arm.applyAxisAngle(tmp.side, -l.pitch * v.free)
    camera.position.copy(tmp.at).add(tmp.arm)
    camera.lookAt(tmp.at)
    // Slides the picture on the page without changing the perspective.
    camera.setViewOffset(w, h, -v.x, -v.y, w, h)
    if (Math.abs(l.yaw - l.toYaw) + Math.abs(l.pitch - l.toPitch) > 0.0004) invalidate()
  })
  return null
}

const Aluminium = (props) => <meshStandardMaterial color="#e6e4e2" metalness={0.85} roughness={0.36} {...props} />

const wipe = {
  vertex: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragment: `
    uniform sampler2D before, after;
    uniform float progress;
    uniform vec3 edge;
    varying vec2 vUv;
    void main() {
      float line = progress * 1.3 - 0.15 + 0.05 * sin(vUv.y * 5.0 + progress * 4.0);
      float near = exp(-pow((vUv.x - line) / 0.05, 2.0)) * step(0.001, progress) * step(progress, 0.999);
      vec2 bent = vec2(clamp(vUv.x + near * 0.035, 0.0, 1.0), vUv.y);
      vec3 color = mix(texture2D(after, bent).rgb, texture2D(before, bent).rgb, smoothstep(line - 0.012, line + 0.012, vUv.x));
      gl_FragColor = vec4(mix(color, edge, near * 0.85), 1.0);
      #include <colorspace_fragment>
    }`,
}

// Changing project sweeps the new picture across the screen behind an orange edge.
function Screen({ texture }) {
  const { invalidate } = useThree()
  const uniforms = useMemo(() => ({ before: { value: texture }, after: { value: texture }, progress: { value: 1 }, edge: { value: new Color('#ff6a2b') } }), []) // eslint-disable-line react-hooks/exhaustive-deps
  const start = useRef(0)
  useEffect(() => {
    if (uniforms.after.value === texture) return
    uniforms.before.value = uniforms.progress.value > 0.5 ? uniforms.after.value : uniforms.before.value
    uniforms.after.value = texture
    uniforms.progress.value = 0
    start.current = performance.now()
    invalidate()
  }, [texture, uniforms, invalidate])
  useFrame(() => {
    const p = uniforms.progress
    if (p.value >= 1) return
    const t = Math.min((performance.now() - start.current) / 850, 1)
    p.value = 1 - (1 - t) ** 3
    invalidate()
  })
  return (
    <mesh position={[0, SCREEN.y, SCREEN.z]}>
      <planeGeometry args={[SCREEN.w, SCREEN.h]} />
      <shaderMaterial args={[{ uniforms, vertexShader: wipe.vertex, fragmentShader: wipe.fragment }]} toneMapped={false} />
    </mesh>
  )
}

function Monitor({ texture, target }) {
  return (
    <group>
      <group {...target}>
        <RoundedBox args={[4.36, 2.8, 0.1]} radius={0.048} smoothness={6} position={[0, SCREEN.y, -0.565]} castShadow>
          <Aluminium />
        </RoundedBox>
        <RoundedBox args={[4.33, 2.77, 0.02]} radius={0.0099} smoothness={3} position={[0, SCREEN.y, -0.513]}>
          <meshPhysicalMaterial color="#080706" roughness={0.18} clearcoat={1} clearcoatRoughness={0.06} />
        </RoundedBox>
        <Screen texture={texture} />
      </group>
      <RoundedBox args={[1.3, 1.35, 0.055]} radius={0.027} smoothness={4} position={[0, 0.69, -0.86]} rotation={[0.2, 0, 0]} castShadow>
        <Aluminium />
      </RoundedBox>
      <RoundedBox args={[1.3, 0.045, 1.25]} radius={0.022} smoothness={4} position={[0, 0.03, -0.42]} castShadow receiveShadow>
        <Aluminium roughness={0.4} />
      </RoundedBox>
    </group>
  )
}

function Keyboard({ ripple }) {
  const caps = useRef(null)
  const labels = useRef(null)
  const { invalidate } = useThree()
  const cap = useMemo(() => capGeometry(1, 0.085, 0.156, 0.026, 0.88), [])
  const legends = useMemo(legendTexture, [])
  const press = useMemo(() => ({ now: new Float32Array(keyboard.length), over: -1, moving: true, waves: [] }), [])
  useEffect(() => () => { cap.dispose(); legends.dispose() }, [cap, legends])

  press.wave = (i) => {
    let depth = 0
    for (const w of press.waves) {
      const t = (performance.now() - w.start) / 1000 - Math.hypot(keyboard[i].x - w.x, keyboard[i].z * 1.6) * 0.3
      if (t > 0 && t < 0.3) depth += Math.sin((t / 0.3) * Math.PI)
    }
    return Math.min(depth, 1)
  }
  const place = useCallback(() => {
    const o = new Object3D()
    keyboard.forEach((k, i) => {
      const y = 0.158 - (press.now[i] + press.wave(i)) * 0.036
      o.rotation.set(0, 0, 0)
      o.position.set(k.x, y, k.z)
      o.scale.set(k.w, 1, 1)
      o.updateMatrix()
      caps.current.setMatrixAt(i, o.matrix)
      o.position.y = y + 0.0435
      o.rotation.x = -Math.PI / 2
      o.scale.set(0.115, 0.115, 1)
      o.updateMatrix()
      labels.current.setMatrixAt(i, o.matrix)
    })
    caps.current.instanceMatrix.needsUpdate = true
    labels.current.instanceMatrix.needsUpdate = true
  }, [press])

  useLayoutEffect(() => {
    keyboard.forEach((k, i) => caps.current.setColorAt(i, new Color(k.accent ? ORANGE : '#fbf9f7')))
    caps.current.instanceColor.needsUpdate = true
    const cells = new Float32Array(keyboard.flatMap((_, i) => [(i % COLUMNS) / COLUMNS, 1 - (Math.floor(i / COLUMNS) + 1) / LINES]))
    labels.current.geometry.setAttribute('cell', new InstancedBufferAttribute(cells, 2))
    place()
  }, [place])

  // A new choice on the pad sends a wave across the keyboard, starting from the side it came from.
  useEffect(() => {
    if (!ripple.count) return
    press.waves.push({ start: performance.now(), x: ripple.x })
    press.moving = true
    invalidate()
  }, [ripple, press, invalidate])

  // The key under the pointer goes down, the way a finger would press it.
  useFrame((_, dt) => {
    if (!press.moving) return
    press.waves = press.waves.filter((w) => performance.now() - w.start < 1300)
    let left = press.waves.length
    keyboard.forEach((_, i) => {
      const to = i === press.over ? 1 : 0
      press.now[i] = Math.abs(to - press.now[i]) < 0.01 ? to : damp(press.now[i], to, 20, Math.min(dt, 0.05))
      left += Math.abs(to - press.now[i])
    })
    place()
    press.moving = left > 0
    if (press.moving) invalidate()
  })
  const over = (i) => {
    if (press.over === i) return
    press.over = i
    press.moving = true
    invalidate()
  }

  return (
    <group position={[-0.62, 0.02, 1.62]} rotation={[0.05, 0, 0]}>
      <RoundedBox args={[2.84, 0.11, 1.05]} radius={0.05} smoothness={5} position={[0, 0.06, 0]} castShadow receiveShadow>
        <Aluminium color="#dcd9d6" />
      </RoundedBox>
      <instancedMesh ref={caps} args={[cap, undefined, keyboard.length]} castShadow receiveShadow onPointerMove={(e) => over(e.instanceId)} onPointerOut={() => over(-1)}>
        <meshStandardMaterial roughness={0.62} />
      </instancedMesh>
      <instancedMesh ref={labels} args={[undefined, undefined, keyboard.length]} raycast={() => null}>
        <planeGeometry />
        <meshBasicMaterial
          map={legends} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2}
          onBeforeCompile={(shader) => {
            shader.vertexShader = `attribute vec2 cell;\n${shader.vertexShader}`.replace(
              '#include <uv_vertex>',
              `#include <uv_vertex>\n vMapUv = uv * vec2(${(1 / COLUMNS).toFixed(6)}, ${(1 / LINES).toFixed(6)}) + cell;`,
            )
          }}
        />
      </instancedMesh>
    </group>
  )
}

const padCap = capGeometry(0.43, 0.2, 0.43, 0.055, 0.86)

function markTexture(image, color) {
  const canvas = Object.assign(document.createElement('canvas'), { width: 256, height: 256 })
  const c = canvas.getContext('2d')
  c.drawImage(image, 0, 0, 256, 256)
  c.globalCompositeOperation = 'source-in'
  c.fillStyle = color
  c.fillRect(0, 0, 256, 256)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function ProjectKey({ position, mark, active, target, hop }) {
  const cap = useRef(null)
  const material = useRef(null)
  const push = useRef(0)
  const hovered = useRef(false)
  const first = useRef(true)
  const { invalidate } = useThree()
  const icons = useMemo(() => ({ on: markTexture(mark, '#ffffff'), off: markTexture(mark, ORANGE) }), [mark])
  const colors = useMemo(() => ({ on: new Color(ORANGE), off: new Color('#fffdfb') }), [])
  useEffect(() => () => { icons.on.dispose(); icons.off.dispose() }, [icons])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (active) push.current = 1
    invalidate()
  }, [active, invalidate])
  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05)
    push.current = damp(push.current, 0, 9, step)
    const goal = 0.2 + (hovered.current && !active ? 0.035 : 0) - (active ? 0.035 : 0) - push.current * 0.07
    const y = cap.current.position.y
    cap.current.position.y = Math.abs(goal - y) < 0.0005 ? goal : damp(y, goal, 20, step)
    material.current.color.lerp(active ? colors.on : colors.off, 1 - Math.exp(-14 * step))
    const settled = push.current < 0.004 && cap.current.position.y === goal && Math.abs(material.current.color.r - (active ? colors.on : colors.off).r) < 0.004
    if (!settled) invalidate()
  })
  // Part of the welcome: the four keys are pressed one after another.
  useEffect(() => {
    if (!hop) return
    const id = setTimeout(() => { push.current = 1; invalidate() }, hop)
    return () => clearTimeout(id)
  }, [hop, invalidate])
  const hover = (value) => { hovered.current = value; invalidate() }
  return (
    <group position={position}>
      <group
        ref={cap} position={[0, 0.2, 0]} {...target}
        onPointerOver={(e) => { hover(true); target.onPointerOver(e) }}
        onPointerOut={(e) => { hover(false); target.onPointerOut(e) }}
      >
        <mesh geometry={padCap} castShadow receiveShadow>
          <meshStandardMaterial ref={material} color={active ? ORANGE : '#fffdfb'} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.102, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.25, 0.25]} />
          <meshBasicMaterial map={active ? icons.on : icons.off} transparent toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function Mouse() {
  return (
    <group position={[2.5, 0.02, 1.72]} rotation={[0, -0.1, 0]}>
      <mesh scale={[0.2, 0.17, 0.34]} castShadow>
        <sphereGeometry args={[1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#fbf9f7" roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.25} />
      </mesh>
    </group>
  )
}

const PHOTO = { w: 0.86, h: 1.075 }

function Frame({ texture, crop, target }) {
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
    <group position={[-2.7, 0, 0.5]} rotation={[0, 0.14, 0]} {...target}>
      <group rotation={[-0.2, 0, 0]} position={[0, 0.665, 0]}>
        <RoundedBox args={[1.14, 1.36, 0.06]} radius={0.02} smoothness={4} castShadow>
          <Aluminium color="#c9c5c1" />
        </RoundedBox>
        <mesh position={[0, 0, 0.031]}>
          <planeGeometry args={[1.07, 1.29]} />
          <meshStandardMaterial color="#ffffff" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.033]}>
          <planeGeometry args={size} />
          <meshBasicMaterial map={map} transparent toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function lightPool() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 256, height: 256 })
  const c = canvas.getContext('2d')
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, 'rgba(255,203,176,0.85)')
  g.addColorStop(0.45, 'rgba(255,221,204,0.5)')
  g.addColorStop(1, 'rgba(255,240,232,0)')
  c.fillStyle = g
  c.fillRect(0, 0, 256, 256)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

// The page itself is the backdrop. The floor is only light and shadow, so the set has no edges.
// The disc is a paper backdrop: it carries the colour that the page no longer does.
function Floor() {
  const pool = useMemo(lightPool, [])
  useEffect(() => () => pool.dispose(), [pool])
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.004, 0.6]} renderOrder={-1}>
        <planeGeometry args={[11, 8]} />
        <meshBasicMaterial map={pool} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 24]} />
        <shadowMaterial color="#5b3a28" opacity={0.3} depthWrite={false} />
      </mesh>
      <mesh position={[0.4, 2.1, -1.5]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.08, 2.08, 0.07, 96]} />
        <meshStandardMaterial color={ORANGE} roughness={0.9} />
      </mesh>
      <RoundedBox args={[4.75, 0.025, 1.75]} radius={0.012} smoothness={3} position={[0.42, 0.012, 1.66]} receiveShadow>
        <meshStandardMaterial color={ORANGE} roughness={0.95} />
      </RoundedBox>
    </>
  )
}

function Desk({ wrap, words, shot, hint, scroll, beside, selected, onSelect, onOpen, onProfile, onHint, onReady }) {
  const portrait = usePortrait()
  const { invalidate, gl } = useThree()
  const textures = useTexture([...featured.map((p) => picture(p).src), portrait.src])
  const marks = useLoader(ImageLoader, featured.map((p) => `/media/marks/${p.slug}.svg`))
  const active = featured.findIndex((p) => p.slug === selected)
  const drawn = useRef(false)
  const [ripple, setRipple] = useState({ count: 0, x: 0 })
  const [welcome, setWelcome] = useState(false)
  const calm = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const last = useRef(active)

  // The scene starts exactly where the still image was, then comes alive once.
  useEffect(() => {
    if (calm || window.scrollY > 200) return
    const id = setTimeout(() => { setWelcome(true); setRipple({ count: 1, x: -1.4 }) }, 350)
    return () => clearTimeout(id)
  }, [calm])
  useEffect(() => {
    if (last.current === active) return
    last.current = active
    if (!calm) setRipple((r) => ({ count: r.count + 1, x: 1.6 }))
  }, [active, calm])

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

  // `delta` is how far the pointer moved since it went down. A drag is not a click.
  const target = (text, act) => ({
    onClick: (e) => { e.stopPropagation(); if (e.delta < 6) act() },
    onPointerOver: (e) => { e.stopPropagation(); gl.domElement.dataset.target = ''; onHint(text) },
    onPointerOut: () => { delete gl.domElement.dataset.target; onHint(null) },
  })

  return (
    <>
      <CameraRig wrap={wrap} words={words} shot={shot} hint={hint} scroll={scroll} beside={beside} />
      <Environment resolution={256} frames={1} environmentIntensity={0.5}>
        <color attach="background" args={['#b5aca6']} />
        <Lightformer form="rect" intensity={5} position={[-5, 5, 4]} scale={[7, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.4} position={[6, 3, 2]} scale={[2, 6, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={1.6} position={[0, 7, -2]} scale={[10, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#ffe9dd" position={[0, -4, 1]} scale={[16, 12, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} position={[0, 1, 8]} scale={[12, 3, 1]} target={[0, 1, 0]} />
      </Environment>
      <directionalLight
        position={[-4.5, 7.5, 5.5]} intensity={1.7} castShadow
        shadow-mapSize={[2048, 2048]} shadow-radius={9} shadow-blurSamples={18} shadow-bias={-0.0003} shadow-normalBias={0.02}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-4}
      />
      <Floor />
      <ContactShadows frames={1} position={[0, 0.0262, 0.4]} scale={[11, 7]} far={1.1} blur={1.7} resolution={1024} opacity={0.55} color="#4a2a18" />
      <Monitor texture={textures[active]} target={target(`Open the ${featured[active].name} case study`, onOpen)} />
      <Keyboard ripple={ripple} />
      <group position={[1.58, 0.02, 1.62]}>
        <RoundedBox args={[1.05, 0.11, 1.05]} radius={0.05} smoothness={5} position={[0, 0.06, 0]} castShadow receiveShadow>
          <Aluminium color="#dcd9d6" />
        </RoundedBox>
        {featured.map((p, i) => (
          <ProjectKey
            key={p.slug} mark={marks[i]} active={i === active} hop={welcome && 500 + i * 130}
            position={[(i % 2 - 0.5) * 0.48, 0, (Math.floor(i / 2) - 0.5) * 0.48]}
            target={target(i === active ? `${p.name} is on the screen` : `Show ${p.name}`, () => onSelect(p.slug))}
          />
        ))}
      </group>
      <Mouse />
      <Frame texture={textures.at(-1)} crop={portrait === portraits.photo} target={target('Read about me', onProfile)} />
    </>
  )
}

export default function DeskScene({ onFail, ...rest }) {
  return (
    <Canvas
      aria-hidden="true"
      className="desk !absolute inset-0"
      style={{ touchAction: 'pan-y' }}
      frameloop="demand"
      dpr={[1, 1.5]}
      shadows="variance"
      gl={{ toneMapping: NeutralToneMapping }}
      camera={{ fov: FOV, near: 0.1, far: 60, position: [-4, 4.2, 11] }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', onFail, { once: true })}
    >
      <Desk {...rest} />
    </Canvas>
  )
}
