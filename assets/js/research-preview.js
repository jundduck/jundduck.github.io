(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('#rp-theme');
  const themeLabel = document.querySelector('#rp-theme-label');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
  const currentTheme = () => root.dataset.theme || (prefersDark.matches ? 'dark' : 'light');
  const syncThemeButton = () => {
    const isDark = currentTheme() === 'dark';
    themeLabel.textContent = isDark ? 'Light' : 'Dark';
    themeButton.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  syncThemeButton();
  themeButton.addEventListener('click', () => {
    const theme = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = theme;
    try { localStorage.setItem('research-theme', theme); } catch (e) {}
    syncThemeButton();
  });
  if (prefersDark.addEventListener) prefersDark.addEventListener('change', syncThemeButton);

  const filters = document.querySelector('#rp-pub-filters');
  const papers = Array.from(document.querySelectorAll('[data-paper-year]'));
  const years = Array.from(new Set(papers.map(p => p.dataset.paperYear).filter(Boolean))).sort().reverse();
  if (years.length > 1) {
    const all = ['All', ...years];
    const apply = year => {
      papers.forEach(paper => {
        const item = paper.closest('li') || paper;
        item.hidden = year !== 'All' && paper.dataset.paperYear !== year;
      });
      filters.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.year === year)));
    };
    all.forEach(year => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.year = year;
      button.textContent = year;
      button.setAttribute('aria-pressed', String(year === 'All'));
      button.addEventListener('click', () => apply(year));
      filters.appendChild(button);
    });
    filters.hidden = false;
  }
  // Preserve readable research text when an old placeholder anchor has no destination.
  document.querySelectorAll('.rp-bio a[href=""]').forEach(a => a.replaceWith(document.createTextNode(a.textContent)));
})();
