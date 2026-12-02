import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
// Keep animation timing accurate on slow or throttled devices instead of slowing down.
gsap.ticker.lagSmoothing(0)

const reduceMotionQuery = '(prefers-reduced-motion: reduce)'

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia(reduceMotionQuery).matches
}

/**
 * Landing page intro + scroll animations. Returns a cleanup function.
 * Everything is scoped to `root` and reverted on cleanup (React StrictMode safe).
 */
export function initLandingAnimations(root) {
  if (!root || prefersReducedMotion()) return () => {}

  // Scope to the whole app so header/footer (outside <main>) are included.
  const scope = root.closest('#root') || document.body
  const header = document.querySelector('.site-header')
  const onScroll = () => header?.classList.toggle('header-scrolled', window.scrollY > 40)
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  const ctx = gsap.context(() => {
    // ---------- Header ----------
    gsap.from('.site-header', { yPercent: -100, duration: 0.7, ease: 'power3.out' })

    // ---------- Hero intro timeline ----------
    const intro = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.15 })
    intro
      .from('.hero-copy-column .eyebrow', { y: 18, opacity: 0, duration: 0.6 })
      .from('.hero-title .line-inner', { yPercent: 110, duration: 0.9, stagger: 0.12, ease: 'power4.out' }, '-=0.35')
      .from('.hero-description', { y: 22, opacity: 0, duration: 0.7 }, '-=0.5')
      .from('.market-search', { y: 26, opacity: 0, scale: 0.97, duration: 0.7 }, '-=0.5')
      .from('.hero-trust', { opacity: 0, duration: 0.6 }, '-=0.3')

    // Hero scene: reveal the landscape layer by layer
    const scene = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.2 })
    scene
      .from('.hero-scene', { xPercent: 12, opacity: 0, duration: 1.1, ease: 'power3.out' })
      .from('.scene-sun', { y: 90, scale: 0.6, opacity: 0, duration: 1.2, ease: 'power2.out' }, '-=0.7')
      .from('.hill-one', { yPercent: 45, opacity: 0, duration: 0.9 }, '-=0.9')
      .from('.hill-two', { yPercent: 55, opacity: 0, duration: 0.9 }, '-=0.75')
      .from('.scene-sea', { yPercent: 100, duration: 0.8 }, '-=0.7')
      .from('.scene-village i', { y: 24, scaleY: 0, transformOrigin: 'bottom center', opacity: 0, duration: 0.55, stagger: 0.1, ease: 'back.out(1.8)' }, '-=0.4')
      .from('.scene-note', { y: 30, opacity: 0, rotate: -8, duration: 0.8, ease: 'back.out(1.6)' }, '-=0.2')

    // Gentle ambient loops
    gsap.to('.scene-sun', { y: -10, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 })
    gsap.to('.scene-note', { y: -6, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.4 })
    gsap.to('.scene-village', { y: -3, duration: 4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 })

    // Hero parallax on scroll
    gsap.to('.hero-scene', {
      yPercent: 8,
      ease: 'none',
      scrollTrigger: { trigger: '.market-hero', start: 'top top', end: 'bottom top', scrub: true },
    })
    gsap.to('.hero-copy-column', {
      yPercent: -6,
      opacity: 0.4,
      ease: 'none',
      scrollTrigger: { trigger: '.market-hero', start: 'top top', end: 'bottom top', scrub: true },
    })

    // ---------- Section reveals ----------
    gsap.utils.toArray('[data-reveal-section]').forEach((section) => {
      const heading = section.querySelectorAll('.section-heading, .about-copy, .eyebrow, h2')
      gsap.from(heading, {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 82%', once: true },
      })
    })

    ScrollTrigger.batch('.gallery-item', {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => batch.forEach((item, i) => {
        gsap.fromTo(item, { clipPath: 'inset(12% 12% 12% 12% round 16px)', opacity: 0, y: 40 }, { clipPath: 'inset(0% 0% 0% 0% round 16px)', opacity: 1, y: 0, duration: 1, delay: i * 0.12, ease: 'power3.out', clearProps: 'clipPath,opacity,transform' })
        gsap.fromTo(item.querySelector('img'), { scale: 1.25 }, { scale: 1, duration: 1.4, delay: i * 0.12, ease: 'power2.out', clearProps: 'transform' })
      }),
    })
    gsap.set('.gallery-item', { opacity: 0 })

    ScrollTrigger.batch('.step-card', {
      start: 'top 88%',
      once: true,
      onEnter: (batch) => gsap.fromTo(batch, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' }),
    })
    gsap.set('.step-card', { opacity: 0 })

    ;['.tourist-panel', '.seller-promo', '.about-section'].forEach((selector) => {
      const el = document.querySelector(selector)
      if (!el) return
      gsap.from(el, {
        y: 50,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    })

    gsap.from('.tourist-symbol', {
      rotate: -90,
      scale: 0.4,
      opacity: 0,
      duration: 1,
      ease: 'back.out(1.8)',
      scrollTrigger: { trigger: '.tourist-panel', start: 'top 85%', once: true },
    })

    gsap.from('.site-footer > *', {
      y: 20,
      opacity: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: 'power2.out',
      scrollTrigger: { trigger: '.site-footer', start: 'top 95%', once: true },
    })
  }, scope)

  return () => {
    window.removeEventListener('scroll', onScroll)
    ctx.revert()
  }
}

/** Animate listing cards in whenever the visible set changes (filters, tabs, data load). */
export function animateListingCards(container) {
  if (!container || prefersReducedMotion()) return
  const cards = container.querySelectorAll('.listing-card')
  if (!cards.length) return
  gsap.fromTo(
    cards,
    { y: 28, opacity: 0, scale: 0.97 },
    { y: 0, opacity: 1, scale: 1, duration: 0.55, stagger: 0.06, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' },
  )
}

/** Featured cards on the landing page reveal as they scroll into view. */
export function revealFeatured(container) {
  if (!container || prefersReducedMotion()) return () => {}
  const ctx = gsap.context(() => {
    gsap.set('.listing-card', { opacity: 0 })
    ScrollTrigger.batch('.listing-card', {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => gsap.fromTo(batch, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' }),
    })
  }, container)
  ScrollTrigger.refresh()
  return () => ctx.revert()
}

/** Dialog / modal entrance. */
export function animateModal(modal, backdrop) {
  if (!modal || prefersReducedMotion()) return
  gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power1.out' })
  gsap.fromTo(modal, { y: 34, scale: 0.95, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.5)' })
}

/** Category tiles can load after first paint (live data), so reveal them on their own. */
export function revealCategoryTiles(container) {
  if (!container || prefersReducedMotion()) return () => {}
  const ctx = gsap.context(() => {
    if (!container.querySelector('.category-tile')) return
    gsap.set('.category-tile', { opacity: 0 })
    ScrollTrigger.batch('.category-tile', {
      start: 'top 92%',
      once: true,
      onEnter: (batch) => gsap.fromTo(batch, { y: 36, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, stagger: 0.12, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' }),
    })
  }, container)
  ScrollTrigger.refresh()
  return () => ctx.revert()
}
