import { useEffect, useRef, useState } from 'react';

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Scroll-reveal: observes every [data-reveal] element on the page and adds
 * .is-in when it enters the viewport. Stagger via inline `--d` custom prop.
 */
export function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-reveal]'));
    // Inline styles (not a class): React re-renders rewrite className on
    // stateful elements (e.g. signal rows on retune), which would strip a
    // reveal class and re-hide the element. Inline styles survive.
    const show = (el) => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    };
    if (prefersReducedMotion()) {
      els.forEach(show);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            show(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/**
 * Scroll parallax: elements with [data-px="<strength>"] translate vertically
 * proportional to the progress of their [data-px-scope] ancestor through the
 * viewport. Strength is in px at full travel; negative moves opposite.
 */
export function useParallax() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const els = Array.from(document.querySelectorAll('[data-px]'));
    if (!els.length) return;
    const items = els.map((el) => ({
      el,
      scope: el.closest('[data-px-scope]') || el.parentElement,
      strength: parseFloat(el.dataset.px) || 0,
    }));
    let raf = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      for (const it of items) {
        const r = it.scope.getBoundingClientRect();
        // progress: -1 when scope bottom hits viewport top is far,
        // 0 when scope center == viewport center, 1 opposite extreme
        const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
        const clamped = Math.max(-1, Math.min(1, p));
        it.el.style.transform = `translate3d(0, ${(-clamped * it.strength).toFixed(2)}px, 0)`;
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
}

/**
 * Maps overall page scroll progress onto the VHF airband (118.000–136.975 MHz)
 * in 25 kHz channel steps — the nav "tuner" readout.
 */
export function useScrollFrequency() {
  const [freq, setFreq] = useState('118.000');
  useEffect(() => {
    let raf = 0;
    let ticking = false;
    const update = () => {
      ticking = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const raw = 118.0 + p * (136.975 - 118.0);
      const snapped = Math.round(raw / 0.025) * 0.025;
      setFreq(snapped.toFixed(3));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
  return freq;
}

/** Live UTC clock, "HH:MM:SSZ". */
export function useUtcClock() {
  const [now, setNow] = useState('--:--:--Z');
  useEffect(() => {
    const fmt = () => {
      const d = new Date();
      const p = (n) => String(n).padStart(2, '0');
      setNow(`${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}Z`);
    };
    fmt();
    const id = setInterval(fmt, 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/**
 * Theme state. _document.js resolves the initial value pre-paint
 * (stored choice, else system). Toggling stores an explicit override;
 * system changes are followed only while no override is stored.
 */
export function useTheme() {
  const [theme, setTheme] = useState(null);
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || 'dark');
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onSystem = (e) => {
      let stored = null;
      try {
        stored = localStorage.getItem('aw-theme');
      } catch {}
      if (stored !== 'light' && stored !== 'dark') {
        const t = e.matches ? 'light' : 'dark';
        document.documentElement.dataset.theme = t;
        setTheme(t);
      }
    };
    mq.addEventListener('change', onSystem);
    return () => mq.removeEventListener('change', onSystem);
  }, []);

  useEffect(() => {
    if (!theme) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f4f0e6' : '#070a10');
  }, [theme]);

  const toggle = () => {
    const t = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem('aw-theme', t);
    } catch {}
    setTheme(t);
  };
  return [theme, toggle];
}

/** Lerped pointer offset (-1..1) for subtle hero pointer-parallax. */
export function usePointerDrift(ref) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const node = ref.current;
    if (!node) return;
    let tx = 0;
    let cx = 0;
    let raf = 0;
    let running = true;
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
    };
    const tick = () => {
      if (!running) return;
      cx += (tx - cx) * 0.04;
      node.style.setProperty('--drift', cx.toFixed(4));
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [ref]);
}
