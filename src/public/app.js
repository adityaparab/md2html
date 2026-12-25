(() => {
  'use strict';

  const elements = Object.fromEntries(
    [...document.querySelectorAll('[id]')].map((element) => [
      element.id,
      element,
    ]),
  );
  const $ = (id) => elements[id];

  const isMac = /Mac|iPhone|iPad/i.test(navigator.platform);
  const modKey = isMac ? '⌘' : 'Ctrl';

  const paths = {
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    folder:
      '<path d="M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/>',
    'folder-open':
      '<path d="M3 7V5a1 1 0 0 1 1-1h5l2 3h8a1 1 0 0 1 1 1v2M3 10h17l-1.6 8.2a1 1 0 0 1-1 .8H4.6a1 1 0 0 1-1-.8L2 10Z"/>',
    file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8Z"/><path d="M14 3v5h5M8 13h8m-8 4h5"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    refresh: '<path d="M20 7a9 9 0 1 0 1 8M20 3v5h-5"/>',
    collapse: '<path d="m7 9 5-5 5 5M7 15l5 5 5-5"/>',
    'expand-all': '<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    moon: '<path d="M20.8 13a9 9 0 0 1-9.8-9.8A9 9 0 1 0 20.8 13Z"/>',
    monitor:
      '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
    shrink: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    'arrow-up': '<path d="M12 19V5m-6 6 6-6 6 6"/>',
    'arrow-left': '<path d="M19 12H5m6 6-6-6 6-6"/>',
    'arrow-right': '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    panel:
      '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h4"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>',
    wrap: '<path d="M3 6h18M3 12h15a3 3 0 1 1 0 6h-4m0 0 2-2m-2 2 2 2M3 18h7"/>',
    book: '<path d="M12 5v16M3 4h5a4 4 0 0 1 4 3 4 4 0 0 1 4-3h5v16h-5a4 4 0 0 0-4 1 4 4 0 0 0-4-1H3Z"/>',
    hash: '<path d="M4 9h16M4 15h16M10 3 8 21m8-18-2 18"/>',
    command:
      '<path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3Z"/>',
    printer:
      '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4m0-4h.01"/>',
    tip: '<path d="M9 18h6m-5 4h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z"/>',
    important: '<path d="M12 2 3 7v10l9 5 9-5V7Z"/><path d="M12 8v4m0 4h.01"/>',
    warning:
      '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/>',
    caution:
      '<polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86"/><path d="M12 8v4m0 4h.01"/>',
  };

  const icon = (name, className = '') =>
    `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.file}</svg>`;

  document.querySelectorAll('[data-icon]').forEach((element) => {
    element.innerHTML = icon(element.dataset.icon);
  });

  window.markdownTheme.syncUI();
  window.markdownPrefs.syncUI();

  if (!isMac) $('search-shortcut').textContent = 'Ctrl K';
  $('sidebar-toggle').title = `Toggle sidebar (${modKey}+\\)`;
  $('open-command-palette').title = `Search documents & text (${modKey}+K)`;

  const LANG_LABELS = {
    js: 'JavaScript',
    javascript: 'JavaScript',
    jsx: 'JSX',
    ts: 'TypeScript',
    typescript: 'TypeScript',
    tsx: 'TSX',
    json: 'JSON',
    jsonc: 'JSONC',
    sh: 'Shell',
    bash: 'Bash',
    zsh: 'Zsh',
    shell: 'Shell',
    console: 'Console',
    md: 'Markdown',
    markdown: 'Markdown',
    html: 'HTML',
    xml: 'XML',
    svg: 'SVG',
    css: 'CSS',
    scss: 'SCSS',
    sass: 'Sass',
    less: 'Less',
    py: 'Python',
    python: 'Python',
    rb: 'Ruby',
    ruby: 'Ruby',
    php: 'PHP',
    go: 'Go',
    golang: 'Go',
    rs: 'Rust',
    rust: 'Rust',
    java: 'Java',
    kt: 'Kotlin',
    kotlin: 'Kotlin',
    swift: 'Swift',
    c: 'C',
    cpp: 'C++',
    cxx: 'C++',
    cs: 'C#',
    csharp: 'C#',
    sql: 'SQL',
    yml: 'YAML',
    yaml: 'YAML',
    toml: 'TOML',
    ini: 'INI',
    dockerfile: 'Dockerfile',
    docker: 'Dockerfile',
    diff: 'Diff',
    patch: 'Diff',
    graphql: 'GraphQL',
    gql: 'GraphQL',
    mermaid: 'Mermaid',
    latex: 'LaTeX',
    tex: 'TeX',
    plaintext: 'Plain text',
    text: 'Plain text',
  };

  const CALLOUT_TYPES = {
    NOTE: { cls: 'note', label: 'Note', icon: 'info' },
    TIP: { cls: 'tip', label: 'Tip', icon: 'tip' },
    IMPORTANT: { cls: 'important', label: 'Important', icon: 'important' },
    WARNING: { cls: 'warning', label: 'Warning', icon: 'warning' },
    CAUTION: { cls: 'caution', label: 'Caution', icon: 'caution' },
  };

  let tree = null;
  let files = [];
  let selectedPath = null;
  let currentDocument = null;
  let treeSignature = '';
  let expanded = new Set(['']);
  let treeLoading = false;
  let documentLoading = false;
  let documentRequest = 0;
  let documentAbort;
  let searchAbort;
  let searchDebounce;
  let toastTimer;
  let filterFocusIndex = -1;
  let paletteItems = [];
  let paletteIndex = 0;
  let paletteReturnFocus = null;
  let lightboxReturnFocus = null;
  let shortcutsReturnFocus = null;
  let activeBreadcrumbTrigger = null;

  const mobile = matchMedia('(max-width: 760px)');

  function textElement(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function toast(message) {
    $('toast').textContent = message;
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      $('toast').hidden = true;
    }, 2600);
  }

  function formatRelativeTime(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    const seconds = Math.round((Date.now() - date.getTime()) / 1000);
    if (seconds < 45) return 'Updated just now';
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `Updated ${minutes}m ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `Updated ${hours}h ago`;
    const days = Math.round(hours / 24);
    if (days < 7) return `Updated ${days}d ago`;
    return `Updated ${date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year:
        date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
    })}`;
  }

  function stripExtension(filename) {
    const match = /^(.+)(\.md)$/i.exec(filename);
    return match
      ? { stem: match[1], ext: match[2] }
      : { stem: filename, ext: '' };
  }

  function countFiles(node) {
    if (node.type === 'file') return 1;
    return (node.children ?? []).reduce(
      (sum, child) => sum + countFiles(child),
      0,
    );
  }

  function collectAllDirs(node, set = new Set()) {
    if (node.type === 'directory') {
      set.add(node.path);
      node.children?.forEach((child) => collectAllDirs(child, set));
    }
    return set;
  }

  function findDirectoryNode(node, dirPath) {
    if (!node || node.type !== 'directory') return null;
    if (node.path === dirPath) return node;
    for (const child of node.children ?? []) {
      const found = findDirectoryNode(child, dirPath);
      if (found) return found;
    }
    return null;
  }

  async function fetchJSON(url, signal) {
    const response = await fetch(url, {
      cache: 'no-store',
      signal: signal
        ? AbortSignal.any([signal, AbortSignal.timeout(12000)])
        : AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      const error = new Error(
        payload.message || 'The server could not load this file.',
      );
      error.status = response.status;
      throw error;
    }
    return response.json();
  }

  function setConnection(online, pulse = false) {
    const badge = $('connection-status');
    badge.classList.toggle('offline', !online);
    badge.replaceChildren(
      document.createElement('span'),
      document.createTextNode(online ? 'Live' : 'Offline'),
    );
    badge.title = online
      ? 'Documents refresh automatically every 5 seconds'
      : 'Reconnecting to the local server…';
    if (pulse && online) {
      badge.classList.remove('is-pulsing');
      void badge.offsetWidth;
      badge.classList.add('is-pulsing');
    }
    $('status-detail').textContent = online
      ? pulse
        ? 'Updated just now'
        : 'All changes up to date'
      : 'Waiting for local server';
  }

  function collectFiles(node) {
    return node.type === 'file' ? [node] : node.children.flatMap(collectFiles);
  }

  function updateCollapseButton() {
    if (!tree) return;
    const allDirs = collectAllDirs(tree);
    const hasExpandedSubdir = [...allDirs].some(
      (dir) => dir !== '' && expanded.has(dir),
    );
    const btn = $('collapse');
    btn.title = hasExpandedSubdir
      ? 'Collapse all folders'
      : 'Expand all folders';
    btn.setAttribute('aria-label', btn.title);
    btn.innerHTML = icon(hasExpandedSubdir ? 'collapse' : 'expand-all');
  }

  function renderTree() {
    if (!tree) return;
    const rawQuery = $('search').value.trim();
    const query = rawQuery.toLowerCase();
    $('clear-search').hidden = !rawQuery;
    $('filter-shortcut').hidden = Boolean(rawQuery);

    const matches = (node) =>
      node.type === 'file'
        ? node.path.toLowerCase().includes(query)
        : node.children.some(matches);

    const renderNode = (node, depth) => {
      if (query && !matches(node)) return null;
      const li = document.createElement('li');
      const directory = node.type === 'directory';
      const row = document.createElement(directory ? 'button' : 'a');
      row.className = `tree-row ${directory ? 'directory' : 'file'}${depth === 0 ? ' root' : ''}`;
      row.style.setProperty('--depth', Math.max(0, depth - 1));
      row.title = node.path || node.name;

      if (directory) {
        const isExpanded = Boolean(query || expanded.has(node.path));
        row.dataset.folder = node.path;
        row.setAttribute('aria-expanded', String(isExpanded));
        row.innerHTML =
          icon('chevron', 'chevron') +
          icon(isExpanded ? 'folder-open' : 'folder');
        row.append(textElement('span', node.name, 'file-name'));
        if (!isExpanded && depth > 0) {
          row.append(
            textElement('span', String(countFiles(node)), 'folder-count'),
          );
        }
        li.append(row);
        if (isExpanded) {
          const children = document.createElement('ul');
          children.style.setProperty('--guide-depth', Math.max(0, depth - 1));
          for (const child of node.children) {
            const rendered = renderNode(child, depth + 1);
            if (rendered) children.append(rendered);
          }
          li.append(children);
        }
      } else {
        row.href = `?file=${encodeURIComponent(node.path)}`;
        row.dataset.document = node.path;
        if (node.path === selectedPath)
          row.setAttribute('aria-current', 'page');
        row.innerHTML = icon('file');
        const { stem, ext } = stripExtension(node.name);
        const nameSpan = document.createElement('span');
        nameSpan.className = 'file-name';
        nameSpan.append(document.createTextNode(stem));
        if (ext) nameSpan.append(textElement('span', ext, 'file-extension'));
        row.append(nameSpan);
        li.append(row);
      }
      return li;
    };

    const list = document.createElement('ul');
    const root = renderNode(tree, 0);
    if (root) list.append(root);
    $('file-tree').replaceChildren(list);

    if (!root) {
      $('file-tree').append(
        textElement(
          'p',
          `No files match “${rawQuery}”. Press ${modKey}+K to search document contents.`,
          'tree-message',
        ),
      );
    } else if (!files.length) {
      $('file-tree').append(
        textElement(
          'p',
          'No Markdown files here yet. Add a .md file to get started.',
          'tree-message',
        ),
      );
    }
    filterFocusIndex = -1;
    updateCollapseButton();
  }

  function revealFile(file) {
    expanded.add('');
    const parts = file.split('/');
    for (let i = 1; i < parts.length; i++)
      expanded.add(parts.slice(0, i).join('/'));
  }

  async function refreshTree(manual = false) {
    if (treeLoading) return;
    treeLoading = true;
    if (manual) $('refresh').classList.add('spinning');
    try {
      const result = await fetchJSON('/api/tree');
      setConnection(true);
      const signature = JSON.stringify(result);
      if (signature !== treeSignature) {
        const initial = !tree;
        tree = result.root;
        files = collectFiles(tree);
        treeSignature = signature;
        if (initial) {
          tree.children
            .filter((node) => node.type === 'directory')
            .forEach((node) => expanded.add(node.path));
        }
        $('workspace-name').textContent = tree.name;
        $('workspace-count').textContent =
          `${result.count} ${result.count === 1 ? 'document' : 'documents'}`;
        renderTree();
        if (selectedPath) renderPagination(selectedPath);
        if (result.warnings.length) {
          $('workspace-count').title =
            `Could not read: ${result.warnings.join(', ')}`;
          toast(`${result.warnings.length} folder(s) could not be read.`);
        }
      }
      if (!selectedPath) {
        const requested = new URL(location.href).searchParams.get('file');
        const defaultFile =
          files.find((file) => /^readme\.md$/i.test(file.path)) || files[0];
        if (requested || defaultFile) {
          await selectDocument(requested || defaultFile.path, {
            replace: true,
            hash: location.hash,
          });
        } else {
          showEmpty();
        }
      }
      if (manual) {
        if (selectedPath) await loadDocument(selectedPath, true);
        toast('Workspace refreshed');
      }
    } catch (error) {
      setConnection(false);
      if (!tree) {
        $('file-tree').replaceChildren(
          textElement('p', 'Unable to reach the local server.', 'tree-message'),
        );
        showEmpty(
          'Your workspace is offline',
          'Keep md2html running in your terminal. We’ll reconnect automatically.',
        );
      }
      if (manual) toast(error.message || 'Could not refresh the workspace.');
    } finally {
      treeLoading = false;
      $('refresh').classList.remove('spinning');
    }
  }

  function showEmpty(
    title = 'A fresh page awaits.',
    description = 'Add a .md file anywhere in this folder. Your documents will appear here automatically.',
  ) {
    currentDocument = null;
    $('document-meta').hidden = true;
    $('mobile-toc').hidden = true;
    $('doc-pagination').hidden = true;
    $('document-footer').hidden = true;
    $('outline').hidden = true;
    $('reader-layout').classList.add('no-outline');
    $('copy-link').disabled = true;
    $('status-path-btn').disabled = true;

    const state = document.createElement('div');
    state.className = 'empty-state';
    const symbol = document.createElement('div');
    symbol.className = 'empty-symbol';
    symbol.innerHTML = icon('book');
    state.append(
      symbol,
      textElement('span', 'LOCAL MARKDOWN READER', 'eyebrow'),
      textElement('h1', title),
      textElement('p', description),
    );
    const retry = textElement('button', 'Refresh workspace', 'retry-button');
    retry.addEventListener('click', () => refreshTree(true));
    state.append(retry);
    $('document').replaceChildren(state);
    $('reading-progress').style.width = '0%';
    $('reading-progress').classList.remove('is-active');
  }

  function closeFolderMenu() {
    $('folder-menu').hidden = true;
    if (activeBreadcrumbTrigger) {
      activeBreadcrumbTrigger.setAttribute('aria-expanded', 'false');
      activeBreadcrumbTrigger = null;
    }
  }

  function openFolderMenu(trigger, dirPath, label) {
    const dirNode = findDirectoryNode(tree, dirPath);
    if (!dirNode) return;
    if (activeBreadcrumbTrigger === trigger && !$('folder-menu').hidden) {
      closeFolderMenu();
      return;
    }
    closeAllPopovers();
    const menu = $('folder-menu');
    menu.replaceChildren(textElement('div', label, 'folder-menu-heading'));

    const dirFiles = collectFiles(dirNode);
    for (const file of dirFiles) {
      const link = document.createElement('a');
      link.className = 'folder-menu-item';
      link.href = `?file=${encodeURIComponent(file.path)}`;
      link.dataset.document = file.path;
      link.setAttribute('role', 'menuitem');
      if (file.path === selectedPath) link.setAttribute('aria-current', 'page');
      link.innerHTML = icon('file');
      const relativeLabel = dirPath
        ? file.path.slice(dirPath.length + 1)
        : file.path;
      link.append(textElement('span', relativeLabel));
      link.addEventListener('click', () => closeFolderMenu());
      menu.append(link);
    }

    const rect = trigger.getBoundingClientRect();
    menu.hidden = false;
    const left = Math.min(rect.left, window.innerWidth - menu.offsetWidth - 12);
    menu.style.top = `${rect.bottom + 6}px`;
    menu.style.left = `${Math.max(12, left)}px`;
    trigger.setAttribute('aria-expanded', 'true');
    activeBreadcrumbTrigger = trigger;
  }

  function updateBreadcrumbs(file) {
    closeFolderMenu();
    const crumbs = document.createDocumentFragment();
    const parts = file.split('/');
    const segments = [
      { label: tree?.name || 'Workspace', dirPath: '' },
      ...parts.slice(0, -1).map((part, index) => ({
        label: part,
        dirPath: parts.slice(0, index + 1).join('/'),
      })),
    ];

    segments.forEach((seg, index) => {
      if (index > 0) {
        crumbs.append(textElement('span', '/', 'slash'));
      }
      const btn = textElement('button', seg.label, 'crumb ancestor');
      btn.title = `Browse ${seg.label}`;
      btn.setAttribute('aria-haspopup', 'menu');
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        openFolderMenu(btn, seg.dirPath, seg.label);
      });
      crumbs.append(btn);
    });

    if (segments.length) {
      crumbs.append(textElement('span', '/', 'slash'));
    }

    const fileName = parts.at(-1) || file;
    const current = textElement('span', fileName, 'crumb current');
    current.title = file;
    current.setAttribute('aria-current', 'page');
    crumbs.append(current);

    $('breadcrumbs').replaceChildren(crumbs);
    $('status-path').textContent = file;
    $('status-path-btn').disabled = false;
  }

  function renderPagination(file) {
    const nav = $('doc-pagination');
    const idx = files.findIndex((entry) => entry.path === file);
    if (idx < 0 || files.length < 2) {
      nav.hidden = true;
      return;
    }
    const prev = idx > 0 ? files[idx - 1] : null;
    const next = idx < files.length - 1 ? files[idx + 1] : null;

    nav.replaceChildren();
    if (prev) {
      const card = document.createElement('a');
      card.className = 'pagination-card prev';
      card.href = `?file=${encodeURIComponent(prev.path)}`;
      card.dataset.document = prev.path;
      const label = document.createElement('span');
      label.className = 'pagination-label';
      label.innerHTML = icon('arrow-left') + '<span>Previous</span>';
      const title = textElement(
        'span',
        stripExtension(prev.name).stem,
        'pagination-title',
      );
      card.append(label, title);
      nav.append(card);
    }
    if (next) {
      const card = document.createElement('a');
      card.className = 'pagination-card next';
      card.href = `?file=${encodeURIComponent(next.path)}`;
      card.dataset.document = next.path;
      const label = document.createElement('span');
      label.className = 'pagination-label';
      label.innerHTML = '<span>Next</span>' + icon('arrow-right');
      const title = textElement(
        'span',
        stripExtension(next.name).stem,
        'pagination-title',
      );
      card.append(label, title);
      nav.append(card);
    }
    nav.hidden = !prev && !next;
  }

  async function selectDocument(
    file,
    { replace = false, hash = '', history = true } = {},
  ) {
    if (history) {
      const url = new URL(location.href);
      url.searchParams.set('file', file);
      url.hash = hash;
      window.history[replace ? 'replaceState' : 'pushState']({}, '', url);
    }
    selectedPath = file;
    revealFile(file);
    renderTree();
    setMobileSidebar(false);
    updateBreadcrumbs(file);
    renderPagination(file);
    await loadDocument(file, false, hash);
  }

  async function loadDocument(file, background = false, hash = '') {
    if (background && documentLoading) return;
    const request = ++documentRequest;
    documentAbort?.abort();
    documentAbort = new AbortController();
    documentLoading = true;
    if (!background) {
      $('document').setAttribute('aria-busy', 'true');
      $('status-detail').textContent = 'Opening document…';
    }
    try {
      const result = await fetchJSON(
        `/api/document?path=${encodeURIComponent(file)}`,
        documentAbort.signal,
      );
      if (request !== documentRequest) return;
      const changed =
        !currentDocument ||
        result.revision !== currentDocument.revision ||
        result.updatedAt !== currentDocument.updatedAt;
      setConnection(true, background && changed);
      if (!background || changed) {
        const oldScroll = $('reader-scroll').scrollTop;
        currentDocument = result;
        renderDocument(result);
        if (background) {
          $('reader-scroll').scrollTop = oldScroll;
        } else {
          $('reader-scroll').scrollTop = 0;
          scrollToHash(hash);
          $('document').focus({ preventScroll: true });
        }
      }
    } catch (error) {
      if (request !== documentRequest || error.name === 'AbortError') return;
      if (error.status) {
        showEmpty(
          'This page is out of reach.',
          error.status === 404
            ? 'The file may have moved or been deleted. Choose another document, or restore this file to keep reading.'
            : error.message,
        );
        $('status-detail').textContent = 'Document unavailable';
      } else {
        setConnection(false);
        if (!background) {
          showEmpty(
            'Unable to open this page.',
            'Check that md2html is still running. We’ll try again automatically.',
          );
        }
      }
    } finally {
      if (request === documentRequest) {
        documentLoading = false;
        $('document').removeAttribute('aria-busy');
      }
    }
  }

  function enhanceCallouts(container) {
    container.querySelectorAll('blockquote').forEach((quote) => {
      const firstP = quote.querySelector(':scope > p:first-child');
      if (!firstP) return;
      const firstNode = firstP.firstChild;
      if (!firstNode || firstNode.nodeType !== Node.TEXT_NODE) return;
      const match = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i.exec(
        firstNode.textContent || '',
      );
      if (!match) return;
      const meta = CALLOUT_TYPES[match[1].toUpperCase()];
      if (!meta) return;

      firstNode.textContent = firstNode.textContent.slice(match[0].length);
      if (
        firstP.firstChild &&
        firstP.firstChild.nodeType === Node.TEXT_NODE &&
        !firstP.firstChild.textContent
      ) {
        firstP.firstChild.remove();
      }
      if (firstP.firstChild?.nodeName === 'BR') firstP.firstChild.remove();
      if (!firstP.textContent.trim() && !firstP.children.length)
        firstP.remove();

      quote.classList.add('callout', `callout-${meta.cls}`);
      const header = document.createElement('div');
      header.className = 'callout-title';
      header.innerHTML = icon(meta.icon);
      header.append(textElement('span', meta.label));
      quote.prepend(header);
    });
  }

  function renderDocument(result) {
    document.title = `${result.title} · md2html`;
    $('document').innerHTML = result.html;
    if (!result.html.trim()) {
      $('document').append(
        textElement('h1', result.title),
        textElement(
          'p',
          'This document is empty. Add some Markdown to bring it to life.',
        ),
      );
    }

    $('document-meta').hidden = false;
    $('document-footer').hidden = false;
    $('copy-link').disabled = false;
    $('reading-time').textContent = `${result.readingMinutes} min read`;
    $('word-count').textContent = `${result.wordCount.toLocaleString()} words`;
    $('document-updated').textContent = formatRelativeTime(result.updatedAt);
    $('document-updated').title =
      `Last modified ${new Date(result.updatedAt).toLocaleString()}`;

    enhanceCallouts($('document'));

    // Enhance code blocks with friendly language label, line count, wrap & copy controls
    $('document')
      .querySelectorAll('pre')
      .forEach((pre) => {
        const code = pre.querySelector('code');
        if (!code) return;
        const wrapper = document.createElement('div');
        wrapper.className = 'code-block';

        const toolbar = document.createElement('div');
        toolbar.className = 'code-toolbar';

        const rawLang =
          [...code.classList]
            .find((name) => name.startsWith('language-'))
            ?.slice(9)
            .toLowerCase() || 'text';
        const displayLang = LANG_LABELS[rawLang] || rawLang;

        const meta = document.createElement('div');
        meta.className = 'code-toolbar-meta';
        meta.innerHTML = icon('code');
        meta.append(textElement('span', displayLang, 'code-lang'));

        const lineCount = (code.textContent || '')
          .replace(/\n$/, '')
          .split('\n').length;
        if (lineCount >= 5) {
          meta.append(textElement('span', `${lineCount} lines`, 'code-lines'));
        }

        const actions = document.createElement('div');
        actions.className = 'code-toolbar-actions';

        const wrapBtn = document.createElement('button');
        wrapBtn.type = 'button';
        wrapBtn.setAttribute('aria-label', 'Toggle line wrapping');
        wrapBtn.setAttribute('aria-pressed', 'false');
        wrapBtn.title = 'Wrap long lines';
        wrapBtn.innerHTML = icon('wrap') + '<span>Wrap</span>';
        wrapBtn.addEventListener('click', () => {
          const wrapped = wrapper.classList.toggle('is-wrapped');
          wrapBtn.setAttribute('aria-pressed', String(wrapped));
        });

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.setAttribute('aria-label', 'Copy code');
        copyBtn.innerHTML = icon('copy') + '<span>Copy</span>';
        copyBtn.addEventListener('click', async () => {
          if (await copyText(code.textContent || '')) {
            copyBtn.classList.add('is-copied');
            copyBtn.innerHTML = icon('check') + '<span>Copied</span>';
            setTimeout(() => {
              copyBtn.classList.remove('is-copied');
              copyBtn.innerHTML = icon('copy') + '<span>Copy</span>';
            }, 2000);
          }
        });

        actions.append(wrapBtn, copyBtn);
        toolbar.append(meta, actions);
        pre.replaceWith(wrapper);
        wrapper.append(toolbar, pre);
      });

    // Wrap tables for horizontal responsiveness
    $('document')
      .querySelectorAll('table')
      .forEach((table) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'table-wrap';
        wrapper.tabIndex = 0;
        wrapper.setAttribute('role', 'region');
        wrapper.setAttribute('aria-label', 'Scrollable table');
        table.replaceWith(wrapper);
        wrapper.append(table);
      });

    // Click-to-zoom lightbox on rendered images
    $('document')
      .querySelectorAll('img')
      .forEach((img) => {
        img.addEventListener('click', () => openLightbox(img));
      });

    // Interactive heading anchors (scroll + copy direct section link)
    $('document')
      .querySelectorAll('h1, h2, h3, h4, h5, h6')
      .forEach((heading) => {
        if (!heading.id) return;
        const anchor = textElement('a', '#', 'heading-anchor');
        anchor.href = `#${encodeURIComponent(heading.id)}`;
        anchor.setAttribute(
          'aria-label',
          `Copy link to ${heading.textContent}`,
        );
        anchor.title = 'Copy section link';
        anchor.addEventListener('click', async (event) => {
          event.preventDefault();
          const url = new URL(location.href);
          url.hash = `#${encodeURIComponent(heading.id)}`;
          window.history.replaceState({}, '', url);
          scrollToHash(url.hash);
          if (await copyText(url.toString())) toast('Section link copied');
        });
        heading.prepend(anchor);
      });

    // Build desktop outline + collapsible mobile/tablet TOC
    const headings = result.headings.filter(
      (heading) => heading.level >= 2 && heading.level <= 4,
    );
    if (!headings.length) headings.push(...result.headings);

    const hasOutline = headings.length > 0;
    $('outline').hidden = !hasOutline;
    $('mobile-toc').hidden = !hasOutline;
    $('mobile-toc').open = false;
    $('reader-layout').classList.toggle('no-outline', !hasOutline);

    const buildOutlineLinks = (forMobile) =>
      headings.map((heading) => {
        const cls =
          heading.level >= 4 ? 'deep' : heading.level === 3 ? 'nested' : '';
        const link = textElement('a', heading.text, cls);
        link.href = `#${encodeURIComponent(heading.id)}`;
        link.dataset.heading = heading.id;
        if (forMobile) {
          link.addEventListener('click', () => {
            $('mobile-toc').open = false;
          });
        }
        return link;
      });

    $('outline-links').replaceChildren(...buildOutlineLinks(false));
    $('mobile-toc-links').replaceChildren(...buildOutlineLinks(true));
    renderPagination(result.path);
    updateProgress();
  }

  function scrollToHash(hash) {
    if (!hash) return;
    try {
      const heading = $('document').querySelector(
        `[id="${CSS.escape(decodeURIComponent(hash.slice(1)))}"]`,
      );
      heading?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    } catch {
      /* Ignore malformed or missing anchors. */
    }
  }

  function updateProgress() {
    const scroller = $('reader-scroll');
    const total = scroller.scrollHeight - scroller.clientHeight;
    const ratio =
      total > 0 ? Math.min(100, (scroller.scrollTop / total) * 100) : 0;
    const bar = $('reading-progress');
    bar.style.width = `${ratio}%`;
    bar.classList.toggle('is-active', ratio > 0.5);

    const outlineLinks = [...$('outline-links').querySelectorAll('a')];
    const mobileLinks = [...$('mobile-toc-links').querySelectorAll('a')];
    if (!outlineLinks.length) return;

    let activeId = outlineLinks[0].dataset.heading;
    const atBottom = total > 40 && scroller.scrollTop >= total - 24;
    if (atBottom) {
      activeId = outlineLinks.at(-1).dataset.heading;
    } else {
      const scrollerTop = scroller.getBoundingClientRect().top;
      for (const link of outlineLinks) {
        const heading = $('document').querySelector(
          `[id="${CSS.escape(link.dataset.heading)}"]`,
        );
        if (
          heading &&
          heading.getBoundingClientRect().top - scrollerTop < 110
        ) {
          activeId = link.dataset.heading;
        }
      }
    }

    const syncList = (links) => {
      links.forEach((link) => {
        const isActive = link.dataset.heading === activeId;
        link.classList.toggle('active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };
    syncList(outlineLinks);
    syncList(mobileLinks);
  }

  async function copyText(value) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const input = document.createElement('textarea');
        input.value = value;
        input.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
        document.body.append(input);
        input.select();
        const copied = document.execCommand('copy');
        input.remove();
        if (!copied) throw new Error('Clipboard unavailable');
      }
      return true;
    } catch {
      toast(
        'Clipboard unavailable. You can select and copy the text manually.',
      );
      return false;
    }
  }

  let drawerAnimTimer;

  /* ── Sidebar Drawer, Desktop Collapse & Drag Resizer ─── */
  function setMobileSidebar(open, animate = false) {
    const sidebar = $('sidebar');
    const wasOpen = sidebar.classList.contains('open');
    if (animate && mobile.matches) {
      sidebar.classList.add('is-drawer-animating');
      clearTimeout(drawerAnimTimer);
      drawerAnimTimer = setTimeout(() => {
        sidebar.classList.remove('is-drawer-animating');
      }, 240);
    } else {
      sidebar.classList.remove('is-drawer-animating');
    }
    sidebar.classList.toggle('open', open);
    $('sidebar-backdrop').hidden = !open || !mobile.matches;
    if (mobile.matches) {
      $('sidebar-toggle').setAttribute('aria-expanded', String(open));
      sidebar.inert = !open;
      $('main').inert = open;
      if (open) $('close-sidebar').focus();
      else if (wasOpen) $('sidebar-toggle').focus();
    } else {
      sidebar.inert = false;
      $('main').inert = false;
      $('sidebar-toggle').setAttribute(
        'aria-expanded',
        String(
          !window.markdownPrefs.state.sidebarCollapsed &&
            !document.body.classList.contains('focus-mode'),
        ),
      );
    }
  }

  function toggleSidebar() {
    if (mobile.matches) {
      setMobileSidebar(!$('sidebar').classList.contains('open'), true);
      return;
    }
    if (document.body.classList.contains('focus-mode')) {
      setFocusMode(false);
      window.markdownPrefs.setSidebarCollapsed(false);
    } else {
      window.markdownPrefs.setSidebarCollapsed(
        !window.markdownPrefs.state.sidebarCollapsed,
      );
    }
    $('sidebar-toggle').setAttribute(
      'aria-expanded',
      String(!window.markdownPrefs.state.sidebarCollapsed),
    );
  }

  function setFocusMode(active) {
    document.body.classList.toggle('focus-mode', active);
    $('focus-mode').setAttribute('aria-pressed', String(active));
    $('focus-mode').innerHTML = icon(active ? 'shrink' : 'expand');
    $('focus-mode').title = active
      ? 'Exit focus mode (Esc)'
      : 'Focus mode (Alt+F)';
    $('sidebar-toggle').setAttribute(
      'aria-expanded',
      String(!active && !window.markdownPrefs.state.sidebarCollapsed),
    );
  }

  // Sidebar drag resizing on desktop
  $('sidebar-resizer').addEventListener('pointerdown', (event) => {
    if (mobile.matches) return;
    event.preventDefault();
    const sidebar = $('sidebar');
    sidebar.classList.add('is-resizing');
    const onMove = (moveEvent) => {
      window.markdownPrefs.setSidebarWidth(moveEvent.clientX);
    };
    const onUp = () => {
      sidebar.classList.remove('is-resizing');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  /* ── Display & Typography Preferences Popover ────────── */
  function closeDisplayPopover() {
    $('display-popover').hidden = true;
    $('display-toggle').setAttribute('aria-expanded', 'false');
  }

  function toggleDisplayPopover() {
    const popover = $('display-popover');
    const willOpen = popover.hidden;
    closeAllPopovers();
    if (!willOpen) return;

    popover.hidden = false;
    const rect = $('display-toggle').getBoundingClientRect();
    const left = Math.min(
      rect.right - popover.offsetWidth,
      window.innerWidth - popover.offsetWidth - 12,
    );
    popover.style.top = `${rect.bottom + 8}px`;
    popover.style.left = `${Math.max(12, left)}px`;
    $('display-toggle').setAttribute('aria-expanded', 'true');
  }

  function closeAllPopovers() {
    closeDisplayPopover();
    closeFolderMenu();
  }

  /* ── Image Lightbox ──────────────────────────────────── */
  function openLightbox(img) {
    lightboxReturnFocus = document.activeElement;
    $('lightbox-img').src = img.currentSrc || img.src;
    $('lightbox-img').alt = img.alt || '';
    const caption = img.title || img.alt || '';
    $('lightbox-caption').textContent = caption;
    $('lightbox-caption').hidden = !caption;
    $('lightbox').hidden = false;
    $('lightbox-close').focus();
  }

  function closeLightbox() {
    if ($('lightbox').hidden) return;
    $('lightbox').hidden = true;
    $('lightbox-img').removeAttribute('src');
    lightboxReturnFocus?.focus?.();
    lightboxReturnFocus = null;
  }

  /* ── Keyboard Shortcuts Modal ────────────────────────── */
  const SHORTCUTS = [
    ['Search documents, text & commands', [modKey, 'K']],
    ['Filter files in sidebar', ['/']],
    ['Toggle sidebar', [modKey, '\\']],
    ['Toggle focus mode', ['Alt', 'F']],
    ['Cycle theme (System / Light / Dark)', ['Alt', 'T']],
    ['Previous / next document', ['Alt', '← / →']],
    ['Scroll to top / bottom', ['Home / End']],
    ['Show keyboard shortcuts', ['?']],
    ['Close overlay or clear filter', ['Esc']],
  ];

  $('shortcuts-grid').replaceChildren(
    ...SHORTCUTS.map(([label, keys]) => {
      const row = document.createElement('div');
      row.className = 'shortcut-row';
      row.append(textElement('span', label));
      const keyGroup = document.createElement('span');
      keyGroup.className = 'shortcut-keys';
      keys.forEach((key) => keyGroup.append(textElement('kbd', key)));
      row.append(keyGroup);
      return row;
    }),
  );

  function openShortcuts() {
    closeAllPopovers();
    closePalette();
    shortcutsReturnFocus = document.activeElement;
    $('shortcuts-modal').hidden = false;
    $('close-shortcuts').focus();
  }

  function closeShortcuts() {
    if ($('shortcuts-modal').hidden) return;
    $('shortcuts-modal').hidden = true;
    shortcutsReturnFocus?.focus?.();
    shortcutsReturnFocus = null;
  }

  /* ── Command Palette (Files + Headings + Full-Text + Actions) ─ */
  function createHighlightedNode(text, query) {
    const fragment = document.createDocumentFragment();
    if (!query) {
      fragment.append(document.createTextNode(text));
      return fragment;
    }
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    let cursor = 0;
    let index = lowerText.indexOf(lowerQuery);
    while (index !== -1) {
      if (index > cursor) {
        fragment.append(document.createTextNode(text.slice(cursor, index)));
      }
      const mark = document.createElement('mark');
      mark.textContent = text.slice(index, index + query.length);
      fragment.append(mark);
      cursor = index + query.length;
      index = lowerText.indexOf(lowerQuery, cursor);
    }
    if (cursor < text.length) {
      fragment.append(document.createTextNode(text.slice(cursor)));
    }
    return fragment;
  }

  function buildPaletteCommands() {
    const prefs = window.markdownPrefs.state;
    const theme = window.markdownTheme;
    return [
      {
        group: 'Commands',
        icon: 'monitor',
        title: 'Theme: System (Default)',
        subtitle: `Follow operating system (${theme.resolved === 'dark' ? 'Dark' : 'Light'})`,
        meta: theme.preference === 'system' ? 'Active' : '',
        keywords: 'theme system auto default appearance',
        run: () => {
          theme.apply('system', true);
          toast('Theme set to System');
        },
      },
      {
        group: 'Commands',
        icon: 'sun',
        title: 'Theme: Light',
        subtitle: 'Warm paper appearance',
        meta: theme.preference === 'light' ? 'Active' : '',
        keywords: 'theme light paper bright appearance',
        run: () => {
          theme.apply('light', true);
          toast('Theme set to Light');
        },
      },
      {
        group: 'Commands',
        icon: 'moon',
        title: 'Theme: Dark',
        subtitle: 'Quiet obsidian appearance',
        meta: theme.preference === 'dark' ? 'Active' : '',
        keywords: 'theme dark night obsidian appearance',
        run: () => {
          theme.apply('dark', true);
          toast('Theme set to Dark');
        },
      },
      {
        group: 'Commands',
        icon: 'expand',
        title: document.body.classList.contains('focus-mode')
          ? 'Exit Focus Mode'
          : 'Enter Focus Mode',
        subtitle: 'Hide sidebars for distraction-free reading',
        meta: 'Alt+F',
        keywords: 'focus zen hide sidebars distraction free',
        run: () =>
          setFocusMode(!document.body.classList.contains('focus-mode')),
      },
      {
        group: 'Commands',
        icon: 'panel',
        title: prefs.sidebarCollapsed ? 'Show Sidebar' : 'Hide Sidebar',
        subtitle: 'Toggle the file explorer panel',
        meta: `${modKey}+\\`,
        keywords: 'sidebar explorer toggle panel',
        run: () => toggleSidebar(),
      },
      {
        group: 'Commands',
        icon: 'book',
        title:
          prefs.font === 'serif'
            ? 'Switch Typeface to Sans-serif'
            : 'Switch Typeface to Serif',
        subtitle: 'Change reading typography style',
        meta: prefs.font === 'serif' ? 'Serif' : 'Sans',
        keywords: 'font typeface serif sans typography reading',
        run: () => {
          window.markdownPrefs.setFont(
            prefs.font === 'serif' ? 'sans' : 'serif',
          );
          toast(
            `Typeface: ${window.markdownPrefs.state.font === 'serif' ? 'Serif' : 'Sans-serif'}`,
          );
        },
      },
      {
        group: 'Commands',
        icon: 'link',
        title: 'Copy Document Link',
        subtitle: selectedPath || 'Copy current URL',
        meta: '',
        keywords: 'copy link share url',
        run: async () => {
          if (await copyText(location.href)) toast('Document link copied');
        },
      },
      {
        group: 'Commands',
        icon: 'refresh',
        title: 'Refresh Workspace',
        subtitle: 'Rescan folders and reload active document',
        meta: '',
        keywords: 'refresh reload scan update',
        run: () => refreshTree(true),
      },
      {
        group: 'Commands',
        icon: 'printer',
        title: 'Print / Save as PDF',
        subtitle: 'Open browser print dialog with clean print layout',
        meta: `${modKey}+P`,
        keywords: 'print pdf export',
        run: () => window.print(),
      },
    ];
  }

  function renderPaletteList(items, highlightQuery = '') {
    paletteItems = items;
    paletteIndex = 0;
    const container = $('palette-results');
    container.replaceChildren();

    if (!items.length) {
      container.append(
        textElement(
          'div',
          highlightQuery
            ? `No matching documents, headings, or commands for “${highlightQuery}”.`
            : 'No documents available.',
          'palette-empty',
        ),
      );
      return;
    }

    let currentGroup = '';
    items.forEach((item, index) => {
      if (item.group !== currentGroup) {
        currentGroup = item.group;
        container.append(textElement('div', currentGroup, 'palette-group'));
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `palette-item${index === 0 ? ' is-selected' : ''}`;
      button.setAttribute('role', 'option');
      button.setAttribute('aria-selected', String(index === 0));
      button.dataset.index = String(index);

      const iconWrap = document.createElement('span');
      iconWrap.className = 'palette-item-icon';
      iconWrap.innerHTML = icon(item.icon || 'file');

      const body = document.createElement('div');
      body.className = 'palette-item-body';

      const title = document.createElement('div');
      title.className = 'palette-item-title';
      title.append(createHighlightedNode(item.title, highlightQuery));
      body.append(title);

      if (item.subtitle) {
        const sub = document.createElement('div');
        sub.className = 'palette-item-sub';
        sub.append(createHighlightedNode(item.subtitle, highlightQuery));
        body.append(sub);
      }

      button.append(iconWrap, body);
      if (item.meta) {
        button.append(textElement('span', item.meta, 'palette-item-meta'));
      }

      button.addEventListener('mouseenter', () => setPaletteSelection(index));
      button.addEventListener('click', () => executePaletteItem(index));
      container.append(button);
    });
  }

  function setPaletteSelection(index) {
    if (!paletteItems.length) return;
    paletteIndex =
      ((index % paletteItems.length) + paletteItems.length) %
      paletteItems.length;
    const nodes = [...$('palette-results').querySelectorAll('.palette-item')];
    nodes.forEach((node, idx) => {
      const selected = idx === paletteIndex;
      node.classList.toggle('is-selected', selected);
      node.setAttribute('aria-selected', String(selected));
      if (selected) node.scrollIntoView({ block: 'nearest' });
    });
  }

  function executePaletteItem(index) {
    const item = paletteItems[index];
    if (!item) return;
    closePalette(false);
    item.run();
  }

  function updatePalette() {
    clearTimeout(searchDebounce);
    searchAbort?.abort();

    const raw = $('palette-input').value.trim();
    const commands = buildPaletteCommands();

    // Mode 1: Command prefix ">"
    if (raw.startsWith('>')) {
      const q = raw.slice(1).trim().toLowerCase();
      const matched = commands.filter(
        (cmd) =>
          !q ||
          cmd.title.toLowerCase().includes(q) ||
          cmd.subtitle.toLowerCase().includes(q) ||
          cmd.keywords.includes(q),
      );
      renderPaletteList(matched, q);
      return;
    }

    // Mode 2: Headings in current document "#"
    if (raw.startsWith('#')) {
      const q = raw.slice(1).trim().toLowerCase();
      const headings = (currentDocument?.headings ?? [])
        .filter((h) => !q || h.text.toLowerCase().includes(q))
        .map((h) => ({
          group: 'On This Page',
          icon: 'hash',
          title: h.text,
          subtitle: `Heading H${h.level}`,
          meta: '',
          run: () => {
            const url = new URL(location.href);
            url.hash = `#${encodeURIComponent(h.id)}`;
            window.history.replaceState({}, '', url);
            scrollToHash(url.hash);
          },
        }));
      renderPaletteList(headings, q);
      return;
    }

    // Mode 3: Empty query -> All files + Quick headings + Top commands
    if (!raw) {
      const items = [
        ...files.slice(0, 10).map((file) => ({
          group: 'Documents',
          icon: 'file',
          title: stripExtension(file.name).stem,
          subtitle: file.path,
          meta: file.path === selectedPath ? 'Current' : '',
          run: () => selectDocument(file.path),
        })),
        ...commands.slice(0, 5),
      ];
      renderPaletteList(items, '');
      return;
    }

    // Mode 4: Instant local matches (files + headings + commands) + debounced full-text search
    const q = raw.toLowerCase();
    const localFiles = files
      .filter((file) => file.path.toLowerCase().includes(q))
      .slice(0, 8)
      .map((file) => ({
        group: 'Documents',
        icon: 'file',
        title: stripExtension(file.name).stem,
        subtitle: file.path,
        meta: file.path === selectedPath ? 'Current' : '',
        run: () => selectDocument(file.path),
      }));

    const localHeadings = (currentDocument?.headings ?? [])
      .filter((h) => h.text.toLowerCase().includes(q))
      .slice(0, 5)
      .map((h) => ({
        group: 'On This Page',
        icon: 'hash',
        title: h.text,
        subtitle: selectedPath || '',
        meta: `H${h.level}`,
        run: () => {
          const url = new URL(location.href);
          url.hash = `#${encodeURIComponent(h.id)}`;
          window.history.replaceState({}, '', url);
          scrollToHash(url.hash);
        },
      }));

    const localCommands = commands
      .filter(
        (cmd) =>
          cmd.title.toLowerCase().includes(q) ||
          cmd.subtitle.toLowerCase().includes(q) ||
          cmd.keywords.includes(q),
      )
      .slice(0, 4);

    renderPaletteList([...localFiles, ...localHeadings, ...localCommands], raw);

    // Fetch full-text search across workspace
    if (raw.length >= 2) {
      searchDebounce = setTimeout(async () => {
        searchAbort = new AbortController();
        try {
          const data = await fetchJSON(
            `/api/search?q=${encodeURIComponent(raw)}`,
            searchAbort.signal,
          );
          if ($('command-palette').hidden) return;
          if ($('palette-input').value.trim() !== raw) return;

          const seenPaths = new Set(localFiles.map((item) => item.subtitle));
          const contentMatches = [];
          for (const result of data.results || []) {
            if (result.matchType === 'title' || result.matchType === 'path') {
              if (seenPaths.has(result.path)) continue;
              seenPaths.add(result.path);
              localFiles.push({
                group: 'Documents',
                icon: 'file',
                title: result.title,
                subtitle: result.snippet || result.path,
                meta: result.path,
                run: () => selectDocument(result.path),
              });
            } else {
              contentMatches.push({
                group: 'Matches in Workspace',
                icon: result.matchType === 'heading' ? 'hash' : 'file',
                title: result.title,
                subtitle: result.snippet,
                meta: result.headingText
                  ? `# ${result.headingText}`
                  : result.path,
                run: () =>
                  selectDocument(result.path, {
                    hash: result.headingId
                      ? `#${encodeURIComponent(result.headingId)}`
                      : '',
                  }),
              });
            }
          }

          renderPaletteList(
            [
              ...localFiles,
              ...localHeadings,
              ...contentMatches.slice(0, 12),
              ...localCommands,
            ],
            raw,
          );
        } catch {
          /* Ignore aborted or transient search errors. */
        }
      }, 110);
    }
  }

  function openPalette(initialValue = '') {
    closeAllPopovers();
    closeShortcuts();
    paletteReturnFocus = document.activeElement;
    $('command-palette').hidden = false;
    $('palette-input').value = initialValue;
    $('palette-input').focus();
    updatePalette();
  }

  function closePalette(restoreFocus = true) {
    if ($('command-palette').hidden) return;
    clearTimeout(searchDebounce);
    searchAbort?.abort();
    $('command-palette').hidden = true;
    if (restoreFocus) paletteReturnFocus?.focus?.();
    paletteReturnFocus = null;
  }

  /* ── Event Bindings ──────────────────────────────────── */
  $('file-tree').addEventListener('click', (event) => {
    const folder = event.target.closest('[data-folder]');
    if (!folder) return;
    const path = folder.dataset.folder;
    if (expanded.has(path)) expanded.delete(path);
    else expanded.add(path);
    renderTree();
    [...$('file-tree').querySelectorAll('[data-folder]')]
      .find((button) => button.dataset.folder === path)
      ?.focus();
  });

  document.addEventListener('click', (event) => {
    // Handle local markdown document links anywhere in the app
    const link = event.target.closest('a[data-document]');
    if (
      link &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey &&
      event.button === 0
    ) {
      event.preventDefault();
      selectDocument(link.dataset.document, { hash: new URL(link.href).hash });
      return;
    }

    // Dismiss popovers when clicking outside
    if (
      !$('display-popover').hidden &&
      !event.target.closest('#display-popover') &&
      !event.target.closest('#display-toggle')
    ) {
      closeDisplayPopover();
    }
    if (
      !$('folder-menu').hidden &&
      !event.target.closest('#folder-menu') &&
      !event.target.closest('#breadcrumbs')
    ) {
      closeFolderMenu();
    }
  });

  // Inline sidebar filter + keyboard navigation
  $('search').addEventListener('input', renderTree);
  $('clear-search').addEventListener('click', () => {
    $('search').value = '';
    renderTree();
    $('search').focus();
  });
  $('search').addEventListener('keydown', (event) => {
    const fileRows = [...$('file-tree').querySelectorAll('a[data-document]')];
    if (!fileRows.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      filterFocusIndex = (filterFocusIndex + 1) % fileRows.length;
      fileRows.forEach((row, idx) =>
        row.classList.toggle('is-focused', idx === filterFocusIndex),
      );
      fileRows[filterFocusIndex]?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      filterFocusIndex =
        filterFocusIndex <= 0 ? fileRows.length - 1 : filterFocusIndex - 1;
      fileRows.forEach((row, idx) =>
        row.classList.toggle('is-focused', idx === filterFocusIndex),
      );
      fileRows[filterFocusIndex]?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = fileRows[Math.max(0, filterFocusIndex)];
      if (target) selectDocument(target.dataset.document);
    }
  });

  $('refresh').addEventListener('click', () => refreshTree(true));
  $('collapse').addEventListener('click', () => {
    if (!tree) return;
    const allDirs = collectAllDirs(tree);
    const hasExpandedSubdir = [...allDirs].some(
      (dir) => dir !== '' && expanded.has(dir),
    );
    expanded = hasExpandedSubdir ? new Set(['']) : allDirs;
    $('search').value = '';
    renderTree();
  });

  // Theme & Reader preference controls (both sidebar & display popover)
  document.querySelectorAll('[data-theme-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      window.markdownTheme.apply(button.dataset.themeChoice, true);
    });
  });
  document.querySelectorAll('[data-pref-font]').forEach((button) => {
    button.addEventListener('click', () => {
      window.markdownPrefs.setFont(button.dataset.prefFont);
    });
  });
  document.querySelectorAll('[data-pref-size]').forEach((button) => {
    button.addEventListener('click', () => {
      window.markdownPrefs.setSize(button.dataset.prefSize);
    });
  });
  document.querySelectorAll('[data-pref-width]').forEach((button) => {
    button.addEventListener('click', () => {
      window.markdownPrefs.setWidth(button.dataset.prefWidth);
    });
  });

  $('sidebar-toggle').addEventListener('click', toggleSidebar);
  $('close-sidebar').addEventListener('click', () =>
    setMobileSidebar(false, true),
  );
  $('sidebar-backdrop').addEventListener('click', () =>
    setMobileSidebar(false, true),
  );
  $('display-toggle').addEventListener('click', (event) => {
    event.stopPropagation();
    toggleDisplayPopover();
  });

  $('open-command-palette').addEventListener('click', () => openPalette());
  $('command-palette').addEventListener('click', (event) => {
    if (event.target === $('command-palette')) closePalette();
  });
  $('palette-input').addEventListener('input', updatePalette);
  $('palette-input').addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setPaletteSelection(paletteIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setPaletteSelection(paletteIndex - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      executePaletteItem(paletteIndex);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closePalette();
    }
  });

  $('open-shortcuts').addEventListener('click', openShortcuts);
  $('close-shortcuts').addEventListener('click', closeShortcuts);
  $('shortcuts-modal').addEventListener('click', (event) => {
    if (event.target === $('shortcuts-modal')) closeShortcuts();
  });

  $('lightbox-close').addEventListener('click', closeLightbox);
  $('lightbox').addEventListener('click', (event) => {
    if (event.target === $('lightbox') || event.target === $('lightbox-img'))
      closeLightbox();
  });

  $('copy-link').addEventListener('click', async () => {
    if (await copyText(location.href)) toast('Document link copied');
  });
  $('status-path-btn').addEventListener('click', async () => {
    if (selectedPath && (await copyText(selectedPath))) {
      toast(`Copied path: ${selectedPath}`);
    }
  });
  $('focus-mode').addEventListener('click', () => {
    setFocusMode(!document.body.classList.contains('focus-mode'));
  });
  $('back-to-top').addEventListener('click', () =>
    $('reader-scroll').scrollTo({ top: 0, behavior: 'smooth' }),
  );

  mobile.addEventListener('change', () => {
    setFocusMode(false);
    closeAllPopovers();
    setMobileSidebar(false);
  });

  /* ── Global Keyboard Shortcuts ───────────────────────── */
  document.addEventListener('keydown', (event) => {
    const tag = document.activeElement?.tagName;
    const isTyping =
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      document.activeElement?.isContentEditable;

    // ⌘K / Ctrl+K -> Command Palette
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if ($('command-palette').hidden) openPalette();
      else closePalette();
      return;
    }

    // ⌘\ / Ctrl+\ -> Toggle Sidebar
    if ((event.metaKey || event.ctrlKey) && event.key === '\\') {
      event.preventDefault();
      toggleSidebar();
      return;
    }

    // Escape -> Dismiss active layer cleanly
    if (event.key === 'Escape') {
      if (!$('lightbox').hidden) {
        closeLightbox();
        return;
      }
      if (!$('shortcuts-modal').hidden) {
        closeShortcuts();
        return;
      }
      if (!$('command-palette').hidden) {
        closePalette();
        return;
      }
      if (!$('display-popover').hidden || !$('folder-menu').hidden) {
        closeAllPopovers();
        return;
      }
      if ($('search').value && document.activeElement === $('search')) {
        $('search').value = '';
        renderTree();
        return;
      }
      if (mobile.matches && $('sidebar').classList.contains('open')) {
        setMobileSidebar(false, true);
        return;
      }
      if (document.body.classList.contains('focus-mode')) {
        setFocusMode(false);
        return;
      }
    }

    // Mobile drawer focus trap
    if (
      event.key === 'Tab' &&
      mobile.matches &&
      $('sidebar').classList.contains('open')
    ) {
      const focusable = [
        ...$('sidebar').querySelectorAll('a, button, input'),
      ].filter(
        (element) => !element.disabled && element.getClientRects().length,
      );
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
      return;
    }

    if (isTyping || !$('command-palette').hidden || !$('lightbox').hidden)
      return;

    // "/" -> Focus sidebar file filter
    if (
      event.key === '/' &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey
    ) {
      event.preventDefault();
      if (document.body.classList.contains('focus-mode')) setFocusMode(false);
      if (mobile.matches) setMobileSidebar(true, true);
      else if (window.markdownPrefs.state.sidebarCollapsed)
        window.markdownPrefs.setSidebarCollapsed(false);
      $('search').focus();
      $('search').select();
      return;
    }

    // "?" -> Keyboard shortcuts modal
    if (
      event.key === '?' &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey
    ) {
      event.preventDefault();
      if ($('shortcuts-modal').hidden) openShortcuts();
      else closeShortcuts();
      return;
    }

    // Alt+F -> Toggle focus mode
    if (
      event.altKey &&
      !event.metaKey &&
      !event.ctrlKey &&
      event.key.toLowerCase() === 'f'
    ) {
      event.preventDefault();
      setFocusMode(!document.body.classList.contains('focus-mode'));
      return;
    }

    // Alt+T -> Cycle theme (System -> Light -> Dark)
    if (
      event.altKey &&
      !event.metaKey &&
      !event.ctrlKey &&
      event.key.toLowerCase() === 't'
    ) {
      event.preventDefault();
      const next = window.markdownTheme.cycle();
      const label =
        next === 'system'
          ? `System (${window.markdownTheme.resolved === 'dark' ? 'Dark' : 'Light'})`
          : next === 'dark'
            ? 'Dark'
            : 'Light';
      toast(`Theme: ${label}`);
      return;
    }

    // Alt+Left / Alt+Right -> Prev / Next document
    if (
      event.altKey &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
    ) {
      const idx = files.findIndex((file) => file.path === selectedPath);
      if (idx >= 0) {
        const nextIdx = event.key === 'ArrowLeft' ? idx - 1 : idx + 1;
        if (files[nextIdx]) {
          event.preventDefault();
          selectDocument(files[nextIdx].path);
        }
      }
      return;
    }

    // Smooth reader scroll when focus isn't inside the inner scroll container
    if (
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      (event.key === 'Home' || event.key === 'End')
    ) {
      event.preventDefault();
      $('reader-scroll').scrollTo({
        top: event.key === 'Home' ? 0 : $('reader-scroll').scrollHeight,
        behavior: 'smooth',
      });
    }
  });

  window.addEventListener('popstate', () => {
    const file = new URL(location.href).searchParams.get('file');
    if (file && file !== selectedPath) {
      selectDocument(file, { history: false, hash: location.hash });
    } else if (file) {
      scrollToHash(location.hash);
    } else {
      selectedPath = null;
      refreshTree();
    }
  });
  window.addEventListener('hashchange', () => scrollToHash(location.hash));
  $('reader-scroll').addEventListener('scroll', updateProgress, {
    passive: true,
  });
  window.addEventListener(
    'resize',
    () => {
      closeAllPopovers();
      updateProgress();
    },
    { passive: true },
  );

  async function poll() {
    if (document.hidden) return;
    await refreshTree();
    if (selectedPath) await loadDocument(selectedPath, true);
  }

  setMobileSidebar(false);
  refreshTree();
  setInterval(poll, 5000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) poll();
  });
})();
