import * as THREE from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './animations.js'

gsap.registerPlugin(ScrollTrigger)

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

// Real photos rendered as a cinematic slideshow:
// liquid noise transition between photos, mouse ripple + parallax,
// RGB split on fast mouse moves, slow Ken Burns zoom, vignette.
const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTex1;
  uniform sampler2D uTex2;
  uniform vec2 uImg1;
  uniform vec2 uImg2;
  uniform vec2 uRes;
  uniform float uProgress;
  uniform float uTime;
  uniform float uZoom;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uVelocity;
  uniform float uReveal;
  uniform float uScroll;

  // Simplex-ish value noise
  vec2 hash(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }
  float noise(vec2 p) {
    const float K1 = 0.366025404;
    const float K2 = 0.211324865;
    vec2 i = floor(p + (p.x + p.y) * K1);
    vec2 a = p - i + (i.x + i.y) * K2;
    vec2 o = (a.x > a.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec2 b = a - o + K2;
    vec2 c = a - 1.0 + 2.0 * K2;
    vec3 h = max(0.5 - vec3(dot(a, a), dot(b, b), dot(c, c)), 0.0);
    vec3 n = h * h * h * h * vec3(dot(a, hash(i)), dot(b, hash(i + o)), dot(c, hash(i + 1.0)));
    return dot(n, vec3(70.0));
  }

  vec2 cover(vec2 uv, vec2 res, vec2 img) {
    float rs = res.x / res.y;
    float ri = img.x / img.y;
    vec2 scale = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
    return (uv - 0.5) * scale + 0.5;
  }

  vec3 sampleRGB(sampler2D tex, vec2 uv, vec2 shift) {
    return vec3(
      texture2D(tex, uv + shift).r,
      texture2D(tex, uv).g,
      texture2D(tex, uv - shift).b
    );
  }

  void main() {
    vec2 uv = vUv;

    // Mouse ripple
    vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
    vec2 toMouse = (uv - uMouse) * aspect;
    float dist = length(toMouse);
    float ripple = sin(dist * 28.0 - uTime * 3.2) * 0.006 * smoothstep(0.45, 0.0, dist) * uHover;
    uv += normalize(toMouse + 1e-5) * ripple / aspect;

    // Parallax towards the mouse + Ken Burns zoom + scroll push-in
    uv += (uMouse - 0.5) * -0.018 * uHover;
    float zoom = uZoom + uScroll * 0.12;
    uv = (uv - 0.5) / zoom + 0.5;

    // Liquid transition
    float n = noise(uv * 2.6 + uTime * 0.05) * 0.5 + 0.5;
    float p = smoothstep(n - 0.25, n + 0.25, uProgress * 1.5 - 0.25);
    vec2 flow = vec2(noise(uv * 3.0 + 4.0), noise(uv * 3.0 - 4.0)) * 0.12;
    vec2 uv1 = cover(uv + flow * p, uRes, uImg1);
    vec2 uv2 = cover(uv - flow * (1.0 - p), uRes, uImg2);

    vec2 shift = vec2(uVelocity * 0.012 + (p * (1.0 - p)) * 0.02, 0.0);
    vec3 c1 = sampleRGB(uTex1, uv1, shift);
    vec3 c2 = sampleRGB(uTex2, uv2, shift);
    vec3 color = mix(c1, c2, p);

    // Warm, slightly greener grade to match the brand
    color = mix(color, color * vec3(0.96, 1.03, 0.98), 0.5);
    color = (color - 0.5) * 1.06 + 0.5;

    // Vignette + scroll darkening
    float vig = smoothstep(1.05, 0.25, length((vUv - 0.5) * vec2(1.1, 1.3)));
    color *= mix(0.72, 1.0, vig);
    color *= 1.0 - uScroll * 0.35;

    // Intro reveal: noisy curtain from dark green
    float r = smoothstep(n - 0.2, n + 0.2, uReveal * 1.4 - 0.2 + (1.0 - vUv.y) * 0.25);
    color = mix(vec3(0.043, 0.165, 0.086), color, r);

    gl_FragColor = vec4(color, 1.0);
  }
`

function loadTexture(loader, url) {
  return new Promise((resolve, reject) => {
    loader.load(url, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace
      texture.minFilter = THREE.LinearFilter
      texture.generateMipmaps = false
      resolve(texture)
    }, undefined, reject)
  })
}

/**
 * Three.js slideshow of real photos for the hero.
 * Resolves to { dispose, goTo } or null when WebGL/textures are unavailable.
 */
export async function initHeroGallery(container, photos, { onChange, interval = 6 } = {}) {
  if (!container || !photos?.length) return null

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' })
  } catch {
    return null
  }

  const loader = new THREE.TextureLoader()
  loader.setCrossOrigin('anonymous')

  // Load the first photo before showing anything, the rest in the background.
  let first
  try {
    first = await loadTexture(loader, photos[0].src)
  } catch {
    renderer.dispose()
    return null
  }
  const textures = [first]
  // ready[i] resolves to the texture, or null if that photo failed to load
  const ready = [Promise.resolve(first), ...photos.slice(1).map((photo, i) => loadTexture(loader, photo.src)
    .then((tex) => { textures[i + 1] = tex; return tex })
    .catch(() => null))]

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.domElement.className = 'hero-3d-canvas'
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const imgSize = (tex) => new THREE.Vector2(tex.image.width, tex.image.height)
  const uniforms = {
    uTex1: { value: first },
    uTex2: { value: first },
    uImg1: { value: imgSize(first) },
    uImg2: { value: imgSize(first) },
    uRes: { value: new THREE.Vector2(1, 1) },
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uZoom: { value: 1.08 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uHover: { value: 0 },
    uVelocity: { value: 0 },
    uReveal: { value: 0 },
    uScroll: { value: 0 },
  }
  const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
  scene.add(mesh)

  function resize() {
    const { clientWidth: w, clientHeight: h } = container
    if (!w || !h) return
    renderer.setSize(w, h, false)
    uniforms.uRes.value.set(w, h)
  }
  resize()
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)

  const reduced = prefersReducedMotion()
  const render = () => renderer.render(scene, camera)
  let current = 0
  let transitioning = false
  let pending = null
  let autoplay = null
  let disposed = false
  const cleanups = []

  function goTo(index) {
    const next = ((index % photos.length) + photos.length) % photos.length
    if (transitioning) { pending = next; return } // run right after the current transition
    if (next === current) return
    const tex = textures[next]
    if (!tex) {
      // Still downloading: wait for it, or skip a photo that failed to load
      if (disposed) return
      autoplay?.kill()
      ready[next].then((loaded) => {
        if (disposed) return
        if (loaded) goTo(next)
        else { current = next; goTo(next + 1) }
      })
      return
    }
    onChange?.(next)
    if (reduced) {
      uniforms.uTex1.value = tex
      uniforms.uImg1.value = imgSize(tex)
      current = next
      render()
      return
    }
    transitioning = true
    uniforms.uTex2.value = tex
    uniforms.uImg2.value = imgSize(tex)
    autoplay?.kill()
    gsap.timeline({
      onComplete: () => {
        uniforms.uTex1.value = tex
        uniforms.uImg1.value = imgSize(tex)
        uniforms.uProgress.value = 0
        current = next
        transitioning = false
        if (pending !== null && pending !== current) {
          const queued = pending
          pending = null
          goTo(queued)
        } else {
          pending = null
          scheduleNext()
        }
      },
    })
      .to(uniforms.uProgress, { value: 1, duration: 1.9, ease: 'power2.inOut' })
      .fromTo(uniforms.uZoom, { value: 1.12 }, { value: 1.04, duration: interval + 1.9, ease: 'none' }, 0)
  }

  function scheduleNext() {
    if (reduced) return
    autoplay?.kill()
    autoplay = gsap.delayedCall(interval, () => goTo(current + 1))
  }

  if (reduced) {
    uniforms.uReveal.value = 1
    uniforms.uZoom.value = 1.04
    render()
  } else {
    // Intro: dark-green curtain dissolves into the first photo while it zooms out
    gsap.timeline({ delay: 0.15 })
      .to(uniforms.uReveal, { value: 1, duration: 2.2, ease: 'power2.out' })
      .fromTo(uniforms.uZoom, { value: 1.25 }, { value: 1.08, duration: 2.8, ease: 'power3.out' }, 0)
    scheduleNext()

    // Mouse: ripple + parallax + RGB split from speed
    const hero = container.closest('.market-hero') || container
    const mouseX = gsap.quickTo(uniforms.uMouse.value, 'x', { duration: 0.9, ease: 'power3.out' })
    const mouseY = gsap.quickTo(uniforms.uMouse.value, 'y', { duration: 0.9, ease: 'power3.out' })
    let last = null
    const onMove = (event) => {
      const rect = container.getBoundingClientRect()
      mouseX((event.clientX - rect.left) / rect.width)
      mouseY(1 - (event.clientY - rect.top) / rect.height)
      if (last) uniforms.uVelocity.value = Math.max(uniforms.uVelocity.value, Math.min(1, Math.hypot(event.clientX - last.x, event.clientY - last.y) / 60))
      last = { x: event.clientX, y: event.clientY }
      gsap.to(uniforms.uHover, { value: 1, duration: 0.6, overwrite: true })
    }
    const onLeave = () => { last = null; gsap.to(uniforms.uHover, { value: 0, duration: 1, overwrite: true }) }
    hero.addEventListener('pointermove', onMove)
    hero.addEventListener('pointerleave', onLeave)
    cleanups.push(() => { hero.removeEventListener('pointermove', onMove); hero.removeEventListener('pointerleave', onLeave) })

    // Scroll: push in and darken as the hero leaves
    const scrollTween = gsap.to(uniforms.uScroll, { value: 1, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
    cleanups.push(() => { scrollTween.scrollTrigger?.kill(); scrollTween.kill() })

    // Render only while visible
    const tick = (time) => { uniforms.uTime.value = time; uniforms.uVelocity.value *= 0.9; render() }
    let running = false
    const start = () => { if (!running) { gsap.ticker.add(tick); running = true } }
    const stop = () => { if (running) { gsap.ticker.remove(tick); running = false } }
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { threshold: 0.01 })
    observer.observe(container)
    start()
    cleanups.push(() => { observer.disconnect(); stop() })
  }

  return {
    goTo: (index) => goTo(index),
    dispose: () => {
      disposed = true
      autoplay?.kill()
      cleanups.forEach((fn) => fn())
      resizeObserver.disconnect()
      gsap.killTweensOf([uniforms.uProgress, uniforms.uZoom, uniforms.uReveal, uniforms.uHover, uniforms.uMouse.value])
      textures.forEach((tex) => tex?.dispose())
      mesh.geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
