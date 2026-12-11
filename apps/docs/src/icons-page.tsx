import { createElement, useMemo, useState } from 'react';
import { Button } from 'open-design-ui/button';
import { iconSizes, RiSearchLine, type IconSize } from 'open-design-ui/icons';
import { glyphs, manifest as iconManifest, type IconGlyphData } from 'virtual:odui-icon-catalog';
import { CodeBlock } from './code-block';
import { CopyButton, useCopyFeedback } from './copy-button';
import { withBase } from './navigation';

const PAGE_SIZE = 120;
const sizeEntries = Object.entries(iconSizes) as [IconSize, number][];

function CatalogGlyph({ data }: { data: IconGlyphData }) {
  const isBoxed = typeof data === 'object' && 'viewBox' in data;
  const viewBox = isBoxed ? data.viewBox : '0 0 24 24';
  const content = isBoxed ? data.content : data;
  return (
    <svg width={20} height={20} viewBox={viewBox} fill="currentColor" aria-hidden="true" focusable="false">
      {typeof content === 'string'
        ? <path d={content} />
        : content.map(([tag, attrs], idx) => createElement(tag, { key: idx, ...attrs }))}
    </svg>
  );
}

const usageSnippet = `import { Button } from 'open-design-ui/button';
import { RiAddLine, RiSearchLine } from 'open-design-ui/icons';

export function Toolbar() {
  return (
    <>
      <Button type="button" variant="primary" icon={<RiAddLine />}>
        New project
      </Button>
      <RiSearchLine size="lg" aria-label="Search" />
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
  ['size', '"xs" | "sm" | "md" | "lg" | "xl" | number | string', '16 ("md")', 'Sets both width and height. Preset tokens map to 12, 14, 16, 20 and 24 px.'],
  ['title', 'string', '—', 'Renders an accessible <title> inside <svg> and promotes the icon to role="img".'],
  ['aria-label', 'string', '—', 'Names standalone meaningful icons; removes default aria-hidden="true" and sets role="img".'],
  ['className', 'string', '—', 'Merged with shrink-0 via cn(). Color inherits via fill="currentColor".'],
  ['ref', 'Ref<SVGSVGElement>', '—', 'Forwards directly to the underlying <svg> element.'],
];

type StyleFilter = 'all' | 'line' | 'fill' | 'solid';
type CopyMode = 'import' | 'jsx';

export default function IconsPage() {
  const notify = useCopyFeedback();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [style, setStyle] = useState<StyleFilter>('all');
  const [copyMode, setCopyMode] = useState<CopyMode>('import');
  const [limit, setLimit] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return iconManifest.icons.filter((entry) => {
      if (category !== 'All' && entry.category !== category) return false;
      if (style !== 'all' && entry.style !== style) return false;
      if (!q) return true;
      return (
        entry.name.includes(q) ||
        entry.export.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [query, category, style]);

  const visible = filtered.slice(0, limit);

  const copyIcon = async (exportName: string) => {
    const snippet =
      copyMode === 'import'
        ? `import { ${exportName} } from 'open-design-ui/icons';`
        : `<${exportName} />`;
    try {
      await navigator.clipboard.writeText(snippet);
      notify(`Copied ${snippet}`);
    } catch {
      notify('Could not copy.');
    }
  };

  return (
    <>
      <header className="page-heading">
        <h1>Icons</h1>
        <p>
          {iconManifest.count.toLocaleString()} tree-shakable React icons built from{' '}
          <a href="https://remixicon.com" target="_blank" rel="noreferrer">
            Remix Icon {iconManifest.version}
          </a>{' '}
          (licensed under{' '}
          <a href={withBase('/remix-icon-LICENSE.txt')} target="_blank" rel="noreferrer">
            {iconManifest.license}
          </a>
          ) plus custom Open Design SVGs. Import named components from{' '}
          <code>open-design-ui/icons</code> so only used icons enter your bundle.
        </p>
        <div className="component-actions" role="group" aria-label="Agent prompts">
          <CopyButton label="Copy to Agent" icon="robot-line" text={agentPrompt} />
        </div>
      </header>

      <section className="doc-section" id="usage">
        <h2>Usage</h2>
        <CodeBlock text={usageSnippet} />
        <div className="preview-surface example-surface">
          <div className="demo-row icon-size-row">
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

      <section className="doc-section" id="browse">
        <h2>Browse icons</h2>
        <p>Click any icon to copy its {copyMode === 'import' ? 'import statement' : 'JSX tag'}.</p>
        <div className="icon-toolbar">
          <label className="icon-search-box">
            <RiSearchLine className="icon-search-glyph" />
            <input
              type="search"
              aria-label="Filter icons"
              placeholder={`Search ${iconManifest.count.toLocaleString()} icons (e.g. search, arrow, RiAddLine)`}
              value={query}
              onChange={(event) => {
                setQuery(event.currentTarget.value);
                setLimit(PAGE_SIZE);
              }}
            />
          </label>
          <select
            aria-label="Category"
            className="icon-select"
            value={category}
            onChange={(event) => {
              setCategory(event.currentTarget.value);
              setLimit(PAGE_SIZE);
            }}
          >
            <option value="All">All categories ({iconManifest.categories.length})</option>
            {iconManifest.categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            aria-label="Style"
            className="icon-select"
            value={style}
            onChange={(event) => {
              setStyle(event.currentTarget.value as StyleFilter);
              setLimit(PAGE_SIZE);
            }}
          >
            <option value="all">All styles</option>
            <option value="line">Line</option>
            <option value="fill">Fill</option>
            <option value="solid">Other</option>
          </select>
          <div className="icon-copy-toggle" role="group" aria-label="Copy format">
            <Button
              type="button"
              size="sm"
              variant={copyMode === 'import' ? 'primary' : 'secondary'}
              onClick={() => setCopyMode('import')}
            >
              Import
            </Button>
            <Button
              type="button"
              size="sm"
              variant={copyMode === 'jsx' ? 'primary' : 'secondary'}
              onClick={() => setCopyMode('jsx')}
            >
              JSX
            </Button>
          </div>
        </div>

        <p className="icon-count">
          Showing {visible.length.toLocaleString()} of {filtered.length.toLocaleString()} matching icons
        </p>

        {visible.length === 0 ? (
          <p className="icon-empty">No icons match “{query.trim()}”.</p>
        ) : (
          <div className="icon-grid">
            {visible.map((entry) => {
              const glyph = glyphs[entry.export];
              return (
                <button
                  key={entry.export}
                  type="button"
                  className="icon-tile"
                  title={`Copy ${entry.export} (${entry.name})`}
                  onClick={() => copyIcon(entry.export)}
                >
                  {glyph ? <CatalogGlyph data={glyph} /> : null}
                  <span>{entry.export}</span>
                </button>
              );
            })}
          </div>
        )}

        {visible.length < filtered.length && (
          <div className="icon-load-more">
            <Button type="button" variant="secondary" onClick={() => setLimit((prev) => prev + PAGE_SIZE)}>
              Load more ({(filtered.length - visible.length).toLocaleString()} remaining)
            </Button>
          </div>
        )}
      </section>

      <section className="doc-section" id="api-reference">
        <h2>API reference</h2>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Icon properties">
          <table>
            <thead>
              <tr>
                <th scope="col">Prop</th>
                <th scope="col">Type</th>
                <th scope="col">Default</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              {iconPropsTable.map(([name, type, defaultValue, description]) => (
                <tr key={name}>
                  <th scope="row"><code>{name}</code></th>
                  <td><code>{type}</code></td>
                  <td>{defaultValue}</td>
                  <td>{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
