import { CodeBlock } from './code-block';
import { DocLink } from './navigation';

export const guideSections = [
  ['install', '安装与样式入口'],
  ['icons', '引入图标'],
  ['start', '本地开发预览'],
  ['work-on-a-component', '新增组件流程'],
  ['verify', '校验与发版'],
] as const;

export function ContributionGuide() {
  return (
    <>
      <div className="page-header">
        <h1>使用指南</h1>
        <p className="page-description">
          面向 Open Design、OpenMotion 与下游 React 应用的组件库接入、图标使用与贡献规范。
        </p>
      </div>

      <section id="install" className="docs-section">
        <div className="section-heading">
          <h2>安装与样式入口</h2>
        </div>
        <p className="section-desc">
          安装发布的 npm 包及 Base UI 对等依赖（兼容 React 18 与 React 19）：
        </p>
        <CodeBlock label="Terminal" text={'npm install open-design-ui @base-ui/react'} />
        <p className="docs-note">
          在应用入口引入一份样式契约：独立 React 应用引入 <code>open-design-ui/styles.css</code>（无全局
          Tailwind Preflight 污染）；Tailwind v4 宿主应用使用 <code>@import &quot;open-design-ui/theme.css&quot;;</code>
          ；仅消费设计变量可引入 <code>open-design-ui/tokens.css</code>。通过 <code>data-theme=&quot;light&quot;</code>{' '}
          或 <code>data-theme=&quot;dark&quot;</code>（或 <code>.dark</code>）切换外观主题。
        </p>
      </section>

      <section id="icons" className="docs-section">
        <div className="section-heading">
          <h2>引入图标</h2>
        </div>
        <p className="section-desc">
          统一从 <code>open-design-ui/icons</code> 按需具名引入图标，禁止在业务代码中安装第三方图标库或手写通用
          SVG；所有可用名称见 <DocLink href="/icons">图标页</DocLink> 或{' '}
          <code>open-design-ui/icons/manifest.json</code>。
        </p>
        <CodeBlock
          text={
            "import { IconButton } from 'open-design-ui/icon-button';\nimport { RiVolumeMuteLine } from 'open-design-ui/icons';\n\n<IconButton type=\"button\" aria-label=\"静音\" icon={<RiVolumeMuteLine />} />"
          }
        />
      </section>

      <section id="start" className="docs-section">
        <div className="section-heading">
          <h2>本地开发预览</h2>
        </div>
        <p className="section-desc">
          在仓库根目录安装依赖并启动本地预览站（直接热更新源码）：
        </p>
        <CodeBlock label="Terminal" text={'npm install\nnpm run dev'} />
      </section>

      <section id="work-on-a-component" className="docs-section">
        <div className="section-heading">
          <h2>新增组件流程</h2>
        </div>
        <ol className="doc-list">
          <li>
            先复用 <DocLink href="/colors">颜色</DocLink>、<DocLink href="/radius">圆角</DocLink>、
            <DocLink href="/text">文本</DocLink> 与 <DocLink href="/spacing">间距</DocLink>{' '}
            中的语义 Token；修改 <code>packages/open-design-ui/tokens/tokens.json</code> 后执行{' '}
            <code>npm run tokens:generate</code>。
          </li>
          <li>
            在 <code>packages/open-design-ui/src/</code> 实现组件，使用 <code>cn</code> 合并类名并输出{' '}
            <code>data-slot</code> 与 <code>data-odui-component</code>；核心控件通过 <code>icon?: ReactNode</code>{' '}
            保持零图标依赖。
          </li>
          <li>
            同步更新 <code>registry.json</code>、<code>package.json</code> 的 <code>exports</code>、
            <code>apps/docs/src/examples.tsx</code> 与 <code>packages/open-design-ui/tests/</code> 单测。
          </li>
          <li>
            为 <code>hover</code> / <code>active</code> / <code>focus-visible</code> 配齐{' '}
            <code>data-[preview-state]</code> 静态走查态。
          </li>
        </ol>
      </section>

      <section id="verify" className="docs-section">
        <div className="section-heading">
          <h2>校验与发版</h2>
        </div>
        <p className="section-desc">
          提交 PR 前运行完整 5 项本地门禁，需要发版时使用 <code>npm run changeset</code> 记录变更：
        </p>
        <CodeBlock
          label="Terminal"
          text={'npm run check\nnpm run test\nnpm run build\nnpm run smoke\nnpm run build:docs'}
        />
      </section>
    </>
  );
}
