import {
  foundationIndex,
  mountFoundations,
  unmountFoundations,
  handleFoundationClick,
} from './foundations.js';

import {
  componentHref,
  componentIndex,
  componentsPage,
  mountComponents,
  unmountComponents,
} from './component-library.js';

export function startCatalogue(mountCode) {
  const componentLink = document.querySelector('#section-components');
  const foundationLink = document.querySelector('#section-foundations');
  function foundationRoute() {
    const path = location.hash.startsWith('#/') ? location.hash.slice(1).split('?')[0] : location.pathname;
    return foundationIndex.find((item) => path.replace(/\/$/, '') === '/' + item.id);
  }
  document.addEventListener('click', (event) => handleFoundationClick(event, copy));
  document.addEventListener('click', (event) => {
    const link = event.target.closest(
      '.library-header a[href], .foundations a[href], .component-source-actions a[href]'
    );
    if (
      !link ||
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.target ||
      link.hasAttribute('download')
    )
      return;
    if (
      link.origin !== location.origin ||
      link.hash ||
      !/^\/(components(\/[^/]+)?|colors|radius|text|spacing|icons)$/.test(link.pathname)
    )
      return;
    event.preventDefault();
    history.pushState(null, '', link.href);
    window.dispatchEvent(new PopStateEvent('popstate'));
  });

  const root = document.getElementById('component-library');
  const railToggle = document.querySelector('.catalog-mobile-toggle');
  const mobile = matchMedia('(max-width:680px)');
  const systemTheme = matchMedia('(prefers-color-scheme:dark)');
  const themeControl = document.querySelector('.theme-control');
  const detailDialog = document.getElementById('detail-dialog');
  const searchDialog = document.getElementById('search-dialog');
  const searchButton = document.getElementById('open-search');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const toastStatus = document.getElementById('toast');
  const themeOptions = [...themeControl.querySelectorAll('[data-theme-mode]')];
  const related = {
    spacing: ['grid', 'space', 'flex', 'layout', 'masonry', 'divider', 'splitter'],
    colors: ['color-picker', 'dark-mode', 'badge', 'alert', 'divider', 'splitter', 'buttons'],
    radius: ['avatar', 'buttons', 'tabs', 'card', 'popover'],
    text: ['typography', 'tabs', 'composer', 'buttons'],
    icons: ['icon', 'buttons', 'avatar', 'canvas-dock'],
  };
  const keywords = {
    spacing: '留白 边距 安全边距 间隔 槽 沟槽 栅格组成 网格 gap margin padding gutter',
    colors: '色值 色彩 主题 配色 color theme',
    text: '字体 字重 字号 排版 font typography',
    radius: '圆角半径 border-radius',
    icons: '图标库 icon',
    typography: '字体 字重 字号 行高 font typography',
    'dark-mode': '主题 配色 theme',
    'color-picker': '色值 配色 color',
    space: '留白 间隔 gap padding',
    grid: '网格 栅格组成 跨列 断点 自适应 槽 安全边距 column gutter margin',
  };
  function searchable(item, foundation) {
    const links = foundation
      ? componentIndex.filter((c) => related[item.id]?.includes(c.id))
      : foundationIndex.filter((f) => related[f.id]?.includes(item.id));
    const name = [item.name, item.label, item.id].join(' ').toLowerCase();
    const scope = foundation ? '设计基础' : '组件库';
    const direct = [name, scope, item.group, item.desc, item.searchText, keywords[item.id]]
      .join(' ')
      .toLowerCase();
    const aliases = links
      .flatMap((l) => [l.name, l.label, l.id])
      .join(' ')
      .toLowerCase();
    return {
      ...item,
      foundation,
      scope,
      direct,
      titleText: name,
      searchText: direct + ' ' + aliases,
      href: foundation ? '/' + item.id : componentHref(item.id),
    };
  }
  const searchIndex = [
    ...componentIndex.map((i) => searchable(i, false)),
    ...foundationIndex.map((i) => searchable(i, true)),
  ];

  let mode = 'system';
  try {
    const savedMode = localStorage.getItem('od-theme');
    if (themeOptions.some((option) => option.dataset.themeMode === savedMode)) mode = savedMode;
  } catch {}
  let toastTimer;

  function toast(message) {
    clearTimeout(toastTimer);
    toastStatus.textContent = message;
    toastStatus.classList.add('show');
    toastTimer = setTimeout(() => toastStatus.classList.remove('show'), 2800);
  }

  function showDialog(title, body, footer = '') {
    document.getElementById('dialog-content').innerHTML = `
    <div class="dialog-header">
      <h2></h2><button type="button" class="icon-button" data-close aria-label="关闭对话框"><i class="ri" aria-hidden="true">&#xeb99;</i></button>
    </div>
    <div class="dialog-body">${body}</div>
    ${footer ? `<div class="dialog-footer">${footer}</div>` : ''}`;
    detailDialog.querySelector('h2').textContent = title;
    detailDialog.setAttribute('aria-label', title);
    if (!detailDialog.open) detailDialog.showModal();
  }

  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
      toast('已复制');
    } catch {
      showDialog('手动复制', '<textarea class="input" rows="6" readonly aria-label="待复制内容"></textarea>');
      const input = detailDialog.querySelector('textarea');
      input.value = value;
      input.select();
    }
  }

  function setRailExpanded(expanded) {
    railToggle.setAttribute('aria-expanded', String(expanded));
  }

  function updateTitle() {
    componentLink.href = componentHref(
      root.querySelector('[aria-selected=true][data-component-tab]')?.dataset.componentTab || 'overview'
    );
    const selected = root.querySelector('[role="tab"][aria-selected="true"]');
    const name = selected?.dataset.componentTab === 'overview' ? '' : selected?.textContent.trim();
    document.title = name ? `${name} · OpenDesign 组件库` : 'OpenDesign 组件库';
  }

  function render() {
    unmountComponents();
    unmountFoundations();
    const foundation = foundationRoute();
    const active = foundation ? foundationLink : componentLink;
    const inactive = foundation ? componentLink : foundationLink;
    inactive.removeAttribute('aria-current');
    active.setAttribute('aria-current', 'page');
    const label = foundation ? '设计基础' : '组件';
    railToggle.firstChild.nodeValue = '浏览' + label;
    document.querySelector('.skip').textContent = '跳到' + label + '内容';
    if (foundation) {
      foundationLink.href = '/' + foundation.id;
      mountFoundations(root, foundation.id, { showDialog, toast });
      return;
    }
    root.innerHTML = componentsPage();
    mountComponents(showDialog, copy, updateTitle, mountCode);
    updateTitle();
  }

  function positionThemeIndicator() {
    const active = themeOptions.find((option) => option.dataset.themeMode === mode);
    const indicator = themeControl.querySelector('.theme-indicator');
    indicator.style.transform = `translateX(${active.offsetLeft - indicator.offsetLeft}px)`;
  }

  function applyTheme() {
    const appearance = mode === 'system' ? (systemTheme.matches ? 'dark' : 'light') : mode;
    const changed = document.documentElement.dataset.theme !== appearance;
    document.documentElement.dataset.theme = appearance;
    document.documentElement.style.colorScheme = appearance;
    for (const option of themeOptions) {
      option.setAttribute('aria-pressed', String(option.dataset.themeMode === mode));
    }
    positionThemeIndicator();
    if (changed && root.firstElementChild) render();
  }

  function focusComponent() {
    const panel = document.getElementById('catalog-panel');
    panel.focus({ preventScroll: true });
    if (mobile.matches) window.scrollTo({ top: 0, behavior: 'instant' });
    else panel.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  function openSearchResult(href) {
    searchDialog.close();
    setRailExpanded(false);
    if (location.pathname + location.search + location.hash !== href) {
      history.pushState(null, '', href);
      render();
    }
    focusComponent();
  }

  function renderSearchResults() {
    const words = searchInput.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const inFoundations = Boolean(foundationRoute());
    const score = (item) =>
      (item.foundation === inFoundations ? 1 : 0) +
      words.reduce(
        (sum, word) =>
          sum +
          (item.titleText.split(' ').includes(word)
            ? 12
            : item.titleText.includes(word)
            ? 8
            : item.direct.includes(word)
            ? 4
            : 2),
        0
      );
    const matches = searchIndex
      .filter((item) => words.every((word) => item.searchText.includes(word)))
      .sort((a, b) => score(b) - score(a));
    searchResults.scrollTop = 0;
    searchResults.replaceChildren();
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.setAttribute('role', 'status');
      empty.textContent = '没有找到匹配的结果。';
      searchResults.append(empty);
      return;
    }
    for (const [index, entry] of matches.entries()) {
      const result = document.createElement('button');
      result.type = 'button';
      result.className = 'search-result';
      result.classList.toggle('selected', index === 0);
      result.dataset.href = entry.href;
      const text = document.createElement('span');
      text.textContent = `${entry.name} ${entry.label}`;
      const category = document.createElement('small');
      category.textContent = entry.scope + ' · ' + entry.group;
      text.append(category);
      result.append(text);
      searchResults.append(result);
    }
  }

  function openSearch() {
    searchInput.value = '';
    renderSearchResults();
    searchDialog.showModal();
    searchInput.focus();
  }

  themeControl.addEventListener('click', (event) => {
    const option = event.target.closest('[data-theme-mode]');
    if (!option) return;
    mode = option.dataset.themeMode;
    try {
      localStorage.setItem('od-theme', mode);
    } catch {}
    applyTheme();
  });
  systemTheme.addEventListener('change', () => {
    if (mode === 'system') applyTheme();
  });
  window.addEventListener('resize', positionThemeIndicator);
  window.addEventListener('popstate', () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setRailExpanded(false);
    render();
  });

  railToggle.addEventListener('click', () => {
    setRailExpanded(railToggle.getAttribute('aria-expanded') === 'false');
  });
  root.addEventListener('click', (event) => {
    if (!mobile.matches || !event.target.closest('[data-component-tab]')) return;
    setRailExpanded(false);
    focusComponent();
  });
  document.querySelector('.skip').addEventListener('click', (event) => {
    event.preventDefault();
    focusComponent();
  });
  detailDialog.addEventListener('click', (event) => {
    if (event.target.closest('[data-close]')) detailDialog.close();
  });

  searchButton.addEventListener('click', openSearch);
  searchInput.addEventListener('input', renderSearchResults);
  searchResults.addEventListener('click', (event) => {
    const result = event.target.closest('[data-href]');
    if (result) openSearchResult(result.dataset.href);
  });
  searchInput.addEventListener('keydown', (event) => {
    if (event.isComposing || !['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) return;
    const results = [...searchResults.querySelectorAll('button')];
    if (!results.length) return;
    event.preventDefault();
    const index = results.findIndex((result) => result.classList.contains('selected'));
    if (event.key === 'Enter') {
      results[index].click();
      return;
    }
    const next = (index + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
    results[index].classList.remove('selected');
    results[next].classList.add('selected');
    results[next].scrollIntoView({ block: 'nearest' });
  });
  document.addEventListener('keydown', (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || detailDialog.open) return;
    event.preventDefault();
    if (searchDialog.open) searchDialog.close();
    else openSearch();
  });

  if (!/Mac|iPhone|iPad/.test(navigator.userAgent)) searchButton.querySelector('kbd').textContent = 'Ctrl K';
  applyTheme();
  render();
}
