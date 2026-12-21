import Head from 'next/head';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import Ticker from '../components/Ticker';
import { useReveal, useParallax } from '../lib/useFx';
import { openEarlyAccess } from '../lib/earlyAccess';
import { event } from '../lib/gtag';

const HeroScene = dynamic(() => import('../components/HeroScene'), { ssr: false });
const Waterfall = dynamic(() => import('../components/Waterfall'), { ssr: false });

const SIGNALS = [
  {
    id: 'acars',
    name: 'ACARS',
    freq: '131.550',
    unit: 'MHz',
    band: 'VHF',
    desc: 'Aircraft Communications Addressing & Reporting System — clearances, OOOI events, weather requests and company telex, in plain VHF.',
  },
  {
    id: 'vdl2',
    name: 'VDL Mode 2',
    freq: '136.975',
    unit: 'MHz',
    band: 'VHF',
    desc: 'The digital successor to ACARS. Faster, denser, and carrying CPDLC — the text channel between pilots and controllers.',
  },
  {
    id: 'hfdl',
    name: 'HFDL',
    freq: '8.927',
    unit: 'MHz',
    band: 'HF',
    desc: 'Shortwave datalink that bounces off the ionosphere — position reports from aircraft crossing oceans and poles, received from your backyard.',
  },
  {
    id: 'adsb',
    name: 'ADS-B',
    freq: '1090.000',
    unit: 'MHz',
    band: '1090ES',
    desc: 'Extended squitter from every transponder overhead — position, velocity and identity, broadcast many times a second and mapped live.',
  },
  {
    id: 'inmarsat',
    name: 'SATCOM / Inmarsat',
    freq: '1545.100',
    unit: 'MHz',
    band: 'L + C BAND',
    desc: 'Aero ACARS, CPDLC and ADS-C position reports relayed through Inmarsat — L-band down to you, C-band feeder links across the oceans.',
  },
  {
    id: 'iridium',
    name: 'SATCOM / Iridium',
    freq: '1626.104',
    unit: 'MHz',
    band: 'L-BAND',
    desc: 'Burst decoding from the 66-satellite constellation overhead — pagers, ring alerts and short-burst data from anywhere on Earth.',
  },
  {
    id: 'ais',
    name: 'AIS',
    freq: '162.025',
    unit: 'MHz',
    band: 'VHF MARINE',
    desc: 'Every large vessel at sea, broadcasting identity, position, heading and speed twice a second. The ocean has a heartbeat.',
  },
];

const APPS = [
  {
    name: 'xng',
    desc: 'Airframes’ next-generation multi-mode decoder client, written in Rust — ACARS, VDL, HFDL, satcom and AIS in one binary.',
    github: 'https://github.com/airframesio/xng',
    tags: ['rust', 'multi-mode', 'feeding'],
  },
  {
    name: 'acarsdec',
    desc: 'Fast, lightweight ACARS decoder for RTL-SDR and other radios.',
    github: 'https://github.com/TLeconte/acarsdec',
    tags: ['multi-channel', 'low-power', 'net output'],
  },
  {
    name: 'acarshub',
    desc: 'Multi-source ACARS collector and forwarder with a live web dashboard.',
    github: 'https://github.com/sdr-enthusiasts/docker-acarshub',
    tags: ['dashboard', 'visualization', 'multi-decoder'],
  },
  {
    name: 'vdlm2dec',
    desc: 'Decoder for VDL Mode 2 messages, widely used in aviation.',
    github: 'https://github.com/TLeconte/vdlm2dec',
    tags: ['fast DSP', 'multi-channel', 'networking'],
  },
  {
    name: 'dumpvdl2',
    desc: 'High-performance VDL-2 decoder with deep message analysis.',
    github: 'https://github.com/szpajder/dumpvdl2',
    tags: ['advanced DSP', 'analysis', 'logging'],
  },
  {
    name: 'hfdlobserver',
    desc: 'Monitor and decode HFDL traffic from around the world.',
    github: 'https://github.com/hfdl-observer/hfdlobserver888',
    tags: ['multi-band', 'global HF', 'propagation'],
  },
  {
    name: 'iridium-toolkit',
    desc: 'Toolkit for analyzing Iridium satellite signals.',
    github: 'https://github.com/muccc/iridium-toolkit',
    tags: ['satellite', 'constellation', 'analysis'],
  },
  {
    name: 'satdump',
    desc: 'Powerful satellite signal processing and image decoding.',
    github: 'https://www.satdump.org',
    tags: ['multi-sat', 'imagery', 'weather'],
  },
  {
    name: 'JAERO',
    desc: 'Decodes Aero ACARS relayed over Inmarsat satellites.',
    github: 'https://github.com/jontio/JAERO',
    tags: ['satcom', 'live tracking', 'visualization'],
  },
  {
    name: 'readsb',
    desc: 'The ADS-B decoder swiss-army knife behind most 1090 MHz feeders and live maps.',
    github: 'https://github.com/wiedehopf/readsb',
    tags: ['ads-b', '1090ES', 'feeders'],
  },
  {
    name: 'rtl_airband',
    desc: 'Multichannel AM/NFM demodulator for VHF airband — live ATC voice alongside your data decoders.',
    github: 'https://github.com/charlie-foxtrot/RTLSDR-Airband',
    tags: ['voice', 'multichannel', 'streaming'],
  },
  {
    name: 'AIS-catcher',
    desc: 'AIS receiver decoding ship positions and messages.',
    github: 'https://aiscatcher.org/howto',
    tags: ['maritime', 'geospatial', 'tracking'],
  },
];

const PLATFORMS = [
  {
    n: '01',
    name: 'Raspberry Pi',
    desc: 'Write the Rpi4b image to a microSD card, plug in your SDR and power on.',
    tags: ['Pi 3 / 4 / 5', 'optimized', 'headless'],
  },
  {
    n: '02',
    name: 'Single-board computers',
    desc: 'Broad SBC support beyond the Pi — pick the board you already own and put it on the roof.',
    tags: ['wide hardware support', 'flexible deploys', 'per-arch builds'],
  },
  {
    n: '03',
    name: 'Laptops & desktops',
    desc: 'A full desktop experience for portable DXpeditions or a permanent listening post by the window.',
    tags: ['portable', 'high performance', 'full desktop'],
  },
];

function ArcMap() {
  // Abstract station-network diagram: ground station fanning great-circle
  // arcs to remote nodes, dashes flowing along each arc.
  const nodes = [
    [120, 70], [310, 38], [520, 96], [700, 30], [880, 80], [1060, 44], [1240, 92],
  ];
  return (
    <svg className="arcmap" viewBox="0 0 1360 360" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g className="arcmap__grid">
        {Array.from({ length: 13 }, (_, i) => (
          <line key={i} x1={40 + i * 110} y1="0" x2={40 + i * 110} y2="360" />
        ))}
        {Array.from({ length: 5 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={36 + i * 72} x2="1360" y2={36 + i * 72} />
        ))}
      </g>
      {nodes.map(([x, y], i) => (
        <g key={i}>
          <path
            className="arcmap__arc"
            style={{ '--ad': `${i * 0.7}s` }}
            d={`M680,330 Q${(680 + x) / 2},${y - 70} ${x},${y}`}
          />
          <circle className="arcmap__node" cx={x} cy={y} r="4" style={{ '--ad': `${i * 0.7}s` }} />
        </g>
      ))}
      <g className="arcmap__station">
        <circle cx="680" cy="330" r="7" />
        <circle className="arcmap__pulse" cx="680" cy="330" r="7" />
        <circle className="arcmap__pulse" cx="680" cy="330" r="7" style={{ animationDelay: '1.4s' }} />
      </g>
    </svg>
  );
}

export default function Home() {
  useReveal();
  useParallax();
  const [tuned, setTuned] = useState(0); // index into SIGNALS driving the panel
  const [seed, setSeed] = useState(1);

  const tune = (i) => {
    if (i !== tuned) {
      setTuned(i);
      setSeed((s) => s + 1);
    }
  };

  const ga = (action, category, label) => () => event({ action, category, label, value: 1 });
  const sig = SIGNALS[tuned];

  return (
    <>
      <Head>
        <title>Airwaves OS — The sky is talking. Start listening.</title>
        <meta
          name="description"
          content="Airwaves OS turns a Raspberry Pi and a software-defined radio into a complete aviation and maritime listening station. Decode ACARS, VDL-2, HFDL, SATCOM, Iridium and AIS out of the box."
        />
        <meta property="og:title" content="Airwaves OS — The sky is talking." />
        <meta
          property="og:description"
          content="An operating system for the airwaves. Flash it, plug in an SDR, and decode the conversations of aircraft and ships."
        />
        <meta property="og:image" content="/airwaves-og.png" />
      </Head>

      <SiteNav />

      <main id="top">
        {/* ============ HERO ============ */}
        <section className="hero" data-px-scope>
          <HeroScene />
          <div className="hero__inner container">
            <p className="hero__chip mono">
              <span className="dot dot--live" /> signal acquired · an open-source operating system for the airwaves
            </p>
            <h1 className="hero__title">
              <span className="hero__line"><span>The sky</span></span>
              <span className="hero__line"><span>is talking<em className="amp">.</em></span></span>
              <span className="hero__line hero__line--serif"><span>start listening.</span></span>
            </h1>
            <p className="hero__sub">
              Airwaves OS turns a Raspberry&nbsp;Pi and a software-defined radio into a complete
              aviation &amp; maritime listening station. Flash it, plug in, and decode
              ACARS, VDL-2, HFDL, ADS-B, satellite and ship traffic — out of the box.
            </p>
            <div className="hero__cta">
              <a
                className="btn btn--primary"
                href="https://flasher.airwavesos.com/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={ga('flasher_click', 'outbound_link', 'hero')}
              >
                Airwaves Flasher <span className="btn__arrow" aria-hidden="true">↗</span>
              </a>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => openEarlyAccess('hero')}
              >
                Request early access <span className="btn__arrow">→</span>
              </button>
              <a
                className="btn btn--ghost"
                href="https://github.com/airframesio"
                target="_blank"
                rel="noopener noreferrer"
                onClick={ga('github_click', 'outbound_link', 'hero')}
              >
                GitHub ↗
              </a>
            </div>
          </div>
          <div className="hero__scroll mono" aria-hidden="true">
            <span>scroll to tune</span>
            <span className="hero__scrollLine" />
          </div>
        </section>

        <Ticker />

        {/* ============ STATS ============ */}
        <section className="stats container" data-reveal>
          {[
            ['07', 'signal families decoded'],
            ['12', 'decoders, preconfigured'],
            ['118→1626', 'MHz of spectrum covered'],
            ['01', 'SD card flash to install'],
          ].map(([n, l], i) => (
            <div className="stats__item" key={l} data-reveal style={{ '--d': `${i * 90}ms` }}>
              <span className="stats__num">{n}</span>
              <span className="stats__label mono">{l}</span>
            </div>
          ))}
        </section>

        {/* ============ CH 01 — SIGNALS ============ */}
        <section className="signals section" id="signals" data-px-scope>
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">CH 01 · 118.000–1626.104 MHz</p>
              <h2 className="section__title">
                Seven families of <em>invisible</em> traffic
              </h2>
              <p className="section__lede">
                Thousands of aircraft and ships are narrating their journeys right now,
                on frequencies nobody tunes. Airwaves OS ships with every decoder
                configured, so the first thing you see is traffic — not config files.
                Aviation and maritime are first on the dial — the destination is{' '}
                <em>every</em> radio hobby.
              </p>
            </header>

            <div className="signals__layout">
              <aside className="signals__panel" data-reveal>
                <div className="signals__radio">
                  <div className="signals__readout mono">
                    <span className="dot dot--live" />
                    <strong>{sig.freq}</strong>
                    <span className="signals__unit">{sig.unit}</span>
                    <span className="signals__band">{sig.band}</span>
                  </div>
                  <Waterfall seed={seed} className="signals__waterfall" />
                  <div className="signals__panelFoot mono">
                    <span>{sig.name}</span>
                    <span>SNR 14.2 dB</span>
                  </div>
                </div>
              </aside>

              <div className="signals__list">
                {SIGNALS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`sigrow ${i === tuned ? 'is-tuned' : ''}`}
                    data-reveal
                    style={{ '--d': `${i * 70}ms` }}
                    onMouseEnter={() => tune(i)}
                    onFocus={() => tune(i)}
                    onClick={() => {
                      tune(i);
                      ga('signal_tune', 'engagement', s.id)();
                    }}
                  >
                    <span className="sigrow__freq mono">
                      {s.freq}
                      <i>{s.unit}</i>
                    </span>
                    <span className="sigrow__body">
                      <span className="sigrow__name">{s.name}</span>
                      <span className="sigrow__desc">{s.desc}</span>
                    </span>
                    <span className="sigrow__band mono">{s.band}</span>
                  </button>
                ))}
              </div>
            </div>

            <aside className="roadmap" data-reveal>
              <p className="roadmap__label mono">// next on the dial</p>
              <p className="roadmap__copy">
                Airwaves OS starts with aviation &amp; maritime, but it&apos;s being built
                for <em>all</em> radio hobbies — the same one-flash setup, pointed at
                whatever you love to hear.
              </p>
              <div className="roadmap__chips mono">
                {[
                  'HAM RADIO',
                  'APRS',
                  'WEATHER SATELLITES',
                  'SHORTWAVE BROADCAST',
                  'TRUNKED SCANNING',
                  'SATELLITE TELEMETRY',
                  'RADIOSONDES',
                ].map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
            </aside>
          </div>
        </section>

        {/* ============ CH 02 — TOOLKIT ============ */}
        <section className="toolkit section" id="toolkit" data-px-scope>
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">CH 02 · THE TOOLKIT</p>
              <h2 className="section__title">
                The best of open radio, <em>pre-wired</em>
              </h2>
              <p className="section__lede">
                The community already built brilliant decoders. We package, configure and
                orchestrate them so they work together the moment you boot — and feed
                wherever you point them.
              </p>
            </header>

            <div className="toolkit__grid">
              {APPS.map((app, i) => (
                <a
                  key={app.name}
                  className="app"
                  href={app.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-reveal
                  style={{ '--d': `${(i % 3) * 80}ms` }}
                  onClick={ga('app_card_click', 'engagement', app.name)}
                >
                  <span className="app__name mono">
                    <i>$</i> {app.name}
                  </span>
                  <span className="app__desc">{app.desc}</span>
                  <span className="app__tags mono">
                    {app.tags.map((t) => (
                      <span key={t}>--{t.replace(/\s+/g, '-')}</span>
                    ))}
                  </span>
                  <span className="app__go mono" aria-hidden="true">source ↗</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ============ CH 03 — NETWORK ============ */}
        <section className="network section" id="network" data-px-scope>
          <div className="network__panel container" data-reveal>
            <div className="network__copy">
              <p className="section__ch mono">CH 03 · THE NETWORK</p>
              <h2 className="section__title">
                Your antenna, part of <em>something global</em>
              </h2>
              <p className="section__lede">
                Every message you decode can flow onward. Airwaves OS feeds{' '}
                <a href="https://airframes.io" target="_blank" rel="noopener noreferrer">Airframes</a>,
                the world&apos;s leading open aggregator for ACARS, VDL, HFDL, SATCOM and AIS —
                and plays nicely with{' '}
                <a href="https://airplanes.live" target="_blank" rel="noopener noreferrer">Airplanes.Live</a>,{' '}
                <a href="https://plane.watch" target="_blank" rel="noopener noreferrer">Plane.Watch</a>,{' '}
                <a href="https://flightaware.com" target="_blank" rel="noopener noreferrer">FlightAware</a>,{' '}
                <a href="https://www.adsbexchange.com" target="_blank" rel="noopener noreferrer">ADS-B Exchange</a>{' '}
                and{' '}
                <a href="https://www.flightradar24.com" target="_blank" rel="noopener noreferrer">FlightRadar24</a>{' '}
                for ADS-B.
              </p>
              <ul className="network__list">
                <li>Multiple aggregators, every data type</li>
                <li>Automatic, privacy-respecting sharing</li>
                <li>Global coverage and redundancy</li>
                <li>Open research and transparency</li>
              </ul>
              <a
                className="btn btn--primary"
                href="https://app.airframes.io/about"
                target="_blank"
                rel="noopener noreferrer"
                onClick={ga('feed_now_click', 'cta', 'network')}
              >
                Feed the network <span className="btn__arrow">→</span>
              </a>
            </div>
            <div className="network__viz" data-px="26">
              <ArcMap />
            </div>
          </div>
        </section>

        {/* ============ CH 04 — HARDWARE ============ */}
        <section className="hardware section" id="hardware" data-px-scope>
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">CH 04 · THE HARDWARE</p>
              <h2 className="section__title">
                Runs where you <em>already are</em>
              </h2>
            </header>
            <div className="hardware__rows">
              {PLATFORMS.map((p, i) => (
                <div className="hwrow" key={p.n} data-reveal style={{ '--d': `${i * 90}ms` }}>
                  <span className="hwrow__n mono">{p.n}</span>
                  <div className="hwrow__body">
                    <h3>{p.name}</h3>
                    <p>{p.desc}</p>
                  </div>
                  <div className="hwrow__tags mono">
                    {p.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============ CH 05 — GET INVOLVED ============ */}
        <section className="involved section" id="involved" data-px-scope>
          <div className="involved__bg" data-px="60">
            <Waterfall density={8} speed={0.8} className="involved__waterfall" />
          </div>
          <div className="container involved__inner">
            <p className="section__ch mono" data-reveal>CH 05 · TRANSMIT BACK</p>
            <h2 className="involved__title" data-reveal style={{ '--d': '80ms' }}>
              Put your antenna
              <br />
              to <em>work</em>
            </h2>
            <p className="involved__lede" data-reveal style={{ '--d': '160ms' }}>
              Airwaves OS is free and open source, in active development. Get on the
              early-access list, follow along on GitHub, and help shape radio software
              that just works.
            </p>
            <div className="hero__cta" data-reveal style={{ '--d': '240ms' }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => openEarlyAccess('footer_cta')}
              >
                Request early access <span className="btn__arrow">→</span>
              </button>
              <a
                className="btn btn--ghost"
                href="https://github.com/airframesio"
                target="_blank"
                rel="noopener noreferrer"
                onClick={ga('github_click', 'outbound_link', 'footer_cta')}
              >
                GitHub ↗
              </a>
            </div>
            <p className="involved__release mono" data-reveal style={{ '--d': '320ms' }}>
              <span className="dot dot--live" /> open source ·{' '}
              <a
                href="https://www.gnu.org/licenses/gpl-3.0.html"
                target="_blank"
                rel="noopener noreferrer"
                onClick={ga('license_click', 'outbound_link', 'involved')}
              >
                GPLv3
              </a>{' '}
              · downloadable releases coming soon
            </p>

            <div className="involved__sponsor" data-reveal style={{ '--d': '400ms' }}>
              <span className="mono">backed by</span>
              <a
                href="https://airframes.io"
                target="_blank"
                rel="noopener noreferrer"
                className="involved__sponsorCard"
                onClick={ga('sponsor_click', 'outbound_link', 'Airframes')}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/airframes-logo.svg" alt="Airframes" width={36} height={36} />
                <span>
                  <strong>Airframes</strong>
                  <small>the open aviation &amp; maritime data platform</small>
                </span>
              </a>
              <a
                className="involved__becomeSponsor mono"
                href="mailto:info@airwavesos.com?subject=Sponsorship%20Inquiry"
                onClick={ga('become_sponsor_click', 'lead_generation', 'email_contact')}
              >
                become a sponsor →
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
