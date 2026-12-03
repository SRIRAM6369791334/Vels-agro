import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import React, { useEffect, useRef } from 'react';

gsap.registerPlugin(Flip);

export const prefersReducedMotion =
  typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

export function motionDuration(duration) {
  return prefersReducedMotion.matches ? 0 : duration;
}

/**
 * Resolves targets into an array of DOM Elements
 */
function resolveElements(targets, container) {
  if (!targets) return [];
  if (typeof targets === 'string') {
    const root = container?.current ?? container ?? document;
    return Array.from(root.querySelectorAll(targets));
  }
  if (targets.current) {
    if (targets.current.nodeType) return [targets.current];
    return Array.from(targets.current).filter(Boolean);
  }
  if (targets.nodeType) {
    return [targets];
  }
  if (Array.isArray(targets)) {
    return targets.filter(Boolean);
  }
  if (
    typeof targets[Symbol.iterator] === 'function' ||
    targets instanceof NodeList ||
    targets instanceof HTMLCollection
  ) {
    return Array.from(targets).filter(Boolean);
  }
  return [];
}

const counterMap = new WeakMap();

/**
 * Animate a numeric counter inside an HTMLElement from initial/previous value to target
 */
export function animateCounter(
  element,
  target,
  formatter = (v) => Math.round(v).toLocaleString('en-IN'),
  options = {}
) {
  const el = element?.current ?? element;
  if (!el) return null;
  const { duration = 1.2, delay = 0, from } = options;
  let state = counterMap.get(el);
  if (!state) {
    state = { v: from ?? 0 };
    counterMap.set(el, state);
  }
  if (from !== undefined) {
    state.v = from;
  }
  gsap.killTweensOf(state);

  if (prefersReducedMotion.matches || !duration || state.v === target) {
    state.v = target;
    el.textContent = formatter(target);
    return null;
  }

  el.textContent = formatter(state.v);
  return gsap.to(state, {
    v: target,
    duration: motionDuration(duration),
    delay: motionDuration(delay),
    ease: 'power3.out',
    onUpdate: () => {
      el.textContent = formatter(state.v);
    },
    onComplete: () => {
      el.textContent = formatter(target);
    },
  });
}

/**
 * Micro-interaction tactile haptic bounce on click or focus
 */
export function playHaptic(element) {
  const el = element?.currentTarget ?? element?.current ?? element;
  if (!el || prefersReducedMotion.matches) return null;
  const target = el.querySelector ? (el.querySelector('svg') ?? el) : el;
  return gsap.fromTo(
    target,
    { scale: 0.74 },
    { scale: 1, duration: 0.45, ease: 'back.out(3)', overwrite: true, clearProps: 'transform' }
  );
}

export const animatePulse = playHaptic;

/**
 * Animate cards entrance with smooth staggered Y-offset and scale
 */
export function animateCards(
  targets,
  options = {}
) {
  const elements = resolveElements(targets, options.container);
  if (!elements.length || prefersReducedMotion.matches) return null;
  const {
    y = 32,
    stagger = 0.07,
    delay = 0,
    duration = 0.85,
    scale = 0.985,
    ease = 'power3.out',
    clearProps = 'transform,opacity',
  } = options;

  return gsap.fromTo(
    elements,
    { opacity: 0, y, scale },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: motionDuration(duration),
      ease,
      stagger: motionDuration(stagger),
      delay: motionDuration(delay),
      clearProps,
    }
  );
}

/**
 * Animate table or list rows entrance with fast tight staggered glide
 */
export function animateRows(
  targets,
  options = {}
) {
  const elements = resolveElements(targets, options.container);
  if (!elements.length || prefersReducedMotion.matches) return null;
  const {
    y = 12,
    stagger = 0.045,
    delay = 0,
    duration = 0.55,
    ease = 'power3.out',
    clearProps = 'transform,opacity',
  } = options;

  return gsap.fromTo(
    elements,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration: motionDuration(duration),
      ease,
      stagger: motionDuration(stagger),
      delay: motionDuration(delay),
      clearProps,
    }
  );
}

/**
 * Pop animation for badges, icons, or indicators
 */
export function animatePop(element, options = {}) {
  const el = element?.current ?? element;
  if (!el || prefersReducedMotion.matches) return null;
  const { from = 0.6, delay = 0, stagger = 0.05, duration = 0.55 } = options;
  return gsap.fromTo(
    el,
    { scale: from, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: motionDuration(duration),
      ease: 'back.out(2.5)',
      delay: motionDuration(delay),
      stagger,
      clearProps: 'transform,opacity',
    }
  );
}

/**
 * Title header entrance animation
 */
export function animateTitle(element, delay = 0) {
  const el = element?.current ?? element;
  if (!el || prefersReducedMotion.matches) return null;
  return gsap.fromTo(
    el,
    { opacity: 0, y: 16 },
    {
      opacity: 1,
      y: 0,
      duration: motionDuration(0.6),
      delay: motionDuration(delay),
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    }
  );
}

/**
 * Quick highlight flash on updated metrics
 */
export function flashElement(element) {
  const el = element?.current ?? element;
  if (!el || prefersReducedMotion.matches) return null;
  return gsap.fromTo(
    el,
    { y: -3, scale: 1.05 },
    {
      y: 0,
      scale: 1,
      duration: 0.45,
      ease: 'back.out(2.2)',
      overwrite: 'auto',
      clearProps: 'transform',
    }
  );
}

/**
 * Declarative React Counter component with GSAP count-up
 */
export function Counter({
  value,
  formatter = (v) => Math.round(v).toLocaleString('en-IN'),
  duration = 1.2,
  delay = 0,
  from,
  className = '',
  style = {},
}) {
  const ref = useRef(null);
  const isFirstMount = useRef(true);

  useEffect(() => {
    if (ref.current) {
      animateCounter(ref.current, value, formatter, {
        duration,
        delay,
        from: isFirstMount.current ? (from ?? 0) : undefined,
      });
      isFirstMount.current = false;
    }
  }, [value, duration, delay, from, formatter]);

  return React.createElement(
    'span',
    { ref, className, style },
    formatter(from ?? 0)
  );
}

/**
 * 1) Authentic circular ripple view transition
 * Matches frontend/src/main.ts lines 3076-3096 using document.startViewTransition
 * and element.animate with clipPath: circle(0px at x y) -> circle(maxRadius at x y),
 * duration 620ms, cubic-bezier(.65,0,.35,1).
 */
export function transitionTheme(triggerEl, updateThemeFn) {
  const el = triggerEl?.currentTarget ?? triggerEl?.target ?? triggerEl?.current ?? triggerEl;
  if (typeof document === 'undefined') {
    if (typeof updateThemeFn === 'function') updateThemeFn();
    return;
  }

  // Fallback if View Transitions API is not supported, or reduced motion is preferred, or no element is provided
  if (!el || !el.getBoundingClientRect || !document.startViewTransition || prefersReducedMotion.matches) {
    if (typeof updateThemeFn === 'function') updateThemeFn();
    return;
  }

  const rect = el.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  try {
    const transition = document.startViewTransition(() => {
      if (typeof updateThemeFn === 'function') {
        updateThemeFn();
      }
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 620,
            easing: 'cubic-bezier(.65,0,.35,1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {});

    return transition;
  } catch {
    if (typeof updateThemeFn === 'function') updateThemeFn();
  }
}

/**
 * 3) Mouse attraction physics on .magnetic elements using gsap.quickTo
 */
export function bindMagnetic(selector = '.magnetic') {
  if (typeof window === 'undefined') return () => {};
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (!hasFinePointer) return () => {};

  let elements = [];
  if (typeof selector === 'string') {
    try {
      const queried = Array.from(document.querySelectorAll(selector));
      if (selector === '.magnetic' || !selector.includes('.magnetic')) {
        const childMags = queried.flatMap((el) => Array.from(el.querySelectorAll('.magnetic')));
        elements = childMags.length > 0 ? childMags : queried;
      } else {
        elements = queried;
      }
    } catch {
      elements = Array.from(document.querySelectorAll('.magnetic'));
    }
  } else if (selector?.current) {
    const el = selector.current;
    if (el.classList?.contains('magnetic')) {
      elements = [el];
    } else {
      elements = Array.from(el.querySelectorAll?.('.magnetic') ?? []);
    }
  } else if (selector instanceof HTMLElement) {
    if (selector.classList.contains('magnetic')) {
      elements = [selector];
    } else {
      elements = Array.from(selector.querySelectorAll('.magnetic'));
    }
  } else if (selector instanceof Document) {
    elements = Array.from(selector.querySelectorAll('.magnetic'));
  }

  const cleanups = [];
  elements.forEach((el) => {
    if (!el || el.__mag) return;
    el.__mag = true;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });

    const onPointerMove = (e) => {
      if (prefersReducedMotion.matches) return;
      const rect = el.getBoundingClientRect();
      xTo((e.clientX - rect.left - rect.width / 2) * 0.24);
      yTo((e.clientY - rect.top - rect.height / 2) * 0.3);
    };

    const onPointerLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerleave', onPointerLeave);

    cleanups.push(() => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
      delete el.__mag;
    });
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}

/**
 * 4) Lift animations on hover for [data-lift] cards
 */
export function initLiftAnimations(selector = '[data-lift]', yOffset = -4) {
  if (typeof window === 'undefined') return () => {};
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (!hasFinePointer) return () => {};

  let elements = [];
  if (typeof selector === 'string') {
    try {
      const queried = Array.from(document.querySelectorAll(selector));
      const childLifts = queried.flatMap((el) => Array.from(el.querySelectorAll('[data-lift]')));
      elements = childLifts.length > 0 ? childLifts : queried;
    } catch {
      elements = Array.from(document.querySelectorAll('[data-lift]'));
    }
  } else if (selector?.current) {
    const el = selector.current;
    if (el.hasAttribute?.('data-lift')) {
      elements = [el];
    } else {
      elements = Array.from(el.querySelectorAll?.('[data-lift]') ?? []);
    }
  } else if (selector instanceof HTMLElement) {
    if (selector.hasAttribute('data-lift')) {
      elements = [selector];
    } else {
      elements = Array.from(selector.querySelectorAll('[data-lift]'));
    }
  } else if (selector instanceof Document) {
    elements = Array.from(selector.querySelectorAll('[data-lift]'));
  }

  const cleanups = [];
  elements.forEach((el) => {
    if (!el || el.__lift) return;
    el.__lift = true;

    const onEnter = () => {
      if (prefersReducedMotion.matches) return;
      gsap.to(el, { y: yOffset, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
    };

    const onLeave = () => {
      gsap.to(el, { y: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
    };

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);

    cleanups.push(() => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
      delete el.__lift;
    });
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}

/**
 * 5) Gelatinous elastic sliding pill effect
 * Authentic implementation matching frontend/src/main.ts lines 2495-2530
 */
export function slidePill(pillEl, trackEl, activeItemEl, options = true, maybeRadius = 999) {
  const pill = pillEl?.current ?? pillEl;
  const track = trackEl?.current ?? trackEl;
  const active = activeItemEl?.current ?? activeItemEl;

  if (!pill) return null;

  const animate = typeof options === 'boolean' ? options : (options?.animate ?? true);
  const radius =
    typeof options === 'object' && options?.radius !== undefined
      ? options.radius
      : maybeRadius;

  if (!active || !active.offsetWidth) {
    gsap.set(pill, { opacity: 0 });
    return null;
  }

  const trackW = track?.scrollWidth || track?.offsetWidth || (active.offsetLeft + active.offsetWidth);
  const trackH = track?.scrollHeight || track?.offsetHeight || (active.offsetTop + active.offsetHeight);

  const target = {
    l: active.offsetLeft,
    r: Math.max(0, trackW - (active.offsetLeft + active.offsetWidth)),
    t: active.offsetTop,
    b: Math.max(0, trackH - (active.offsetTop + active.offsetHeight)),
  };

  const clip = (s) => `inset(${s.t}px ${s.r}px ${s.b}px ${s.l}px round ${radius}px)`;
  const stateHolder = pill;
  const prev = stateHolder.__e;
  stateHolder.__e = target;

  if (
    !animate ||
    prefersReducedMotion.matches ||
    !prev ||
    Number(gsap.getProperty(pill, 'opacity')) === 0
  ) {
    if (stateHolder.__st) gsap.killTweensOf(stateHolder.__st);
    stateHolder.__st = { ...target };
    gsap.set(pill, { clipPath: clip(target), opacity: 1 });
    return null;
  }

  const current = stateHolder.__st ?? { ...prev };
  stateHolder.__st = current;
  gsap.killTweensOf(current);

  const isVertical = Math.abs(target.t - prev.t) > Math.abs(target.l - prev.l);
  const isForward = isVertical ? target.t > prev.t : target.l > prev.l;
  const [leading, trailing] = isVertical
    ? (isForward ? ['b', 't'] : ['t', 'b'])
    : (isForward ? ['r', 'l'] : ['l', 'r']);
  const cross = isVertical ? ['l', 'r'] : ['t', 'b'];

  const onUpdate = () => gsap.set(pill, { clipPath: clip(current) });

  const t1 = gsap.to(current, {
    [leading]: target[leading],
    duration: 0.36,
    ease: 'power3.out',
    onUpdate,
  });

  const t2 = gsap.to(current, {
    [trailing]: target[trailing],
    duration: 0.55,
    ease: 'power3.inOut',
    onUpdate,
  });

  const t3 = gsap.to(current, {
    [cross[0]]: target[cross[0]],
    [cross[1]]: target[cross[1]],
    duration: 0.45,
    ease: 'power3.inOut',
    onUpdate,
  });

  return [t1, t2, t3];
}

/**
 * Escapes HTML entities for safe splitting
 */
function escapeHtml(str) {
  return String(str).replace(
    /[&<>"']/g,
    (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s]
  );
}

/**
 * Splits text inside an element into word and character spans
 * Matches frontend/src/main.ts lines 34-67
 */
export function splitText(element) {
  const el = element?.current ?? element;
  if (!el) return [];
  const text =
    el.dataset.text ??
    el.innerHTML
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '');
  if (el.dataset.split === text) {
    return Array.from(el.querySelectorAll('.ch'));
  }
  const clean = text.replace(/&amp;/g, '&').trim();
  el.setAttribute('aria-label', clean.replace(/\n/g, ' '));
  el.innerHTML = clean
    .split('\n')
    .map((line) =>
      line
        .trim()
        .split(' ')
        .map(
          (word) =>
            `<span class="word" aria-hidden="true">${[...word]
              .map((ch) => `<span class="ch">${escapeHtml(ch)}</span>`)
              .join('')}</span>`
        )
        .join(' ')
    )
    .join('<br>');
  el.dataset.split = text;
  return Array.from(el.querySelectorAll('.ch'));
}

/**
 * 6) Animate title with word and letter split stagger
 * Matches frontend/src/main.ts lines 68-84
 */
export function animateSplitTitle(titleEl, delay = 0) {
  const el = titleEl?.current ?? titleEl;
  if (!el) return gsap.timeline();
  const chars = splitText(el);
  if (!chars.length || prefersReducedMotion.matches) {
    return gsap.set(chars, { yPercent: 0, rotation: 0, opacity: 1 });
  }
  return gsap.fromTo(
    chars,
    { yPercent: 115, rotation: 6 },
    {
      yPercent: 0,
      rotation: 0,
      duration: motionDuration(0.85),
      ease: 'power4.out',
      stagger: motionDuration(0.022),
      delay: motionDuration(delay),
      clearProps: 'transform',
    }
  );
}

export { gsap, Flip };
