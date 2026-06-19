import { useEffect, useRef, useState } from 'react';
import { event } from '../lib/gtag';

const FORM_NAME = 'early-access';

// Submissions are collected by Netlify Forms on the Netlify-hosted copy of the
// site (airframes registered the `early-access` form there at build time). The
// production site is served from Vercel, so the modal POSTs cross-origin to that
// Netlify endpoint. Overridable if the collector ever moves.
const FORMS_ENDPOINT =
  process.env.NEXT_PUBLIC_FORMS_ENDPOINT || 'https://airwavesos.netlify.app/';

const EXPERIENCE = [
  ['decoding', 'Already decoding signals'],
  ['feeding', 'Decoding & feeding Airframes'],
  ['starting', 'Ready to start — need the on-ramp'],
  ['curious', 'Just curious for now'],
];

const encode = (data) =>
  Object.keys(data)
    .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(data[k]))
    .join('&');

/**
 * Early-access request modal, opened via the `aw:early-access` window event
 * (see lib/earlyAccess.js). Submissions go to Netlify Forms — the hidden
 * static form below is what Netlify's build-time scanner registers; the
 * visible form AJAX-posts the same fields with `form-name`.
 */
export default function EarlyAccessModal() {
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState('unknown');
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const emailRef = useRef(null);

  useEffect(() => {
    const onOpen = (e) => {
      setSource(e.detail?.source || 'unknown');
      setStatus('idle');
      setOpen(true);
      event({ action: 'early_access_open', category: 'engagement', label: e.detail?.source || 'unknown', value: 1 });
    };
    window.addEventListener('aw:early-access', onOpen);
    return () => window.removeEventListener('aw:early-access', onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = 'hidden';
    const t = setTimeout(() => emailRef.current?.focus(), 80);
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = {
      'form-name': FORM_NAME,
      email: form.email.value,
      experience: form.experience.value,
      comments: form.comments.value,
      source,
      'bot-field': form['bot-field'].value,
    };
    setStatus('sending');
    try {
      // Cross-origin POST to Netlify Forms: `no-cors` lets the urlencoded
      // submission through (Netlify records it) without a CORS preflight. The
      // response is opaque, so a resolved fetch is treated as success and only
      // a network failure lands in catch.
      await fetch(FORMS_ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encode(data),
      });
      setStatus('sent');
      event({ action: 'early_access_submit', category: 'lead_generation', label: data.experience, value: 1 });
    } catch {
      setStatus('error');
      event({ action: 'early_access_error', category: 'lead_generation', label: source, value: 1 });
    }
  };

  return (
    <>
      {/* Static registration form for Netlify's build-time scanner. */}
      <form name={FORM_NAME} data-netlify="true" netlify-honeypot="bot-field" hidden>
        <input type="email" name="email" />
        <select name="experience">
          {EXPERIENCE.map(([v]) => (
            <option key={v} value={v} />
          ))}
        </select>
        <textarea name="comments" />
        <input name="source" />
        <input name="bot-field" />
      </form>

      <div
        className={`eam ${open ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Request early access"
        aria-hidden={!open}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        <div className="eam__panel">
          <button type="button" className="eam__close mono" onClick={() => setOpen(false)} aria-label="Close">
            ✕
          </button>

          {status === 'sent' ? (
            <div className="eam__done">
              <p className="eam__eyebrow mono">
                <span className="dot dot--live" /> transmission received
              </p>
              <h3 className="eam__title">
                You&apos;re on <em>the list.</em>
              </h3>
              <p className="eam__sub">
                We&apos;ll be in touch as early access rolls out. Until then — keep your
                antenna up.
              </p>
              <p className="eam__sign mono">73 — the Airwaves OS team</p>
              <button type="button" className="btn btn--ghost" onClick={() => setOpen(false)}>
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="eam__form" name={FORM_NAME}>
              <p className="eam__eyebrow mono">// early access request</p>
              <h3 className="eam__title">
                Get on <em>the list</em>
              </h3>
              <p className="eam__sub">
                Airwaves OS is in active development. Tell us where to reach you and
                where you are on the dial.
              </p>

              <label className="eam__field">
                <span className="mono">Email</span>
                <input
                  ref={emailRef}
                  type="email"
                  name="email"
                  required
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </label>

              <label className="eam__field">
                <span className="mono">Where are you on the dial?</span>
                <select name="experience" defaultValue="starting">
                  {EXPERIENCE.map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="eam__field">
                <span className="mono">Anything else? (optional)</span>
                <textarea
                  name="comments"
                  rows={3}
                  placeholder="Hardware you run, signals you chase, what you'd want from day one…"
                />
              </label>

              {/* honeypot — humans never see it */}
              <p className="eam__hp" aria-hidden="true">
                <label>
                  Don&apos;t fill this out: <input name="bot-field" tabIndex={-1} autoComplete="off" />
                </label>
              </p>

              {status === 'error' && (
                <p className="eam__error mono">
                  Transmission failed — try again, or email{' '}
                  <a href="mailto:info@airwavesos.com?subject=Request%20Early%20Access%20to%20Airwaves%20OS">
                    info@airwavesos.com
                  </a>
                </p>
              )}

              <button type="submit" className="btn btn--primary eam__submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Transmitting…' : 'Request early access'}{' '}
                <span className="btn__arrow">→</span>
              </button>
              <p className="eam__fine mono">No spam, no sharing — only Airwaves OS news.</p>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
