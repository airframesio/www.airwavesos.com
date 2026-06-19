import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useScrollFrequency, useUtcClock, useTheme } from '../lib/useFx';
import { openEarlyAccess } from '../lib/earlyAccess';
import { event } from '../lib/gtag';

const LINKS = [
  ['#signals', 'Signals'],
  ['#toolkit', 'Toolkit'],
  ['#network', 'Network'],
  ['#hardware', 'Hardware'],
  ['/about', 'About'],
];

const SPY_IDS = ['signals', 'toolkit', 'network', 'hardware'];

function ThemeIcon() {
  return (
    <>
      <svg className="icon-moon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
      <svg className="icon-sun" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    </>
  );
}

export default function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const freq = useScrollFrequency();
  const utc = useUtcClock();
  const [theme, toggleTheme] = useTheme();
  const router = useRouter();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scrollspy: highlight the nav link of the section under the readline.
  useEffect(() => {
    if (router.pathname !== '/') return;
    let raf = 0;
    let ticking = false;
    const update = () => {
      ticking = false;
      let current = '';
      for (const id of SPY_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= 180 && r.bottom >= 180) {
          current = id;
          break;
        }
      }
      setActive(current);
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
  }, [router.pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  const onHome = router.pathname === '/';
  // Section links are in-page anchors on the homepage, but must route back to
  // the homepage (with the hash) when viewed from any other route.
  const sectionHref = (hash) => (onHome ? hash : `/${hash}`);

  const isActive = (href) =>
    href === `#${active}` || (href === '/about' && router.pathname === '/about');

  const nav = (label) => {
    setOpen(false);
    event({ action: 'nav_click', category: 'navigation', label, value: 1 });
  };

  const onTheme = () => {
    toggleTheme();
    event({
      action: 'theme_toggle',
      category: 'engagement',
      label: theme === 'light' ? 'dark' : 'light',
      value: 1,
    });
  };

  return (
    <>
      <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
        <Link href="/" className="nav__brand" onClick={() => nav('home')}>
          <Image src="/airwaves.png" alt="" width={26} height={26} priority />
          <span>Airwaves&nbsp;OS</span>
        </Link>

        <nav className="nav__links" aria-label="Primary">
          {LINKS.map(([href, label]) =>
            href.startsWith('#') && onHome ? (
              <a
                key={href}
                href={href}
                className={isActive(href) ? 'is-active' : undefined}
                onClick={() => nav(label.toLowerCase())}
              >
                {label}
              </a>
            ) : (
              <Link
                key={href}
                href={href.startsWith('#') ? sectionHref(href) : href}
                className={isActive(href) ? 'is-active' : undefined}
                onClick={() => nav(label.toLowerCase())}
              >
                {label}
              </Link>
            )
          )}
        </nav>

        <div className="nav__meta">
          <span className="nav__utc" suppressHydrationWarning>{utc}</span>
          <span className="nav__tuner" title="You are tuning the VHF airband">
            <span className="nav__tunerDot" />
            <span suppressHydrationWarning>{freq}</span>&nbsp;MHz
          </span>
          <button
            type="button"
            className="nav__theme"
            onClick={onTheme}
            aria-label="Toggle light/dark theme"
            title="Day / night watch"
          >
            <ThemeIcon />
          </button>
          <button
            type="button"
            className="btn btn--small"
            onClick={() => openEarlyAccess('nav')}
          >
            Early access
          </button>
        </div>

        <button
          className={`nav__burger ${open ? 'is-open' : ''}`}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
      </header>

      <div className={`menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="menu__inner">
          <p className="menu__eyebrow mono">// channel select</p>
          {LINKS.map(([href, label], i) =>
            href.startsWith('#') && onHome ? (
              <a
                key={href}
                href={href}
                className="menu__link"
                style={{ '--d': `${i * 60}ms` }}
                onClick={() => nav(label.toLowerCase())}
              >
                <span className="mono">0{i + 1}</span>
                {label}
              </a>
            ) : (
              <Link
                key={href}
                href={href.startsWith('#') ? sectionHref(href) : href}
                className="menu__link"
                style={{ '--d': `${i * 60}ms` }}
                onClick={() => nav(label.toLowerCase())}
              >
                <span className="mono">0{i + 1}</span>
                {label}
              </Link>
            )
          )}
          <div className="menu__foot mono">
            <span suppressHydrationWarning>{utc}</span>
            <button type="button" className="menu__theme" onClick={onTheme}>
              day / night
            </button>
            <span>
              <span suppressHydrationWarning>{freq}</span> MHz
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
