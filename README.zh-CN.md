<p align="center">
  <a href="https://ui.open-design.ai">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-zh-dark.webp">
      <source media="(prefers-color-scheme: light)" srcset="docs/assets/hero-zh-light.webp">
      <img src="docs/assets/hero-zh-light.webp" width="100%" alt="Open Design UI — 面向 Open Design 的共享 React UI 组件库、语义设计 Token、3,229 个图标、一键 Agent 接入与交互场景示例">
    </picture>
  </a>
</p>

<p align="center">
  <strong>面向 Open Design 的共享 React UI 组件库、语义化设计 Token、3,229 个图标、规范检查器与 Agent 原生 Skills 套件。</strong>
</p>

<p align="center">
  <a href="https://github.com/nexu-io/open-design"><img src="https://img.shields.io/badge/Built_by-OpenDesign-121212?style=flat-square" alt="Built by OpenDesign"></a>
  <a href="https://ui.open-design.ai"><img src="https://img.shields.io/badge/Docs-ui.open--design.ai-007106?style=flat-square&logo=cloudflarepages&logoColor=white" alt="在线文档站：ui.open-design.ai"></a>
  <a href="https://www.npmjs.com/package/open-design-ui"><img src="https://img.shields.io/npm/v/open-design-ui?style=flat-square&color=121212&logo=npm&logoColor=white" alt="npm 版本"></a>
  <a href="packages/open-design-ui/registry.json"><img src="https://img.shields.io/badge/Components-37-242424?style=flat-square" alt="37 个组件"></a>
  <a href="https://ui.open-design.ai/icons"><img src="https://img.shields.io/badge/Icons-3%2C229-242424?style=flat-square" alt="3,229 个图标"></a>
  <a href="packages/open-design-ui/package.json"><img src="https://img.shields.io/badge/React-18%20%7C%2019-242424?style=flat-square&logo=react&logoColor=61dafb" alt="React 18 和 19"></a>
  <a href="packages/open-design-ui/tokens/tokens.json"><img src="https://img.shields.io/badge/Tokens-Tailwind%20v4-242424?style=flat-square&logo=tailwindcss&logoColor=38bdf8" alt="Tailwind CSS v4 Token"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-242424?style=flat-square" alt="Apache-2.0 协议"></a>
</p>

<p align="center">
  <a href="https://ui.open-design.ai"><strong>在线文档站 ↗</strong></a> ·
  <a href="#场景展示">场景展示</a> ·
  <a href="#在-agent-中安装">Agent 接入</a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#组件一览">组件一览</a> ·
  <a href="#token-与样式入口">Token 与样式</a> ·
  <a href="#规范检查器">Lint 门禁</a> ·
  <a href="#agent-skills-与组件清单">Agent Skills</a> ·
  <a href="#本地开发与预览">本地开发</a>
</p>

<div align="center">

[English](README.md) · **简体中文**

</div>

---

## 场景展示

4 套覆盖 33 个组件的[交互工作流](https://ui.open-design.ai/showcase)，支持深浅主题与中英文双语切换，可一键复制 Agent 复刻提示词。

<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <a href="https://ui.open-design.ai/showcase#studio">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="docs/assets/showcase/studio-dark.webp">
          <img width="100%" src="docs/assets/showcase/studio-light.webp" alt="AI 设计工作室">
        </picture>
        <br><strong>AI 设计工作室 ↗</strong>
      </a><br>
      切换图层、调波纹，发提示词迭代展览海报。<br>
      <code>CanvasDock</code> <code>PromptInput</code> <code>BendSlider</code>
    </td>
    <td width="50%" valign="top">
      <a href="https://ui.open-design.ai/showcase#gallery">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="docs/assets/showcase/gallery-dark.webp">
          <img width="100%" src="docs/assets/showcase/gallery-light.webp" alt="创意素材库">
        </picture>
        <br><strong>创意素材库 ↗</strong>
      </a><br>
      按系列筛选、翻页并在瀑布流中收藏作品。<br>
      <code>Masonry</code> <code>TabsSliding</code> <code>Pagination</code>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://ui.open-design.ai/showcase#workbench">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="docs/assets/showcase/workbench-dark.webp">
          <img width="100%" src="docs/assets/showcase/workbench-light.webp" alt="票面设计工作台">
        </picture>
        <br><strong>票面设计工作台 ↗</strong>
      </a><br>
      拖动分栏，实时微调票面配色、日期与留白。<br>
      <code>Splitter</code> <code>Form</code> <code>DatePicker</code>
    </td>
    <td width="50%" valign="top">
      <a href="https://ui.open-design.ai/showcase#review">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="docs/assets/showcase/review-dark.webp">
          <img width="100%" src="docs/assets/showcase/review-light.webp" alt="Agent 评审与发布">
        </picture>
        <br><strong>Agent 评审与发布 ↗</strong>
      </a><br>
      用 @ 提及协作者，核对变更并逐步确认发布。<br>
      <code>Mentions</code> <code>ThinkingStatus</code> <code>TaskProgress</code>
    </td>
  </tr>
</table>

## 在 Agent 中安装

在在线首页点击 **[Agent 接入](https://ui.open-design.ai)**，可直接拉起 **Cursor**、**Codex**、**Claude Desktop**、**Claude Web** 或 **ChatGPT** 并自动预填安装与配置提示词；也可以直接在 React 项目中安装[应用接入 Skill](skills/open-design-ui/SKILL.md)：

```sh
npx skills add nexu-io/open-design-ui --skill open-design-ui
```

或将这段入门提示词发给 Codex、Claude Code、Antigravity、Cursor、OpenCode、DeepSeek Harness、Pi 或 GitHub Copilot：

```text
读取 https://ui.open-design.ai/llms.txt 和 open-design-ui Skill。
安装 open-design-ui 和 @base-ui/react，按项目选择一个样式入口。
参考 https://ui.open-design.ai/showcase#gallery 搭建可搜索的素材库。
按注册表子路径导入组件，使用语义变量和 open-design-ui/icons 的具名图标。
验证键盘焦点、空结果、窄屏布局和浅深主题。
```

| Agent 资源 | 内容 |
| --- | --- |
| [llms.txt](https://ui.open-design.ai/llms.txt) | 安装命令、导入路径与文档索引 |
| [llms-full.txt](https://ui.open-design.ai/llms-full.txt) | 单文件接入 Skill、规则、组件清单与变量角色 |
| [registry.json](https://ui.open-design.ai/registry.json) | 组件导出与用法示例 |
| [tokens.json](https://ui.open-design.ai/tokens.json) | 基础变量与双主题映射 |
| [icons-manifest.json](https://ui.open-design.ai/icons-manifest.json) | 图标导出名、风格与分类 |

在已注册组件的详情页点击 **复制 Agent 上下文**，即可获取 Markdown 格式的 API、用法示例和无障碍说明。[查看迁移指南 →](https://ui.open-design.ai/guide#agent-skills)

---

## 在线文档与交互预览

访问 **[ui.open-design.ai](https://ui.open-design.ai)** 直接体验全部组件交互、深浅色主题切换、**简体中文 / English 双语切换**、设计变量与图标检索：

| 模块 | 在线地址 | 内容说明 |
| --- | --- | --- |
| **场景展示** | [ui.open-design.ai/showcase](https://ui.open-design.ai/showcase) | 4 套中英双语可交互产品工作流，覆盖 33 个组件，支持一键复制 Agent 复刻提示词 |
| **组件库** | [ui.open-design.ai/components](https://ui.open-design.ai/components) | 37 个 React 组件、112 个交互示例，可查看示例源码并一键复制 Agent 上下文 |
| **设计基础** | [ui.open-design.ai/colors](https://ui.open-design.ai/colors) | [颜色](https://ui.open-design.ai/colors) · [圆角](https://ui.open-design.ai/radius) · [文本](https://ui.open-design.ai/text) · [间距](https://ui.open-design.ai/spacing)，支持一键导出 CSS / JSON |
| **图标库** | [ui.open-design.ai/icons](https://ui.open-design.ai/icons) | 3,229 个可搜索的 React SVG 图标（Remix Icon 4.9.1 `Ri*` + 定制 `Od*`） |
| **使用指南** | [ui.open-design.ai/guide](https://ui.open-design.ai/guide) | Agent Skill 接入、主题切换、图标用法与 `?debug=ui` 运行时 UI 检查器体验 |

---

## 核心特性

- **单一信源设计 Token。** 所有背景层级、边框层级、12 级中性灰、功能色与品牌色（`#00FF08` `B5`）、圆角、字号与间距均维护在 [`tokens.json`](packages/open-design-ui/tokens/tokens.json)（123 个共享变量 + 88 组深浅主题语义对），CI 自动校验深浅主题键一致、零悬空 `var(--*)` 与 WCAG AA 对比度。
- **不污染宿主样式。** `open-design-ui/styles.css` 剥离了全局 Tailwind Preflight 与色板清空规则，仅对 `[data-odui-component]` 子树做最小盒模型重置，无论宿主是否使用 Tailwind 都不会破坏现有页面样式。
- **原生语义 + Base UI + 零图标耦合。** 基于原生 HTML 与 [`@base-ui/react`](https://base-ui.com/) 构建，核心控件通过 `icon?: ReactNode` 接收图标而不绑定图标库；每个交互态（`hover` / `active` / `focus-visible`）均与 `data-[preview-state]` 保持单测同步。
- **规范门禁 + Agent 原生协作。** 配套提供 [`open-design-ui-lint`](packages/open-design-ui-lint/README.md)（ESLint / Stylelint / 增量 CLI），随包发布机器可读 [`registry.json`](packages/open-design-ui/registry.json)，并在根目录内置完整 [`skills/`](skills/) 套件。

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
import 'open-design-ui/styles.css';
import { Button } from 'open-design-ui/button';
import { RiAddLine, RiVolumeMuteLine } from 'open-design-ui/icons';
import { Slider } from 'open-design-ui/slider';

export function Controls() {
  const [zoom, setZoom] = useState(100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 320 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button type="button" variant="primary" icon={<RiAddLine />} onClick={() => setZoom(100)}>
          新建画布
        </Button>
        <Button
          type="button"
          variant="secondary"
          aria-label="重置缩放到 50%"
          icon={<RiVolumeMuteLine />}
          onClick={() => setZoom(50)}
        />
      </div>

      <Slider
        label="画布缩放"
        min={25}
        max={200}
        step={5}
        value={zoom}
        onPreview={setZoom}
        onCommit={setZoom}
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

推荐优先使用**子路径导入**（`open-design-ui/<component>`）以获得最佳 tree-shaking 与 registry 一致性；同时也提供根入口 `open-design-ui`。所有组件都会输出 `data-slot="<name>"` 与 `data-odui-component="<name>"`，便于样式挂载和运行时 UI Inspector 检测。

| 分类 | 已上线组件（点击直达在线文档） |
| --- | --- |
| **通用** | [Button 按钮](https://ui.open-design.ai/components/button) · [Icon 图标](https://ui.open-design.ai/components/icons)（`3,229` 个） · [Typography 排版](https://ui.open-design.ai/components/typography) · [Blur 模糊效果](https://ui.open-design.ai/components/blur) |
| **布局** | [Divider 分割线](https://ui.open-design.ai/components/divider) · [Flex 弹性布局](https://ui.open-design.ai/components/flex) · [Grid 栅格](https://ui.open-design.ai/components/grid) · [Layout 布局](https://ui.open-design.ai/components/layout) · [Masonry 瀑布流](https://ui.open-design.ai/components/masonry) · [Space 间距](https://ui.open-design.ai/components/space) · [Splitter 分隔面板](https://ui.open-design.ai/components/splitter) |
| **导航** | [Breadcrumb 面包屑](https://ui.open-design.ai/components/breadcrumb) · [Dropdown 下拉菜单](https://ui.open-design.ai/components/dropdown) · [Menu 菜单](https://ui.open-design.ai/components/menu) · [Pagination 分页](https://ui.open-design.ai/components/pagination) · [Tabs 标签页](https://ui.open-design.ai/components/tabs) |
| **数据录入** | [Cascader 级联选择](https://ui.open-design.ai/components/cascader) · [Checkbox 多选框](https://ui.open-design.ai/components/checkbox) · [ColorPicker 颜色选择器](https://ui.open-design.ai/components/color-picker) · [DatePicker 日期选择框](https://ui.open-design.ai/components/date-picker) · [Input 输入框](https://ui.open-design.ai/components/input) · [Form 表单](https://ui.open-design.ai/components/form) · [InputNumber 数字输入框](https://ui.open-design.ai/components/input-number) · [Mentions 提及](https://ui.open-design.ai/components/mentions) · [PromptInput 提示词输入框](https://ui.open-design.ai/components/prompt-input) · [Slider 滑动输入条](https://ui.open-design.ai/components/slider) |
| **数据展示** | [Avatar 头像](https://ui.open-design.ai/components/avatar) · [Badge 徽标数](https://ui.open-design.ai/components/badge) · [Popover 气泡卡片](https://ui.open-design.ai/components/popover) |
| **反馈** | [Alert 警告提示](https://ui.open-design.ai/components/alert) |
| **OpenDesign** | [DarkMode 深色模式](https://ui.open-design.ai/components/dark-mode) · [CanvasDock 画布工具栏](https://ui.open-design.ai/components/canvas-dock) · [RailRecentMenu 操作菜单](https://ui.open-design.ai/components/rail-recent-menu) · [ThinkingStatus 思考中](https://ui.open-design.ai/components/thinking-status) · [TabsSliding 滑动标签](https://ui.open-design.ai/components/tabs-sliding) · [TaskProgress 任务进度](https://ui.open-design.ai/components/task-progress) · [BendSlider 弹性滑块](https://ui.open-design.ai/components/bend-slider) |

带字按钮的 `xs`、`sm`、`md`、`lg` 高度依次为 24、28、32、38px。`Form` 的 `mini`、`small`、`default`、`large` 对应 24、28、32、38px 的输入框高度，`Input`、`InputNumber` 和 `Mentions` 默认继承表单尺寸。

单行输入框使用 `open-design-ui/input` 导出的 `Input`。如果曾在开发版中使用 `Input` 编辑提示词，请改从 `open-design-ui/prompt-input` 引入 `PromptInput` 和 `PromptInputProps`。

> `open-design-ui/icon-button` 仍保留作为向后兼容封装（已废弃），新增纯图标按钮请优先使用带 `icon` 和 `aria-label` 的 `Button`。其余规划中组件已在[在线文档站](https://ui.open-design.ai/components)标注为 **Coming Soon**。

---

## Token 与样式入口

按宿主项目的技术栈按需选用：

| 入口 | 适用场景 | 包含内容 |
| --- | --- | --- |
| `open-design-ui/styles.css` | 开箱即用的 React 应用（无论是否使用 Tailwind） | 预编译组件样式 + 语义 Token + `[data-odui-component]` 局部重置（无全局 Preflight） |
| `open-design-ui/theme.css` | 已使用 Tailwind CSS v4 的宿主应用 | 引入 `tokens.css`、注册 `@theme static` 语义类（`bg-surface`、`text-text-0`、`h-ctl`、`text-step-*`）、分层选择器样式及自动响应减少动态效果的 `@utility duration-*` |
| `open-design-ui/tokens.css` | 只需要原始 CSS 变量的任意项目 | 共享与深浅主题 `--od-*` 变量、Figma 基础原语及 `--motion-*` / `--design-*` 过渡别名 |
| `open-design-ui/tokens.json` | 设计工具与自定义脚本 | 单一信源机器可读 Token 清单 |
| `open-design-ui/fonts.css` | 需要对齐 Open Design 默认字体的应用 | 可选本地字体 `Albert Sans`、`JetBrains Mono`（500）与 `DM Serif Text`（400）（SIL OFL） |
| `open-design-ui/cn` | 需要安全覆盖自定义字阶/控件高度类名的调用方 | 识别 `text-step-*` 与 `ctl`/`ctl-sm`/`ctl-lg` 的 `tailwind-merge` 封装 |
| `open-design-ui/inspector` | 按需开启的 `?debug=ui` 迁移巡检 | 可懒加载的运行时控件检查器，实线高亮已接入控件、虚线高亮原生控件，样式自包含 |
| `open-design-ui/icons` | 业务与 Agent 统一图标入口 | 3,229 个可树摇的 `Ri*` 图标（Remix Icon 4.9.1）与定制 `Od*` 扩展口（支持 `open-design-ui/icons/<name>` 单图标直引） |
| `open-design-ui/icons/manifest.json` | AI Agent 与图标检索 | 轻量图标索引（`export`、`name`、`category`、`style`、`source`） |
| `open-design-ui/registry.json` | AI Agent 与运行时 UI 检查器 | 全部 37 个已注册组件的机器可读清单 |

导航使用 `--od-shell`，页面使用 `--od-bg`，内嵌卡片和提示词输入框使用 `--od-card`（Tailwind 类名为 `bg-card`），菜单与浮层使用 `--od-raised`。深色模式下，页面、卡片、浮层依次为 `#121212`、`#242424`、`#353535`。

当间距或底色已能区分内容时，面板和卡片的装饰性轮廓可使用极弱边框 `--od-border-faint`（Tailwind 类名为 `border-border-faint`，深色 `#282828` / 浅色 `#F7F7F7`）。需要更明显的边框时，由弱到强依次使用 `--od-border-subtle`、`--od-border` 和 `--od-border-strong`。

---

## 规范检查器

下游业务仓库可配套接入 [`open-design-ui-lint`](packages/open-design-ui-lint/README.md)，通过 ESLint、Stylelint 和零配置增量 CLI 自动守卫设计规范：

```sh
npm install -D open-design-ui-lint
npx odui-lint --changed
```

覆盖裸色值、裸尺寸、Tailwind 任意值、静态内联样式、非法 Token、未迁移原生控件（`button` / `input[type="range"]`）、组件导入边界以及新增 `eslint-disable` / `stylelint-disable` 绕过注释检查。

---

## Agent Skills 与组件清单

参与组件库开发时，运行以下命令并在提示中选中全部四个 [Skill](skills/)。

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
| `npm run test` | Vitest 单测：覆盖 `open-design-ui`、`open-design-ui-lint` 与 `apps/docs` |
| `npm run build` | 构建 ESM、`.d.ts`、分层 CSS 与字体到 `packages/open-design-ui/dist` |
| `npm run smoke` | 执行 `npm pack`、检查 tarball 与 CSS 纯净度，并在洁净临时工程中验证 `tsc`、`esbuild` 打包与 SSR 渲染 |
| `npm run build:docs` | 构建并预渲染 React 静态文档站到 `apps/docs/dist`（部署至 [`ui.open-design.ai`](https://ui.open-design.ai)） |

---

## 仓库结构

```text
open-design-ui/
├── packages/
│   ├── open-design-ui/             # 可发布的 React 组件库（`open-design-ui`）
│   │   ├── tokens/                 # 单一信源 tokens.json 与 CSS 生成器
│   │   ├── icons/                  # Remix Icon 4.9.1 + 定制 Od* 图标生成器
│   │   ├── fonts/                  # Albert Sans、JetBrains Mono 与 DM Serif Text（SIL OFL）
│   │   ├── src/                    # 37 个 React 组件、图标、检查器、cn 与分层 CSS
│   │   ├── scripts/                # build.mjs、check.mjs、smoke-consumer.mjs
│   │   ├── tests/                  # Vitest 行为、状态矩阵与样式编译测试
│   │   └── registry.json           # 机器可读组件清单
│   └── open-design-ui-lint/        # ESLint、Stylelint 与增量 CLI（`odui-lint`）
├── apps/docs/                      # React + Vite 文档站与预渲染（ui.open-design.ai）
├── skills/                         # 根目录 Agent Skills（open-design-ui、odui-dev、odui-build、odui-check）
├── docs/assets/                    # 中英文深浅主题首屏与交互场景截图
├── .changeset/                     # Changesets 版本与变更日志配置
└── .github/workflows/              # CI 门禁、Changesets OIDC 发版与 Cloudflare 文档部署
```

---

## 贡献、发版与开源协议

- **设计同学与贡献者**：请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 与 [AGENTS.md](AGENTS.md)。
- **维护者与发版流程**：请阅读 [RELEASING.md](RELEASING.md)（版本兼容约定、Changesets 正式/Canary 发版与 OIDC 机制）。
- **项目来源**：独立拆分自 [`nexu-io/openmotion`](https://github.com/nexu-io/openmotion)（PR #655、#688、#687、#693）与 `open-design`（`20c49e75c`）。
- **开源协议**：[Apache-2.0](LICENSE)。内置字体采用 SIL OFL 1.1（见 [`packages/open-design-ui/fonts/NOTICES.txt`](packages/open-design-ui/fonts/NOTICES.txt)）；`open-design-ui/icons` 内置 Remix Icon 4.9.1，遵循 Remix Icon License v1.0（见 [`packages/open-design-ui/remix-icon-NOTICE.txt`](packages/open-design-ui/remix-icon-NOTICE.txt)）。
