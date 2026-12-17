import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import registry from 'open-design-ui/registry.json';
import { CodeBlock, highlightTsx } from './code-block';
import { useCopyFeedback } from './copy-button';
import { componentDocs, type ComponentExample } from './examples';
import { DocIcon } from './icons';
import { DocLink } from './navigation';

const IconsPage = lazy(() => import('./icons-page'));

interface CatalogEntry {
  id: string;
  name: string;
  label: string;
  brandActive?: boolean;
}

interface CatalogGroup {
  title: string;
  items: readonly CatalogEntry[];
}

export const CATALOG_GROUPS: readonly CatalogGroup[] = [
  {
    title: '通用',
    items: [
      { id: 'button', name: 'Button', label: '按钮', brandActive: true },
      { id: 'icons', name: 'Icon', label: '图标', brandActive: true },
      { id: 'typography', name: 'Typography', label: '排版', brandActive: true },
      { id: 'blur', name: 'Blur', label: '模糊效果', brandActive: true },
    ],
  },
  {
    title: '布局',
    items: [
      { id: 'divider', name: 'Divider', label: '分割线', brandActive: true },
      { id: 'flex', name: 'Flex', label: '弹性布局', brandActive: true },
      { id: 'grid', name: 'Grid', label: '栅格', brandActive: true },
      { id: 'layout', name: 'Layout', label: '布局', brandActive: true },
      { id: 'masonry', name: 'Masonry', label: '瀑布流', brandActive: true },
      { id: 'space', name: 'Space', label: '间距', brandActive: true },
      { id: 'splitter', name: 'Splitter', label: '分隔面板', brandActive: true },
    ],
  },
  {
    title: '导航',
    items: [
      { id: 'breadcrumb', name: 'Breadcrumb', label: '面包屑', brandActive: true },
      { id: 'dropdown', name: 'Dropdown', label: '下拉菜单', brandActive: true },
      { id: 'menu', name: 'Menu', label: '菜单', brandActive: true },
      { id: 'pagination', name: 'Pagination', label: '分页', brandActive: true },
      { id: 'tabs', name: 'Tabs', label: '标签页', brandActive: true },
    ],
  },
  {
    title: '数据录入',
    items: [
      { id: 'cascader', name: 'Cascader', label: '级联选择', brandActive: true },
      { id: 'checkbox', name: 'Checkbox', label: '多选框', brandActive: true },
      { id: 'color-picker', name: 'ColorPicker', label: '颜色选择器', brandActive: true },
      { id: 'date-picker', name: 'DatePicker', label: '日期选择框', brandActive: true },
      { id: 'input', name: 'Input', label: '输入框', brandActive: true },
      { id: 'slider', name: 'Slider', label: '滑块', brandActive: true },
    ],
  },
  {
    title: '数据展示',
    items: [
      { id: 'avatar', name: 'Avatar', label: '头像', brandActive: true },
      { id: 'badge', name: 'Badge', label: '徽标数', brandActive: true },
      { id: 'popover', name: 'Popover', label: '气泡卡片', brandActive: true },
    ],
  },
  {
    title: '反馈',
    items: [{ id: 'alert', name: 'Alert', label: '警告提示', brandActive: true }],
  },
  {
    title: 'OpenDesign',
    items: [
      { id: 'dark-mode', name: 'DarkMode', label: '深色模式' },
      { id: 'canvas-dock', name: 'CanvasDock', label: '画布工具栏', brandActive: true },
      { id: 'rail-recent-menu', name: 'RailRecentMenu', label: '操作菜单', brandActive: true },
      { id: 'tabs-sliding', name: 'TabsSliding', label: '滑动标签', brandActive: true },
      { id: 'thinking-status', name: 'ThinkingStatus', label: '思考中', brandActive: true },
      { id: 'task-progress', name: 'TaskProgress', label: '任务进度', brandActive: true },
      { id: 'bend-slider', name: 'BendSlider', label: '弹性滑块' },
    ],
  },
];

const TOTAL_CATALOG_COUNT = CATALOG_GROUPS.reduce((sum, group) => sum + group.items.length, 0);

function ExampleCard({
  example,
}: {
  example: ComponentExample;
}) {
  const [resetKey, setResetKey] = useState(0);
  const notify = useCopyFeedback();
  const { title, description, code, Demo, stage = 'center' } = example;
  const highlightedCode = useMemo(() => (code ? highlightTsx(code) : null), [code]);

  const copyCode = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      notify('已复制代码');
    } catch {
      notify('复制失败，请手动复制。');
    }
  };

  const stageClassName =
    stage === 'bleed'
      ? 'sample-stage sample-stage-bleed'
      : stage === 'block'
        ? 'sample-stage sample-stage-block'
        : 'sample-stage';

  return (
    <article className="sample">
      <div className="sample-heading">
        <h2>{title}</h2>
        <button
          type="button"
          className="od-btn ghost small"
          onClick={() => setResetKey((k) => k + 1)}
        >
          重置
        </button>
      </div>
      {description ? <p className="sample-description">{description}</p> : null}
      <div className="sample-card">
        <div className={stageClassName} key={resetKey}>
          <Demo />
        </div>
        {code ? (
          <div className="sample-code">
            <pre tabIndex={0}>
              <code>{highlightedCode}</code>
            </pre>
            <button
              type="button"
              className="sample-copy"
              aria-label={`复制 ${title} 代码`}
              onClick={copyCode}
            >
              <DocIcon name="file-copy-line" size={15} />
            </button>
            <details>
              <summary>
                <span className="open-code">查看代码</span>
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
  const item = registry.items.find((entry) => entry.name === name);
  const docs = item ? componentDocs[item.name] : undefined;

  if (!item || !docs) return null;

  const importLine = `import { ${item.export} } from "${item.import}";`;

  return (
    <section id="catalog-preview" className="docs-section">
      <div className="component-heading">
        <div>
          <h2>{docs.label}</h2>
          <div className="component-heading-sub">
            <code>{item.title}</code>
            <code>{item.import}</code>
          </div>
        </div>
        <span className="component-tag">{docs.tag ?? '基础组件'}</span>
      </div>

      {docs.summary ? <p className="section-desc">{docs.summary}</p> : null}

      {docs.usage?.length ? (
        <section id="catalog-usage" className="catalog-usage" aria-labelledby="catalog-usage-heading">
          <h2 id="catalog-usage-heading">何时使用</h2>
          <ul>
            {docs.usage.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="catalog-previews example-cards">
        {docs.examples.map((example) => (
          <ExampleCard key={example.id ?? example.title} example={example} />
        ))}
      </div>

      <div className="catalog-api-details">
        <section>
          <div className="section-heading">
            <h2>引入方式</h2>
          </div>
          <CodeBlock text={importLine} />
        </section>

        <section>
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
                {docs.props.map(([propName, type, defaultValue, description]) => (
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

        {docs.guidance.length ? (
          <section>
            <div className="section-heading">
              <h2>无障碍与交互规范</h2>
            </div>
            <ul className="doc-list">
              {docs.guidance.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </section>
  );
}

function ComponentOverview() {
  return (
    <section className="docs-section">
      <div className="component-heading">
        <h2>组件总览</h2>
        <span className="catalog-count">共 {TOTAL_CATALOG_COUNT} 项 · 全部可交互预览</span>
      </div>

      {CATALOG_GROUPS.map((group) => (
        <section className="catalog-overview-group" key={group.title}>
          <h3>
            {group.title} <span className="catalog-count">{group.items.length}</span>
          </h3>
          <ul className="catalog-overview">
            {group.items.map((entry) => (
              <li key={entry.id}>
                <DocLink href={`/components/${entry.id}`} className="catalog-overview-card">
                  <h4>
                    {entry.name} <span>{entry.label}</span>
                  </h4>
                </DocLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}

export function ComponentsPage({
  activeId,
  IconsView,
}: {
  activeId: string;
  IconsView?: ComponentType<{ embedded?: boolean }>;
}) {
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [moreAbove, setMoreAbove] = useState(false);
  const [moreBelow, setMoreBelow] = useState(false);
  const tabsRef = useRef<HTMLElement>(null);
  const ActiveIcons = IconsView ?? IconsPage;

  useEffect(() => {
    setMobileNavOpen(false);
    const activeLink = tabsRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    activeLink?.scrollIntoView?.({ block: 'nearest' });
  }, [activeId]);

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const updateEdges = () => {
      setMoreAbove(el.scrollTop > 1);
      setMoreBelow(el.scrollHeight - el.clientHeight - el.scrollTop > 1);
    };
    updateEdges();
    el.addEventListener('scroll', updateEdges, { passive: true });
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateEdges);
      observer.observe(el);
    }
    return () => {
      el.removeEventListener('scroll', updateEdges);
      observer?.disconnect();
    };
  }, [collapsedGroups]);

  const toggleGroup = (title: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <>
      <button
        type="button"
        className="od-btn outline catalog-mobile-toggle"
        aria-controls="catalog-rail"
        aria-expanded={mobileNavOpen}
        onClick={() => setMobileNavOpen((v) => !v)}
      >
        浏览组件
        <DocIcon
          name="arrow-down-s-line"
          size={16}
          className={mobileNavOpen ? 'catalog-chevron' : 'catalog-chevron collapsed'}
        />
      </button>

      <div className="catalog-layout">
        <div
          className="catalog-rail"
          id="catalog-rail"
          data-more-above={moreAbove ? '' : undefined}
          data-more-below={moreBelow ? '' : undefined}
          data-mobile-hidden={mobileNavOpen ? undefined : 'true'}
        >
          <nav ref={tabsRef} className="catalog-tabs" aria-label="组件分类">
            <DocLink
              href="/components"
              className="catalog-nav-link"
              data-brand-active="true"
              aria-current={activeId === 'overview' ? 'page' : undefined}
            >
              <span className="catalog-tab-label" style={{ fontSize: 'inherit', color: 'inherit' }}>
                组件总览
              </span>
            </DocLink>

            {CATALOG_GROUPS.map((group) => {
              const containsActive = group.items.some((entry) => entry.id === activeId);
              const expanded = containsActive || !collapsedGroups[group.title];
              return (
                <div className="catalog-tab-group" key={group.title}>
                  <button
                    type="button"
                    className="catalog-group-toggle"
                    aria-expanded={expanded}
                    onClick={() => toggleGroup(group.title)}
                  >
                    {group.title}
                    <DocIcon
                      name="arrow-down-s-line"
                      size={16}
                      className={expanded ? 'catalog-chevron' : 'catalog-chevron collapsed'}
                    />
                  </button>
                  {expanded ? (
                    <div className="catalog-group-items">
                      {group.items.map((entry) => (
                        <DocLink
                          key={entry.id}
                          href={`/components/${entry.id}`}
                          className="catalog-nav-link"
                          data-brand-active={entry.brandActive ? 'true' : undefined}
                          aria-current={activeId === entry.id ? 'page' : undefined}
                        >
                          <span className="catalog-tab-name">{entry.name}</span>{' '}
                          <span className="catalog-tab-label">{entry.label}</span>
                        </DocLink>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>
        </div>

        <div id="catalog-panel" tabIndex={-1}>
          {activeId === 'overview' ? (
            <ComponentOverview />
          ) : activeId === 'icons' ? (
            <section className="docs-section catalog-icon-library">
              <div className="component-heading">
                <div>
                  <h2>图标</h2>
                  <div className="component-heading-sub">
                    <code>Icon</code>
                    <code>open-design-ui/icons</code>
                  </div>
                </div>
                <span className="component-tag">基础组件</span>
              </div>
              <p className="section-desc">查看、筛选和复制 OpenDesign 图标库中的 3,229 个 React SVG 图标组件。</p>
              {IconsView ? (
                <ActiveIcons embedded />
              ) : (
                <Suspense fallback={<p className="icon-result-count">正在加载图标库…</p>}>
                  <ActiveIcons embedded />
                </Suspense>
              )}
            </section>
          ) : (
            <ComponentDetail key={activeId} name={activeId} />
          )}
        </div>
      </div>
    </>
  );
}
