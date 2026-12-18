import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Slider } from 'open-design-ui/slider';
import { CodeBlock } from './code-block';

export const guideSections = [
  ['install', '安装与样式'],
  ['theme', '主题切换'],
  ['icons', '引入图标'],
  ['inspector', '运行时检查器'],
  ['dev', '本地开发'],
] as const;

const INSPECTOR_LAZY_SNIPPET = `import { lazy, Suspense, useEffect, useState } from 'react';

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

const INSPECTOR_OPTIONS_SNIPPET = `import { lazy, Suspense } from 'react';

const ComponentInspector = lazy(() => import('open-design-ui/inspector'));

<Suspense fallback={null}>
  <ComponentInspector
    mountLayer={mountFeedbackLayer}
    labels={{
      title: 'UI 检查器',
      hint: '点击高亮页面上的已挂载控件。',
      close: '关闭',
      dragHint: '拖拽或按方向键移动',
      nativeButtons: '原生按钮',
      nativeSliders: '原生滑块',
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
            {inspectorOpen ? '关闭检查器预览' : '开启检查器预览'}
          </Button>
          <Button type="button" variant="secondary">
            共享 Button
          </Button>
          <button type="button" className="od-btn od-btn-outline small">
            原生 button
          </button>
        </div>

        <div
          className="demo-row"
          style={{ width: 'min(100%, 34rem)', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <div style={{ flex: '1 1 12rem', minWidth: 0 }}>
            <Slider
              label="共享 Slider"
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
            <span>原生 range</span>
            <input
              type="range"
              aria-label="原生滑块示例"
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
  return (
    <>
      <div className="page-header">
        <h1>使用指南</h1>
      </div>

      <section id="install" className="docs-section">
        <div className="section-heading">
          <h2>安装与样式</h2>
        </div>
        <CodeBlock label="Terminal" text={'npm install open-design-ui @base-ui/react'} />
        <div style={{ marginTop: 'var(--Spacing-6)' }}>
          <CodeBlock
            text={
              "// 独立应用入口\nimport 'open-design-ui/styles.css';\n\n// Tailwind v4 项目\n// @import \"open-design-ui/theme.css\";\n\n// 仅使用 CSS 变量\n// import 'open-design-ui/tokens.css';"
            }
          />
        </div>
      </section>

      <section id="theme" className="docs-section">
        <div className="section-heading">
          <h2>主题切换</h2>
        </div>
        <CodeBlock
          label="HTML"
          text={'<html data-theme="light">\n<!-- 或 -->\n<html data-theme="dark">'}
        />
      </section>

      <section id="icons" className="docs-section">
        <div className="section-heading">
          <h2>引入图标</h2>
        </div>
        <CodeBlock
          text={
            "import { IconButton } from 'open-design-ui/icon-button';\nimport { RiVolumeMuteLine } from 'open-design-ui/icons';\n\n<IconButton type=\"button\" aria-label=\"静音\" icon={<RiVolumeMuteLine />} />"
          }
        />
      </section>

      <section id="inspector" className="docs-section">
        <div className="section-heading">
          <h2>运行时检查器</h2>
        </div>
        <p className="sample-description" style={{ marginBottom: 'var(--Spacing-5)' }}>
          通过可选子入口 <code>open-design-ui/inspector</code> 配合 <code>?debug=ui</code>{' '}
          懒加载接入，零侵入主包体积。样式已内置（仅依赖 <code>tokens.css</code> 或{' '}
          <code>styles.css</code> 的语义变量，自动适配浅色/深色主题）；也可直接给本文档站 URL 加上{' '}
          <code>?debug=ui</code> 体验。
        </p>

        <InspectorLiveDemo
          inspectorOpen={inspectorOpen}
          onToggleInspector={onToggleInspector}
        />

        <div style={{ marginTop: 'var(--Spacing-6)' }}>
          <CodeBlock label="按需懒加载（推荐）" text={INSPECTOR_LAZY_SNIPPET} />
        </div>
        <div style={{ marginTop: 'var(--Spacing-6)' }}>
          <CodeBlock label="多语言、顶层弹窗挂载与自定义分组" text={INSPECTOR_OPTIONS_SNIPPET} />
        </div>
      </section>

      <section id="dev" className="docs-section">
        <div className="section-heading">
          <h2>本地开发</h2>
        </div>
        <CodeBlock
          label="Terminal"
          text={'npm install\nnpm run dev\nnpm run build:docs'}
        />
      </section>
    </>
  );
}
