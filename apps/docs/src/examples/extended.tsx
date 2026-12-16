import { BasicField } from '../demos/basic-field';
import BasicFieldCode from '../demos/basic-field.tsx?raw';
import { KeywordCascader } from '../demos/keyword-cascader';
import KeywordCascaderCode from '../demos/keyword-cascader.tsx?raw';
import { SearchCascader } from '../demos/search-cascader';
import SearchCascaderCode from '../demos/search-cascader.tsx?raw';
import { ClearCascader } from '../demos/clear-cascader';
import ClearCascaderCode from '../demos/clear-cascader.tsx?raw';
import { FruitCheckboxes } from '../demos/fruit-checkboxes';
import FruitCheckboxesCode from '../demos/fruit-checkboxes.tsx?raw';
import { BasicColorPicker } from '../demos/basic-color-picker';
import BasicColorPickerCode from '../demos/basic-color-picker.tsx?raw';
import { PageInput } from '../demos/page-input';
import PageInputCode from '../demos/page-input.tsx?raw';
import { DockInput } from '../demos/dock-input';
import DockInputCode from '../demos/dock-input.tsx?raw';
import { CompactInput } from '../demos/compact-input';
import CompactInputCode from '../demos/compact-input.tsx?raw';
import { SlidingNavigation } from '../demos/sliding-navigation';
import SlidingNavigationCode from '../demos/sliding-navigation.tsx?raw';
import { PrimaryRail } from '../demos/primary-rail';
import PrimaryRailCode from '../demos/primary-rail.tsx?raw';
import { WorkspaceRail } from '../demos/workspace-rail';
import WorkspaceRailCode from '../demos/workspace-rail.tsx?raw';
import { GridComposition } from '../demos/grid-composition';
import GridCompositionCode from '../demos/grid-composition.tsx?raw';
import { ResponsiveLayout } from '../demos/responsive-layout';
import ResponsiveLayoutCode from '../demos/responsive-layout.tsx?raw';
import { ResizableLayout } from '../demos/resizable-layout';
import ResizableLayoutCode from '../demos/resizable-layout.tsx?raw';
import { ExtraTabs } from '../demos/extra-tabs';
import ExtraTabsCode from '../demos/extra-tabs.tsx?raw';
import { ControlledTabs } from '../demos/controlled-tabs';
import ControlledTabsCode from '../demos/controlled-tabs.tsx?raw';
import { NestedTabs } from '../demos/nested-tabs';
import NestedTabsCode from '../demos/nested-tabs.tsx?raw';
import { CustomTabs } from '../demos/custom-tabs';
import CustomTabsCode from '../demos/custom-tabs.tsx?raw';
import { OffsetTabs } from '../demos/offset-tabs';
import OffsetTabsCode from '../demos/offset-tabs.tsx?raw';
import { SingleDate } from '../demos/date-picker';
import singleCode from '../demos/date-picker.tsx?raw';
import { DateRange } from '../demos/date-picker-range';
import rangeCode from '../demos/date-picker-range.tsx?raw';
import { CanvasDockDemo } from '../demos/canvas-dock-demo';
import canvasDockCode from '../demos/canvas-dock-demo.tsx?raw';
import { CascaderDemo } from '../demos/cascader-demo';
import cascaderCode from '../demos/cascader-demo.tsx?raw';
import { CheckboxDemo } from '../demos/checkbox-demo';
import checkboxCode from '../demos/checkbox-demo.tsx?raw';
import { ColorPickerDemo } from '../demos/color-picker-demo';
import colorPickerCode from '../demos/color-picker-demo.tsx?raw';
import { DatePickerDemo } from '../demos/date-picker-demo';
import datePickerCode from '../demos/date-picker-demo.tsx?raw';
import { PromptComposerDemo } from '../demos/prompt-composer-demo';
import promptComposerCode from '../demos/prompt-composer-demo.tsx?raw';
import { RailRecentMenuDemo } from '../demos/rail-recent-menu-demo';
import railRecentMenuCode from '../demos/rail-recent-menu-demo.tsx?raw';
import { TabsSlidingDemo } from '../demos/tabs-sliding-demo';
import tabsSlidingCode from '../demos/tabs-sliding-demo.tsx?raw';
import { TaskProgressDemo } from '../demos/task-progress-demo';
import taskProgressCode from '../demos/task-progress-demo.tsx?raw';
import { ThinkingStatusDemo } from '../demos/thinking-status-demo';
import thinkingStatusCode from '../demos/thinking-status-demo.tsx?raw';
import type { ComponentDocs, ComponentExample } from './types';

export const extendedDocs = {
  cascader: {
    icon: 'search-line',
    label: '级联选择',
    tag: '数据录入',
    summary: '支持多级树形选项逐层选择，也支持关键词联想、搜索与清空模式。',
    usage: ['需要在多层级目录或地区结构中点选路径时，传入 options 渲染多列级联菜单。', '需要按关键词即时过滤时，配合 suggestions 与 mode="search"|"clear" 使用。'],
    Preview: CascaderDemo,
    code: cascaderCode.trim(),
    migration: '使用 Cascader 替代自定义多级下拉或带联想列表的搜索框，通过 options 或 suggestions 绑定数据源。',
    examples: [
      { title: '基础面板', id: 'catalog-cascader-example', Demo: BasicField, code: BasicFieldCode.trim(), stage: 'block' },
      { title: '级联选择', id: 'catalog-cascader-select-example', Demo: KeywordCascader, code: KeywordCascaderCode.trim(), stage: 'block' },
      { title: '带搜索按钮', id: 'catalog-cascader-search-example', Demo: SearchCascader, code: SearchCascaderCode.trim(), stage: 'block' },
      { title: '可清空', id: 'catalog-cascader-clear-example', Demo: ClearCascader, code: ClearCascaderCode.trim(), stage: 'block' },
      {
        id: 'cascader-tree-and-search',
        title: '多级级联与关键词联想',
        description: '左侧通过 options 逐层选择路径，右侧通过 mode="search" 联想输入建议。',
        Demo: CascaderDemo,
        code: cascaderCode.trim(),
        stage: 'center',
      },
    ],
    props: [
      ['label', 'string', '必填', '输入框的无障碍名称（aria-label）。'],
      ['options', 'readonly CascaderOption[]', '—', '树形多级选项数据；提供后以多列级联菜单展开。'],
      ['suggestions', '(text: string) => readonly string[]', '—', '单列联想模式下根据输入生成的候选项。'],
      ['mode', '"input" | "select" | "search" | "compact" | "clear"', '"select"', '控制右侧操作按钮与折叠行为。'],
      ['value / defaultValue', 'string', '""', '受控或初始显示值。'],
      ['onValueChange', '(value: string) => void', '—', '输入变化或选中路径时触发。'],
      ['onPathChange', '(values, labels) => void', '—', '树形模式下选中叶节点时回调完整值路径与标签路径。'],
      ['disabled', 'boolean', 'false', '禁用输入与菜单展开。'],
    ],
    guidance: ['方向键与 Enter 可在联想列表中快速选择，Esc 关闭浮层。', '树形模式下点击叶节点自动关闭菜单并回传完整路径。'],
  },
  checkbox: {
    icon: 'check-line',
    label: '多选框',
    tag: '数据录入',
    summary: '在一组独立选项中选择一项或多项，支持半选（indeterminate）与禁用状态。',
    usage: ['用于列表批量勾选、条款确认或多维筛选。'],
    Preview: CheckboxDemo,
    code: checkboxCode.trim(),
    migration: '使用 Checkbox 替换原生 checkbox 封装，半选态直接传入 indeterminate 属性。',
    examples: [
      { title: '多选框组', id: 'catalog-checkbox-example', Demo: FruitCheckboxes, code: FruitCheckboxesCode.trim(), stage: 'block' },
      {
        id: 'checkbox-group',
        title: '全选、半选与禁用',
        description: '支持受控选中、indeterminate 半选联动与禁用外观。',
        Demo: CheckboxDemo,
        code: checkboxCode.trim(),
        stage: 'center',
      },
    ],
    props: [
      ['checked / defaultChecked', 'boolean', 'false', '受控或初始选中状态。'],
      ['indeterminate', 'boolean', 'false', '设置半选态并同步 aria-checked="mixed"。'],
      ['disabled', 'boolean', 'false', '禁用勾选交互。'],
      ['onChange', 'ChangeEventHandler<HTMLInputElement>', '—', '勾选状态变化时触发。'],
    ],
    guidance: ['始终为 Checkbox 提供可见文本标签或 aria-label。', '聚焦后可通过空格键切换状态。'],
  },
  'color-picker': {
    icon: 'palette-line',
    label: '颜色选择器',
    tag: '数据录入',
    summary: '点击色块在浮层中调节 HSV 色面、色相、透明度，支持 Hex / RGB / HSL 与色板切换。',
    usage: ['用于设计属性面板、主题配置或画布样式的精确取色。'],
    Preview: ColorPickerDemo,
    code: colorPickerCode.trim(),
    migration: '使用 ColorPicker 替代自定义颜色弹层，打开时默认展示常用色板，仅在切换至“在此页面”时按需扫描页面色彩。',
    examples: [
      { title: '基础用法', id: 'catalog-color-picker-example', Demo: BasicColorPicker, code: BasicColorPickerCode.trim(), stage: 'block' },
      {
        id: 'color-picker-basic',
        title: '受控取色器',
        description: '点击色块打开浮层面板，实时同步选中色值。',
        Demo: ColorPickerDemo,
        code: colorPickerCode.trim(),
        stage: 'center',
      },
    ],
    props: [
      ['value / defaultValue', 'string', '""', '受控或初始 Hex 颜色值（支持 6 位或 8 位含透明度）。'],
      ['onValueChange', '(hex: string) => void', '—', '颜色变化时返回规范化 #RRGGBB 或 #RRGGBBAA。'],
      ['open / defaultOpen', 'boolean', 'false', '受控或默认展开状态。'],
      ['disabled', 'boolean', 'false', '禁用取色触发器。'],
      ['label', 'string', '"修改颜色"', '触发色块的无障碍名称。'],
    ],
    guidance: ['色面区域支持方向键微调饱和度与明度，按住 Shift 步进 10%。', '支持系统 EyeDropper 屏幕吸管，不支持时自动回退原生 color input。'],
  },
  'date-picker': {
    icon: 'apps-2-line',
    label: '日期选择框',
    tag: '数据录入',
    summary: '浮层日历面板，支持单日与连续日期区间选择、受控值、快捷选项和完整键盘导航。',
    usage: ['用于表单日期录入、数据筛选周期与日程排期。'],
    Preview: DatePickerDemo,
    code: datePickerCode.trim(),
    migration: '使用 DatePicker 替换原生 date input 或文档流展开日历，内置 @base-ui/react/popover 碰撞避让定位。',
    examples: [
      { title: '选择日期', id: 'catalog-date-picker-example', Demo: SingleDate, code: singleCode.trim(), stage: 'center' },
      { title: '选择日期范围', id: 'catalog-date-picker-range-example', Demo: DateRange, code: rangeCode.trim(), stage: 'center' },
      {
        id: 'date-picker-single-range',
        title: '单日与区间选择',
        description: '支持单日选择、反序自动纠正的区间选择、清空按钮及快捷日期预设。',
        Demo: DatePickerDemo,
        code: datePickerCode.trim(),
        stage: 'center',
      },
    ],
    props: [
      ['range', 'boolean', 'false', '是否启用连续日期区间选择。'],
      ['value / defaultValue', 'string | null | [string | null, string | null]', 'null', '受控或初始 ISO 日期（YYYY-MM-DD）。'],
      ['onValueChange', '(start: string | null, end: string | null) => void', '—', '日期或区间变更时回调。'],
      ['open / defaultOpen', 'boolean', 'false', '受控或默认展开日历浮层。'],
      ['clearable', 'boolean', 'true', '已选日期时是否展示清空按钮。'],
      ['showStatus', 'boolean', 'false', '是否在触发器下方展示已选摘要。'],
      ['disabled', 'boolean', 'false', '禁用选择与清空。'],
    ],
    guidance: ['聚焦触发器按 ArrowDown 展开日历，日历内支持方向键移日、PageUp/PageDown 翻月与 Esc 关闭。'],
  },
  'prompt-composer': {
    icon: 'code-s-slash-line',
    label: '提示词输入框',
    tag: '数据录入',
    summary: '面向 AI 对话与创作场景的多行提示词输入卡片，支持完整、悬浮与收起三种模式。',
    usage: ['用于首页首屏输入、画布底部悬浮输入或紧凑折叠入口。'],
    Preview: PromptComposerDemo,
    code: promptComposerCode.trim(),
    migration: '使用 PromptComposer 承载 AI 提示词提交区，通用单行表单文本请等待后续标准 Input 组件。',
    examples: [
      { title: '首页完整状态', id: 'catalog-composer-page-example', Demo: PageInput, code: PageInputCode.trim(), stage: 'block' },
      { title: '悬浮展开状态', id: 'catalog-composer-dock-example', Demo: DockInput, code: DockInputCode.trim(), stage: 'block' },
      { title: '缩小状态', id: 'catalog-composer-collapsed-example', Demo: CompactInput, code: CompactInputCode.trim(), stage: 'block' },
      {
        id: 'prompt-composer-modes',
        title: '完整模式与紧凑折叠模式',
        description: '支持 tools 工具栏插槽、Enter 发送、Shift + Enter 换行与 Esc 收起保留草稿。',
        Demo: PromptComposerDemo,
        code: promptComposerCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['mode', '"page" | "dock" | "compact"', '"page"', '展示形态：常驻展开、可收起悬浮或默认收起胶囊。'],
      ['value / defaultValue', 'string', '""', '受控或初始草稿内容。'],
      ['onValueChange', '(value: string) => void', '—', '输入内容变更回调。'],
      ['onSend', '(message: string) => void', '—', '点击发送或按 Enter 时提交去首尾空白后的文案。'],
      ['tools', 'ReactNode', '—', '左下角扩展工具栏插槽。'],
      ['disabled', 'boolean', 'false', '禁用输入与提交。'],
    ],
    guidance: ['中文输入法组合态（IME isComposing）下按 Enter 不会误触发提交。', 'dock 与 compact 模式按 Esc 收起后会保留当前草稿并还原焦点。'],
  },
  'canvas-dock': {
    icon: 'cursor-line',
    label: '画布工具栏',
    tag: 'OpenDesign',
    summary: '高对比度深色悬浮工具条，带弹性选中滑块与 roving tabindex 键盘导航。',
    usage: ['用于画布编辑器的主工具切换栏。'],
    Preview: CanvasDockDemo,
    code: canvasDockCode.trim(),
    migration: '使用 CanvasDock 传入 tools 数组渲染画布工具条，图标通过 open-design-ui/icons 按需注入。',
    examples: [
      {
        id: 'canvas-dock-basic',
        title: '工具切换与分组分隔',
        description: '再次点击当前工具可取消选中，支持左右方向键、Home / End 和 Esc 清空。',
        Demo: CanvasDockDemo,
        code: canvasDockCode.trim(),
        stage: 'center',
      },
    ],
    props: [
      ['tools', 'readonly CanvasDockTool[]', '必填', '工具项列表（含 id、label、icon、divider、disabled）。'],
      ['value / defaultValue', 'string | null', 'null', '受控或初始选中工具 ID。'],
      ['onValueChange', '(id: string | null) => void', '—', '切换或取消选中时回调。'],
      ['label', 'string', '"画布工具栏"', 'toolbar 无障碍名称。'],
    ],
    guidance: ['在开启 prefers-reduced-motion 时滑块切换会自动关闭弹性过渡动画。'],
  },
  'rail-recent-menu': {
    icon: 'menu-line',
    label: '操作菜单',
    tag: 'OpenDesign',
    summary: '侧边栏项目操作菜单，内置危险项二次确认（如删除前确认），支持自定义菜单项。',
    usage: ['用于左侧最近项目/文件行的“更多操作”入口。'],
    Preview: RailRecentMenuDemo,
    code: railRecentMenuCode.trim(),
    migration: '使用 RailRecentMenu 替代手写带删除确认态的菜单弹层，可通过 items 自定义操作集合。',
    examples: [
      {
        id: 'rail-recent-menu-basic',
        title: '默认项目操作与删除确认',
        description: '首次点击「删除」切换为二次确认项，避免误删。',
        Demo: RailRecentMenuDemo,
        code: railRecentMenuCode.trim(),
        stage: 'center',
      },
    ],
    props: [
      ['onAction', '(action: string) => void', '必填', '触发具体菜单操作后的回调。'],
      ['items', 'readonly RailRecentMenuItem[]', '默认 5 项', '自定义菜单项配置，支持 danger 与 confirmLabel。'],
      ['trigger', 'ReactNode', '"•••"', '触发按钮内容。'],
      ['triggerLabel', 'string', '"项目操作"', '触发按钮的 aria-label。'],
    ],
    guidance: ['菜单关闭时会自动重置未完成的删除确认态。'],
  },
  'tabs-sliding': {
    icon: 'stack-line',
    label: '滑动标签',
    tag: 'OpenDesign',
    summary: '基于 Tabs sliding 变体的声明式快捷组件，选中胶囊随标签宽度平滑滑动。',
    usage: ['当标签列表与面板内容结构简单时，可直接通过 items 数组声明。'],
    Preview: TabsSlidingDemo,
    code: tabsSlidingCode.trim(),
    migration: '需要完全自定义 TabHeader / 拖拽排序时请直接使用底层 Tabs；常规场景使用 TabsSliding 更简洁。',
    examples: [
      {
        id: 'tabs-sliding-basic',
        title: '声明式滑动标签',
        description: '传入 items 数组即可渲染平滑滑动指示器与对应面板。',
        Demo: TabsSlidingDemo,
        code: tabsSlidingCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['items', 'readonly TabsSlidingItem[]', '必填', '标签项与内容面板配置。'],
      ['label', 'string', '必填', 'tablist 的无障碍名称。'],
      ['value / defaultValue', 'string', '首项 value', '受控或初始激活标签。'],
      ['onValueChange', '(value: string) => void', '—', '标签切换回调。'],
    ],
    guidance: ['支持左右方向键、Home 与 End 快速切换标签。'],
  },
  'thinking-status': {
    icon: 'robot-line',
    label: '思考中',
    tag: 'OpenDesign',
    summary: '展示 AI 推理与思考流的可折叠状态卡片，流式追加内容时保持平滑滚动进度。',
    usage: ['用于对话气泡中折叠展示模型推理过程或工具调用摘要。'],
    Preview: ThinkingStatusDemo,
    code: thinkingStatusCode.trim(),
    migration: '使用 ThinkingStatus 替代裸 details 折叠块，流式输出持续更新 children 时不会重置滚动位置。',
    examples: [
      {
        id: 'thinking-status-states',
        title: '思考中与已完成状态',
        description: '可切换 thinking / done 状态，支持点击标题栏折叠展开。',
        Demo: ThinkingStatusDemo,
        code: thinkingStatusCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['children', 'ReactNode', '必填', '思考过程文本或内容节点。'],
      ['status', '"thinking" | "done"', '"thinking"', '控制状态圆点颜色与脉冲动效。'],
      ['label', 'string', '"思考中"', '标题栏状态文案。'],
      ['duration', 'string', '—', '可选耗时展示（如 "3.2s"）。'],
      ['open / defaultOpen', 'boolean', 'true', '受控或默认展开状态。'],
    ],
    guidance: ['当用户鼠标悬停或键盘聚焦在内容区域时自动暂停自动滚动，不抢占用户阅读位置。'],
  },
  'task-progress': {
    icon: 'stack-line',
    label: '任务进度',
    tag: 'OpenDesign',
    summary: '结构化多步骤任务执行进度面板，展示整体完成比、耗时及可独立折叠的步骤明细。',
    usage: ['用于 Agent 多步执行计划、流水线构建或批处理任务的实时进度呈现。'],
    Preview: TaskProgressDemo,
    code: taskProgressCode.trim(),
    migration: '使用 TaskProgress 展示步骤列表，状态指示圆点自动映射 semantic success / info / border-strong 变量。',
    examples: [
      {
        id: 'task-progress-basic',
        title: '多步骤任务执行面板',
        description: '进行中的步骤默认展开详情，可点击单步或总标题独立折叠。',
        Demo: TaskProgressDemo,
        code: taskProgressCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['steps', 'readonly TaskProgressStep[]', '必填', '步骤数组（id、title、status、details）。'],
      ['title', 'string', '按完成态自动推断', '自定义顶部标题文案。'],
      ['elapsed', 'string', '—', '总耗时显示。'],
      ['open / defaultOpen', 'boolean', 'true', '受控或默认展开步骤列表。'],
    ],
    guidance: ['步骤状态语义同时通过图标和文本标签传达，不单纯依赖颜色区分。'],
  },
} as const satisfies Record<string, ComponentDocs>;

export const navigationExamples: ComponentExample[] = [
  { title: '滑动标签', id: 'catalog-tabs-sliding-example', Demo: SlidingNavigation, code: SlidingNavigationCode.trim(), stage: 'block' },
  { title: '常驻主导航', id: 'catalog-navigation-example', Demo: PrimaryRail, code: PrimaryRailCode.trim(), stage: 'block' },
  { title: '工作区导航', id: 'catalog-workspace-navigation-rail-example', Demo: WorkspaceRail, code: WorkspaceRailCode.trim(), stage: 'block' },
];
export const tabExamples = {
  extra: { title: '附加', id: 'catalog-tabs-extra', Demo: ExtraTabs, code: ExtraTabsCode.trim(), stage: 'block' },
  controlled: {
    title: '受控模式',
    id: 'catalog-tabs-controlled',
    Demo: ControlledTabs,
    code: ControlledTabsCode.trim(),
    stage: 'block',
  },
  nested: { title: '嵌套使用', id: 'catalog-tabs-nested', Demo: NestedTabs, code: NestedTabsCode.trim(), stage: 'block' },
  custom: { title: '自定义选项卡头部', id: 'catalog-tabs-header', Demo: CustomTabs, code: CustomTabsCode.trim(), stage: 'block' },
  offset: { title: '滚动偏移位置', id: 'catalog-tabs-scroll-position', Demo: OffsetTabs, code: OffsetTabsCode.trim(), stage: 'block' },
} satisfies Record<string, ComponentExample>;
export const columnExamples: ComponentExample[] = [
  { title: '栅格组成', id: 'catalog-grid-anatomy', Demo: GridComposition, code: GridCompositionCode.trim(), stage: 'block' },
];
export const siderExamples: ComponentExample[] = [
  { title: '响应式侧栏', id: 'catalog-layout-responsive', Demo: ResponsiveLayout, code: ResponsiveLayoutCode.trim(), stage: 'block' },
  { title: '可伸缩侧栏', id: 'catalog-layout-resize', Demo: ResizableLayout, code: ResizableLayoutCode.trim(), stage: 'block' },
];
