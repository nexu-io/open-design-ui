import { mountSlidingTabs } from './assets/motion/tabs-sliding/tabs-sliding.js';
import { fontFamilies, fontUsage } from './font-types.js';
import {
  collections,
  pages as allPages,
  colorGroups,
  dividerColorTokens,
  entries,
  cssName,
  colorCSS,
  sourceTokens,
  cssTokens,
  jsonTokens,
  compositeColor,
  contrast,
} from './data.js';
const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  );
const icon = (h) => `<i class="ri" aria-hidden="true">&#x${h};</i>`;
const page = () => pages.find((p) => p.id === current);
let selectedFontFamily = 'product',
  unmountFontTabs = () => {};
let selectedTypeWeight = fontFamilies.product.types[0].weight;
function showExport() {
  const data =
    exportFormat === 'css'
      ? cssTokens()
      : JSON.stringify(jsonTokens(), null, 2);
  showDialog(
    '导出设计变量',
    `<p>包含 6 类、62 个变量。颜色保留浅色与深色模式；JSON 保留原始变量名称、透明度及 Figma 扩展信息。</p><div class="tab-strip" role="tablist" aria-label="导出格式"><button role="tab" data-export-format="css" aria-selected="${exportFormat === 'css'}">CSS 变量</button><button role="tab" data-export-format="json" aria-selected="${exportFormat === 'json'}">JSON 数据</button></div><pre>${esc(data)}</pre>`,
    `<button class="btn ghost" data-copy-export>复制代码</button><button class="btn primary" data-download-export>${icon('ec54')} 下载 ${exportFormat.toUpperCase()}</button>`,
  );
}
function download(data, name, type) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('设计变量已导出');
}
function section(id, title, desc, body, action = '') {
  return `<section id="${id}" class="docs-section"><div class="section-heading"><h2>${title}</h2>${action}</div>${desc ? `<p class="section-desc">${desc}</p>` : ''}${body}</section>`;
}
function header(p) {
  return `<div class="page-header"><h1>${p.title}</h1>${p.kind === 'color' ? `<div class="page-mode-control" role="group" aria-label="${p.title}显示模式" style="--mode-index:${theme === 'dark' ? 1 : 0}"><span class="page-mode-indicator" aria-hidden="true"></span><button type="button" data-page-mode="light" aria-pressed="${theme === 'light'}">浅色模式</button><button type="button" data-page-mode="dark" aria-pressed="${theme === 'dark'}">深色模式</button></div>` : ''}</div>`;
}
function sourceSection() {
  const groups = current === 'colors' ? colorGroups : [page()];
  return section(
    'source',
    '来源文件',
    '下载与页面展示一致的最新变量数据，可按模式单独下载。',
    `<div class="source-list">${groups.flatMap((group) => Object.entries(collections[group.id]).map(([key, obj]) => `<a class="source-file" href="#source-${group.id}-${key}" data-source-group="${group.id}" data-source-mode="${key}"><div>${icon('ecd5')}<span>${group.title} · ${key === 'default' ? '默认模式' : key === 'dark' ? '深色模式' : '浅色模式'}<small>${esc(obj.$extensions['com.figma.modeName'])}.tokens.json</small></span></div><span>下载 ${icon('ec54')}</span></a>`)).join('')}</div>`,
  );
}

function fontFamilyPanel() {
  const family = fontFamilies[selectedFontFamily],
    sample = fontFamilies[selectedFontFamily].defaultSample;
  return `<p class="section-desc font-family-description"><strong>${family.name}</strong> · ${family.description}</p><div class="font-type-list">${family.types.map((f) => `<article class="font-type-card"><div class="font-type-heading"><h3>${f.label}<span>${f.name}</span></h3><code>${f.weight}</code></div><p class="font-type-sample ${family.sampleClass}" style="font-weight:${f.weight}" data-font-weight="${f.weight}">${esc(sample || family.defaultSample)}</p><div class="font-type-footer"><span>${f.use}</span><div><button class="btn ghost small" data-copy-font="${f.weight}" aria-label="复制${family.label}${f.label}字重 CSS">${icon('ecd5')} 复制 CSS</button><a class="btn outline small" href="/assets/${f.file}" download aria-label="下载 ${f.file}">${icon('ec54')} 下载字体</a></div></div></article>`).join('')}</div><div class="font-install"><span>将字体与样式文件放在同一目录，即可引入使用。</span><a class="btn outline small" href="/assets/${family.stylesheet}" download>下载字体样式 ${icon('ec54')}</a></div>`;
}
function fontTypesSection() {
  return section(
    'font-types',
    '字体家族',
    '',
    `<div class="font-family-switch t-tabs" role="tablist" aria-label="字体用途"><span class="t-tabs-pill" aria-hidden="true"></span>${Object.entries(
      fontFamilies,
    )
      .map(
        ([id, f]) =>
          `<button type="button" class="t-tab" role="tab" id="font-tab-${id}" data-font-family="${id}" aria-selected="${selectedFontFamily === id}" tabindex="${selectedFontFamily === id ? 0 : -1}" aria-controls="font-family-panel">${f.label}</button>`,
      )
      .join(
        '',
      )}</div><div id="font-family-panel" role="tabpanel" aria-labelledby="font-tab-${selectedFontFamily}" tabindex="0">${fontFamilyPanel()}</div>`,
  );
}
function selectFontFamily(id) {
  if (!fontFamilies[id]) return;
  selectedFontFamily = id;
  $('#font-family-panel').setAttribute('aria-labelledby', 'font-tab-' + id);
  $('#font-family-panel').innerHTML = fontFamilyPanel();
}
const radiusUsage = { r3: '外层卡片及其内卡片', r4: '最外层卡片圆角' };
function typeWeightControl() {
  return `<div class="type-weight-control" role="group" aria-label="字号预览字重">
    ${fontFamilies.product.types
      .map(
        ({ weight, label }) => `<label class="type-weight-option">
      <input type="radio" name="type-preview-weight" value="${weight}" aria-label="${weight} ${label}"${weight === selectedTypeWeight ? ' checked' : ''}>
      <span>${weight}</span>
    </label>`,
      )
      .join('')}
  </div>`;
}
$('#main').addEventListener('change', (event) => {
  const input = event.target.closest('input[name="type-preview-weight"]');
  if (!input) return;
  selectedTypeWeight = Number(input.value);
  $('#scale .imported-type-list').style.setProperty(
    '--type-preview-weight',
    selectedTypeWeight,
  );
});
function numericPage() {
  const items = entries(current);
  let preview;
  if (current === 'radius')
    preview = `<div class="radius-grid imported-radius">${items.map((e) => `<button class="radius-example" data-copy="var(--${cssName(e.name)})"><div class="radius-shape" style="border-radius:var(--${cssName(e.name)})"></div><strong>${e.name}</strong><code>${e.name === 'full' ? '全圆角 · ' : ''}${e.value} 像素</code>${radiusUsage[e.name] ? `<span class="radius-usage"><span>适用范围</span>${radiusUsage[e.name]}</span>` : ''}</button>`).join('')}</div>`;
  else if (current === 'text')
    preview = `<div class="imported-type-list" style="--type-preview-weight:${selectedTypeWeight}">${items.map((e) => `<button class="imported-type-row" data-copy="var(--${cssName(e.name)})"><span class="type-key"><strong>${e.name}</strong><code>${e.value} 像素</code></span><span class="imported-type-sample" style="font-size:var(--${cssName(e.name)})">让设计意图清晰可见</span><span class="copy-mark">${icon('ecd5')}</span></button>`).join('')}</div>`;
  else
    preview = `<div class="imported-spacing-list">${items.map((e) => `<button class="imported-spacing-row" data-copy="var(--${cssName(e.name)})"><span><strong>${e.name}</strong><code>${e.value} 像素</code></span><span class="spacing-ruler"><span class="spacing-bar" style="width:var(--${cssName(e.name)})"></span></span><code>var(--${cssName(e.name)})</code>${icon('ecd5')}</button>`).join('')}</div>`;
  return (
    (current === 'text' ? fontTypesSection() : '') +
    section(
      'scale',
      current === 'radius'
        ? '圆角梯度'
        : current === 'text'
          ? '字号层级'
          : '间距梯度',
      '点击预览复制 CSS 变量。',
      preview,
      current === 'text' ? typeWeightControl() : '',
    ) +
    section(
      'values',
      '变量明细',
      current === 'radius'
        ? 'full 为补充的全圆角变量；数值在 CSS 中使用像素单位。'
        : '名称与数值对应上传文件；数值在 CSS 中使用像素单位。',
      `<div class="table-scroll"><table class="property-table"><thead><tr><th>变量名</th><th>数值</th><th>CSS 变量</th><th>操作</th></tr></thead><tbody>${items.map((e) => `<tr><td><code>${e.name}</code></td><td>${e.value} 像素</td><td><code>--${cssName(e.name)}</code></td><td><button class="btn ghost small" data-copy="var(--${cssName(e.name)})" aria-label="复制 ${e.name}">${icon('ecd5')}</button></td></tr>`).join('')}</tbody></table></div>`,
    ) +
    sourceSection()
  );
}
function colorText(v) {
  const a = Math.round(v.alpha * 100);
  return v.hex + (a < 100 ? ` · ${a}%` : '');
}
function swatch(e) {
  return `<div class="swatch-entry"><button class="swatch" data-copy="${colorCSS(e.value)}" aria-label="复制 ${e.name} 颜色值"><span class="swatch-color${e.value.alpha < 1 ? ' has-alpha' : ''}" style="--swatch:${colorCSS(e.value)}"><span class="swatch-fill" aria-hidden="true"></span><span class="swatch-copy">${icon('ecd5')}</span></span><span class="swatch-label"><span>${e.label}</span><span class="swatch-value">${colorText(e.value)}</span></span></button><div class="swatch-actions"><code class="swatch-token">${e.name}</code><button class="detail-trigger" data-detail="${e.name}" aria-label="查看 ${e.name} 颜色详情">详情 ${icon('ea6c')}</button></div>${e.name === dividerColorTokens[theme] ? '<p class="swatch-usage">Divider 分割线 · Splitter 悬停描边</p>' : ''}</div>`;
}
function colorsPage() {
  return `<div id="color-groups"></div>${sourceSection()}`;
}
function dividerColorGuide() {
  const rows = Object.entries(dividerColorTokens)
    .map(([appearance, name]) => {
      const value = entries('neutral', appearance).find(
        (entry) => entry.name === name,
      ).value;
      const modeLabel = appearance === 'dark' ? '深色模式' : '浅色模式';
      return `<tr><th scope="row">${modeLabel}</th><td><code>${name}</code></td><td><code>${colorText(value)}</code></td></tr>`;
    })
    .join('');
  return `<div class="divider-color-guide">
    <h3 id="divider-color-guide-heading">分割线与悬停描边</h3>
    <p class="section-desc">Divider 的水平、垂直、带文字和虚线样式均使用当前模式下的分割线颜色。Splitter 的分隔条在悬停时使用同一颜色。</p>
    <div class="table-scroll"><table class="property-table" aria-labelledby="divider-color-guide-heading">
      <thead><tr><th scope="col">使用场景</th><th scope="col">中性色变量</th><th scope="col">色值</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
  </div>`;
}
function renderColors() {
  const grid = (items) =>
    `<div class="swatch-grid">${items.map(swatch).join('')}</div>`;
  $('#color-groups').innerHTML = colorGroups
    .map((group) => {
      const items = entries(group.id, theme);
      const content =
        group.id === 'functional'
          ? `<h3>状态颜色</h3>${grid(items.filter((e) => !e.name.startsWith('Tags')))}<h3>标签颜色</h3>${grid(items.filter((e) => e.name.startsWith('Tags')))}`
          : grid(items) + (group.id === 'neutral' ? dividerColorGuide() : '');
      return section(
        'colors-' + group.id,
        group.title,
        '点击色块复制颜色值，点击「详情」查看原始色值与透明度。',
        content,
      );
    })
    .join('');
}

function colorDetails(name, selectedTheme = theme) {
  const e = entries(current, selectedTheme).find((x) => x.name === name);
  if (!e) return;
  const bg = sourceTokens(selectedTheme).N0,
    composite = compositeColor(e.value, bg);
  const white = contrast(composite, '#FFFFFF'),
    black = contrast(composite, '#121212');
  const figmaId = e.token.$extensions?.['com.figma.variableId'];
  showDialog(
    e.label,
    `<div class="detail-color-base" style="background:${bg}"><div class="dialog-color" style="background:${colorCSS(e.value)};color:${white > black ? '#FFFFFF' : '#121212'}"><code>${e.value.hex}</code></div></div><div class="detail-row"><span>原始变量</span><code>${e.name}</code></div><div class="detail-row"><span>当前模式</span><span>${selectedTheme === 'dark' ? '深色' : '浅色'}</span></div><div class="detail-row"><span>不透明度</span><code>${Math.round(e.value.alpha * 100)}%</code></div><div class="detail-row"><span>CSS 色值</span><code>${colorCSS(e.value)}</code></div><div class="detail-row"><span>Figma 变量标识</span><code>${figmaId}</code></div><div class="detail-row"><span>白色文字对比度</span><code>${white.toFixed(2)}:1 · ${white >= 4.5 ? 'AA 通过' : '未通过 AA'}</code></div><div class="detail-row"><span>深色文字对比度</span><code>${black.toFixed(2)}:1 · ${black >= 4.5 ? 'AA 通过' : '未通过 AA'}</code></div><p class="docs-note">对比度按颜色叠加在 ${bg} 背景上的实际结果计算；普通文本 AA 阈值为 4.5:1。</p>`,
    `<button class="btn ghost" data-copy="${colorCSS(e.value)}">复制色值</button><button class="btn primary" data-copy="var(--${cssName(e.name)})">复制变量</button>`,
  );
}
function pageNav() {
  const i = pages.findIndex((p) => p.id === current);
  return `<div class="page-nav">${i > 0 ? `<a href="/${pages[i - 1].id}">${icon('ea60')}<div><span>上一篇</span><strong>${pages[i - 1].title}</strong></div></a>` : ''}${i < pages.length - 1 ? `<a href="/${pages[i + 1].id}"><div><span>下一篇</span><strong>${pages[i + 1].title}</strong></div>${icon('ea6c')}</a>` : ''}</div>`;
}

// Design foundations from OpenDesign v225, using the shared site shell.
import { iconsPage, mountIcons, unmountIcons } from './icons.js';
const pages = allPages.filter((p) =>
  ['radius', 'text', 'colors', 'spacing', 'icons'].includes(p.id),
);
let current,
  theme,
  showDialog,
  toast,
  exportFormat = 'css';
export const foundationIndex = pages.map((p) => ({
  id: p.id,
  name: p.title,
  label: '',
  group: p.summary,
  searchText: [
    p.id,
    p.title,
    p.summary,
    ...['light','dark'].flatMap(mode => entries(p.id, mode).flatMap(e =>
      [e.name, e.label, e.value?.hex || e.value + 'px'])),
  ]
    .join(' ')
    .toLowerCase(),
}));

export function unmountFoundations() {
  unmountFontTabs();
  unmountFontTabs = () => {};
  if (current === 'icons') unmountIcons();
  current = null;
}

export function mountFoundations(root, id, actions) {
  current = id;
  theme = document.documentElement.dataset.theme;
  showDialog = actions.showDialog;
  toast = actions.toast;
  const p = page();
  document.title = p.title + ' · OpenDesign 设计基础';
  root.innerHTML = `<div class="catalog-layout foundations">
    <nav class="catalog-rail" id="catalog-rail" aria-label="设计基础">
      <div class="catalog-tabs">${pages.map((item) => `<a href="/${item.id}" ${id === item.id ? 'aria-current="page"' : ''}>${item.title}</a>`).join('')}</div>
    </nav>
    <article id="catalog-panel" tabindex="-1">
      ${header(p)}${id === 'colors' ? colorsPage() : id === 'icons' ? iconsPage() : numericPage()}${pageNav()}
    </article></div>`;
  if (id === 'colors') renderColors();
  if (id === 'icons') mountIcons();
  if (id === 'text')
    unmountFontTabs = mountSlidingTabs($('.font-family-switch'), (tab) =>
      selectFontFamily(tab.dataset.fontFamily),
    );
}

export function handleFoundationClick(event, copy) {
  if (!current) return;
  const b = event.target.closest('button,a');
  if (!b) return;
  if (b.dataset.pageMode)
    document
      .querySelector('[data-theme-mode="' + b.dataset.pageMode + '"]')
      .click();
  if (b.hasAttribute('data-open-export')) showExport();
  if (b.dataset.exportFormat) {
    exportFormat = b.dataset.exportFormat;
    showExport();
  }
  const data = () =>
    exportFormat === 'css'
      ? cssTokens()
      : JSON.stringify(jsonTokens(), null, 2);
  if (b.hasAttribute('data-copy-export')) copy(data());
  if (b.hasAttribute('data-download-export'))
    download(
      data(),
      'open-design-tokens.' + exportFormat,
      exportFormat === 'css' ? 'text/css' : 'application/json',
    );
  if (b.dataset.sourceGroup) {
    event.preventDefault();
    const obj = collections[b.dataset.sourceGroup]?.[b.dataset.sourceMode];
    if (obj) {
      download(
        JSON.stringify(obj, null, 2),
        `${b.dataset.sourceGroup}-${b.dataset.sourceMode}.tokens.json`,
        'application/json',
      );
    }
  }
  if (b.dataset.copy) copy(b.dataset.copy);
  if (b.dataset.copyFont)
    copy(fontUsage(Number(b.dataset.copyFont), selectedFontFamily));
  if (b.dataset.detail)
    colorDetails(b.dataset.detail, b.dataset.detailTheme || theme);
}
