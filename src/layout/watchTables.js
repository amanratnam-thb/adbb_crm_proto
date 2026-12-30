// Small screens show each table row as a card, with the column heading before every value. This copies the headings
// onto the cells (data-label) for every table, so tables need no extra markup.
export function watchTables(root) {
  const run = () => root.querySelectorAll('table.t').forEach((t) => {
    const heads = Array.from(t.querySelectorAll('thead th')).map((h) => h.textContent.trim());
    t.querySelectorAll('tbody tr').forEach((r) => Array.from(r.cells).forEach((c, i) => { const l = heads[i] || ''; if (c.dataset.label !== l) c.dataset.label = l; }));
  });
  const o = new MutationObserver(run);
  o.observe(root, { childList: true, subtree: true, characterData: true });
  run();
  return () => o.disconnect();
}
