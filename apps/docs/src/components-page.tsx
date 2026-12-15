import { lazy, Suspense, useState, type ComponentType, type ReactNode } from 'react';
import registry from 'open-design-ui/registry.json';
import {
  RiAddLine,
  RiArrowRightSLine,
  RiCheckLine,
  RiSearchLine,
  RiVolumeUpLine,
} from 'open-design-ui/icons';
import { CodeBlock } from './code-block';
import { useCopyFeedback } from './copy-button';
import { componentDocs } from './examples';
import { DocIcon } from './icons';
import { DocLink, navigate } from './navigation';

const IconsPage = lazy(() => import('./icons-page'));

const COMPONENT_META: Record<string, { label: string; group: 'controls' | 'icons'; desc: string }> = {
  button: {
    label: '按钮',
    group: 'controls',
    desc: '主要、次要、幽灵与危险按钮，支持 3 档尺寸、图标与加载态。',
  },
  'icon-button': {
    label: '图标按钮',
    group: 'controls',
    desc: '方形图标按钮，支持 24 / 28 / 32 px 尺寸与完整变体。',
  },
  slider: {
    label: '滑块',
    group: 'controls',
    desc: '连续数值滑块，支持实时预览、提交回调与键盘微调。',
  },
  alert: {
    label: '警告提示',
    group: 'controls',
    desc: '支持 5 种语义变体、标题与描述、自定义操作槽及可关闭交互。',
  },
  avatar: {
    label: '头像',
    group: 'controls',
    desc: '支持图片自动回退、5 档预设或像素尺寸、圆形/圆角方形与头像组折叠。',
  },
  badge: {
    label: '徽标',
    group: 'controls',
    desc: '数字角标、溢出上限与状态圆点，支持包裹元素或独立展示。',
  },
  divider: {
    label: '分割线',
    group: 'controls',
    desc: '水平/垂直细线，支持实线与虚线、4 档线色阶与内嵌标题位置。',
  },
  space: {
    label: '间距',
    group: 'controls',
    desc: '基于间距 Token 的弹性排版容器，支持换行、对齐与子项分隔符。',
  },
  typography: {
    label: '排版',
    group: 'controls',
    desc: '统一的标题、段落、行内文本与链接排版原语，覆盖字阶与行高节奏。',
  },
  tabs: {
    label: '标签页',
    group: 'controls',
    desc: '基于 Base UI 的标签切换，支持线条/胶囊/卡片变体、横纵方向与滑动指示器。',
  },
  breadcrumb: {
    label: '面包屑',
    group: 'controls',
    desc: '层级路径导航，支持自定义分隔符、省略折叠与当前页无障碍语义。',
  },
  pagination: {
    label: '分页',
    group: 'controls',
    desc: '支持自动省略折叠、受控/非受控页码、简洁模式与每页条数切换。',
  },
  dropdown: {
    label: '下拉菜单',
    group: 'controls',
    desc: '基于 Base UI Menu 的操作菜单，支持分组、快捷键、子菜单与危险项。',
  },
  popover: {
    label: '气泡卡片',
    group: 'controls',
    desc: '基于 Base UI Popover 的锚定浮层，支持 12 方向定位与可选指向箭头。',
  },
  flex: {
    label: '弹性布局',
    group: 'controls',
    desc: '水平/垂直弹性容器，统一主轴/交叉轴对齐、换行与间距 Token。',
  },
  grid: {
    label: '栅格',
    group: 'controls',
    desc: '24 列响应式栅格系统，支持跨列、偏移、排序与多档沟槽间距。',
  },
  layout: {
    label: '布局',
    group: 'controls',
    desc: '页头、可折叠/可拖拽侧栏、主内容区与页脚组成的应用页面骨架。',
  },
  masonry: {
    label: '瀑布流',
    group: 'controls',
    desc: '变高卡片多列排布，支持高度均衡与窄容器自动减列。',
  },
  splitter: {
    label: '分隔面板',
    group: 'controls',
    desc: '支持指针拖拽与方向键微调比例的横/纵向可调分隔面板。',
  },
  menu: {
    label: '导航菜单',
    group: 'controls',
    desc: '顶部横向或侧边纵向主导航，支持胶囊/线条样式、分组与折叠子菜单。',
  },
  blur: {
    label: '模糊效果',
    group: 'controls',
    desc: '支持毛玻璃背景与多层渐进式遮罩模糊，兼顾画面过渡与文字清晰度。',
  },
  'dark-mode': {
    label: '深色模式',
    group: 'controls',
    desc: '跟随系统 / 浅色 / 深色三态切换控件，支持按需同步文档主题。',
  },
};

function ExampleCard({
  title,
  description,
  code,
  children,
  onReset,
}: {
  title: string;
  description?: string;
  code?: string;
  children: ReactNode;
  onReset?: () => void;
}) {
  const notify = useCopyFeedback();

  const copyCode = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      notify('已复制代码');
    } catch {
      notify('复制失败，请手动复制。');
    }
  };

  return (
    <article className="sample">
      <div className="sample-heading">
        <h3>{title}</h3>
        {onReset ? (
          <button type="button" className="od-btn ghost small" onClick={onReset}>
            重置
          </button>
        ) : null}
      </div>
      {description ? <p className="sample-description">{description}</p> : null}
      <div className="sample-card">
        <div className="sample-stage">{children}</div>
        {code ? (
          <div className="sample-code">
            <button type="button" className="sample-copy" aria-label={`复制 ${title} 代码`} onClick={copyCode}>
              <DocIcon name="file-copy-line" size={14} />
            </button>
            <pre>
              <code>{code}</code>
            </pre>
            <details>
              <summary>
                <span className="open-code">展开代码</span>
                <span className="close-code">收起代码</span>
                <DocIcon name="arrow-down-s-line" size={14} />
              </summary>
            </details>
          </div>
        ) : null}
      </div>
    </article>
  );
}

function ComponentDetail({ name }: { name: string }) {
  const [resetKey, setResetKey] = useState(0);
  const item = registry.items.find((entry) => entry.name === name);
  const docs = item ? componentDocs[item.name] : undefined;

  if (!item || !docs) return null;

  const { Preview, code, examples, props, guidance } = docs;
  const meta = COMPONENT_META[item.name];
  const importLine = `import { ${item.export} } from "${item.import}";`;

  return (
    <>
      <section className="docs-section">
        <div className="component-heading">
          <div>
            <h2>{meta?.label ?? item.title}</h2>
            <code>{item.import}</code>
          </div>
        </div>
      </section>

      <section className="docs-section example-cards">
        <ExampleCard
          title="基础交互预览"
          code={code}
          onReset={() => setResetKey((k) => k + 1)}
        >
          <div key={resetKey} className="demo-row">
            <Preview />
          </div>
        </ExampleCard>

        {examples.map(({ title, Demo }) => (
          <ExampleCard key={title} title={title}>
            <Demo />
          </ExampleCard>
        ))}
      </section>

      <section className="docs-section">
        <div className="section-heading">
          <h2>引入方式</h2>
        </div>
        <CodeBlock text={importLine} />
      </section>

      <section className="docs-section">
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
              {props.map(([propName, type, defaultValue, description]) => (
                <tr key={propName}>
                  <td><code>{propName}</code></td>
                  <td><code>{type}</code></td>
                  <td>{defaultValue}</td>
                  <td>{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="docs-section">
        <div className="section-heading">
          <h2>无障碍与交互规范</h2>
        </div>
        <ul className="doc-list">
          {guidance.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>
    </>
  );
}

function ComponentOverview({ onSelect }: { onSelect: (id: string) => void }) {
  return (
    <section className="docs-section">
      <div className="component-heading">
        <div>
          <h2>组件总览</h2>
          <code>open-design-ui</code>
        </div>
        <span className="catalog-count">
          {registry.items.length + 1} 个模块
        </span>
      </div>

      <div className="catalog-overview-group">
        <h3>
          基础控件 <span className="catalog-count">{registry.items.length}</span>
        </h3>
        <div className="catalog-preview-grid">
          {registry.items.map((item) => {
            const Preview = componentDocs[item.name]?.Preview;
            const meta = COMPONENT_META[item.name];
            return (
              <article className="catalog-card" key={item.name}>
                {Preview ? (
                  <div className="catalog-sample" aria-hidden="true" inert>
                    <Preview />
                  </div>
                ) : null}
                <button
                  type="button"
                  className="catalog-meta-btn"
                  onClick={() => onSelect(item.name)}
                >
                  <div>
                    <h4>
                      {item.title} <span>{meta?.label}</span>
                    </h4>
                    <code>{item.import}</code>
                    <p>{meta?.desc ?? item.description}</p>
                  </div>
                  <RiArrowRightSLine size={18} className="catalog-arrow" />
                </button>
              </article>
            );
          })}
        </div>
      </div>

      <div className="catalog-overview-group">
        <h3>
          图标体系 <span className="catalog-count">1</span>
        </h3>
        <div className="catalog-preview-grid">
          <article className="catalog-card">
            <div className="catalog-sample icon-overview-sample" aria-hidden="true">
              <RiSearchLine size={20} />
              <RiAddLine size={20} />
              <RiCheckLine size={20} />
              <RiVolumeUpLine size={20} />
            </div>
            <button
              type="button"
              className="catalog-meta-btn"
              onClick={() => onSelect('icons')}
            >
              <div>
                <h4>
                  Icon <span>图标</span>
                </h4>
                <code>open-design-ui/icons</code>
                <p>3,229 个矢量图标组件，支持按需引入与预设尺寸。</p>
              </div>
              <RiArrowRightSLine size={18} className="catalog-arrow" />
            </button>
          </article>
        </div>
      </div>
    </section>
  );
}

export function ComponentsPage({
  activeId,
  themeControl,
  IconsView,
}: {
  activeId: string;
  themeControl: ReactNode;
  IconsView?: ComponentType<{ embedded?: boolean }>;
}) {
  const [controlsOpen, setControlsOpen] = useState(true);
  const [iconsOpen, setIconsOpen] = useState(true);
  const ActiveIcons = IconsView ?? IconsPage;

  const select = (id: string) => {
    navigate(id === 'overview' ? '/components' : `/components/${id}`);
  };

  return (
    <>
      <div className="page-header">
        <h1>组件库</h1>
      </div>
      <div className="catalog-layout">
        <div className="catalog-rail">
          <div className="catalog-appearance">{themeControl}</div>
          <nav className="catalog-tabs" aria-label="组件分类">
            <DocLink
              href="/components"
              className="catalog-nav-link"
              aria-current={activeId === 'overview' ? 'page' : undefined}
            >
              <span className="catalog-tab-label">组件总览</span>
            </DocLink>

            <div className="catalog-tab-group">
              <button
                type="button"
                className="catalog-group-toggle"
                aria-expanded={controlsOpen}
                onClick={() => setControlsOpen((v) => !v)}
              >
                基础控件
                <DocIcon
                  name="arrow-down-s-line"
                  size={16}
                  className={controlsOpen ? 'catalog-chevron' : 'catalog-chevron collapsed'}
                />
              </button>
              {controlsOpen ? (
                <div className="catalog-group-items">
                  {registry.items.map((item) => (
                    <DocLink
                      key={item.name}
                      href={`/components/${item.name}`}
                      className="catalog-nav-link"
                      aria-current={activeId === item.name ? 'page' : undefined}
                    >
                      <span className="catalog-tab-name">{item.title}</span>{' '}
                      <span className="catalog-tab-label">{COMPONENT_META[item.name]?.label}</span>
                    </DocLink>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="catalog-tab-group">
              <button
                type="button"
                className="catalog-group-toggle"
                aria-expanded={iconsOpen}
                onClick={() => setIconsOpen((v) => !v)}
              >
                图标体系
                <DocIcon
                  name="arrow-down-s-line"
                  size={16}
                  className={iconsOpen ? 'catalog-chevron' : 'catalog-chevron collapsed'}
                />
              </button>
              {iconsOpen ? (
                <div className="catalog-group-items">
                  <DocLink
                    href="/components/icons"
                    className="catalog-nav-link"
                    data-new="true"
                    aria-current={activeId === 'icons' ? 'page' : undefined}
                  >
                    <span className="catalog-tab-name">Icon</span>{' '}
                    <span className="catalog-tab-label">图标</span>
                  </DocLink>
                </div>
              ) : null}
            </div>
          </nav>
        </div>

        <div id="catalog-panel">
          {activeId === 'overview' ? (
            <ComponentOverview onSelect={select} />
          ) : activeId === 'icons' ? (
            IconsView ? (
              <ActiveIcons embedded />
            ) : (
              <Suspense fallback={<p className="icon-result-count">正在加载图标库…</p>}>
                <ActiveIcons embedded />
              </Suspense>
            )
          ) : (
            <ComponentDetail key={activeId} name={activeId} />
          )}
        </div>
      </div>
    </>
  );
}
