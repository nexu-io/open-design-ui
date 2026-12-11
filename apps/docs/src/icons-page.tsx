import { Select } from '@base-ui/react/select';
import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from 'open-design-ui/button';
import { iconSizes, RiArrowDownSLine, RiCheckLine, RiSearchLine, type IconSize } from 'open-design-ui/icons';
import { glyphs, manifest as iconManifest, type IconCatalogEntry, type IconGlyphData } from 'virtual:odui-icon-catalog';
import { CodeBlock } from './code-block';
import { CopyButton, useCopyFeedback } from './copy-button';
import { withBase } from './navigation';

const BATCH_SIZE = 96;
const sizeEntries = Object.entries(iconSizes) as [IconSize, number][];

const CATEGORY_LABELS: Record<string, string> = {
  all: '全部',
  Arrows: '箭头',
  Buildings: '建筑',
  Business: '商务',
  Communication: '通信',
  Design: '设计',
  Development: '开发',
  Device: '设备',
  Document: '文档',
  Editor: '编辑器',
  Finance: '金融',
  Food: '食物',
  'Game & Sports': '游戏与运动',
  'Health & Medical': '健康与医疗',
  Logos: '标志',
  Map: '地图',
  Media: '媒体',
  System: '系统',
  'User & Faces': '用户与表情',
  Weather: '天气',
  Others: '其他',
  Custom: '自定义',
};

const STYLE_LABELS: Record<StyleFilter, string> = {
  all: '全部',
  line: '线性',
  fill: '面性',
  solid: '其他',
};

const CN_KEYWORDS: Record<string, string[]> = {
  搜索: ['search', 'find'],
  箭头: ['arrow'],
  返回: ['arrow-left', 'arrow-go-back'],
  首页: ['home'],
  用户: ['user', 'account'],
  设置: ['settings', 'equalizer'],
  删除: ['delete', 'trash'],
  下载: ['download'],
  上传: ['upload'],
  添加: ['add'],
  关闭: ['close'],
  编辑: ['edit', 'pencil'],
  复制: ['file-copy', 'clipboard'],
  文件: ['file', 'document'],
  文件夹: ['folder'],
  图片: ['image', 'picture'],
  相机: ['camera'],
  视频: ['video', 'movie', 'film'],
  音乐: ['music'],
  声音: ['volume', 'sound'],
  静音: ['volume-mute'],
  播放: ['play'],
  暂停: ['pause'],
  时间: ['time', 'timer', 'clock', 'history'],
  日历: ['calendar'],
  通知: ['notification', 'bell'],
  消息: ['message', 'chat'],
  邮件: ['mail'],
  电话: ['phone'],
  位置: ['map', 'location'],
  地图: ['map'],
  链接: ['link'],
  锁: ['lock'],
  密码: ['key', 'lock', 'password'],
  安全: ['shield', 'safe'],
  心形: ['heart'],
  收藏: ['star', 'bookmark', 'heart'],
  分享: ['share'],
  更多: ['more'],
  菜单: ['menu'],
  筛选: ['filter'],
  刷新: ['refresh', 'restart'],
  勾选: ['check', 'checkbox'],
  成功: ['checkbox-circle', 'check'],
  警告: ['alert', 'warning', 'error'],
  信息: ['information'],
  帮助: ['question'],
  太阳: ['sun'],
  月亮: ['moon'],
  天气: ['cloud', 'rain', 'sun', 'snow'],
  电脑: ['computer', 'mac', 'window'],
  手机: ['phone', 'smartphone'],
  购物: ['shopping', 'store'],
  钱包: ['wallet'],
  图表: ['chart'],
  文字: ['text', 'font'],
  品牌: ['brand', 'logo'],
  眼睛: ['eye'],
  隐藏: ['eye-off'],
  工具: ['tools', 'hammer'],
  代码: ['code', 'terminal'],
  数据: ['database', 'data'],
  网络: ['wifi', 'network'],
  布局: ['layout', 'grid'],
  列表: ['list'],
};

const usageSnippet = `import { Button } from 'open-design-ui/button';
import { RiAddLine, RiSearchLine } from 'open-design-ui/icons';

export function Toolbar() {
  return (
    <>
      <Button type="button" variant="primary" icon={<RiAddLine />}>
        新建项目
      </Button>
      <RiSearchLine size="lg" aria-label="搜索" />
    </>
  );
}`;

const agentPrompt = [
  'Use Open Design UI icons via named subpath imports from "open-design-ui/icons".',
  'import { RiSearchLine } from "open-design-ui/icons";',
  'Look up exact export names in open-design-ui/icons/manifest.json (Remix Icon 4.9.1 `Ri*` + custom `Od*`).',
  'Do not install third-party icon packages or inline generic UI <svg> elements.',
].join('\n');

const iconPropsTable: readonly [string, string, string, string][] = [
  ['size', '"xs" | "sm" | "md" | "lg" | "xl" | number | string', '16 ("md")', '设置图标宽高。预设档位对应 12、14、16、20、24 px，也支持任意数值或 CSS 单位。'],
  ['title', 'string', '—', '在 <svg> 内渲染无障碍 <title>，并自动联动 role="img" 与 aria-label。'],
  ['aria-label', 'string', '—', '为独立语义图标提供读屏名称，自动移除默认 aria-hidden="true" 并设置 role="img"。'],
  ['className', 'string', '—', '通过 cn() 与 shrink-0 合并，颜色默认继承 currentColor。'],
  ['ref', 'Ref<SVGSVGElement>', '—', '直接透传至底层 <svg> 元素。'],
];

type StyleFilter = 'all' | 'line' | 'fill' | 'solid';
type CopyMode = 'import' | 'jsx';

interface IndexedIcon extends IconCatalogEntry {
  searchText: string;
}

const INDEXED_ICONS: IndexedIcon[] = iconManifest.icons.map((entry) => {
  const cnMatches = Object.entries(CN_KEYWORDS)
    .filter(([, terms]) => terms.some((term) => entry.name.includes(term)))
    .map(([word]) => word)
    .join(' ');
  const cnCat = CATEGORY_LABELS[entry.category] ?? entry.category;
  return {
    ...entry,
    searchText: `${entry.name} ${entry.export.toLowerCase()} ${entry.category.toLowerCase()} ${cnCat} ${cnMatches}`,
  };
});

const CATEGORY_ORDER = new Map<string, number>(
  iconManifest.categories.map((cat, index) => [cat, index]),
);

const CATEGORY_COUNTS = new Map<string, number>();
for (const entry of iconManifest.icons) {
  CATEGORY_COUNTS.set(entry.category, (CATEGORY_COUNTS.get(entry.category) ?? 0) + 1);
}

const CATEGORY_OPTIONS = [
  { value: 'all', label: `全部（${iconManifest.categories.length}）`, count: iconManifest.count },
  ...iconManifest.categories.map((cat) => ({
    value: cat,
    label: CATEGORY_LABELS[cat] ?? cat,
    count: CATEGORY_COUNTS.get(cat) ?? 0,
  })),
];

const CATEGORY_VALUE_LABELS: Record<string, string> = Object.fromEntries(
  CATEGORY_OPTIONS.map((option) => [option.value, option.label]),
);

const INDEXED_ICONS_BY_CATEGORY: IndexedIcon[] = [...INDEXED_ICONS].sort((a, b) => {
  const catDiff = (CATEGORY_ORDER.get(a.category) ?? 999) - (CATEGORY_ORDER.get(b.category) ?? 999);
  return catDiff;
});

function CatalogGlyph({ data }: { data: IconGlyphData }) {
  const isBoxed = typeof data === 'object' && 'viewBox' in data;
  const viewBox = isBoxed ? data.viewBox : '0 0 24 24';
  const content = isBoxed ? data.content : data;
  return (
    <svg width={24} height={24} viewBox={viewBox} fill="currentColor" aria-hidden="true" focusable="false">
      {typeof content === 'string'
        ? <path d={content} />
        : content.map(([tag, attrs], idx) => createElement(tag, { key: idx, ...attrs }))}
    </svg>
  );
}

export default function IconsPage({ embedded = false }: { embedded?: boolean }) {
  const notify = useCopyFeedback();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [style, setStyle] = useState<StyleFilter>('all');
  const [copyMode, setCopyMode] = useState<CopyMode>('import');
  const [limit, setLimit] = useState(BATCH_SIZE);

  const groupedMode = category === 'all' && query.trim().length === 0;

  const filtered = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const source = groupedMode ? INDEXED_ICONS_BY_CATEGORY : INDEXED_ICONS;
    return source.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (style !== 'all' && entry.style !== style) return false;
      return terms.every((term) => entry.searchText.includes(term));
    });
  }, [query, category, style, groupedMode]);

  const visible = filtered.slice(0, limit);
  const grouped = useMemo(() => {
    if (!groupedMode) {
      return [{ key: 'results', label: '', total: filtered.length, items: visible }];
    }
    const byCategory = new Map<string, IndexedIcon[]>();
    for (const entry of visible) {
      const list = byCategory.get(entry.category) ?? [];
      list.push(entry);
      byCategory.set(entry.category, list);
    }
    const totals = new Map<string, number>();
    for (const entry of filtered) {
      totals.set(entry.category, (totals.get(entry.category) ?? 0) + 1);
    }
    return [...byCategory.entries()].map(([cat, items]) => ({
      key: cat,
      label: CATEGORY_LABELS[cat] ?? cat,
      total: totals.get(cat) ?? items.length,
      items,
    }));
  }, [groupedMode, filtered, visible]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || visible.length >= filtered.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setLimit((prev) => Math.min(prev + BATCH_SIZE, filtered.length));
        }
      },
      { rootMargin: '500px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible.length, filtered.length]);

  const copyIcon = async (exportName: string) => {
    const snippet =
      copyMode === 'import'
        ? `import { ${exportName} } from 'open-design-ui/icons';`
        : `<${exportName} />`;
    try {
      await navigator.clipboard.writeText(snippet);
      notify(`已复制 ${snippet}`);
    } catch {
      notify('复制失败，请手动复制。');
    }
  };

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setStyle('all');
    setLimit(BATCH_SIZE);
  };

  return (
    <>
      {embedded ? (
        <div className="component-heading">
          <div>
            <h2>图标</h2>
            <code>open-design-ui/icons</code>
          </div>
          <span className="component-tag">Tree-shakable · {iconManifest.count.toLocaleString('zh-CN')} 个</span>
        </div>
      ) : (
        <div className="page-header">
          <h1>图标</h1>
          <p className="page-description">
            基于{' '}
            <a href="https://remixicon.com" target="_blank" rel="noreferrer">
              Remix Icon {iconManifest.version}
            </a>
            （遵循{' '}
            <a href={withBase('/remix-icon-LICENSE.txt')} target="_blank" rel="noreferrer">
              {iconManifest.license}
            </a>
            ）与自家定制 SVG 构建，共 {iconManifest.count.toLocaleString('zh-CN')} 个可按需树摇的具名 React
            组件。从 <code>open-design-ui/icons</code> 按需引入，单图标体积仅约 1.9 kB。
          </p>
          <div className="component-actions" role="group" aria-label="Agent 提示词">
            <CopyButton label="复制给 Agent" icon="robot-line" text={agentPrompt} />
          </div>
        </div>
      )}

      <section className="docs-section" id="icon-browse">
        <div className="icons-toolbar">
          <div className="icon-category-control">
            <span id="icon-category-label">图标分类</span>
            <Select.Root
              value={category}
              items={CATEGORY_VALUE_LABELS}
              modal={false}
              onValueChange={(next) => {
                if (!next) return;
                setCategory(next);
                setLimit(BATCH_SIZE);
              }}
            >
              <Select.Trigger className="od-select-trigger" aria-labelledby="icon-category-label">
                <Select.Value className="od-select-value" />
                <Select.Icon className="od-select-chevron">
                  <RiArrowDownSLine size={16} />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Positioner
                  className="od-select-positioner"
                  alignItemWithTrigger={false}
                  sideOffset={6}
                  align="start"
                >
                  <Select.Popup className="od-select-popup">
                    <Select.List className="od-select-list">
                      {CATEGORY_OPTIONS.map((option) => (
                        <Select.Item key={option.value} value={option.value} className="od-select-item">
                          <Select.ItemText className="od-select-item-label">{option.label}</Select.ItemText>
                          <span className="od-select-item-meta">
                            <span className="od-select-item-count">{option.count}</span>
                            <Select.ItemIndicator className="od-select-check">
                              <RiCheckLine size={14} />
                            </Select.ItemIndicator>
                          </span>
                        </Select.Item>
                      ))}
                    </Select.List>
                  </Select.Popup>
                </Select.Positioner>
              </Select.Portal>
            </Select.Root>
          </div>

          <label className="icon-search">
            <span>搜索图标</span>
            <input
              className="od-input"
              type="search"
              aria-label="搜索图标"
              placeholder="搜索中文关键词、kebab 名或 Ri* 组件名，如 搜索、箭头、RiAddLine"
              value={query}
              onChange={(event) => {
                setQuery(event.currentTarget.value);
                setLimit(BATCH_SIZE);
              }}
            />
          </label>

          <div className="icon-style-filter" role="group" aria-label="图标样式">
            {(Object.keys(STYLE_LABELS) as StyleFilter[]).map((key) => (
              <button
                key={key}
                type="button"
                className="od-btn outline small"
                aria-pressed={style === key}
                onClick={() => {
                  setStyle(key);
                  setLimit(BATCH_SIZE);
                }}
              >
                {STYLE_LABELS[key]}
              </button>
            ))}
          </div>

          <div className="icon-style-filter" role="group" aria-label="点击复制格式">
            <button
              type="button"
              className="od-btn outline small"
              aria-pressed={copyMode === 'import'}
              onClick={() => setCopyMode('import')}
            >
              复制 Import
            </button>
            <button
              type="button"
              className="od-btn outline small"
              aria-pressed={copyMode === 'jsx'}
              onClick={() => setCopyMode('jsx')}
            >
              复制 JSX
            </button>
          </div>
        </div>

        <p className="icon-result-count" aria-live="polite">
          {filtered.length.toLocaleString('zh-CN')} 个图标
          {category !== 'all' ? ` · ${CATEGORY_LABELS[category] ?? category}` : ''}
          {query.trim() ? ' · 搜索结果' : ''}
          {' · 点击卡片即可复制'}
        </p>

        {visible.length === 0 ? (
          <div className="icon-empty">
            没有找到匹配的图标
            <p>试试「搜索」「箭头」「音量」或英文名称。</p>
            <button type="button" className="od-btn outline small" onClick={resetFilters}>
              清除筛选
            </button>
          </div>
        ) : (
          <div className="icon-library-results">
            {grouped.map((group) => (
              <section className="icon-result-group" key={group.key}>
                {group.label ? (
                  <h3>
                    {group.label}{' '}
                    <span>
                      {group.items.length < group.total
                        ? `${group.items.length} / ${group.total}`
                        : group.total}
                    </span>
                  </h3>
                ) : null}
                <div className="icon-library-grid">
                  {group.items.map((entry) => {
                    const glyph = glyphs[entry.export];
                    return (
                      <article className="library-icon-card" key={entry.export}>
                        <button
                          type="button"
                          className="library-icon-btn"
                          title={`点击复制 ${entry.export} (${entry.name})`}
                          onClick={() => copyIcon(entry.export)}
                        >
                          <span className="library-glyph" aria-hidden="true">
                            {glyph ? <CatalogGlyph data={glyph} /> : null}
                          </span>
                          <span className="library-icon-name">{entry.export}</span>
                          <span className="library-download-label">
                            {copyMode === 'import' ? '复制 Import' : '复制 JSX'}
                          </span>
                        </button>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        <div ref={sentinelRef} className="icon-library-sentinel" hidden={visible.length >= filtered.length} />
        {visible.length < filtered.length ? (
          <div className="icon-load-more">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setLimit((prev) => prev + BATCH_SIZE)}
            >
              加载更多（剩余 {(filtered.length - visible.length).toLocaleString('zh-CN')} 个）
            </Button>
          </div>
        ) : null}
      </section>

      <section className="docs-section" id="icon-usage">
        <div className="section-heading">
          <h2>引入与尺寸</h2>
        </div>
        <CodeBlock text={usageSnippet} />
        <div className="sample-card" style={{ marginTop: 'var(--Spacing-6)' }}>
          <div className="sample-stage icon-size-stage">
            {sizeEntries.map(([token, px]) => (
              <div className="icon-size-sample" key={token}>
                <RiSearchLine size={token} />
                <span>
                  <code>{token}</code> · {px}px
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="docs-section" id="icon-api">
        <div className="section-heading">
          <h2>API 参考</h2>
        </div>
        <div className="table-scroll">
          <table className="property-table">
            <thead>
              <tr>
                <th>属性</th>
                <th>类型</th>
                <th>默认值</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              {iconPropsTable.map(([name, type, defaultValue, description]) => (
                <tr key={name}>
                  <td><code>{name}</code></td>
                  <td><code>{type}</code></td>
                  <td>{defaultValue}</td>
                  <td>{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="icon-attribution">
          图标来自 Remix Icon {iconManifest.version}，遵循{' '}
          <a href={withBase('/remix-icon-LICENSE.txt')} target="_blank" rel="noreferrer">
            {iconManifest.license}
          </a>
          ；索引清单位于 <code>open-design-ui/icons/manifest.json</code>。
        </p>
      </section>
    </>
  );
}
