(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');

  const readStorage = (key, fallback) => {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  };

  const writeStorage = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* Storage unavailable; keep preference for the active session. */
    }
  };

  let preference = readStorage('md2html:theme', 'system');
  if (!['light', 'dark', 'system'].includes(preference)) preference = 'system';

  let transitionTimer;
  const updateThemeMeta = (resolved) => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta)
      meta.setAttribute('content', resolved === 'dark' ? '#151615' : '#fcfbf9');
  };

  window.markdownTheme = {
    preference,
    resolved: 'light',
    syncUI() {
      document.querySelectorAll('[data-theme-choice]').forEach((button) => {
        button.setAttribute(
          'aria-pressed',
          String(button.dataset.themeChoice === this.preference),
        );
      });
      const labelText =
        this.preference === 'system'
          ? `System · ${this.resolved === 'dark' ? 'Dark' : 'Light'}`
          : this.preference === 'dark'
            ? 'Dark'
            : 'Light';
      document.querySelectorAll('[data-theme-resolved]').forEach((node) => {
        node.textContent = labelText;
      });
    },
    apply(value, animate = false) {
      if (!['light', 'dark', 'system'].includes(value)) value = 'system';
      const resolved =
        value === 'system' ? (system.matches ? 'dark' : 'light') : value;
      if (animate) {
        root.classList.add('theme-transition');
        clearTimeout(transitionTimer);
        transitionTimer = setTimeout(() => {
          root.classList.remove('theme-transition');
        }, 260);
      }
      this.preference = value;
      this.resolved = resolved;
      root.dataset.theme = resolved;
      root.dataset.themePreference = value;
      writeStorage('md2html:theme', value);
      updateThemeMeta(resolved);
      this.syncUI();
    },
    cycle() {
      const order = ['system', 'light', 'dark'];
      const next = order[(order.indexOf(this.preference) + 1) % order.length];
      this.apply(next, true);
      return next;
    },
  };

  const validFont = ['sans', 'serif'];
  const validSize = ['sm', 'md', 'lg'];
  const validWidth = ['reading', 'wide'];

  const state = {
    font: readStorage('md2html:font', 'sans'),
    size: readStorage('md2html:size', 'md'),
    width: readStorage('md2html:width', 'reading'),
    sidebarCollapsed: readStorage('md2html:sidebar-collapsed', '0') === '1',
    sidebarWidth: Number(readStorage('md2html:sidebar-width', '280')) || 280,
  };
  if (!validFont.includes(state.font)) state.font = 'sans';
  if (!validSize.includes(state.size)) state.size = 'md';
  if (!validWidth.includes(state.width)) state.width = 'reading';
  state.sidebarWidth = Math.min(440, Math.max(220, state.sidebarWidth));

  window.markdownPrefs = {
    state,
    syncUI() {
      document.querySelectorAll('[data-pref-font]').forEach((button) => {
        button.setAttribute(
          'aria-pressed',
          String(button.dataset.prefFont === state.font),
        );
      });
      document.querySelectorAll('[data-pref-size]').forEach((button) => {
        button.setAttribute(
          'aria-pressed',
          String(button.dataset.prefSize === state.size),
        );
      });
      document.querySelectorAll('[data-pref-width]').forEach((button) => {
        button.setAttribute(
          'aria-pressed',
          String(button.dataset.prefWidth === state.width),
        );
      });
    },
    apply() {
      root.dataset.font = state.font;
      root.dataset.size = state.size;
      root.dataset.width = state.width;
      root.style.setProperty('--sidebar-width', `${state.sidebarWidth}px`);
      root.dataset.sidebarCollapsed = state.sidebarCollapsed ? 'true' : 'false';
      this.syncUI();
    },
    setFont(value) {
      if (!validFont.includes(value)) return;
      state.font = value;
      writeStorage('md2html:font', value);
      this.apply();
    },
    setSize(value) {
      if (!validSize.includes(value)) return;
      state.size = value;
      writeStorage('md2html:size', value);
      this.apply();
    },
    setWidth(value) {
      if (!validWidth.includes(value)) return;
      state.width = value;
      writeStorage('md2html:width', value);
      this.apply();
    },
    setSidebarWidth(pixels) {
      const clamped = Math.min(440, Math.max(220, Math.round(pixels)));
      state.sidebarWidth = clamped;
      writeStorage('md2html:sidebar-width', String(clamped));
      root.style.setProperty('--sidebar-width', `${clamped}px`);
    },
    setSidebarCollapsed(collapsed) {
      state.sidebarCollapsed = Boolean(collapsed);
      writeStorage(
        'md2html:sidebar-collapsed',
        state.sidebarCollapsed ? '1' : '0',
      );
      root.dataset.sidebarCollapsed = state.sidebarCollapsed ? 'true' : 'false';
    },
  };

  window.markdownTheme.apply(preference, false);
  window.markdownPrefs.apply();

  system.addEventListener('change', () => {
    if (window.markdownTheme.preference === 'system') {
      window.markdownTheme.apply('system', true);
    }
  });
})();
