/** Open the early-access modal from anywhere (nav, hero, about…). */
export function openEarlyAccess(source = 'unknown') {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('aw:early-access', { detail: { source } }));
}
