import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useLocation } from 'react-router-dom';

/**
 * Coordinates one Lenis smooth-scroll instance with GSAP's ticker and ScrollTrigger.
 * Defers loading Lenis + GSAP until after first paint so FCP/LCP/TBT stay unblocked.
 */
export function LenisScrollProvider({ children }) {
  const prefersReduced = useReducedMotion();
  const lenisRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  useEffect(() => {
    if (prefersReduced || isAdminRoute) {
      window.scrollTo(0, 0);
      scrollTriggerRef.current?.refresh();
      return;
    }

    let cancelled = false;
    let cleanupFns = [];

    const setupSmoothScroll = async () => {
      try {
        const [{ default: Lenis }, { default: gsap }, { ScrollTrigger }] = await Promise.all([
          import('lenis'),
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        if (cancelled) return;

        gsap.registerPlugin(ScrollTrigger);
        scrollTriggerRef.current = ScrollTrigger;

        const lenis = new Lenis({
          duration: 1.05,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          touchMultiplier: 1.4,
        });
        lenisRef.current = lenis;

        lenis.on('scroll', ScrollTrigger.update);

        const tick = (time) => {
          lenis.raf(time * 1000);
        };
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        cleanupFns.push(() => {
          gsap.ticker.remove(tick);
          lenis.destroy();
          lenisRef.current = null;
        });
      } catch {
        // Fallback to native smooth scroll cleanly if dynamic import fails
      }
    };

    const scheduleId =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(setupSmoothScroll, { timeout: 600 })
        : window.setTimeout(setupSmoothScroll, 250);

    return () => {
      cancelled = true;
      if (typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(scheduleId);
      } else {
        window.clearTimeout(scheduleId);
      }
      cleanupFns.forEach((fn) => fn());
    };
  }, [prefersReduced, isAdminRoute]);

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
    const timer = setTimeout(() => {
      scrollTriggerRef.current?.refresh();
    }, 120);
    return () => clearTimeout(timer);
  }, [pathname]);

  return children;
}

/**
 * Fixed top scroll-progress indicator ribbon (Crimson -> Gold).
 */
export function ScrollProgressBar() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-[74px] inset-x-0 z-40 h-[3px] bg-gradient-to-r from-[#FFD400] via-[#FF6B00] to-[#E61626]"
    />
  );
}

/**
 * Magnetic 2D interactive button / link wrapper with crisp spring return.
 */
export function MagneticButton({
  children,
  className = '',
  strength = 0.22,
  as = 'button',
  ...props
}) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setOffset({
      x: (e.clientX - cx) * strength,
      y: (e.clientY - cy) * strength,
    });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const MotionComp = motion[as] || motion.button;

  return (
    <MotionComp
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={prefersReduced ? undefined : { x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 320, damping: 24, mass: 0.5 }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      className={className}
      {...props}
    >
      {children}
    </MotionComp>
  );
}

/**
 * Interactive 2D hover surface with subtle lift and border glow (zero 3D tilt).
 */
export function InteractiveCard({ children, className = '' }) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      whileHover={prefersReduced ? undefined : { y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Purposeful line-by-line typography reveal for hero display headings.
 */
export function StaggeredLines({ lines, className = '', lineClassName = '', delay = 0 }) {
  const prefersReduced = useReducedMotion();

  return (
    <span className={`block ${className}`}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-1">
          <motion.span
            className={`block ${lineClassName}`}
            initial={prefersReduced ? false : { y: '105%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 0.68,
              delay: delay + i * 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/**
 * Versatile scroll-triggered reveal supporting direction, scale, and clip-path mask wipes.
 */
export function RevealBlock({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  duration = 0.55,
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const variants = {
    up: { initial: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0 } },
    down: { initial: { opacity: 0, y: -24 }, visible: { opacity: 1, y: 0 } },
    left: { initial: { opacity: 0, x: -32 }, visible: { opacity: 1, x: 0 } },
    right: { initial: { opacity: 0, x: 32 }, visible: { opacity: 1, x: 0 } },
    scale: { initial: { opacity: 0, scale: 0.95 }, visible: { opacity: 1, scale: 1 } },
    clip: {
      initial: { opacity: 0, clipPath: 'inset(0 0 18% 0 round 16px)' },
      visible: { opacity: 1, clipPath: 'inset(0 0 0% 0 round 16px)' },
    },
  };

  const chosen = variants[direction] || variants.up;

  return (
    <motion.div
      initial={chosen.initial}
      whileInView={chosen.visible}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-triggered staggered container & item for grids/lists where every item animates sequentially on scroll.
 */
export function ScrollStaggerGrid({ children, className = '', stagger = 0.08 }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollStaggerItem({ children, className = '' }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 26, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth 2D vertical scroll parallax wrapper for architectural highlights or ribbons.
 */
export function ScrollParallax({ children, className = '', offset = 28 }) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
}
