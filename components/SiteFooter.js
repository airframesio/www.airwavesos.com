import Link from 'next/link';
import Image from 'next/image';
import { event } from '../lib/gtag';

export default function SiteFooter() {
  const track = (label, category = 'navigation') => () =>
    event({ action: 'footer_click', category, label, value: 1 });

  return (
    <footer className="footer" data-px-scope>
      <div className="footer__grid container">
        <div className="footer__brand">
          <div className="footer__logo">
            <Image src="/airwaves.png" alt="Airwaves OS" width={30} height={30} />
            <span>Airwaves OS</span>
          </div>
          <p className="mono">Radio software that just works.</p>
          <p className="footer__fineMono mono">
            37°46′N 122°25′W · ALL BANDS · ALL HOURS
          </p>
        </div>

        <nav className="footer__col" aria-label="Product">
          <h4 className="mono">Product</h4>
          <a href="/#signals" onClick={track('signals')}>Signals</a>
          <a href="/#toolkit" onClick={track('toolkit')}>Toolkit</a>
          <a href="/#hardware" onClick={track('hardware')}>Hardware</a>
          <a href="https://flasher.airwavesos.com/" target="_blank" rel="noopener noreferrer" onClick={track('flasher', 'outbound_link')}>Airwaves Flasher</a>
          <a href="https://github.com/airframesio/airwaves-os/releases" target="_blank" rel="noopener noreferrer" onClick={track('releases', 'outbound_link')}>Releases</a>
        </nav>

        <nav className="footer__col" aria-label="Resources">
          <h4 className="mono">Resources</h4>
          <Link href="/guides">Practical guides</Link>
          <a href="https://airframes.io" target="_blank" rel="noopener noreferrer" onClick={track('airframes', 'outbound_link')}>Airframes</a>
          <a href="https://github.com/airframesio" target="_blank" rel="noopener noreferrer" onClick={track('github', 'outbound_link')}>GitHub</a>
          <a href="https://www.gnu.org/licenses/gpl-3.0.html" target="_blank" rel="noopener noreferrer" onClick={track('license', 'outbound_link')}>License (GPLv3)</a>
          <Link href="/guides/install" onClick={track('install_guide')}>Get started</Link>
        </nav>

        <nav className="footer__col" aria-label="Connect">
          <h4 className="mono">Connect</h4>
          <Link href="/about" onClick={track('about')}>About</Link>
          <a href="mailto:info@airwavesos.com" onClick={track('contact', 'lead_generation')}>Contact</a>
          <a href="mailto:info@airwavesos.com?subject=Sponsorship%20Inquiry" onClick={track('sponsor', 'lead_generation')}>Sponsor</a>
        </nav>
      </div>

      <div className="footer__bottom container mono">
        <span>
          © {new Date().getFullYear()} Airwaves OS · free &amp; open source under{' '}
          <a
            href="https://www.gnu.org/licenses/gpl-3.0.html"
            target="_blank"
            rel="noopener noreferrer"
            onClick={track('license', 'outbound_link')}
          >
            GPLv3
          </a>
        </span>
        <span>73 — end of transmission</span>
      </div>

      <div className="footer__watermark" aria-hidden="true" data-px="40">
        AIRWAVES
      </div>
    </footer>
  );
}
