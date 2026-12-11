import { lazy, Suspense, useState, type ReactNode } from 'react';
import registry from 'open-design-ui/registry.json';
import {
  RiAddLine,
  RiArrowRightSLine,
  RiCheckLine,
  RiSearchLine,
  RiVolumeUpLine,
} from 'open-design-ui/icons';
import { CodeBlock } from './code-block';
import { CopyButton, useCopyFeedback } from './copy-button';
import { componentDocs } from './examples';
import { DocIcon } from './icons';
import { DocLink, navigate } from './navigation';

const IconsPage = lazy(() => import('./icons-page'));

const COMPONENT_META: Record<string, { label: string; group: 'controls' | 'icons'; desc: string }> = {
  button: {
    label: '按钮',
    group: 'controls',
    desc: '触发主要操作、次要操作、幽灵操作与危险操作，内置 5 种变体、3 档尺寸、前置图标与加载态。',
  },
  'icon-button': {
    label: '图标按钮',
    group: 'controls',
    desc: '与 Button 共用语义样式契约的方形纯图标按钮（24 / 28 / 32 px），强制要求 aria-label。',
  },
  slider: {
    label: '滑块',
    group: 'controls',
    desc: '基于 Base UI 的连续数值滑块，区分 onPreview 与 onCommit，支持键盘步进及 Esc/右键取消拖拽。',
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

  const { Preview, code, examples, props, guidance, migration } = docs;
  const meta = COMPONENT_META[item.name];
  const importLine = `import { ${item.export} } from "${item.import}";`;
  const agentPrompt = [
    `Use Open Design UI's ${item.title} in the feature I specify.`,
    importLine,
    `Usage: ${item.example}`,
    'Keep feature behavior and layout intact, use shared tokens, and run the relevant UI checks.',
  ].join('\n');
  const migrationPrompt = [
    `Migrate the existing control I specify to Open Design UI's ${item.title}. Keep the change scoped to that use case.`,
    importLine,
    migration,
    'Preserve appearance in both themes, behavior, focus, accessible labels and keyboard interaction.',
    'Run the relevant type and interaction checks for the feature.',
  ].join('\n');

  return (
    <>
      <section className="docs-section">
        <div className="component-heading">
          <div>
            <h2>{meta?.label ?? item.title}</h2>
            <code>{item.import}</code>
          </div>
          <span className="component-tag">
            {item.adoption.mode === 'enforced' ? '正式推广 · enforced' : '按需接入 · opt-in'}
          </span>
        </div>
        <p className="section-desc">{meta?.desc ?? item.description}</p>
        <div className="component-actions" role="group" aria-label="Agent 提示词">
          <CopyButton label="复制给 Agent" icon="robot-line" text={agentPrompt} />
          <CopyButton label="复制迁移提示词" icon="refresh-line" text={migrationPrompt} />
        </div>
      </section>

      <section className="docs-section example-cards">
        <ExampleCard
          title="基础交互预览"
          description="实时渲染 open-design-ui 源码组件，深浅主题随全局外观实时联动。"
          code={code}
          onReset={() => setResetKey((k) => k + 1)}
        >
          <div key={resetKey} className="demo-row">
            <Preview />
          </div>
        </ExampleCard>

        {examples.map(({ title, Demo, description }) => (
          <ExampleCard key={title} title={title} description={description}>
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
          {registry.items.length} 个基础组件 · 1 套图标体系
        </span>
      </div>
      <p className="section-desc">
        仅收录当前仓库已落地并通过单元测试、状态矩阵与洁净消费烟测的真实组件。点击卡片查看交互演示、源码示例与 API。
      </p>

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
                <p>3,229 个 Remix Icon 4.9.1 官方具名组件 + 自家定制 SVG 扩展口，按需树摇，默认 16px。</p>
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
}: {
  activeId: string;
  themeControl: ReactNode;
}) {
  const [controlsOpen, setControlsOpen] = useState(true);
  const [iconsOpen, setIconsOpen] = useState(true);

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
            <Suspense fallback={<p className="icon-result-count">正在加载图标库…</p>}>
              <IconsPage embedded />
            </Suspense>
          ) : (
            <ComponentDetail key={activeId} name={activeId} />
          )}
        </div>
      </div>
    </>
  );
}
