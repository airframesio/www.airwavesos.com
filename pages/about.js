import Head from 'next/head';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import { useReveal, useParallax } from '../lib/useFx';
import { openEarlyAccess } from '../lib/earlyAccess';
import { event } from '../lib/gtag';

export default function About() {
  useReveal();
  useParallax();
  const ga = (action, category, label) => () => event({ action, category, label, value: 1 });

  return (
    <>
      <Head>
        <title>About — Airwaves OS</title>
        <meta
          name="description"
          content="Learn about Airwaves OS, its mission, and the vision for radio software that just works."
        />
        <link rel="icon" href="/airwaves.png" />
      </Head>

      <SiteNav />

      <main className="about">
        <header className="about__hero container" data-px-scope>
          <p className="section__ch mono" data-reveal>// about the project</p>
          <h1 className="about__title" data-reveal style={{ '--d': '80ms' }}>
            Radio software that <em>just works</em>
          </h1>
          <p className="about__lede" data-reveal style={{ '--d': '160ms' }}>
            The world of signal decoding has long been fragmented — dozens of brilliant,
            specialized tools, each needing technical knowledge to set up. Airwaves OS
            unifies them under a single, friendly platform.
          </p>
        </header>

        <div className="container about__body">
          <section className="prose" data-reveal>
            <h2><span className="mono">01</span> Our mission</h2>
            <p>
              Airwaves OS was created with a simple but powerful mission: build radio software
              that just works. We&apos;re committed to making radio technology accessible to
              everyone, regardless of technical expertise.
            </p>
            <p>
              Initially developed by the team behind{' '}
              <a href="https://airframes.io" target="_blank" rel="noopener noreferrer">Airframes</a>,
              the platform has evolved with a broader vision — to serve all radio-related
              interests with the same reliability and ease of use.
            </p>
          </section>

          <section className="prose" data-reveal>
            <h2><span className="mono">02</span> Beyond aviation &amp; maritime</h2>
            <p>
              Our initial focus is aviation and maritime signals — ACARS, VDL, HFDL, SATCOM,
              AIS — but the vision extends much further:
            </p>
            <ul>
              <li>Amateur (ham) radio</li>
              <li>Meteorological data</li>
              <li>Satellite communications</li>
              <li>Terrestrial broadcasting</li>
              <li>Emergency services monitoring</li>
              <li>Scientific research</li>
            </ul>
          </section>

          <section className="prose" data-reveal>
            <h2><span className="mono">03</span> Design philosophy</h2>
            <ul>
              <li><strong>Simplicity</strong> — easy to install, configure and use</li>
              <li><strong>Reliability</strong> — stable operation on varied hardware</li>
              <li><strong>Accessibility</strong> — designed for all technical levels</li>
              <li><strong>Transparency</strong> — open architecture, clear communication</li>
              <li><strong>Community-driven</strong> — built with and for radio enthusiasts</li>
              <li>
                <strong>Open source</strong> — developed in the open and licensed under{' '}
                <a href="https://www.gnu.org/licenses/gpl-3.0.html" target="_blank" rel="noopener noreferrer">GPLv3</a>
                {' '}(license still being finalized)
              </li>
            </ul>
          </section>

          <section className="prose" data-reveal>
            <h2><span className="mono">04</span> Open to all</h2>
            <p>
              Although Airframes is the initial creator and primary sponsor, Airwaves OS is
              committed to an open ecosystem: it supports multiple data aggregators —{' '}
              <a href="https://airframes.io" target="_blank" rel="noopener noreferrer">Airframes</a>,{' '}
              <a href="https://airplanes.live" target="_blank" rel="noopener noreferrer">Airplanes.Live</a>,{' '}
              <a href="https://plane.watch" target="_blank" rel="noopener noreferrer">Plane.Watch</a>,{' '}
              <a href="https://flightaware.com" target="_blank" rel="noopener noreferrer">FlightAware</a>,{' '}
              <a href="https://www.adsbexchange.com" target="_blank" rel="noopener noreferrer">ADS-B Exchange</a>,{' '}
              <a href="https://www.flightradar24.com" target="_blank" rel="noopener noreferrer">FlightRadar24</a>{' '}
              and more — so you choose where your data flows.
            </p>
            <p>
              Airwaves OS is more than software — it&apos;s a community of radio enthusiasts,
              researchers and curious minds. Join us.
            </p>
            <div className="hero__cta">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => openEarlyAccess('about_page')}
              >
                Get early access <span className="btn__arrow">→</span>
              </button>
              <a
                className="btn btn--ghost"
                href="https://github.com/airframesio"
                target="_blank"
                rel="noopener noreferrer"
                onClick={ga('github_click', 'outbound_link', 'about_page')}
              >
                GitHub ↗
              </a>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
