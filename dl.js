// Robust artifact fetch: 5 attempts, edge first then 7-day SigV4 fallback,
// sha256 verified via WebCrypto before the file is handed to the buyer.
const ATTEMPTS = [0, 300, 800, 1500, 2500];

async function sha256Hex(buf) {
  const d = await crypto.subtle.digest('SHA-256', buf);
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function fetchVerified(name, want) {
  const row = document.querySelector(`[data-artifact="${CSS.escape(name)}"]`);
  const primary = row.dataset.edge;
  const fallback = row.dataset.fallback;
  const status = row.querySelector('.dl-status');
  const urls = [primary, fallback];
  let lastErr = '';
  for (let i = 0; i < ATTEMPTS.length; i++) {
    if (ATTEMPTS[i]) await new Promise(r => setTimeout(r, ATTEMPTS[i]));
    const url = urls[i < urls.length ? i : urls.length - 1];
    status.textContent = `attempt ${i + 1}…`;
    try {
      const r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) { lastErr = `HTTP ${r.status}`; continue; }
      const buf = await r.arrayBuffer();
      const got = await sha256Hex(buf);
      if (want && got !== want) { lastErr = `sha mismatch ${got.slice(0, 12)}`; continue; }
      status.textContent = `ok ${buf.byteLength} B, sha256 verified`;
      return buf;
    } catch (e) { lastErr = String(e); }
  }
  status.textContent = `failed: ${lastErr}`;
  return null;
}

document.addEventListener('click', async ev => {
  const a = ev.target.closest('a[data-artifact]');
  if (!a) return;
  ev.preventDefault();
  const row = a.closest('[data-artifact]');
  const name = row.dataset.artifact;
  const buf = await fetchVerified(name, row.dataset.sha256);
  if (!buf) return;
  const url = URL.createObjectURL(new Blob([buf], { type: 'application/zip' }));
  const dl = document.createElement('a');
  dl.href = url; dl.download = name; dl.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
});
