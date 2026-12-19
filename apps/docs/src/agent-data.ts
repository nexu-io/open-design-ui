export const commands = {
  npm: 'npm install open-design-ui @base-ui/react',
  skill: 'npx skills add nexu-io/open-design-ui --skill open-design-ui',
  all: 'npx skills add nexu-io/open-design-ui',
  lint: 'npm install -D open-design-ui-lint\nnpx odui-lint --changed',
};

export const endpoints = {
  'llms.txt': '安装、组件导入路径与文档索引',
  'llms-full.txt': '完整 Skill、规则、组件清单与变量角色',
  'registry.json': '组件导出、示例与采用方式',
  'tokens.json': '基础变量与浅色、深色语义映射',
  'icons-manifest.json': '图标名称、分类与导出名',
};

export const endpointsEn: Record<keyof typeof endpoints, string> = {
  'llms.txt': 'Install commands, subpath imports, and live doc index',
  'llms-full.txt': 'Consumer Skill, rules, registry, and token roles in one file',
  'registry.json': 'Component exports, examples, and adoption modes',
  'tokens.json': 'Primitive scales and light/dark semantic token maps',
  'icons-manifest.json': 'Icon export names, styles, and categories',
};

export const starter =
  '读取 https://ui.open-design.ai/llms.txt 和 open-design-ui Skill，检查项目的 React 与样式入口。安装 open-design-ui 和 @base-ui/react，按 registry.json 的子路径接入第一个表单。只加载一套样式，使用语义变量和 open-design-ui/icons，验证键盘操作与浅深主题。';

export const starterEn =
  'Read https://ui.open-design.ai/llms.txt and the open-design-ui Skill, then inspect this project’s React and CSS setup. Install open-design-ui and @base-ui/react, wire the first form via registry.json subpaths, load one stylesheet entrypoint, use semantic tokens and open-design-ui/icons, and verify keyboard focus plus light/dark themes.';

export const agentLaunchPrompt =
  `请帮当前项目接入 Open Design UI：先运行 \`${commands.skill}\` 安装官方 Skill，再阅读 https://ui.open-design.ai/llms.txt，安装 open-design-ui 和 @base-ui/react，按项目选择合适的样式入口并按 registry.json 子路径接入组件。`;

export const agentLaunchPromptEn =
  `Connect this project to Open Design UI: first run \`${commands.skill}\` to install the official Skill, then read https://ui.open-design.ai/llms.txt, install open-design-ui and @base-ui/react, pick the matching stylesheet entrypoint, and adopt components via registry.json subpaths.`;

export interface AgentClient {
  readonly id: 'cursor' | 'codex' | 'claude-desktop' | 'claude-web' | 'chatgpt';
  readonly label: string;
  readonly enLabel: string;
  readonly hint: string;
  readonly enHint: string;
  readonly kind: 'app' | 'web';
  readonly buildUrl: (prompt: string) => string;
}

export const agentClients: readonly AgentClient[] = [
  {
    id: 'cursor',
    label: 'Cursor',
    enLabel: 'Cursor',
    hint: '拉起并填入',
    enHint: 'Launch & prefill',
    kind: 'app',
    buildUrl: (prompt) => `cursor://anysphere.cursor-deeplink/prompt?text=${encodeURIComponent(prompt)}`,
  },
  {
    id: 'codex',
    label: 'Codex',
    enLabel: 'Codex',
    hint: '拉起并填入',
    enHint: 'Launch & prefill',
    kind: 'app',
    buildUrl: (prompt) => `codex://new?prompt=${encodeURIComponent(prompt)}`,
  },
  {
    id: 'claude-desktop',
    label: 'Claude 桌面端',
    enLabel: 'Claude Desktop',
    hint: '拉起并填入',
    enHint: 'Launch & prefill',
    kind: 'app',
    buildUrl: (prompt) => `claude://claude.ai/new?q=${encodeURIComponent(prompt)}`,
  },
  {
    id: 'claude-web',
    label: 'Claude Web',
    enLabel: 'Claude Web',
    hint: '网页填入',
    enHint: 'Open in web',
    kind: 'web',
    buildUrl: (prompt) => `https://claude.ai/new?q=${encodeURIComponent(prompt)}`,
  },
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    enLabel: 'ChatGPT',
    hint: '网页填入',
    enHint: 'Open in web',
    kind: 'web',
    buildUrl: (prompt) => `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`,
  },
];

export const scenes = [
  {
    id: 'studio',
    title: 'AI 设计工作室',
    enTitle: 'AI Design Studio',
    description: '切换画布工具，调节画面与波纹，再发送提示词生成一版新海报。',
    enDescription: 'Switch canvas layers, bend the linework, and send a prompt to compose a new exhibition poster.',
    components: [
      'canvas-dock',
      'rail-recent-menu',
      'prompt-input',
      'thinking-status',
      'task-progress',
      'slider',
      'bend-slider',
      'color-picker',
      'blur',
      'dark-mode',
      'tabs-sliding',
      'dropdown',
      'badge',
      'avatar',
      'button',
    ],
  },
  {
    id: 'workbench',
    title: '票面设计工作台',
    enTitle: 'Exhibition Pass Workbench',
    description: '拖动分隔线，编辑展览信息，用颜色、间距和圆角实时调整入场券。',
    enDescription: 'Resize the inspector, edit exhibition details, and tune accent color, radius, and padding live.',
    components: [
      'splitter',
      'tabs',
      'form',
      'input',
      'input-number',
      'cascader',
      'date-picker',
      'color-picker',
      'checkbox',
      'slider',
      'alert',
      'popover',
      'divider',
      'typography',
      'button',
    ],
  },
  {
    id: 'gallery',
    title: '创意素材库',
    enTitle: 'Creative Asset Library',
    description: '按系列筛选瀑布流，搜索作品、调整排序，翻页或收藏喜欢的素材。',
    enDescription: 'Filter the masonry grid by series, search works, switch sort order, paginate, and save favorites.',
    components: [
      'masonry',
      'input',
      'tabs-sliding',
      'breadcrumb',
      'pagination',
      'badge',
      'avatar',
      'dropdown',
      'blur',
      'button',
    ],
  },
  {
    id: 'review',
    title: 'Agent 评审与发布',
    enTitle: 'Agent Review & Release',
    description: '浏览变更，@ 提及协作者，逐项确认检查结果并模拟发布。',
    enDescription: 'Inspect file changes, @mention teammates, approve each gate, and run a simulated release.',
    components: [
      'layout',
      'menu',
      'mentions',
      'alert',
      'task-progress',
      'thinking-status',
      'tabs',
      'badge',
      'avatar',
      'popover',
      'button',
    ],
  },
] as const;
