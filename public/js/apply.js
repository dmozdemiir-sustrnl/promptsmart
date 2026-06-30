/* ── Apply page: reveal toggle ─────────────────────────────────────────── */
function reveal(id, btn) {
  const box = document.getElementById(id);
  if (!box) return;
  const isVisible = box.classList.contains('visible');
  box.classList.toggle('visible', !isVisible);
  const icon = btn.querySelector('span');
  icon.textContent = isVisible ? '👁 See Suggested Answer' : '🙈 Hide Answer';
}
