// Reac premium — hero chrome entrance + parallax and the servicios switcher.
// Runs on DOMContentLoaded so the deferred GSAP bundle (loaded after this file) is available.
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  function setupHero() {
    const hero = document.querySelector('#hero-sec.p-hero');
    if (!hero) return;
    const gsap = window.gsap;
    const arc = hero.querySelector('[data-chrome-arc]');
    const slabs = [...hero.querySelectorAll('.p-chrome__slab')];

    // On touch devices, paint the headline and contact action in their final positions.
    if (!gsap || reduced.matches || !finePointer.matches) { hero.classList.add('is-live'); return; }

    // Arm only after GSAP is available: static HTML remains readable on failure.
    gsap.set(slabs, { '--fan': 0.92, '--show': 0 });
    gsap.set(arc, { '--spin': '-4deg' });
    hero.classList.add('is-live');
    const entrance = gsap.timeline({ defaults: { ease: 'power2.out' } })
      .to(arc, { '--spin': '0deg', duration: 1.5 }, .05)
      .to(slabs, { '--fan': 1, duration: 1.4, stagger: .035 }, .05)
      .to(slabs, { '--show': 1, duration: 1, stagger: .035 }, .05);
    reduced.addEventListener('change', () => {
      if (!reduced.matches) return;
      entrance.progress(1).kill();
    });

    // Slow idle drift, paused while the hero is off screen.
    const drift = gsap.to(arc, { '--drift': '3deg', duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { entry.isIntersecting ? drift.play() : drift.pause(); }).observe(hero);
    } else drift.play();

    // Pointer parallax on desktop only.
    let raf = 0, px = 0, py = 0;
    const apply = () => {
      raf = 0;
      gsap.to(arc, { '--tilt-x': (12 - py * 6) + 'deg', '--tilt-y': (-18 + px * 8) + 'deg', duration: 1.4, ease: 'power3.out', overwrite: 'auto' });
    };
    hero.addEventListener('pointermove', event => {
      if (!finePointer.matches || event.pointerType !== 'mouse') return;
      const rect = hero.getBoundingClientRect();
      px = (event.clientX - rect.left) / rect.width - .5;
      py = (event.clientY - rect.top) / rect.height - .5;
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { px = 0; py = 0; if (!raf) raf = requestAnimationFrame(apply); });
    reduced.addEventListener('change', () => {
      if (!reduced.matches) return;
      drift.kill();
      gsap.killTweensOf([arc, ...slabs]);
      gsap.set(slabs, { '--fan': 1, '--show': 1 });
      gsap.set(arc, { '--spin': '0deg', '--drift': '0deg', '--tilt-x': '12deg', '--tilt-y': '-18deg' });
    });
  }

  // Scroll writes one progress value; the glow, streak and grain read it in CSS.
  function setupAtmosphere() {
    const hero = document.querySelector('#hero-sec.p-hero');
    const atmos = hero?.querySelector('[data-hero-atmosphere]');
    if (!atmos) return;
    let frame = 0, lastProgress;
    const canAnimate = () => finePointer.matches && !reduced.matches;
    const apply = () => {
      frame = 0;
      const progress = canAnimate() ? Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight)) : 0;
      const value = progress.toFixed(3);
      if (value === lastProgress) return;
      atmos.style.setProperty('--hero-p', value);
      lastProgress = value;
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(apply); };
    const sync = () => {
      removeEventListener('scroll', request);
      removeEventListener('resize', request);
      if (canAnimate()) {
        addEventListener('scroll', request, { passive: true });
        addEventListener('resize', request, { passive: true });
      }
      if (frame) cancelAnimationFrame(frame);
      apply();
    };
    finePointer.addEventListener('change', sync);
    reduced.addEventListener('change', sync);
    sync();
  }

  function setupServices() {
    const root = document.querySelector('[data-plans]');
    if (!root) return;
    const plans = [...root.querySelectorAll('.p-plan')];

    // Sheen follows the pointer on desktop; CSS falls back to a fixed top glow.
    plans.forEach(plan => {
      plan.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || !finePointer.matches || reduced.matches) return;
        const box = plan.getBoundingClientRect();
        plan.style.setProperty('--mx', `${event.clientX - box.left}px`);
        plan.style.setProperty('--my', `${event.clientY - box.top}px`);
      });
      plan.addEventListener('pointerleave', () => {
        plan.style.removeProperty('--mx');
        plan.style.removeProperty('--my');
      });
    });

    if (reduced.matches || !('IntersectionObserver' in window)) return;
    root.dataset.reveal = 'ready';
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        root.dataset.reveal = 'on';
        observer.disconnect();
      }
    }, { threshold: .2 });
    observer.observe(root);
  }

  const init = () => { setupHero(); setupAtmosphere(); setupServices(); };
  // Deferred scripts run while readyState is already 'interactive', before gsap.min.js; wait for DOMContentLoaded.
  if (document.readyState === 'complete') init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });
})();
