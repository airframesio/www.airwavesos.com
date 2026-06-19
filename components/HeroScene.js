import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/useFx';

// Deterministic PRNG so star positions match between server and client render.
function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const rand = lcg(20260611);
const STARS = Array.from({ length: 64 }, () => ({
  x: +(rand() * 1440).toFixed(1),
  y: +(rand() * 300).toFixed(1),
  r: +(0.5 + rand() * 1.1).toFixed(2),
  o: +(0.25 + rand() * 0.6).toFixed(2),
  d: +(rand() * 6).toFixed(2),
}));

function Lattice({ x, top, base, w = 9, beacon = 3 }) {
  // Tapered lattice mast with zig-zag bracing and guy wires.
  const braces = [];
  const steps = Math.max(3, Math.floor((base - top) / 30));
  for (let i = 0; i < steps; i++) {
    const t0 = top + ((base - top) * i) / steps;
    const t1 = top + ((base - top) * (i + 1)) / steps;
    const w0 = 1.5 + ((w - 1.5) * i) / steps;
    const w1 = 1.5 + ((w - 1.5) * (i + 1)) / steps;
    braces.push(
      `M${x - w0},${t0} L${x + w1},${t1}`,
      `M${x + w0},${t0} L${x - w1},${t1}`
    );
  }
  return (
    <g className="mast">
      <path
        d={`M${x - 1.5},${top} L${x - w},${base} M${x + 1.5},${top} L${x + w},${base} ${braces.join(' ')}`}
        fill="none"
      />
      <line className="guy" x1={x} y1={top + (base - top) * 0.18} x2={x - (base - top) * 0.42} y2={base} />
      <line className="guy" x1={x} y1={top + (base - top) * 0.18} x2={x + (base - top) * 0.42} y2={base} />
      <circle className="beacon" cx={x} cy={top - 3} r={beacon} />
    </g>
  );
}

function Dish({ x, y, s = 1 }) {
  return (
    <g className="dish" transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-7,0 L-10,26 L14,26 L10,0 Z" />
      <g transform="rotate(-38)">
        <path d="M-30,0 A30,30 0 0,1 30,0 L26,6 A26,26 0 0,0 -26,6 Z" transform="rotate(180)" />
        <line className="feed" x1="0" y1="0" x2="0" y2="-20" />
        <circle cx="0" cy="-21" r="2.4" />
      </g>
    </g>
  );
}

/**
 * Layered night "listening station" scene. Each layer translates at a
 * different rate against page scroll (depth) and drifts horizontally with
 * the pointer. Pure SVG silhouettes — crisp at any resolution.
 */
export default function HeroScene() {
  const rootRef = useRef(null);
  const layersRef = useRef([]);
  layersRef.current = [];
  const reg = (f, dx) => (el) => {
    if (el) layersRef.current.push({ el, f, dx });
  };

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = rootRef.current;
    let raf = 0;
    let running = true;
    let tx = 0;
    let cx = 0;
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
    };
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (!coarse) window.addEventListener('pointermove', onMove, { passive: true });

    const tick = () => {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      cx += (tx - cx) * 0.045;
      const sy = Math.min(window.scrollY, window.innerHeight * 1.2);
      for (const l of layersRef.current) {
        l.el.style.transform = `translate3d(${(cx * l.dx).toFixed(2)}px, ${(sy * l.f).toFixed(2)}px, 0)`;
      }
      if (root) root.style.setProperty('--scene-fade', String(Math.max(0, 1 - sy / (window.innerHeight * 0.9))));
    };
    raf = requestAnimationFrame(tick);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div className="scene" ref={rootRef} aria-hidden="true">
      {/* stars */}
      <div className="scene__layer" ref={reg(0.55, -6)}>
        <svg viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice">
          {STARS.map((s, i) => (
            <circle
              key={i}
              className="star"
              cx={s.x}
              cy={s.y}
              r={s.r}
              style={{ '--o': s.o, '--tw': `${s.d}s` }}
            />
          ))}
        </svg>
      </div>

      {/* horizon glow */}
      <div className="scene__layer scene__glow" ref={reg(0.5, -10)} />

      {/* aircraft + contrail */}
      <div className="scene__layer scene__sky" ref={reg(0.42, -14)}>
        <div className="plane">
          <svg width="240" height="44" viewBox="0 0 240 44">
            <defs>
              <linearGradient id="trail" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="currentColor" stopOpacity="0" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0.34" />
              </linearGradient>
            </defs>
            <rect x="0" y="20.4" width="186" height="1.4" fill="url(#trail)" />
            <g className="plane__body" transform="translate(188 6)">
              <path d="M2 15.5 L11 13.2 L30 12.4 L36.6 6.4 L39 6.4 L36 12.4 L45 12.6 L50 14.6 L45 16.4 L12 17.6 Z" />
              <path d="M9 13.4 L4.6 5.4 L8 5.4 L14.4 13 Z" />
              <path d="M24 13 L17 21.6 L21 22 L30 13.6 Z" />
              <circle className="strobe" cx="50" cy="14.6" r="1.6" />
            </g>
          </svg>
        </div>
      </div>

      {/* far ridge */}
      <div className="scene__layer" ref={reg(0.34, -18)}>
        <svg viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" className="l-far">
          <path d="M0,520 L0,332 Q180,302 330,320 Q480,338 640,304 Q820,288 980,312 Q1180,338 1440,298 L1440,520 Z" />
          <g className="mast mast--far">
            <line x1="980" y1="312" x2="980" y2="208" />
            <circle className="beacon" cx="980" cy="205" r="2" />
          </g>
        </svg>
      </div>

      {/* mid ridge: dish + masts */}
      <div className="scene__layer" ref={reg(0.22, -26)}>
        <svg viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" className="l-mid">
          <path d="M0,520 L0,386 Q200,354 380,376 Q560,396 760,364 Q980,334 1160,366 Q1300,386 1440,358 L1440,520 Z" />
          <Lattice x={420} top={138} base={376} w={11} />
          <Lattice x={764} top={232} base={364} w={7} beacon={2.4} />
          <Dish x={1084} y={332} s={1.15} />
        </svg>
      </div>

      {/* near hill: hero mast + shack + signal rings */}
      <div className="scene__layer" ref={reg(0.08, -38)}>
        <svg viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" className="l-near">
          <path d="M0,520 L0,444 Q240,412 480,434 Q760,458 1040,430 Q1260,410 1440,432 L1440,520 Z" />
          <g className="shack">
            <path d="M150,444 L150,420 L222,420 L222,444 Z" />
            <path d="M146,421 L186,406 L226,421 Z" />
            <rect className="window" x="200" y="427" width="9" height="9" />
          </g>
          <Lattice x={1238} top={84} base={436} w={16} beacon={4} />
          <g className="rings">
            <circle cx="1238" cy="80" r="26" />
            <circle cx="1238" cy="80" r="26" style={{ animationDelay: '1.3s' }} />
            <circle cx="1238" cy="80" r="26" style={{ animationDelay: '2.6s' }} />
          </g>
        </svg>
      </div>
    </div>
  );
}
