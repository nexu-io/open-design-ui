import { CodeBlock } from './code-block';

export const guideSections = [
  ['install', '安装与样式'],
  ['theme', '主题切换'],
  ['icons', '引入图标'],
  ['dev', '本地开发'],
] as const;

export function ContributionGuide() {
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
