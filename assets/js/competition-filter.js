(() => {
  document.querySelectorAll('[data-competition-filter]').forEach(section => {
    const filters = section.querySelector('.competition-filters');
    const status = section.querySelector('[data-competition-status]');
    const empty = section.querySelector('[data-competition-empty]');
    const buttons = Array.from(filters.querySelectorAll('button[data-category]'));
    const rows = Array.from(section.querySelectorAll('tr[data-competition-category]'));
    if (!rows.length) return;
    const apply = category => {
      let shown = 0;
      rows.forEach(row => {
        const visible = category === 'all' || row.dataset.competitionCategory === category;
        row.hidden = !visible;
        if (visible) shown++;
      });
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
      empty.hidden = shown !== 0;
      status.textContent = `Showing ${shown} of ${rows.length} competitions.`;
    };
    buttons.forEach(button => button.addEventListener('click', () => apply(button.dataset.category)));
    filters.hidden = false;
    apply('all');
  });
})();
