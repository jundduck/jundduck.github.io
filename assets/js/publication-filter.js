(() => {
  const sections = document.querySelectorAll('[data-publication-filter]');
  sections.forEach(section => {
    const filters = section.querySelector('.publication-filters');
    const status = section.querySelector('[data-publication-status]');
    const buttons = Array.from(filters.querySelectorAll('button[data-scope]'));
    const entries = Array.from(section.querySelectorAll('.publication-entry[data-venue-scope]')).map(entry => ({
      scope: entry.dataset.venueScope,
      row: entry.closest('li') || entry
    }));
    if (!entries.length) return;
    const apply = scope => {
      let shown = 0;
      entries.forEach(entry => {
        const visible = scope === 'all' || entry.scope === scope;
        entry.row.hidden = !visible;
        if (visible) shown++;
      });
      buttons.forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.scope === scope));
      });
      status.textContent = `Showing ${shown} of ${entries.length} publications.`;
    };
    buttons.forEach(button => button.addEventListener('click', () => apply(button.dataset.scope)));
    filters.hidden = false;
    apply('all');
  });
})();
