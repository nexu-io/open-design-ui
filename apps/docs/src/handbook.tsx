import { CodeBlock } from './code-block';
import { DocLink } from './navigation';

const semanticColors = [
  ['Background', '--motion-bg'],
  ['Panel', '--motion-panel'],
  ['Raised', '--motion-raised'],
  ['Hover', '--motion-hover'],
  ['Border', '--motion-border'],
  ['Strong border', '--motion-border-strong'],
  ['Strong text', '--motion-strong'],
  ['Body text', '--motion-text'],
  ['Muted text', '--motion-muted'],
  ['Primary action', '--motion-action'],
  ['Accent / focus', '--motion-accent'],
  ['Brand', '--motion-brand'],
  ['Success', '--motion-success'],
  ['Warning', '--motion-warning'],
  ['Danger', '--motion-danger'],
  ['Skeleton base', '--motion-skeleton-base'],
] as const;

const neutralScale = Array.from({ length: 12 }, (_, i) => [`N${i}`, `--motion-neutral-n${i}`] as const);

export const guideSections = [
  ['install', 'Install in an app'],
  ['start', 'Start local preview'],
  ['work-on-a-component', 'Build a component'],
  ['verify', 'Verify and release'],
] as const;

export const tokenSections = [
  ['colors', 'Semantic colors'],
  ['neutrals', 'Neutral ramp'],
  ['scales', 'Type, spacing and radius'],
  ['motion', 'Motion and surfaces'],
] as const;

export function ContributionGuide() {
  return (
    <>
      <header className="page-heading">
        <h1>Contribution guide</h1>
        <p>Design, test and release shared controls in Open Design UI for Open Design, OpenMotion and React apps.</p>
      </header>
      <section id="install" className="doc-section">
        <h2>Install in an app</h2>
        <p>Install the published npm package alongside its Base UI peer dependency:</p>
        <CodeBlock label="Terminal" text={'npm install open-design-ui @base-ui/react'} />
        <p>Import <code>open-design-ui/styles.css</code> for standalone apps, or <code>open-design-ui/theme.css</code> inside Tailwind v4 host apps. Use <code>data-theme=&quot;light&quot;</code> or <code>data-theme=&quot;dark&quot;</code> (or <code>.dark</code>) to control the active theme.</p>
      </section>
      <section id="start" className="doc-section">
        <h2>Start local preview</h2>
        <p>From the repository root, install dependencies once and launch the docs site with instant HMR against source:</p>
        <CodeBlock label="Terminal" text={'npm install\nnpm run dev'} />
        <p>Open the local URL printed by Vite. Saving a component in <code>packages/open-design-ui/src/</code> or an example in <code>apps/docs/src/</code> updates the browser immediately.</p>
      </section>
      <section id="work-on-a-component" className="doc-section">
        <h2>Build a component</h2>
        <ol className="doc-list">
          <li>Start from <DocLink href="/components">Components</DocLink> and <DocLink href="/tokens">Design tokens</DocLink>. Reuse existing semantic roles instead of introducing raw colors or one-off sizes.</li>
          <li>Implement the control under <code>packages/open-design-ui/src/</code> using Base UI primitives or native HTML semantics, merged via <code>cn</code>, with <code>data-slot</code> and <code>data-odui-component</code> attributes.</li>
          <li>Register the component in <code>packages/open-design-ui/registry.json</code>, expose its subpath in <code>packages/open-design-ui/package.json</code>, and add a demo and API table in <code>apps/docs/src/examples.tsx</code>.</li>
          <li>Pair real interactive styles with <code>data-[preview-state=&quot;hover&quot;|&quot;active&quot;|&quot;focus&quot;]</code> and add unit + stylesheet resolution tests in <code>packages/open-design-ui/tests/</code>.</li>
        </ol>
      </section>
      <section id="verify" className="doc-section">
        <h2>Verify and release</h2>
        <p>Run the full local gate before opening a pull request. Add a Changeset entry when the change should publish a new npm version.</p>
        <CodeBlock
          label="Terminal"
          text={'npm run check\nnpm run test\nnpm run build\nnpm run smoke\nnpm run build:docs'}
        />
      </section>
    </>
  );
}

export function TokenGuide() {
  return (
    <>
      <header className="page-heading">
        <h1>Design tokens</h1>
        <p>Single source of truth for color, neutral steps, typography, control heights, spacing, radii and motion.</p>
      </header>
      <section id="colors" className="doc-section">
        <h2>Semantic colors</h2>
        <p>Toggle light and dark theme in the top bar to inspect how the same semantic roles resolve across both appearances.</p>
        <div className="token-grid">
          {semanticColors.map(([label, token]) => (
            <div className="token-chip" key={token}>
              <div className="token-swatch" style={{ backgroundColor: `var(${token})` }} />
              <div><strong>{label}</strong><code>{token}</code></div>
            </div>
          ))}
        </div>
      </section>
      <section id="neutrals" className="doc-section">
        <h2>Neutral ramp</h2>
        <p>Fixed 12-step neutral primitives backing light and dark semantic surface and text pairs.</p>
        <div className="neutral-grid">
          {neutralScale.map(([label, token]) => (
            <div className="token-chip" key={token}>
              <div className="token-swatch" style={{ backgroundColor: `var(${token})` }} />
              <div><strong>{label}</strong><code>{token}</code></div>
            </div>
          ))}
        </div>
      </section>
      <section id="scales" className="doc-section">
        <h2>Type, spacing and radius</h2>
        <ul className="doc-list">
          <li>Control heights: <code>h-ctl-sm</code> (24 px), <code>h-ctl</code> (28 px), <code>h-ctl-lg</code> (32 px) from <code>--spacing-ctl-*</code>.</li>
          <li>Type scale: <code>--motion-text-body</code> (14 px), <code>--motion-text-title</code> (20 px), and stepped utilities <code>text-step-11</code> through <code>text-step-18</code>.</li>
          <li>Spacing &amp; radii: 4 px base grid (<code>--motion-space-2</code> through <code>--motion-space-70</code>) and <code>--motion-radius-sm</code> (4 px) through <code>--motion-radius-full</code>.</li>
        </ul>
      </section>
      <section id="motion" className="doc-section">
        <h2>Motion and surfaces</h2>
        <p>Use <code>duration-press</code>, <code>duration-hover</code>, and <code>duration-focus</code> with <code>ease-out-quint</code> or <code>ease-standard</code>. Every <code>duration-*</code> utility automatically zeroes under <code>prefers-reduced-motion: reduce</code>.</p>
        <p>Floating surfaces share <code>--motion-floating-surface</code> and <code>--motion-dialog-scrim</code> (respecting <code>prefers-reduced-transparency</code>). Edit <code>packages/open-design-ui/tokens/tokens.json</code> and run <code>npm run tokens:generate</code> to regenerate CSS.</p>
      </section>
    </>
  );
}
