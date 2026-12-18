<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/banner-light.svg">
    <img src="docs/assets/banner-light.svg" width="100%" alt="Open Design UI — 面向 Open Design 与 OpenMotion 的共享 React 组件库、语义 Token 与 Agent Skills">
  </picture>
</p>

<p align="center">
  <strong>面向 Open Design 与 OpenMotion 的共享 React UI 组件库、语义化设计 Token 与 Agent Skills 套件。</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/open-design-ui"><img src="https://img.shields.io/badge/npm-open--design--ui-121212?style=flat-square&logo=npm&logoColor=white" alt="npm: open-design-ui"></a>
  <a href="packages/open-design-ui/package.json"><img src="https://img.shields.io/badge/React-18%20%7C%2019-202123?style=flat-square&logo=react&logoColor=61dafb" alt="React 18 和 19"></a>
  <a href="https://base-ui.com/"><img src="https://img.shields.io/badge/Primitives-Base%20UI-202123?style=flat-square" alt="基于 Base UI"></a>
  <a href="packages/open-design-ui/tokens/tokens.json"><img src="https://img.shields.io/badge/Tokens-Tailwind%20v4-202123?style=flat-square&logo=tailwindcss&logoColor=38bdf8" alt="Tailwind CSS v4 Token"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-007106?style=flat-square" alt="Apache-2.0 协议"></a>
</p>

<p align="center">
  <a href="#快速开始">快速开始</a> ·
  <a href="#组件一览">组件一览</a> ·
  <a href="#token-与样式入口">Token 与样式</a> ·
  <a href="#agent-skills-与组件清单">Agent Skills</a> ·
  <a href="#本地开发与预览">本地开发</a> ·
  <a href="#仓库结构">仓库结构</a>
</p>

<div align="center">

[English](README.md) · **简体中文**

</div>

---

## 核心特性

- **单一信源设计 Token。** 所有语义颜色、12 级中性灰、控件高度（`24 / 28 / 32 px`）、圆角与动效时长均维护在 [`tokens.json`](packages/open-design-ui/tokens/tokens.json)，CI 自动校验深浅主题键一致、零悬空 `var(--*)` 引用以及 WCAG AA 对比度。
- **不污染宿主样式。** `open-design-ui/styles.css`（约 48 kB，含过渡期 `--motion-*` 兼容别名）剥离了全局 Tailwind Preflight 与色板清空规则，仅对 `[data-odui-component]` 子树做最小盒模型重置，无论宿主是否使用 Tailwind 都不会破坏现有页面样式。
- **原生语义 + Base UI + 状态矩阵校验。** 基于原生 HTML 与 [`@base-ui/react`](https://base-ui.com/) 构建，运行时不绑定任何图标库（通过 `icon?: ReactNode` 传入）。每个交互态（`hover` / `active` / `focus-visible`）均与 `data-[preview-state]` 保持双向测试同步，方便视觉走查。
- **面向 Agent 协作设计。** 随 npm 包发布机器可读的 [`registry.json`](packages/open-design-ui/registry.json)，并在仓库根目录提供完整 [`skills/`](skills/) 套件，方便设计同学和 AI Agent 按规范预览、新建、接入和审计组件。

---

## 快速开始

### 1. 安装

```sh
npm install open-design-ui @base-ui/react
```

兼容 **React 18** 与 **React 19**（`react: "^18.0.0 || ^19.0.0"`）。

### 2. 引入样式与组件

```tsx
import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { IconButton } from 'open-design-ui/icon-button';
import { RiVolumeMuteLine } from 'open-design-ui/icons';
import { Slider } from 'open-design-ui/slider';
import 'open-design-ui/styles.css';

export function Controls() {
  const [opacity, setOpacity] = useState(68);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 320 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button type="button" variant="primary" onClick={() => setOpacity(100)}>
          重置不透明度
        </Button>
        <IconButton
          type="button"
          aria-label="设为 50%"
          icon={<RiVolumeMuteLine />}
          onClick={() => setOpacity(50)}
        />
      </div>

      <Slider
        label="不透明度"
        min={0}
        max={100}
        step={1}
        value={opacity}
        onCommit={setOpacity}
      />
    </div>
  );
}
```

### 3. 主题切换

Token 默认在 `:root` 自动生效（同时兼容 `[data-od-ui]`、`[data-odui]` 与 `[data-motion-ui]`）：

| 主题模式 | 设置方式 |
| --- | --- |
| **跟随系统** | 无需额外属性，默认响应 `prefers-color-scheme` |
| **强制深色** | 在 `<html>` 设置 `data-theme="dark"` 或添加 `.dark` 类名 |
| **强制浅色** | 在 `<html>` 设置 `data-theme="light"`（兼容旧值 `data-theme="paper"`） |

---

## 组件一览

推荐优先使用**子路径导入**（`open-design-ui/<component>`）以获得最佳 tree-shaking 与 registry 一致性；同时也提供根入口 `open-design-ui`。

| 组件 | 导入路径 | 底座实现 | 采用状态 | 能力说明 |
| --- | --- | --- | --- | --- |
| **Button** | `open-design-ui/button` | 原生 `<button>` | `enforced` | 带字按钮的 `xs`/`sm`/`md`/`lg` 高度依次为 24/28/32/36px，支持 `icon`、`wide`、`loading` 与 `aria-disabled`。 |
| **IconButton** | `open-design-ui/icon-button` | 原生 `<button>` | `opt-in` | 兼容原有圆形图标按钮。新代码请使用带 `icon` 和 `aria-label` 的 `Button`。 |
| **PromptInput** | `open-design-ui/prompt-input` | 原生 `<textarea>` | `opt-in` | 支持首页、悬浮和紧凑三种提示词编辑模式。兼容从 `open-design-ui/input` 引入的旧名 `Input`。 |
| **Slider** | `open-design-ui/slider` | `@base-ui/react/slider` | `enforced` | 区分 `onPreview` 与 `onCommit`，支持 `onTrack`、24 px 无障碍点击热区、键盘步进以及 `Esc` / 右键取消拖拽 |

所有共享组件都会输出 `data-slot="<name>"` 与 `data-odui-component="<name>"`，便于样式挂载和运行时 UI Inspector 检测。

---

## Token 与样式入口

按宿主项目的技术栈按需选用：

| 入口 | 适用场景 | 包含内容 |
| --- | --- | --- |
| `open-design-ui/styles.css` | 开箱即用的 React 应用（无论是否使用 Tailwind） | 预编译组件工具类 + 语义 Token + `[data-odui-component]` 局部重置（无全局 Preflight） |
| `open-design-ui/tokens.css` | 只需要原始 CSS 变量的任意项目 | 共享与深浅主题 `--od-*` 变量（含背景层级、边框、遮罩，并保留 `--motion-*` / `--design-*` 过渡别名） |
| `open-design-ui/theme.css` | 已使用 Tailwind CSS v4 的宿主应用 | 引入 `tokens.css`、注册 `@theme static` 语义类（`bg-surface`、`text-text-0`、`h-ctl`、`text-step-*`）以及自动响应减少动态效果的 `@utility duration-*` |
| `open-design-ui/fonts.css` | 需要对齐 Open Design 默认字体的应用 | 可选本地字体 `Albert Sans` 与 `IBM Plex Mono`（`woff2`，SIL OFL） |
| `open-design-ui/cn` | 需要安全覆盖自定义字阶/控件高度类名的调用方 | 识别 `text-step-*` 与 `ctl`/`ctl-sm`/`ctl-lg` 的 `tailwind-merge` 封装 |
| `open-design-ui/inspector` | 按需开启的 `?debug=ui` 迁移巡检 | 可懒加载的运行时控件检查器，实线高亮已接入控件、虚线高亮未迁移原生控件，样式自包含并支持 `labels`、`mountLayer`、`nativeControls`、`extraGroups` |
| `open-design-ui/icons` | 业务与 Agent 统一图标入口 | 3,229 个按需可树摇的 `Ri*` 图标（Remix Icon 4.9.1）与定制 `Od*` 扩展口，默认 `16px`、`currentColor` 与自动无障碍语义 |
| `open-design-ui/icons/manifest.json` | AI Agent 与图标检索 | 轻量图标索引（`export`、`name`、`category`、`style`、`source`） |
| `open-design-ui/registry.json` | AI Agent 与运行时 UI 检查器 | 组件导入路径、源码、依赖与示例的机器可读清单 |

导航使用 `--od-shell`，页面使用 `--od-bg`，内嵌卡片和提示词输入框使用 `--od-card`（Tailwind 类名为 `bg-card`），菜单与浮层使用 `--od-raised`。深色模式下，页面、卡片、浮层依次为 `#121212`、`#242424`、`#353535`。旧的 `--motion-*` 与 `--design-*` 表面变量名保留为过渡期兼容别名。

当间距或底色已能区分内容时，面板和卡片的装饰性轮廓可使用极弱边框 `--od-border-faint`（Tailwind 类名为 `border-border-faint`）。深色模式下为 `#282828`，浅色模式下为 N2（`#F7F7F7`）。需要更明显的边框时，由弱到强依次使用 `--od-border-subtle`、`--od-border` 和 `--od-border-strong`。控件边界、键盘焦点和选中状态保留各自的专用样式。

---

## Agent Skills 与组件清单

参考 `shadcn-ui/ui`，所有 Skill 直接放在仓库根目录 [`skills/`](skills/) 下：

```sh
npx skills add nexu-io/open-design-ui
```

| Skill | 面向角色 | 职责 |
| --- | --- | --- |
| [`skills/open-design-ui`](skills/open-design-ui/SKILL.md) | 业务方开发与 Agent | 在下游项目中规范接入组件，内置 `styling.md`、`composition.md`、`icons.md` 三份规则清单 |
| [`skills/odui-dev`](skills/odui-dev/SKILL.md) | 设计同学与贡献者 | 启动本地预览站（`npm run dev`）、检查深浅主题、状态矩阵、HMR 与窄屏适配 |
| [`skills/odui-build`](skills/odui-build/SKILL.md) | 组件作者 | 新增或迭代组件，同步更新 Token、Registry、Exports、文档示例、单测与 Changeset |
| [`skills/odui-check`](skills/odui-check/SKILL.md) | 评审与维护者 | 提 PR / 发版前执行全链路合规审计与洁净消费烟测 |

> **给设计同学直接发给 Agent 的上手提示词：**
> *“请先读取 `AGENTS.md` 和 `skills/odui-dev/SKILL.md`，然后运行 `npm run dev` 启动 Open Design UI 本地预览站，帮我一起查看现有组件和 Design tokens。”*

---

## 本地开发与预览

两条命令即可在本地启动实时热更新的组件库与 Token 文档站（无需后端服务）：

```sh
npm install
npm run dev
```

编辑 [`packages/open-design-ui/src/`](packages/open-design-ui/src) 下的组件或 [`apps/docs/src/`](apps/docs/src) 下的示例，保存后浏览器立即热更新。

### 验证命令一览

| 命令 | 验证内容 |
| --- | --- |
| `npm run tokens:generate` | 根据 `tokens/tokens.json` 重新生成 `src/tokens.css` 与 `src/theme.css` |
| `npm run icons:generate` | 基于 `remixicon@4.9.1` 与 `icons/custom/` 生成 `src/icons/generated.ts`（不入 Git）与 `icons-manifest.json` |
| `npm run check` | Token 同步、深浅主题键一致、零悬空 `var(--*)`、WCAG AA 对比度、源码边界、registry/exports/docs 一致性及全仓 TypeScript 检查 |
| `npm run test` | Vitest 单测：组件交互、无障碍、`data-[preview-state]` 同步与 Tailwind 样式类解析校验 |
| `npm run build` | 构建 ESM、`.d.ts`、分层 CSS 与字体到 `packages/open-design-ui/dist` |
| `npm run smoke` | 执行 `npm pack`、检查 tarball 与 CSS 纯净度，并在洁净临时工程中验证 `tsc`、`esbuild` 打包与 SSR 渲染 |
| `npm run build:docs` | 构建静态文档站到 `apps/docs/dist`（附带 `registry.json` 与 `404.html` 路由回退） |

---

## 仓库结构

```text
open-design-ui/
├── packages/open-design-ui/        # 可发布的 npm 包源码（`open-design-ui`）
│   ├── tokens/                     # 单一信源 tokens.json 与 CSS 生成器
│   ├── fonts/                      # Albert Sans 与 IBM Plex Mono（woff2 + OFL 许可）
│   ├── src/                        # 核心组件（button、icon-button、slider、cn）与分层 CSS
│   ├── scripts/                    # build.mjs、check.mjs、smoke-consumer.mjs
│   ├── tests/                      # Vitest 行为、状态矩阵与样式编译测试
│   └── registry.json               # 随包发布，供 Agent 与 UI Inspector 读取
├── apps/docs/                      # 独立 Vite 组件与 Token 文档预览站（直连源码 HMR）
├── skills/                         # 根目录 Agent Skills（open-design-ui、odui-dev、odui-build、odui-check）
├── docs/assets/                    # README 深浅主题自适应矢量图
├── .changeset/                     # Changesets 版本与变更日志配置
└── .github/workflows/              # CI 门禁、Changesets OIDC 发版与 Cloudflare Workers 文档部署
```

---

## 贡献、发版与来源说明

- **设计同学与贡献者**：请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 与 [AGENTS.md](AGENTS.md)。
- **维护者与发版流程**：请阅读 [RELEASING.md](RELEASING.md)（版本兼容约定、Changesets 正式/Canary 发版与 OIDC 机制）。
- **项目来源**：独立拆分自 [`nexu-io/openmotion`](https://github.com/nexu-io/openmotion)（PR #655、#688、#687、#693）与 `open-design`（`20c49e75c`）。
- **开源协议**：[Apache-2.0](LICENSE)。内置字体采用 SIL OFL 1.1（见 [`packages/open-design-ui/fonts/NOTICES.txt`](packages/open-design-ui/fonts/NOTICES.txt)）；`open-design-ui/icons` 内置 Remix Icon 4.9.1，遵循 Remix Icon License v1.0（见 [`packages/open-design-ui/remix-icon-NOTICE.txt`](packages/open-design-ui/remix-icon-NOTICE.txt)）。
