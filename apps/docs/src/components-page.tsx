import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { CodeBlock, highlightTsx } from './code-block';
import { useCopyFeedback } from './copy-button';
import { componentDocs, type ComponentExample } from './examples';
import { DocIcon } from './icons';
import { DocLink, withBase } from './navigation';
import { catalogEntries, CATALOG_GROUPS, previewPages, references, type CatalogEntry } from './catalog';

const IconsPage = lazy(() => import('./icons-page'));

const assetBase = withBase('/').slice(0, -1);

function ComingSoonPage({ entry }: { entry: CatalogEntry }) {
  return (
    <section className="docs-section">
      <div className="component-heading">
        <div>
          <h2>{entry.label}</h2>
          <code>{entry.name}</code>
        </div>
        <span className="component-tag component-tag-soon">Coming Soon</span>
      </div>
      <div className="sample-card coming-soon-card">
        <div className="sample-stage coming-soon-stage">
          <span className="coming-soon-badge">
            <span className="live-dot" aria-hidden="true" />
            Coming Soon
          </span>
          <h3>
            {entry.name} · {entry.label}
          </h3>
          <p className="coming-soon-desc">
            该组件正在规划与建设中，暂未开放交互预览与源码。你可以先浏览已上线的组件与图标库。
          </p>
          <div className="coming-soon-actions">
            <DocLink className="od-btn primary small" href="/components">
              浏览已上线组件
            </DocLink>
            <DocLink className="od-btn outline small" href="/icons">
              查看图标库
            </DocLink>
          </div>
        </div>
      </div>
    </section>
  );
}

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
    <article className="sample" data-example={example.id}>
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
      {typeof description === 'string' ? (
        <p className="sample-description">{description}</p>
      ) : description ? (
        <ul className="doc-list">{description.map((line) => <li key={line}>{line}</li>)}</ul>
      ) : null}
      <div className="sample-card">
        <div className={stageClassName} key={resetKey}>
          <Demo assetBase={assetBase} />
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
  const reference = references.find((entry) => entry.id === name);
  if (reference) return <ComingSoonPage entry={reference} />;

  const page = previewPages.find((entry) => entry.id === name);
  const docs = componentDocs[name];

  if (!page || !docs) return null;
  const { item } = page;

  const importLine = item ? `import { ${item.export} } from "${item.import}";` : undefined;

  return (
    <section id="catalog-preview" className="docs-section">
      <div className="component-heading">
        <div>
          <h2>{docs.label}</h2>
          <div className="component-heading-sub">
            <code>{page.title}</code>
            {item && <code>{item.import}</code>}
          </div>
        </div>
        <span className="component-tag">{docs.tag ?? '基础组件'}</span>
      </div>

      {docs.summary ? <p className="section-desc">{docs.summary}</p> : null}
      {!item && (
        <p className="section-desc">
          {name === 'input' ? (
            <>组件库导出的 <code>Input</code> 是 <DocLink href="/components/prompt-input">PromptInput 提示词输入框</DocLink> 的兼容名称。</>
          ) : (
            <>组件库未单独导出 {page.title}。请复制示例源码，并按导入语句安装依赖。</>
          )}
        </p>
      )}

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

      <div className="catalog-previews example-cards" data-component={name}>
        {docs.examples.map((example) => (
          <ExampleCard key={example.id ?? example.title} example={example} />
        ))}
      </div>

      <div className="catalog-api-details">
        {importLine ? (
          <section>
            <div className="section-heading">
              <h2>引入方式</h2>
            </div>
            <CodeBlock text={importLine} />
          </section>
        ) : (
          <DocLink className="od-btn ghost small" href="/components">返回组件总览</DocLink>
        )}

        {item && docs.props.length > 0 && (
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
        )}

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
        <span className="catalog-count">共 {catalogEntries.length} 项 · {catalogEntries.length - references.length} 项可预览 · {references.length} 项 Coming Soon</span>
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
                  {entry.reference && <span className="component-tag component-tag-soon">Coming Soon</span>}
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
