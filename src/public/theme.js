(() => {
  let preference = 'system';
  try {
    preference = localStorage.getItem('md2html:theme') || 'system';
  } catch {}
  if (!['light', 'dark', 'system'].includes(preference)) preference = 'system';
  const system = matchMedia('(prefers-color-scheme: dark)');
  window.markdownTheme = {
    preference,
    apply(value) {
      this.preference = value;
      document.documentElement.dataset.theme =
        value === 'system' ? (system.matches ? 'dark' : 'light') : value;
      try {
        localStorage.setItem('md2html:theme', value);
      } catch {}
      document
        .querySelectorAll('[data-theme-choice]')
        .forEach((button) =>
          button.setAttribute(
            'aria-pressed',
            String(button.dataset.themeChoice === value),
          ),
        );
    },
  };
  window.markdownTheme.apply(preference);
  system.addEventListener('change', () => {
    if (window.markdownTheme.preference === 'system')
      window.markdownTheme.apply('system');
  });
})();
