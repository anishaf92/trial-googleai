export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatInr(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export function renderResilientImg({ src, alt, className = '', fallbackLabel = '' }) {
  const safeSrc = escapeHtml(src);
  const safeAlt = escapeHtml(alt);
  const safeClass = escapeHtml(className);
  const safeFallback = escapeHtml(fallbackLabel || alt);

  return `
    <img
      src="${safeSrc}"
      alt="${safeAlt}"
      referrerpolicy="no-referrer"
      class="${safeClass}"
      data-fallback-label="${safeFallback}"
      onerror="this.outerHTML='<div role=&quot;img&quot; aria-label=&quot;${safeAlt}&quot; class=&quot;img-fallback ${safeClass}&quot;><span class=&quot;material-symbols-outlined icon-32&quot; aria-hidden=&quot;true&quot;>texture</span><span class=&quot;font-label-md text-muted&quot;>${safeFallback}</span></div>'"
    />
  `;
}
