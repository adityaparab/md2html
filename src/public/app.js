(() => {
  'use strict';
  const elements = Object.fromEntries(
    [...document.querySelectorAll('[id]')].map((element) => [
      element.id,
      element,
    ]),
  );
  const $ = (id) => elements[id];
  const paths = {
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    folder:
      '<path d="M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/>',
    file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8Z"/><path d="M14 3v5h5M8 13h8m-8 4h5"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    refresh: '<path d="M20 7a9 9 0 1 0 1 8M20 3v5h-5"/>',
    collapse:
      '<path d="M7 3h13a1 1 0 0 1 1 1v13M4 7h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Zm3 7h6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    moon: '<path d="M20.8 13a9 9 0 0 1-9.8-9.8A9 9 0 1 0 20.8 13Z"/>',
    monitor:
      '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
    link: '<path d="m10 13 4-4m-6 6-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m4 2 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(1 -1)"/>',
    expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    leaf: '<path d="M20 3c-7 0-16 2-16 10a7 7 0 0 0 7 7c8 0 9-10 9-17ZM4 21 15 10M9 16v-5m0 5h5"/>',
    'arrow-up': '<path d="M12 20V4m-6 6 6-6 6 6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    panel:
      '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h4"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>',
    book: '<path d="M12 5v16M3 4h5a4 4 0 0 1 4 3 4 4 0 0 1 4-3h5v16h-5a4 4 0 0 0-4 1 4 4 0 0 0-4-1H3Z"/>',
  };
  const icon = (name, className = '') =>
    `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.file}</svg>`;
  document.querySelectorAll('[data-icon]').forEach((element) => {
    element.innerHTML = icon(element.dataset.icon);
  });
  window.markdownTheme.apply(window.markdownTheme.preference);
  if (!/Mac|iPhone|iPad/.test(navigator.platform))
    $('search-shortcut').textContent = 'Ctrl K';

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
  let toastTimer;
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
    }, 3000);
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

  function setConnection(online) {
    $('connection-status').classList.toggle('offline', !online);
    $('connection-status').replaceChildren(
      document.createElement('span'),
      document.createTextNode(online ? 'Live' : 'Offline'),
    );
    $('connection-status').title = online
      ? 'Documents refresh automatically every 5 seconds'
      : 'Reconnecting to the local server…';
    $('status-detail').textContent = online
      ? 'All changes up to date'
      : 'Waiting for the local server';
  }

  function collectFiles(node) {
    return node.type === 'file' ? [node] : node.children.flatMap(collectFiles);
  }

  function renderTree() {
    if (!tree) return;
    const query = $('search').value.trim().toLowerCase();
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
        const isExpanded = query || expanded.has(node.path);
        row.dataset.folder = node.path;
        row.setAttribute('aria-expanded', String(Boolean(isExpanded)));
        row.innerHTML = icon('chevron', 'chevron') + icon('folder');
        row.append(textElement('span', node.name, 'file-name'));
        li.append(row);
        if (isExpanded) {
          const children = document.createElement('ul');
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
        row.append(textElement('span', node.name, 'file-name'));
        li.append(row);
      }
      return li;
    };
    const list = document.createElement('ul');
    const root = renderNode(tree, 0);
    if (root) list.append(root);
    $('file-tree').replaceChildren(list);
    if (!root)
      $('file-tree').append(
        textElement(
          'p',
          `No documents match “${$('search').value.trim()}”.`,
          'tree-message',
        ),
      );
    else if (!files.length)
      $('file-tree').append(
        textElement(
          'p',
          'No Markdown files here yet. Add a .md file to get started.',
          'tree-message',
        ),
      );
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
        if (initial)
          tree.children
            .filter((node) => node.type === 'directory')
            .forEach((node) => expanded.add(node.path));
        $('workspace-name').textContent = tree.name;
        $('workspace-count').textContent =
          `${result.count} Markdown ${result.count === 1 ? 'document' : 'documents'}`;
        renderTree();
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
        if (requested || defaultFile)
          await selectDocument(requested || defaultFile.path, {
            replace: true,
            hash: location.hash,
          });
        else showEmpty();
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
    $('document-footer').hidden = true;
    $('outline').hidden = true;
    $('copy-link').disabled = true;
    const state = document.createElement('div');
    state.className = 'empty-state';
    const symbol = document.createElement('div');
    symbol.className = 'empty-symbol';
    symbol.innerHTML = icon('book');
    state.append(
      symbol,
      textElement('span', 'YOUR PERSONAL READING SPACE', 'eyebrow'),
      textElement('h1', title),
      textElement('p', description),
    );
    const retry = textElement('button', 'Refresh workspace', 'retry-button');
    retry.addEventListener('click', () => refreshTree(true));
    state.append(retry);
    $('document').replaceChildren(state);
    $('reading-progress').style.width = '0%';
  }

  function updateBreadcrumbs(file) {
    const crumbs = document.createDocumentFragment();
    const home = document.createElement('span');
    home.className = 'ancestor';
    home.innerHTML = icon('home');
    crumbs.append(home);
    const segments = [tree?.name || 'Workspace', ...file.split('/')];
    segments.forEach((segment, index) => {
      const last = index === segments.length - 1;
      if (index)
        crumbs.append(
          textElement('span', '/', `slash${last ? '' : ' ancestor-slash'}`),
        );
      const crumb = textElement(
        'span',
        segment,
        `crumb ${last ? 'current' : 'ancestor'}`,
      );
      crumb.title = segment;
      if (last) crumb.setAttribute('aria-current', 'page');
      crumbs.append(crumb);
    });
    $('breadcrumbs').replaceChildren(crumbs);
    $('status-path').textContent = file;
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
    setSidebar(false);
    updateBreadcrumbs(file);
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
      setConnection(true);
      if (
        !background ||
        result.revision !== currentDocument?.revision ||
        result.updatedAt !== currentDocument?.updatedAt
      ) {
        const oldScroll = $('reader-scroll').scrollTop;
        currentDocument = result;
        renderDocument(result);
        if (background) $('reader-scroll').scrollTop = oldScroll;
        else {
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
        if (!background)
          showEmpty(
            'Unable to open this page.',
            'Check that md2html is still running. We’ll try again automatically.',
          );
      }
    } finally {
      if (request === documentRequest) {
        documentLoading = false;
        $('document').removeAttribute('aria-busy');
      }
    }
  }

  function renderDocument(result) {
    document.title = `${result.title} · md2html`;
    $('document').innerHTML = result.html;
    if (!result.html.trim())
      $('document').append(
        textElement('h1', result.title),
        textElement(
          'p',
          'This document is empty. Add some Markdown to bring it to life.',
        ),
      );
    $('document-meta').hidden = false;
    $('document-footer').hidden = false;
    $('copy-link').disabled = false;
    $('reading-time').textContent = `${result.readingMinutes} min read`;
    $('word-count').textContent = `${result.wordCount.toLocaleString()} words`;
    $('document-meta').title =
      `Last updated ${new Date(result.updatedAt).toLocaleString()}`;
    $('document')
      .querySelectorAll('pre')
      .forEach((pre) => {
        const code = pre.querySelector('code');
        if (!code) return;
        const wrapper = document.createElement('div');
        wrapper.className = 'code-block';
        const toolbar = document.createElement('div');
        toolbar.className = 'code-toolbar';
        const language =
          [...code.classList]
            .find((name) => name.startsWith('language-'))
            ?.slice(9) || 'text';
        const label = document.createElement('span');
        label.innerHTML = icon('code');
        label.append(document.createTextNode(language));
        const copy = document.createElement('button');
        copy.setAttribute('aria-label', 'Copy code');
        copy.innerHTML = icon('copy') + '<span>Copy</span>';
        copy.addEventListener('click', async () => {
          if (await copyText(code.textContent)) {
            copy.innerHTML = icon('check') + '<span>Copied</span>';
            setTimeout(() => {
              copy.innerHTML = icon('copy') + '<span>Copy</span>';
            }, 2000);
          }
        });
        toolbar.append(label, copy);
        pre.replaceWith(wrapper);
        wrapper.append(toolbar, pre);
      });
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
    $('document')
      .querySelectorAll('h1, h2, h3, h4, h5, h6')
      .forEach((heading) => {
        if (!heading.id) return;
        const anchor = textElement('a', '#', 'heading-anchor');
        anchor.href = `#${encodeURIComponent(heading.id)}`;
        anchor.setAttribute('aria-label', `Link to ${heading.textContent}`);
        heading.prepend(anchor);
      });
    const headings = result.headings.filter(
      (heading) => heading.level >= 2 && heading.level <= 3,
    );
    if (!headings.length) headings.push(...result.headings);
    $('outline').hidden = !headings.length;
    $('outline-links').replaceChildren(
      ...headings.map((heading) => {
        const link = textElement(
          'a',
          heading.text,
          heading.level > 2 ? 'nested' : '',
        );
        link.href = `#${encodeURIComponent(heading.id)}`;
        link.dataset.heading = heading.id;
        return link;
      }),
    );
    updateProgress();
  }

  function scrollToHash(hash) {
    if (!hash) return;
    try {
      const heading = $('document').querySelector(
        `[id="${CSS.escape(decodeURIComponent(hash.slice(1)))}"]`,
      );
      heading?.scrollIntoView({ block: 'start' });
    } catch {
      /* Ignore malformed or missing anchors. */
    }
  }

  function updateProgress() {
    const scroller = $('reader-scroll');
    const total = scroller.scrollHeight - scroller.clientHeight;
    $('reading-progress').style.width =
      `${total > 0 ? Math.min(100, (scroller.scrollTop / total) * 100) : 0}%`;
    const links = [...$('outline-links').querySelectorAll('a')];
    let active = links[0];
    for (const link of links) {
      const heading = $('document').querySelector(
        `[id="${CSS.escape(link.dataset.heading)}"]`,
      );
      if (
        heading &&
        heading.getBoundingClientRect().top -
          scroller.getBoundingClientRect().top <
          110
      )
        active = link;
    }
    links.forEach((link) => {
      link.classList.toggle('active', link === active);
      if (link === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  async function copyText(value) {
    try {
      if (navigator.clipboard && window.isSecureContext)
        await navigator.clipboard.writeText(value);
      else {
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

  function setSidebar(open) {
    const wasOpen = $('sidebar').classList.contains('open');
    $('sidebar').classList.toggle('open', open);
    $('sidebar-backdrop').hidden = !open || !mobile.matches;
    $('open-sidebar').setAttribute('aria-expanded', String(open));
    $('sidebar').inert = mobile.matches && !open;
    $('main').inert = mobile.matches && open;
    if (open && mobile.matches) $('close-sidebar').focus();
    else if (wasOpen && mobile.matches) $('open-sidebar').focus();
  }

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
    const link = event.target.closest('a[data-document]');
    if (
      !link ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return;
    event.preventDefault();
    selectDocument(link.dataset.document, { hash: new URL(link.href).hash });
  });
  $('search').addEventListener('input', renderTree);
  $('refresh').addEventListener('click', () => refreshTree(true));
  $('collapse').addEventListener('click', () => {
    expanded = new Set(['']);
    $('search').value = '';
    renderTree();
  });
  document
    .querySelectorAll('[data-theme-choice]')
    .forEach((button) =>
      button.addEventListener('click', () =>
        window.markdownTheme.apply(button.dataset.themeChoice),
      ),
    );
  $('copy-link').addEventListener('click', async () => {
    if (await copyText(location.href)) toast('Document link copied');
  });
  $('focus-mode').addEventListener('click', () => {
    const active = document.body.classList.toggle('focus-mode');
    $('focus-mode').setAttribute('aria-pressed', String(active));
  });
  $('back-to-top').addEventListener('click', () =>
    $('reader-scroll').scrollTo({ top: 0, behavior: 'smooth' }),
  );
  $('open-sidebar').addEventListener('click', () => setSidebar(true));
  $('close-sidebar').addEventListener('click', () => setSidebar(false));
  $('sidebar-backdrop').addEventListener('click', () => setSidebar(false));
  mobile.addEventListener('change', () => {
    document.body.classList.remove('focus-mode');
    $('focus-mode').setAttribute('aria-pressed', 'false');
    setSidebar(false);
  });
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      document.body.classList.remove('focus-mode');
      $('focus-mode').setAttribute('aria-pressed', 'false');
      if (mobile.matches) setSidebar(true);
      $('search').focus();
      $('search').select();
    }
    if (event.key === 'Escape') {
      if ($('search').value && document.activeElement === $('search')) {
        $('search').value = '';
        renderTree();
      } else setSidebar(false);
    }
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
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  window.addEventListener('popstate', () => {
    const file = new URL(location.href).searchParams.get('file');
    if (file && file !== selectedPath)
      selectDocument(file, { history: false, hash: location.hash });
    else if (file) scrollToHash(location.hash);
    else {
      selectedPath = null;
      refreshTree();
    }
  });
  window.addEventListener('hashchange', () => scrollToHash(location.hash));
  $('reader-scroll').addEventListener('scroll', updateProgress, {
    passive: true,
  });
  window.addEventListener('resize', updateProgress, { passive: true });
  async function poll() {
    if (document.hidden) return;
    await refreshTree();
    if (selectedPath) await loadDocument(selectedPath, true);
  }
  setSidebar(false);
  refreshTree();
  setInterval(poll, 5000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) poll();
  });
})();
