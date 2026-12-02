import * as THREE from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './animations.js'

gsap.registerPlugin(ScrollTrigger)

const flat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9, metalness: 0, ...extra })

function makeHouse(x, z, rotY, scale = 1) {
  const house = new THREE.Group()
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.7), flat(0xfff3dc))
  body.position.y = 0.275
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.46, 4), flat(0xd9884f))
  roof.position.y = 0.78
  roof.rotation.y = Math.PI / 4
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.02), flat(0x7a5230))
  door.position.set(0, 0.13, 0.36)
  house.add(body, roof, door)
  house.position.set(x, 0, z)
  house.rotation.y = rotY
  house.scale.setScalar(scale)
  return house
}

function makePalm(x, z, lean = 0.18, height = 1.5) {
  const palm = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, height, 6), flat(0x8a6a43))
  trunk.position.y = height / 2
  trunk.rotation.z = lean
  palm.add(trunk)
  const top = new THREE.Group()
  top.position.set(-Math.sin(lean) * height, Math.cos(lean) * height, 0)
  for (let i = 0; i < 7; i += 1) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.95, 4), flat(i % 2 ? 0x2f8f4f : 0x3da35d))
    leaf.geometry.translate(0, 0.475, 0)
    leaf.rotation.z = Math.PI / 2.35
    leaf.rotation.y = (i / 7) * Math.PI * 2
    leaf.scale.set(1, 1, 0.35)
    top.add(leaf)
  }
  palm.add(top)
  palm.position.set(x, 0, z)
  return palm
}

function makeCloud(x, y, z, size = 1) {
  const cloud = new THREE.Group()
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 1, transparent: true, opacity: 0.95 })
  ;[[0, 0, 0, 0.55], [0.6, -0.08, 0.05, 0.42], [-0.6, -0.1, 0, 0.4], [0.25, 0.22, 0, 0.38]].forEach(([cx, cy, cz, r]) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat)
    puff.position.set(cx, cy, cz)
    cloud.add(puff)
  })
  cloud.position.set(x, y, z)
  cloud.scale.setScalar(size)
  return cloud
}

/**
 * Low-poly Mamburao island scene rendered with Three.js and driven by GSAP.
 * Returns a dispose function, or null when WebGL is unavailable (CSS fallback stays visible).
 */
export function initHero3D(container) {
  if (!container) return null

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.domElement.className = 'hero-3d-canvas'
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100)
  const lookTarget = new THREE.Vector3(0.4, 1.0, 0)

  // Lights
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8fc39b, 1.15))
  const sunLight = new THREE.DirectionalLight(0xfff0d0, 1.6)
  sunLight.position.set(5, 9, 6)
  scene.add(sunLight)

  const world = new THREE.Group()
  scene.add(world)

  // Sea
  const seaGeo = new THREE.PlaneGeometry(46, 46, 56, 56)
  seaGeo.rotateX(-Math.PI / 2)
  const seaBase = seaGeo.attributes.position.array.slice()
  const sea = new THREE.Mesh(seaGeo, flat(0x5fb09a, { roughness: 0.6 }))
  sea.position.y = -0.35
  world.add(sea)

  // Island
  const island = new THREE.Group()
  const sand = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 4.1, 0.9, 9), flat(0xecd9b0))
  sand.position.y = -0.05
  const grass = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.3, 0.5, 9), flat(0x2f8a4e))
  grass.position.y = 0.6
  const hillA = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), flat(0x3f9a5c))
  hillA.position.set(-1.1, 0.85, -0.9)
  hillA.scale.set(1.2, 0.8, 1)
  const hillB = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), flat(0x80b88c))
  hillB.position.set(1.4, 0.75, -1.2)
  hillB.scale.set(1.1, 0.75, 1)
  island.add(sand, grass, hillA, hillB)

  const houses = [
    makeHouse(-0.7, 0.9, 0.2, 1.05),
    makeHouse(0.5, 1.1, -0.3, 1.25),
    makeHouse(1.6, 0.55, 0.5, 0.95),
    makeHouse(-1.8, 0.3, 0.8, 0.85),
  ]
  houses.forEach((house) => { house.position.y = 0.85; island.add(house) })

  const palms = [makePalm(-2.2, 1.0, 0.2, 1.6), makePalm(2.3, 1.2, -0.22, 1.4), makePalm(0.2, 2.0, 0.12, 1.2)]
  palms.forEach((palm) => { palm.position.y = 0.85; island.add(palm) })
  world.add(island)

  // Sun, clouds, boat
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 24), new THREE.MeshBasicMaterial({ color: 0xf8e7c2 }))
  sun.position.set(3.3, 4.6, -6)
  world.add(sun)

  const clouds = [makeCloud(-4.5, 4.4, -3, 1.1), makeCloud(2.2, 5.3, -4.5, 0.9), makeCloud(5.8, 3.4, -2, 0.7)]
  clouds.forEach((cloud) => world.add(cloud))

  const boat = new THREE.Group()
  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.18, 0.3), flat(0xb5653a))
  const sail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.8, 3), flat(0xfff7e8))
  sail.position.set(0, 0.5, 0)
  boat.add(hull, sail)
  boat.position.set(5, -0.15, 2)
  world.add(boat)

  // Interaction state (animated with GSAP)
  const state = { mx: 0, my: 0, scroll: 0, spin: 0 }
  const baseRotationY = -0.45

  function resize() {
    const { clientWidth: w, clientHeight: h } = container
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Pull the camera back on tall/narrow containers so the island always fits.
    const distance = 18.5 / Math.min(1, camera.aspect * 1.05)
    camera.position.set(0, 3.8 + (distance - 18.5) * 0.12, distance)
    camera.lookAt(lookTarget)
    camera.updateProjectionMatrix()
  }
  resize()
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)

  const reduced = prefersReducedMotion()

  function render(time = performance.now()) {
    const t = time / 1000
    // Waves
    const pos = seaGeo.attributes.position
    for (let i = 0; i < pos.count; i += 1) {
      const x = seaBase[i * 3]
      const z = seaBase[i * 3 + 2]
      pos.setY(i, Math.sin(x * 0.6 + t * 1.2) * 0.12 + Math.cos(z * 0.5 + t * 0.9) * 0.1)
    }
    pos.needsUpdate = true
    seaGeo.computeVertexNormals()

    world.rotation.y = baseRotationY + state.mx * 0.3 + state.scroll + state.spin
    world.rotation.x = state.my * 0.06
    island.position.y = Math.sin(t * 0.9) * 0.08
    clouds.forEach((cloud, i) => { cloud.position.x += 0.003 * (i + 1); if (cloud.position.x > 8) cloud.position.x = -8 })
    boat.position.set(Math.cos(t * 0.25) * 5.2, -0.2 + Math.sin(t * 1.4) * 0.05, Math.sin(t * 0.25) * 4.2)
    boat.rotation.y = -t * 0.25
    renderer.render(scene, camera)
  }

  const cleanups = []
  let tickerAttached = false
  const tick = (time) => render(time * 1000)
  const startLoop = () => { if (!tickerAttached && !reduced) { gsap.ticker.add(tick); tickerAttached = true } }
  const stopLoop = () => { if (tickerAttached) { gsap.ticker.remove(tick); tickerAttached = false } }

  if (reduced) {
    render()
  } else {
    // Intro: island pops in while the camera glides closer
    world.scale.setScalar(0.001)
    const finalZ = camera.position.z
    camera.position.z = finalZ + 6
    gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.25 })
      .to(world.scale, { x: 1, y: 1, z: 1, duration: 1.6, ease: 'elastic.out(1, 0.7)' })
      .to(camera.position, { z: finalZ, duration: 1.8, onUpdate: () => camera.lookAt(lookTarget) }, 0)
      .fromTo(state, { scroll: -0.9 }, { scroll: 0, duration: 2, ease: 'power3.out' }, 0)

    // Mouse parallax
    const setMx = gsap.quickTo(state, 'mx', { duration: 1, ease: 'power3.out' })
    const setMy = gsap.quickTo(state, 'my', { duration: 1, ease: 'power3.out' })
    const hero = container.closest('.market-hero') || container
    const onMove = (event) => {
      const rect = hero.getBoundingClientRect()
      setMx(((event.clientX - rect.left) / rect.width - 0.5) * 2)
      setMy(((event.clientY - rect.top) / rect.height - 0.5) * 2)
    }
    hero.addEventListener('pointermove', onMove)
    cleanups.push(() => hero.removeEventListener('pointermove', onMove))

    // Scroll: spin the island slowly as the hero leaves the screen
    const spin = gsap.to(state, {
      spin: 0.9,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 },
    })
    cleanups.push(() => { spin.scrollTrigger?.kill(); spin.kill() })

    // Only render while the hero is visible
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? startLoop() : stopLoop()), { threshold: 0.01 })
    observer.observe(container)
    cleanups.push(() => observer.disconnect())
    startLoop()
  }

  return () => {
    stopLoop()
    cleanups.forEach((fn) => fn())
    resizeObserver.disconnect()
    gsap.killTweensOf([state, world.scale, camera.position])
    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose()
      if (object.material) [].concat(object.material).forEach((material) => material.dispose())
    })
    renderer.dispose()
    renderer.domElement.remove()
  }
}
