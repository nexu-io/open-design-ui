import { antDesignGroups } from './ant-design-catalog.js';
import { mountInspectablePreview } from './assets/component-library/inspectable-preview.js';
import { foundationComponents } from './foundation-components.js';
import { iconsPage, mountIcons, unmountIcons } from './icons.js';
import {
  buttonsPreviewMarkup,
  mountButtonsPreview,
} from './assets/component-library/preview/buttons-preview.js';
import { exampleCard } from './assets/component-library/example-card.js';
import { mountExampleCode } from './assets/component-library/example-code.js';
import { mountAlertPreview } from './assets/component-library/alert-preview.js';
import { mountFlexPreview } from './assets/component-library/flex-preview.js';
import { mountTabsPreview } from './assets/component-library/tabs-preview.js';
import { mountPopoverPreview } from './assets/component-library/popover-preview.js';
import { mountDropdownPreview } from './assets/component-library/dropdown-preview.js';
import { mountAvatarPreview } from './assets/component-library/avatar-preview.js';
import { mountGridPreview, mountLayoutExamples } from './assets/component-library/layout-examples.js';
import { mountLayoutStructure } from './assets/component-library/layout-structure.js';
import {
  componentsPage as menuPage,
  mountComponents as mountMenu,
  unmountComponents as unmountMenu,
} from './components.js';
const base = '/assets/component-library/';
const primaryNavigationSource = 'PrimaryNavigationRail.tsx';
const [darkMode, avatar, badge, ...remainingFoundations] = foundationComponents;
const localComponents = [
  darkMode,
  avatar,
  badge,
  {
    id: 'buttons',
    isNew: true,
    label: '按钮',
    name: 'Buttons',
    sourceFile: 'Buttons.html',
    tag: '基础组件',
    desc: '主按钮、次按钮、描边按钮与文字按钮，包含三种尺寸、图标、下拉菜单、加载及禁用状态，并展示主导航的首页按钮。点击「加载按钮」或「保存更改」体验加载状态。',
    views: [['buttons', '按钮 · 类型与状态', 460]],
  },
  ...remainingFoundations,
  {
    id: 'canvas-dock',
    label: '画布工具栏',
    name: 'CanvasDock',
    desc: '原始深色悬浮工具栏。点击按钮仅切换选中状态，保留滑块拉伸与回弹；再次点击取消，Esc 清空。',
    views: [['canvas-dock', '工具切换 · 原始样式', 240]],
  },
  {
    id: 'composer',
    label: '输入框',
    name: 'HomeComposerCard',
    desc: '支持完整输入、悬浮展开与缩小三种状态。可编辑内容，缩小状态点击展开，按 Esc 收起。',
    views: [
      ['composer-page', '首页完整状态', 260],
      ['composer-dock', '悬浮展开状态', 260],
      ['composer-collapsed', '缩小状态', 260],
    ],
  },
  {
    id: 'disclosure',
    label: '项目分组',
    name: 'ProjectGroup',
    desc: '分组与项目条目组合展示。点击「项目」折叠整个分组，点击项目展开会话，支持会话选择与更多操作；收起后保留内部状态。',
    views: [['project-group', '项目分组与条目', 180]],
  },
  {
    id: 'menu',
    label: '操作菜单',
    name: 'RailRecentMenu',
    desc: '项目操作菜单，保留原始图标、字号、圆角与排版。删除操作需要再次确认。',
    views: [['menu', '原始菜单样式', 220]],
  },
  {
    id: 'thinking',
    label: '思考中',
    name: 'ThinkingStatus',
    sourceFile: 'ThinkingStatus.html',
    desc: '动态圆点与文字闪烁呈现思考状态，内容在固定高度窗口内自动滚动。点击标题展开或收起，支持重置演示。',
    views: [['thinking', '思考中 · 原始浅色样式', 240]],
  },
  {
    id: 'tabs-sliding',
    label: '滑动标签',
    name: 'TabsSliding',
    sourceFile: 'TabsSliding.html',
    tag: 'Tabs sliding',
    desc: '选中背景在标签之间平滑移动，并随文字宽度调整。支持方向键、Home / End，以及减少动态效果设置。',
    views: [['tabs-sliding', '滑动标签 · 交互预览', 128]],
  },
  {
    id: 'task-progress',
    label: '任务进度',
    name: 'TaskProgress',
    sourceFile: 'TaskProgress.html',
    desc: '展示执行计划、任务状态与操作明细。点击标题和各步骤展开或收起，保留进行中动效、文件记录和图片生成占位效果。',
    views: [['task-progress', '任务进度 · 原始浅色样式', 560]],
  },
  {
    id: 'bend-slider',
    label: '弹性滑块',
    name: 'BendSlider',
    sourceFile: 'BendSlider.html',
    tag: 'Bend Slider',
    desc: '点击或拖动圆形手柄调整数值，刻度曲线同步跟随。点击组件外部后平滑回落。支持点击定位、键盘调节与触屏拖动。',
    views: [['bend-slider', '弹性滑块 · 交互预览', 320]],
  },
];
const sourceFile = (item) => item.sourceFile || item.name + '.tsx';
const localById = new Map(localComponents.map((item) => [item.id, item]));
const projectGroup = localById.get('disclosure');
const routes = { button: 'buttons', menu: 'nav-menu', input: 'composer' };
const iconCatalogItem = {
  id: 'icon',
  name: 'Icon',
  label: '图标',
  desc: '查看、筛选和下载 OpenDesign 图标库中的 SVG 图标。',
};
const categorizedGroups = antDesignGroups.map((group) => {
  const entries = [...group.components];
  if (group.title === '通用') entries.push(['blur', 'Blur', '模糊效果']);
  return {
    title: group.title,
    items: entries.map(([slug, name, label, status]) => {
      const id = routes[slug] || slug;
      if (id === 'icon') return { ...iconCatalogItem, showName: true };
      const local = localById.get(id);
      const entry = { id, name, label, status, showName: true };
      if (!local)
        return {
          ...entry,
          isNew: true,
          reference: true,
          desc: 'Ant Design 文档 · ' + label,
          documentation: 'https://ant.design/components/' + slug + '-cn/',
        };
      return {
        ...local,
        ...entry,
        sourceFile: sourceFile(local),
        ...(['cascader', 'checkbox', 'color-picker'].includes(id)
          ? { documentation: 'https://ant.design/components/' + id + '-cn/' }
          : {}),
        ...(id === 'nav-menu'
          ? {
              desc: '切换顶部导航与滑动标签，也可以展开侧边栏的项目分组。',
              usage: ['在应用顶部或侧边提供主要导航入口。'],
              views: [
                [
                  'nav-menu',
                  '顶部导航菜单',
                  180,
                  { html: local.exampleHtml, description: '点击菜单项切换当前页面。' },
                ],
                [
                  'tabs-sliding',
                  '滑动标签',
                  128,
                  {
                    sourceFile: 'TabsSliding.html',
                    description: '点击或用方向键切换标签，选中背景随内容宽度调整。',
                  },
                ],
                ['navigation', '常驻主导航', 984, { sourceFile: primaryNavigationSource }],
                [
                  'workspace-navigation-rail',
                  '工作区导航',
                  416,
                  {
                    sourceFile: 'WorkspaceNavigationRailDemo.tsx',
                    description: '点击放大镜筛选工作室，点击左上角箭头返回 Game Studio。',
                    standalone: 'WorkspaceNavigationRail.html',
                  },
                ],
              ],
            }
          : {}),
      };
    }),
  };
});
const categorizedIds = new Set(categorizedGroups.flatMap((group) => group.items.map((item) => item.id)));
const hiddenComponents = new Set(['auto-complete']);
const catalogGroups = [
  ...categorizedGroups,
  {
    title: 'OpenDesign',
    items: localComponents.filter((item) => item !== projectGroup && !categorizedIds.has(item.id)),
  },
].map((group) => ({ ...group, items: group.items.filter((item) => !hiddenComponents.has(item.id)) }));
const overview = { id: 'overview', label: '组件总览', isNew: true };
const catalogItems = catalogGroups.flatMap((group) => group.items);
const referenceCount = catalogItems.filter((item) => item.reference).length;
const catalogTabs = [overview, ...catalogItems];
// Selection follows sidebar order, including items in collapsed groups.
const formIndex = catalogTabs.findIndex((item) => item.id === 'form');
const brandTabs = new Set(formIndex < 0 ? [] : catalogTabs.slice(formIndex));
const collapsedCatalogGroups = new Set();
const usageIncludedInPreview = new Set(['typography', 'divider', 'flex', 'layout']);
export const componentCount = catalogItems.length;
export const componentIndex = catalogGroups.flatMap(({ title, items }) =>
  items.map(({ id, name, label, desc }) => ({ id, name, label, desc, group: title }))
);
// Keep the local package slugs. The original site's hash links still work.
const slugs = {
  buttons: 'button',
  icon: 'icons',
  'nav-menu': 'menu',
  menu: 'rail-recent-menu',
  composer: 'input',
  thinking: 'thinking-status',
};
const sourceIds = new Map(Object.entries(slugs).map(([id, slug]) => [slug, id]));
export const componentHref = (id) => (id === 'overview' ? '/components' : '/components/' + (slugs[id] ?? id));
let cleanup = () => {};

function currentItem(location = window.location) {
  const slug = location.pathname.split('/components/')[1]?.split('/')[0];
  const id = location.hash.startsWith('#/')
    ? new URLSearchParams(location.hash.split('?')[1] || '').get('component')
    : new URLSearchParams(location.search).get('component') || sourceIds.get(slug) || slug;
  const aliases = {
    button: 'buttons',
    input: 'composer',
    steps: 'tabs',
    navigation: 'nav-menu',
    item: 'nav-menu',
    disclosure: 'nav-menu',
    anchor: 'breadcrumb',
  };
  const target = Object.hasOwn(aliases, id) ? aliases[id] : id;
  return catalogTabs.find((item) => item.id === target) || overview;
}

const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );
function overviewCard(item) {
  return `<li>
    <a class="catalog-overview-card" href="${componentHref(item.id)}" data-overview-component="${item.id}">
      <h4>${esc(item.name)} <span>${esc(item.label)}</span></h4>
      ${item.reference ? '<span class="catalog-doc-mark">文档</span>' : ''}
    </a>
  </li>`;
}

function overviewPanel() {
  return `<section class="docs-section">
    <div class="component-heading">
      <h2>组件总览</h2>
      <span class="catalog-count">共 ${componentCount} 项 · ${
    componentCount - referenceCount
  } 项可预览 · ${referenceCount} 项文档</span>
    </div>
    ${catalogGroups
      .map(
        (group) => `<section class="catalog-overview-group">
      <h3>${group.title} <span class="catalog-count">${group.items.length}</span></h3>
      <ul class="catalog-overview">${group.items.map(overviewCard).join('')}</ul>
    </section>`
      )
      .join('')}
  </section>`;
}

function usageSection(item) {
  if (!item.usage?.length || usageIncludedInPreview.has(item.id)) return '';
  return `<section id="catalog-usage" class="catalog-usage" aria-labelledby="catalog-usage-heading">
    <h2 id="catalog-usage-heading">何时使用</h2>
    ${item.usage?.length ? `<ul>${item.usage.map((use) => `<li>${esc(use)}</li>`).join('')}</ul>` : ''}
  </section>`;
}

function previewCard([file, label, , example], theme, item) {
  if (file === 'buttons') {
    return `<article class="catalog-button-preview">
      <div class="component-demo-top">
        <span>${label}</span>
        <button class="btn ghost small" data-reset-preview="buttons">重置</button>
      </div>
      <div id="preview-buttons" class="od-buttons-preview-shell">${buttonsPreviewMarkup}</div>
    </article>`;
  }
  const exampleHtml = example?.html ?? (example?.sourceFile ? undefined : item.exampleHtml);
  const preview =
    item.id === 'date-picker'
      ? `<div id="preview-${file}" data-react-preview style="width:100%"></div>`
      : item.id === 'dropdown'
      ? `<div id="preview-${file}" class="catalog-dropdown-preview">${exampleHtml}</div>`
      : `<div id="preview-${file}" class="catalog-dom-preview" data-preview-file="${file}" aria-label="${esc(
          label
        )}"></div>`;
  return exampleCard(esc(label), preview, {
    id: 'catalog-' + file + '-example',
    stageClass: 'catalog-frame-wrap',
    description: example?.description,
    codeContent: example?.exampleCode ?? exampleHtml ?? '正在加载源码…',
    sourceFile: exampleHtml ? undefined : example?.sourceFile ?? sourceFile(item),
    actions: `${
      example?.standalone
        ? `<a class="btn ghost small" style="margin-inline-start:auto" href="${base}${example.standalone}" download>下载 HTML</a>`
        : ''
    }<button type="button" class="btn ghost small" data-reset-preview="${file}" aria-controls="preview-${file}">重置</button>`,
  });
}

function previewCards(item, theme) {
  return `<div class="catalog-previews example-cards">${item.views
    .map((view) => previewCard(view, theme, item))
    .join('')}</div>`;
}

function projectGroupPanel(theme) {
  return `<section id="catalog-project-group" class="docs-section">
    <div class="section-heading"><h2>${projectGroup.label}</h2></div>
    <p class="section-desc">${projectGroup.desc}</p>
    ${previewCards(projectGroup, theme)}
    <p class="catalog-feedback" role="status">点击项目分组体验折叠和展开。</p>
  </section>`;
}

function iconLibraryPanel(item) {
  return `<section class="docs-section catalog-icon-library">
    <div class="component-heading"><div><h2>图标</h2><code>Icon</code></div></div>
    ${usageSection(item)}
    ${iconsPage()}
  </section>`;
}

function documentationLinks(item) {
  return `<div class="component-source-actions">
      <a class="btn outline small" href="${
        item.documentation
      }" target="_blank" rel="noopener noreferrer">查看 ${esc(item.name)} 文档 ↗</a>
      <a class="btn ghost small" href="${componentHref('overview')}">返回组件总览</a>
    </div>`;
}

function referencePanel(item) {
  return `<section class="docs-section">
    <div class="component-heading">
      <div><h2>${esc(item.label)}</h2><code>${esc(item.name)}</code></div>
      <span class="component-tag">${item.status ? esc(item.status) + ' · ' : ''}文档</span>
    </div>
    <p class="section-desc">查看 Ant Design 的${esc(
      item.label
    )}用法、示例和 API。本站暂未提供此组件的交互预览和源码。</p>
    ${documentationLinks(item)}
  </section>`;
}

function panel(item) {
  if (item === overview) return overviewPanel();
  if (item.reference) return referencePanel(item);
  if (item.id === 'icon') return iconLibraryPanel(item);

  const theme =
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  const description = item.inlinePreview ? '' : `<p class="section-desc">${item.desc}</p>`;
  return `<section id="catalog-preview" class="docs-section"><div class="component-heading"><div><h2>${
    item.label
  }</h2><code>${item.name}</code></div><span class="component-tag">${
    item.tag || '原始样式'
  }</span></div>${description}${usageSection(item)}${item.inlinePreview || previewCards(item, theme)}${
    item.documentation ? documentationLinks(item) : ''
  }${
    !item.inlinePreview
      ? `<p class="catalog-feedback" id="catalog-feedback" role="status">可交互预览 · 使用文件包中的原始样式、字体与图标。业务操作仅作演示。</p>`
      : ''
  }</section>${item.id === 'nav-menu' ? projectGroupPanel(theme) : ''}${
    item.id === 'menu'
      ? `<details class="catalog-menu-demo"><summary>展开完整操作演示</summary>${menuPage()}</details>`
      : ''
  }`;
}

function tabButton(item, active) {
  return `<button type="button" role="tab" id="catalog-tab-${item.id}" data-component-tab="${item.id}"${
    item.reference ? ' data-reference title="Ant Design 文档"' : ''
  } data-selection="${brandTabs.has(item) ? 'brand' : 'inverted'}" aria-controls="catalog-panel" aria-selected="${active}" tabindex="${
    active ? 0 : -1
  }">${
    item.showName ? `<span class="catalog-tab-name">${esc(item.name)}</span> ` : ''
  }<span class="catalog-tab-label">${esc(item.label)}</span></button>`;
}

export function componentsPage(location) {
  const item = currentItem(location);
  return `<div class="catalog-layout">
    <div class="catalog-rail" id="catalog-rail">
      <div class="catalog-tabs" role="tablist" aria-label="组件分类" aria-orientation="vertical">
        ${tabButton(overview, item === overview)}
        ${catalogGroups
          .map((group, index) => {
            const id = 'catalog-group-' + index;
            const expanded = group.items.includes(item) || !collapsedCatalogGroups.has(id);
            return `<div class="catalog-tab-group" role="group" aria-labelledby="${id}-toggle">
            <button type="button" class="catalog-group-toggle" id="${id}-toggle" aria-controls="${id}" aria-expanded="${expanded}" data-catalog-group>
              ${esc(group.title)}<span class="catalog-group-chevron" aria-hidden="true"></span>
            </button>
            <div class="catalog-group-items${
              group.title === '导航' ? ' catalog-navigation-items' : ''
            }" id="${id}" ${expanded ? '' : 'hidden'}>
              ${group.items.map((entry) => tabButton(entry, item === entry)).join('')}
            </div>
          </div>`;
          })
          .join('')}
      </div>
    </div>
    <div id="catalog-panel" role="tabpanel" tabindex="-1" aria-labelledby="catalog-tab-${item.id}">${panel(
    item
  )}</div>
  </div>`;
}

export function unmountComponents() {
  cleanup();
  cleanup = () => {};
  unmountMenu();
}
export function mountComponents(dialog, copy, onSelect, mountCode) {
  const life = new AbortController(),
    signal = life.signal;
  let request = 0;
  const root = document.querySelector('#catalog-panel'),
    tabs = document.querySelector('.catalog-tabs');
  const rail = tabs.parentElement;
  const updateEdges = () => {
    rail.toggleAttribute('data-more-above', tabs.scrollTop > 1);
    rail.toggleAttribute('data-more-below', tabs.scrollHeight - tabs.clientHeight - tabs.scrollTop > 1);
  };
  const sizes = new ResizeObserver(updateEdges);
  sizes.observe(tabs);
  for (const child of tabs.children) sizes.observe(child);
  signal.addEventListener('abort', () => sizes.disconnect(), { once: true });
  tabs.addEventListener('scroll', updateEdges, { passive: true, signal });
  updateEdges();
  mountExampleCode(root, copy, signal);
  mountAlertPreview(root, signal);
  mountFlexPreview(root, signal);
  mountAvatarPreview(root, signal);
  const closePopover = mountPopoverPreview(root, signal);
  const setupTabs = mountTabsPreview(root, signal);
  const setupMasonry = mountLayoutExamples(root, signal);
  const setupGridPreview = mountGridPreview(root, signal);
  mountLayoutStructure(root, signal);
  let releaseCode = () => {};
  let unmountButtonPreview = () => {};
  const dropdownPreviews = new Map();
  const domPreviews = new Map();
  async function setupDomPreview(host) {
    domPreviews.get(host.id)?.abort();
    const controller = new AbortController();
    domPreviews.set(host.id, controller);
    try {
      await mountInspectablePreview(host, controller.signal, (message) => {
        const feedback = feedbackFor(host);
        if (feedback) feedback.textContent = message.slice(0, 300);
      });
    } catch (error) {
      if (!controller.signal.aborted) {
        host.textContent = '预览加载失败，请刷新重试。';
        console.error(error);
      }
    }
  }
  function clearDomPreviews() {
    domPreviews.forEach((controller) => controller.abort());
    domPreviews.clear();
  }
  function setupDropdownPreview(container) {
    dropdownPreviews.get(container.id)?.abort();
    const controller = new AbortController();
    dropdownPreviews.set(container.id, controller);
    mountDropdownPreview(container, controller.signal);
  }
  function clearDropdownPreviews() {
    dropdownPreviews.forEach((controller) => controller.abort());
    dropdownPreviews.clear();
  }
  const feedbackFor = (preview) => preview.closest('.docs-section').querySelector('.catalog-feedback');
  const tabButtons = [...tabs.querySelectorAll('[data-component-tab]')];
  const visibleTabs = () => tabButtons.filter((tab) => !tab.closest('[hidden]'));

  function updateTabStops() {
    const visible = visibleTabs();
    const target = visible.find((tab) => tab.getAttribute('aria-selected') === 'true') || visible[0];
    tabButtons.forEach((tab) => {
      tab.tabIndex = tab === target ? 0 : -1;
    });
  }

  function setGroupExpanded(toggle, expanded) {
    const id = toggle.getAttribute('aria-controls');
    document.getElementById(id).hidden = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    if (expanded) collapsedCatalogGroups.delete(id);
    else collapsedCatalogGroups.add(id);
  }

  function setupButtonPreview(container) {
    unmountButtonPreview = mountButtonsPreview(container.querySelector('.od-buttons-preview'), (message) => {
      feedbackFor(container).textContent = message;
    });
  }

  async function setup() {
    const item = currentItem();
    const ticket = ++request;
    closePopover();
    clearDropdownPreviews();
    clearDomPreviews();
    releaseCode = mountCode(root, slugs[item.id] ?? item.id, copy);
    if (root.querySelector('.catalog-live')) return;
    root.querySelectorAll('[data-preview-file]').forEach(setupDomPreview);
    root.querySelectorAll('.catalog-dropdown-preview').forEach(setupDropdownPreview);
    setupMasonry();
    setupGridPreview();
    root.querySelectorAll('#preview-flex,#preview-avatar').forEach(setupDropdownPreview);
    setupTabs();
    if (item.id === 'menu') mountMenu(dialog);
    if (item.id === 'icon') mountIcons(root);
    if (item.id === 'buttons') setupButtonPreview(root.querySelector('#preview-buttons'));
    const sourceBlocks = new Map();
    for (const block of root.querySelectorAll('[data-catalog-source-code]')) {
      const file = block.dataset.catalogSourceCode;
      if (!sourceBlocks.has(file)) sourceBlocks.set(file, []);
      sourceBlocks.get(file).push(block);
    }
    await Promise.all(
      [...sourceBlocks].map(async ([file, blocks]) => {
        try {
          const response = await fetch(base + file, { signal });
          if (!response.ok) throw new Error('Source unavailable');
          const contents = await response.text();
          if (ticket !== request || signal.aborted) return;
          for (const block of blocks) {
            block.textContent = contents;
            const copy = block.closest('.sample-code')?.querySelector('[data-copy-example-code]');
            if (copy) copy.disabled = false;
          }
        } catch {
          if (ticket === request && !signal.aborted) {
            for (const block of blocks) block.textContent = '示例代码加载失败，请刷新后重试。';
          }
        }
      })
    );
  }
  function select(id) {
    const selected = tabButtons.find((tab) => tab.dataset.componentTab === id);
    if (!selected) return;
    unmountMenu();
    unmountIcons();
    unmountButtonPreview();
    if (currentItem().id !== id) history.pushState(null, '', componentHref(id));
    const group = selected.closest('.catalog-group-items');
    if (group?.hidden) setGroupExpanded(group.previousElementSibling, true);
    tabButtons.forEach((tab) => tab.setAttribute('aria-selected', String(tab === selected)));
    updateTabStops();
    root.setAttribute('aria-labelledby', selected.id);
    releaseCode();
    root.innerHTML = panel(currentItem());
    setup();
    onSelect();
  }
  tabs.addEventListener(
    'click',
    (event) => {
      const toggle = event.target.closest('[data-catalog-group]');
      if (toggle) {
        setGroupExpanded(toggle, toggle.getAttribute('aria-expanded') === 'false');
        updateTabStops();
        return;
      }
      const tab = event.target.closest('[data-component-tab]');
      if (tab) select(tab.dataset.componentTab);
    },
    { signal }
  );
  tabs.addEventListener(
    'keydown',
    (event) => {
      const focused = event.target.closest('[data-component-tab]');
      if (!focused || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key))
        return;
      event.preventDefault();
      const visible = visibleTabs();
      const current = visible.indexOf(focused);
      const delta = ['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1;
      const last = visible.length - 1;
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
          ? last
          : (current + delta + visible.length) % visible.length;
      select(visible[next].dataset.componentTab);
      visible[next].focus();
    },
    { signal }
  );
  root.addEventListener(
    'click',
    (event) => {
      const card = event.target.closest('[data-overview-component]');
      if (
        !card ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      event.preventDefault();
      select(card.dataset.overviewComponent);
      document
        .getElementById('catalog-tab-' + card.dataset.overviewComponent)
        .scrollIntoView({ block: 'nearest', behavior: 'instant', container: 'nearest' });
      root.focus();
      root.scrollIntoView({ block: 'start', behavior: 'instant' });
    },
    { signal }
  );
  root.addEventListener(
    'click',
    (event) => {
      const reset = event.target.closest('[data-reset-preview]');
      if (reset) {
        const preview = document.getElementById('preview-' + reset.dataset.resetPreview);
        if (reset.dataset.resetPreview === 'buttons') {
          unmountButtonPreview();
          releaseCode();
          preview.innerHTML = buttonsPreviewMarkup;
          releaseCode = mountCode(root, 'button', copy);
          setupButtonPreview(preview);
        } else if (preview.classList.contains('catalog-dropdown-preview')) {
          dropdownPreviews.get(preview.id)?.abort();
          const item = currentItem();
          const view = item.views.find(([file]) => file === reset.dataset.resetPreview);
          preview.innerHTML = view[3]?.html ?? item.exampleHtml;
          setupDropdownPreview(preview);
        } else if (preview.hasAttribute('data-preview-file')) {
          setupDomPreview(preview);
        }
        feedbackFor(preview).textContent = '预览已重置。';
      }
    },
    { signal }
  );
  updateTabStops();
  const activeTab = visibleTabs().find((tab) => tab.getAttribute('aria-selected') === 'true');
  if (activeTab) {
    const visibleBottom = tabs.getBoundingClientRect().bottom;
    const activeBottom = activeTab.getBoundingClientRect().bottom;
    if (activeBottom > visibleBottom)
      tabs.scrollTop += activeBottom - visibleBottom + Math.round(tabs.clientHeight / 3);
  }
  setup();
  cleanup = () => {
    releaseCode();
    request++;
    clearDropdownPreviews();
    clearDomPreviews();
    life.abort();
    unmountIcons();
    unmountButtonPreview();
  };
}
