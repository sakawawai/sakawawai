document.addEventListener('click', async e => {
  const b = e.target.closest('[data-copy]'); if (!b) return; const t = document.getElementById(b.dataset.copy);
  try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); }
  const old = b.textContent; b.textContent = 'انتسخ'; setTimeout(() => (b.textContent = old), 1500);
});
