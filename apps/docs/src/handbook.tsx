import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Slider } from 'open-design-ui/slider';
import { AgentGuide } from './agent-guide';
import { CodeBlock } from './code-block';
import { useLocale } from './locale';

export const guideSections = [
  ['install', '安装与样式'],
  ['agent-skills', 'Agent Skills 与 AI 协作'],
  ['theme', '主题切换'],
  ['icons', '引入图标'],
  ['inspector', '运行时检查器'],
  ['dev', '本地开发'],
] as const;

export const guideSectionsEn = [
  ['install', 'Install & Styles'],
  ['agent-skills', 'Agent Skills & AI'],
  ['theme', 'Theming'],
  ['icons', 'Icons'],
  ['inspector', 'Runtime Inspector'],
  ['dev', 'Local Dev'],
] as const;

const INSPECTOR_LAZY_ZH = `import { lazy, Suspense, useEffect, useState } from 'react';

const ComponentInspector = lazy(() => import('open-design-ui/inspector'));

export function AppShell() {
  const [debugUi, setDebugUi] = useState(false);

  useEffect(() => {
    setDebugUi(new URLSearchParams(window.location.search).get('debug') === 'ui');
  }, []);

  return (
    <>
      {/* 你的业务界面 */}
      {debugUi ? (
        <Suspense fallback={null}>
          <ComponentInspector onClose={() => setDebugUi(false)} />
        </Suspense>
      ) : null}
    </>
  );
}`;

const INSPECTOR_LAZY_EN = `import { lazy, Suspense, useEffect, useState } from 'react';

const ComponentInspector = lazy(() => import('open-design-ui/inspector'));

export function AppShell() {
  const [debugUi, setDebugUi] = useState(false);

  useEffect(() => {
    setDebugUi(new URLSearchParams(window.location.search).get('debug') === 'ui');
  }, []);

  return (
    <>
      {/* Your app UI */}
      {debugUi ? (
        <Suspense fallback={null}>
          <ComponentInspector onClose={() => setDebugUi(false)} />
        </Suspense>
      ) : null}
    </>
  );
}`;

const INSPECTOR_OPTIONS_SNIPPET = `import { lazy, Suspense } from 'react';

const ComponentInspector = lazy(() => import('open-design-ui/inspector'));

<Suspense fallback={null}>
  <ComponentInspector
    mountLayer={mountFeedbackLayer}
    labels={{
      title: 'UI Inspector',
      hint: 'Click to highlight mounted controls on the page.',
      close: 'Close',
      dragHint: 'Drag or use arrow keys to move',
      nativeButtons: 'Native buttons',
      nativeSliders: 'Native sliders',
    }}
    extraGroups={[
      { title: 'Legacy inputs', selector: 'input[type="text"], textarea', native: true },
    ]}
  />
</Suspense>;`;

function InspectorLiveDemo({
  inspectorOpen,
  onToggleInspector,
}: {
  inspectorOpen: boolean;
  onToggleInspector?: () => void;
}) {
  const { t } = useLocale();
  const [sliderValue, setSliderValue] = useState(64);
  const [nativeValue, setNativeValue] = useState(40);

  return (
    <div className="sample-card">
      <div className="sample-stage" style={{ flexDirection: 'column', gap: 'var(--Spacing-5)' }}>
        <div className="demo-row">
          <Button
            type="button"
            variant={inspectorOpen ? 'secondary' : 'primary'}
            onClick={onToggleInspector}
          >
            {inspectorOpen ? t('关闭检查器预览', 'Close inspector preview') : t('开启检查器预览', 'Launch inspector preview')}
          </Button>
          <Button type="button" variant="secondary">
            {t('共享 Button', 'Shared Button')}
          </Button>
          <button type="button" className="od-btn od-btn-outline small">
            {t('原生 button', 'Native button')}
          </button>
        </div>

        <div
          className="demo-row"
          style={{ width: 'min(100%, 34rem)', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <div style={{ flex: '1 1 12rem', minWidth: 0 }}>
            <Slider
              label={t('共享 Slider', 'Shared Slider')}
              min={0}
              max={100}
              value={sliderValue}
              onPreview={setSliderValue}
              onCommit={setSliderValue}
            />
          </div>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--Spacing-3)',
              fontSize: 'var(--T0)',
              color: 'var(--foreground-secondary)',
            }}
          >
            <span>{t('原生 range', 'Native range')}</span>
            <input
              type="range"
              aria-label={t('原生滑块示例', 'Native range example')}
              min={0}
              max={100}
              value={nativeValue}
              onChange={(event) => setNativeValue(Number(event.currentTarget.value))}
            />
          </label>
        </div>
      </div>
    </div>
  );
}

export function ContributionGuide({
  inspectorOpen = false,
  onToggleInspector,
}: {
  inspectorOpen?: boolean;
  onToggleInspector?: () => void;
}) {
  const { isEn, t } = useLocale();
  return (
    <>
      <div className="page-header">
        <h1>{t('使用指南', 'Usage Guide')}</h1>
      </div>

      <section id="install" className="docs-section">
        <div className="section-heading">
          <h2>{t('安装与样式', 'Install & Styles')}</h2>
        </div>
        <CodeBlock label="Terminal" text={'npm install open-design-ui @base-ui/react'} />
        <div style={{ marginTop: 'var(--Spacing-6)' }}>
          <CodeBlock
            text={
              isEn
                ? "// Standalone React app entry\nimport 'open-design-ui/styles.css';\n\n// Tailwind v4 host app\n// @import \"open-design-ui/theme.css\";\n\n// CSS variables only\n// import 'open-design-ui/tokens.css';"
                : "// 独立应用入口\nimport 'open-design-ui/styles.css';\n\n// Tailwind v4 项目\n// @import \"open-design-ui/theme.css\";\n\n// 仅使用 CSS 变量\n// import 'open-design-ui/tokens.css';"
            }
          />
        </div>
      </section>

      <AgentGuide />

      <section id="theme" className="docs-section">
        <div className="section-heading">
          <h2>{t('主题切换', 'Theming')}</h2>
        </div>
        <CodeBlock
          label="HTML"
          text={
            isEn
              ? '<html data-theme="light">\n<!-- or -->\n<html data-theme="dark">'
              : '<html data-theme="light">\n<!-- 或 -->\n<html data-theme="dark">'
          }
        />
      </section>

      <section id="icons" className="docs-section">
        <div className="section-heading">
          <h2>{t('引入图标', 'Icons')}</h2>
        </div>
        <p className="section-desc">
          {t(
            'IconButton 已弃用。纯图标操作使用 Button，并提供 aria-label。',
            'IconButton is deprecated. Use Button with an icon prop and an explicit aria-label for icon-only actions.',
          )}
        </p>
        <CodeBlock
          text={
            isEn
              ? "import { Button } from 'open-design-ui/button';\nimport { RiVolumeMuteLine } from 'open-design-ui/icons';\n\n<Button type=\"button\" aria-label=\"Mute\" icon={<RiVolumeMuteLine />} />"
              : "import { Button } from 'open-design-ui/button';\nimport { RiVolumeMuteLine } from 'open-design-ui/icons';\n\n<Button type=\"button\" aria-label=\"静音\" icon={<RiVolumeMuteLine />} />"
          }
        />
      </section>

      <section id="inspector" className="docs-section">
        <div className="section-heading">
          <h2>{t('运行时检查器', 'Runtime UI Inspector')}</h2>
        </div>
        <p className="sample-description" style={{ marginBottom: 'var(--Spacing-5)' }}>
          {isEn ? (
            <>
              Lazy-load <code>open-design-ui/inspector</code> behind <code>?debug=ui</code> with zero impact on your main
              bundle. Its styles are self-contained (relying only on semantic tokens from <code>tokens.css</code> or{' '}
              <code>styles.css</code>); append <code>?debug=ui</code> to this docs site URL to try it live.
            </>
          ) : (
            <>
              通过可选子入口 <code>open-design-ui/inspector</code> 配合 <code>?debug=ui</code>{' '}
              懒加载接入，零侵入主包体积。样式已内置（仅依赖 <code>tokens.css</code> 或{' '}
              <code>styles.css</code> 的语义变量，自动适配浅色/深色主题）；也可直接给本文档站 URL 加上{' '}
              <code>?debug=ui</code> 体验。
            </>
          )}
        </p>

        <InspectorLiveDemo
          inspectorOpen={inspectorOpen}
          onToggleInspector={onToggleInspector}
        />

        <div style={{ marginTop: 'var(--Spacing-6)' }}>
          <CodeBlock
            label={t('按需懒加载（推荐）', 'Lazy-load on demand (recommended)')}
            text={isEn ? INSPECTOR_LAZY_EN : INSPECTOR_LAZY_ZH}
          />
        </div>
        <div style={{ marginTop: 'var(--Spacing-6)' }}>
          <CodeBlock
            label={t('多语言、顶层弹窗挂载与自定义分组', 'i18n labels, top-layer mount & custom groups')}
            text={INSPECTOR_OPTIONS_SNIPPET}
          />
        </div>
      </section>

      <section id="dev" className="docs-section">
        <div className="section-heading">
          <h2>{t('本地开发', 'Local Development')}</h2>
        </div>
        <CodeBlock
          label="Terminal"
          text={'npm install\nnpm run dev\nnpm run build:docs'}
        />
      </section>
    </>
  );
}
