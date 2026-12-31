import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import registry from 'open-design-ui/registry.json';
import { Switch } from 'open-design-ui/switch';
import { CodeBlock, highlightTsx } from './code-block';
import { CopyButton, useCopyFeedback } from './copy-button';
import { componentDocs, type ComponentExample } from './examples';
import { DocIcon } from './icons';
import { useLocale, type Locale } from './locale';
import { DocLink, withBase } from './navigation';
import { catalogEntries, CATALOG_GROUPS, CATALOG_GROUP_LABELS_EN, references, type CatalogEntry } from './catalog';

const IconsPage = lazy(() => import('./icons-page'));

const assetBase = withBase('/').slice(0, -1);

function ComingSoonPage({ entry }: { entry: CatalogEntry }) {
  const { isEn, t } = useLocale();
  return (
    <section className="docs-section">
      <div className="component-heading">
        <div>
          <h2>{isEn ? entry.name : entry.label}</h2>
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
            {isEn ? entry.name : `${entry.name} · ${entry.label}`}
          </h3>
          <p className="coming-soon-desc">
            {t(
              '该组件正在规划与建设中，暂未开放交互预览与源码。你可以先浏览已上线的组件与图标库。',
              'This component is planned and currently in development. Explore the live components and icon library in the meantime.',
            )}
          </p>
          <div className="coming-soon-actions">
            <DocLink className="od-btn primary small" href="/components">
              {t('浏览已上线组件', 'Browse live components')}
            </DocLink>
            <DocLink className="od-btn od-btn-outline small" href="/icons">
              {t('查看图标库', 'Explore icons')}
            </DocLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function ExampleCard({
  example,
  arrow,
}: {
  example: ComponentExample;
  arrow?: boolean;
}) {
  const [resetKey, setResetKey] = useState(0);
  const [activeFile, setActiveFile] = useState(0);
  const notify = useCopyFeedback();
  const { t } = useLocale();
  const { title, description, Demo, stage = 'center' } = example;
  const files = example.files && [{ name: 'demo.tsx', code: example.code }, ...example.files];
  const file = files?.[activeFile];
  const code = file?.code ?? example.code;
  const highlightedCode = useMemo(() => (code ? highlightTsx(code) : null), [code]);

  const copyCode = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      notify(t('已复制代码', 'Code copied'));
    } catch {
      notify(t('复制失败，请手动复制。', 'Copy failed. Please copy manually.'));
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
          {t('重置', 'Reset')}
        </button>
      </div>
      {typeof description === 'string' ? (
        <p className="sample-description">{description}</p>
      ) : description ? (
        <ul className="doc-list">{description.map((line) => <li key={line}>{line}</li>)}</ul>
      ) : null}
      <div className="sample-card">
        <div className={stageClassName} key={resetKey}>
          <Demo assetBase={assetBase} arrow={arrow} />
        </div>
        {code ? (
          <div className="sample-code">
            {files && (
              <div className="sample-files" role="group" aria-label={t('源文件', 'Source files')}>
                {files.map(({ name }, index) => (
                  <button type="button" key={name} aria-pressed={activeFile === index} onClick={() => setActiveFile(index)}>
                    {name}
                  </button>
                ))}
              </div>
            )}
            <pre key={file?.name} tabIndex={0}>
              <code>{highlightedCode}</code>
            </pre>
            <button
              type="button"
              className="sample-copy"
              aria-label={t(`复制 ${file?.name ?? title} 代码`, `Copy ${file?.name ?? title} code`)}
              onClick={copyCode}
            >
              <DocIcon name="file-copy-line" size={15} />
            </button>
            <details>
              <summary>
                <span className="open-code">{t('查看代码', 'Show code')}</span>
                <span className="close-code">{t('收起代码', 'Hide code')}</span>
                <DocIcon name="arrow-down-s-line" size={14} />
              </summary>
            </details>
          </div>
        ) : null}
      </div>
    </article>
  );
}

function componentImport(item: typeof registry.items[number]) {
  const source = componentDocs[item.name]?.exampleImport;
  if (source) {
    return source.install
      ? `// ${source.install}\nimport { ${source.names} } from '${source.path}';`
      : `import { ${source.names} } from '${source.path}';`;
  }
  const exports = item.name === 'form' ? 'Form, FormItem' : item.export;
  return `import { ${exports} } from "${item.import}";`;
}

export function componentMarkdown(
  item: typeof registry.items[number],
  locale: Locale = 'zh-CN',
  firstExample = componentDocs[item.name].examples[0],
) {
  const importLine = componentImport(item);
  const docs = componentDocs[item.name];
  const isEn = locale === 'en';
  const rows = docs.props.map(row =>
    '| ' + row.map(cell => cell.replaceAll('|', '\\|').replaceAll('\n', '<br>')).join(' | ') + ' |'
  );
  return [
    isEn ? '# ' + item.export : '# ' + item.export + ' · ' + docs.label,
    docs.summary,
    '```tsx\n' + importLine + '\n```',
    [
      isEn ? '| Prop | Type | Default | Description |' : '| 属性 | 类型 | 默认值 | 说明 |',
      '| --- | --- | --- | --- |',
      ...rows,
    ].join('\n'),
    '```tsx\n' + firstExample.code + '\n```',
    ...(firstExample.files ?? []).map(file => `### ${file.name}\n\n\`\`\`tsx\n${file.code}\n\`\`\``),
    isEn
      ? 'Use semantic tokens (--od-bg, --od-card, --od-raised, --od-strong) instead of raw colors. Verify light/dark themes, keyboard focus, and accessible names.'
      : '使用语义变量 --od-bg、--od-card、--od-raised 和 --od-strong，避免硬编码颜色。验证浅深主题、键盘焦点与无障碍名称。',
    docs.guidance.map(line => '- ' + line).join('\n'),
  ].filter(Boolean).join('\n\n');
}

function ComponentDetail({ name }: { name: string }) {
  const { locale, isEn, t } = useLocale();
  const [showArrow, setShowArrow] = useState(true);
  const reference = references.find((entry) => entry.id === name);
  if (reference) return <ComingSoonPage entry={reference} />;

  const item = registry.items.find((entry) => entry.name === name);
  const docs = item ? componentDocs[item.name] : undefined;

  if (!item || !docs) return null;

  const importLine = componentImport(item);
  const arrow = name === 'popover' ? showArrow : undefined;
  // Keep each standalone snippet's default in sync with the live preview.
  const examples = arrow === false
    ? docs.examples.map(example => ({ ...example, code: example.code.replace('arrow = true', 'arrow = false') }))
    : docs.examples;

  return (
    <section id="catalog-preview" className="docs-section">
      <div className="component-heading">
        <div>
          <h2>{isEn ? item.title : docs.label}</h2>
          <div className="component-heading-sub">
            <code>{item.title}</code>
            <code>{docs.exampleImport?.path ?? item.import}</code>
          </div>
        </div>
        <div className="scene-row">
          <span className="component-tag">{isEn ? 'Component' : (docs.tag ?? '基础组件')}</span>
          <CopyButton
            compact
            label={t('复制 Agent 上下文', 'Copy Agent Context')}
            text={componentMarkdown(item, locale, examples[0])}
          />
        </div>
      </div>

      {docs.summary ? <p className="section-desc">{docs.summary}</p> : null}

      {docs.usage?.length ? (
        <section id="catalog-usage" className="catalog-usage" aria-labelledby="catalog-usage-heading">
          <h2 id="catalog-usage-heading">{t('何时使用', 'When to Use')}</h2>
          <ul>
            {docs.usage.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {name === 'popover' && (
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <Switch
            className="flex-row-reverse text-step-13"
            checked={showArrow}
            onChange={event => setShowArrow(event.currentTarget.checked)}
          >
            {t('显示尖角', 'Show arrow')}
          </Switch>
          <span className="text-step-12 text-text-muted">{t('应用于全部示例', 'Applies to all examples')}</span>
        </div>
      )}

      <div className="catalog-previews example-cards" data-component={name}>
        {examples.map((example) => (
          <ExampleCard key={example.id ?? example.title} example={example} arrow={arrow} />
        ))}
      </div>

      <div className="catalog-api-details">
        <section>
          <div className="section-heading">
            <h2>{t('引入方式', 'Import')}</h2>
          </div>
          <CodeBlock text={importLine} />
        </section>

        <section>
          <div className="section-heading">
            <h2>{t('API 参考', 'API Reference')}</h2>
          </div>
          <div className="table-scroll">
            <table className="property-table">
              <thead>
                <tr>
                  <th>{t('属性', 'Prop')}</th>
                  <th>{t('类型', 'Type')}</th>
                  <th>{t('默认值', 'Default')}</th>
                  <th>{t('说明', 'Description')}</th>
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
              <h2>{t('无障碍与交互规范', 'Accessibility & Interaction')}</h2>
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
  const { isEn, t } = useLocale();
  const readyCount = catalogEntries.length - references.length;
  return (
    <section className="docs-section">
      <div className="component-heading">
        <h2>{t('组件总览', 'Component Overview')}</h2>
        <span className="catalog-count">
          {t(
            `共 ${catalogEntries.length} 项 · ${readyCount} 项可预览 · ${references.length} 项 Coming Soon`,
            `${catalogEntries.length} total · ${readyCount} live · ${references.length} Coming Soon`,
          )}
        </span>
      </div>

      {CATALOG_GROUPS.map((group) => (
        <section className="catalog-overview-group" key={group.title}>
          <h3>
            {isEn ? (CATALOG_GROUP_LABELS_EN[group.title] ?? group.title) : group.title}{' '}
            <span className="catalog-count">{group.items.length}</span>
          </h3>
          <ul className="catalog-overview">
            {group.items.map((entry) => (
              <li key={entry.id}>
                <DocLink href={`/components/${entry.id}`} className="catalog-overview-card">
                  <h4>
                    {entry.name} {!isEn && <span>{entry.label}</span>}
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
  const { isEn, t } = useLocale();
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
        className="od-btn od-btn-outline catalog-mobile-toggle"
        aria-controls="catalog-rail"
        aria-expanded={mobileNavOpen}
        onClick={() => setMobileNavOpen((v) => !v)}
      >
        {t('浏览组件', 'Browse components')}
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
          <nav ref={tabsRef} className="catalog-tabs" aria-label={t('组件分类', 'Component categories')}>
            <DocLink
              href="/components"
              className="catalog-nav-link"
              aria-current={activeId === 'overview' ? 'page' : undefined}
            >
              <span className="catalog-tab-label" style={{ fontSize: 'inherit', color: 'inherit' }}>
                {t('组件总览', 'Overview')}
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
                    {isEn ? (CATALOG_GROUP_LABELS_EN[group.title] ?? group.title) : group.title}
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
                          <span className="catalog-tab-name">{entry.name}</span>
                          {!isEn && (
                            <>
                              {' '}
                              <span className="catalog-tab-label">{entry.label}</span>
                            </>
                          )}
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
                  <h2>{t('图标', 'Icons')}</h2>
                  <div className="component-heading-sub">
                    <code>Icon</code>
                    <code>open-design-ui/icons</code>
                  </div>
                </div>
                <span className="component-tag">{t('基础组件', 'Core')}</span>
              </div>
              <p className="section-desc">
                {t(
                  '查看、筛选和复制 OpenDesign 图标库中的 3,229 个 React SVG 图标组件。',
                  'Browse, filter, and copy all 3,229 React SVG icon components in Open Design UI.',
                )}
              </p>
              {IconsView ? (
                <ActiveIcons embedded />
              ) : (
                <Suspense fallback={<p className="icon-result-count">{t('正在加载图标库…', 'Loading icons…')}</p>}>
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
