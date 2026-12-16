import { HorizontalDivider } from '../demos/horizontal-divider';
import horizontalCode from '../demos/horizontal-divider.tsx?raw';
import { columnExamples, siderExamples } from './extended';
import type { ComponentDocs } from './types';
import { DividerLabeledDemo } from '../demos/divider-labeled-demo';
import DividerLabeledDemoCode from '../demos/divider-labeled-demo.tsx?raw';
import { DividerVerticalDemo } from '../demos/divider-vertical-demo';
import DividerVerticalDemoCode from '../demos/divider-vertical-demo.tsx?raw';
import { FlexBasicDemo } from '../demos/flex-basic-demo';
import FlexBasicDemoCode from '../demos/flex-basic-demo.tsx?raw';
import { FlexAlignDemo } from '../demos/flex-align-demo';
import FlexAlignDemoCode from '../demos/flex-align-demo.tsx?raw';
import { FlexGapDemo } from '../demos/flex-gap-demo';
import FlexGapDemoCode from '../demos/flex-gap-demo.tsx?raw';
import { FlexWrapDemo } from '../demos/flex-wrap-demo';
import FlexWrapDemoCode from '../demos/flex-wrap-demo.tsx?raw';
import { FlexCompositionDemo } from '../demos/flex-composition-demo';
import FlexCompositionDemoCode from '../demos/flex-composition-demo.tsx?raw';
import { Grid24ColumnsDemo } from '../demos/grid24-columns-demo';
import Grid24ColumnsDemoCode from '../demos/grid24-columns-demo.tsx?raw';
import { GridSpanWrapDemo } from '../demos/grid-span-wrap-demo';
import GridSpanWrapDemoCode from '../demos/grid-span-wrap-demo.tsx?raw';
import { GridBreakpointsDemo } from '../demos/grid-breakpoints-demo';
import GridBreakpointsDemoCode from '../demos/grid-breakpoints-demo.tsx?raw';
import { LayoutBasicDemo } from '../demos/layout-basic-demo';
import LayoutBasicDemoCode from '../demos/layout-basic-demo.tsx?raw';
import { LayoutBuiltinTriggerDemo } from '../demos/layout-builtin-trigger-demo';
import LayoutBuiltinTriggerDemoCode from '../demos/layout-builtin-trigger-demo.tsx?raw';
import { LayoutCustomTriggerDemo } from '../demos/layout-custom-trigger-demo';
import LayoutCustomTriggerDemoCode from '../demos/layout-custom-trigger-demo.tsx?raw';
import { LayoutResizableDualDemo } from '../demos/layout-resizable-dual-demo';
import LayoutResizableDualDemoCode from '../demos/layout-resizable-dual-demo.tsx?raw';
import { MasonryPhotosDemo } from '../demos/masonry-photos-demo';
import MasonryPhotosDemoCode from '../demos/masonry-photos-demo.tsx?raw';
import { SpaceDirectionGapDemo } from '../demos/space-direction-gap-demo';
import SpaceDirectionGapDemoCode from '../demos/space-direction-gap-demo.tsx?raw';
import { SplitterHorizontalDemo } from '../demos/splitter-horizontal-demo';
import SplitterHorizontalDemoCode from '../demos/splitter-horizontal-demo.tsx?raw';
import { DarkModeSwitchDemo } from '../demos/dark-mode-switch-demo';
import DarkModeSwitchDemoCode from '../demos/dark-mode-switch-demo.tsx?raw';
import { BendSliderInteractiveDemo } from '../demos/bend-slider-interactive-demo';
import BendSliderInteractiveDemoCode from '../demos/bend-slider-interactive-demo.tsx?raw';

export const layoutAndOpenDesignDocs: Record<
  | 'divider'
  | 'flex'
  | 'grid'
  | 'layout'
  | 'masonry'
  | 'space'
  | 'splitter'
  | 'dark-mode'
  | 'bend-slider',
  ComponentDocs
> = {
  divider: {
    icon: 'layout-2-line',
    label: '分割线',
    tag: '基础组件',
    summary: '使用水平、垂直或带文字的分割线组织内容，支持实线与虚线切换。',
    usage: [
      '对不同章节的文本段落进行分割。',
      '对行内文字/链接进行分割，例如表格的操作列。',
    ],
    Preview: HorizontalDivider,
    code: horizontalCode.trim(),
    migration:
      '将手写 <hr> 或自定义边框分隔符替换为 Divider；虚线使用 dashed，行内操作列分隔使用 orientation="vertical"。',
    examples: [
      {
        id: 'divider-horizontal',
        title: '水平分割线',
        stage: 'block',
        catalogId: 'catalog-divider-horizontal',
        Demo: HorizontalDivider,
        code: horizontalCode.trim(),
      },
      {
        id: 'divider-labeled',
        title: '带文字的分割线',
        stage: 'block',
        catalogId: 'catalog-divider-labeled',
        Demo: DividerLabeledDemo,
        code: DividerLabeledDemoCode.trim(),
      },
      {
        id: 'divider-vertical',
        title: '垂直分割线',
        catalogId: 'catalog-divider-vertical',
        Demo: DividerVerticalDemo,
        code: DividerVerticalDemoCode.trim(),
      },
    ],
    props: [
      ['orientation', '"horizontal" | "vertical"', '"horizontal"', '分割线方向，并自动同步 aria-orientation。'],
      ['dashed', 'boolean', 'false', '切换为虚线样式（等价于 variant="dashed"）。'],
      ['children', 'ReactNode', '—', '水平分割线中间展示的可选文字标签。'],
      ['hairline', '"faint" | "subtle" | "default" | "strong"', '"subtle"', '扩展兼容属性：调节语义线色强度，默认 --od-border-subtle。'],
      ['titlePlacement', '"start" | "center" | "end"', '"center"', '扩展兼容属性：控制水平分割线内嵌文字的对齐位置。'],
    ],
    guidance: [
      '组件默认输出 role="separator" 与对应的 aria-orientation，无需额外添加无障碍角色。',
      '上下留白建议由父级 Flex 或 Space 的 gap 统一控制，避免在 Divider 上叠加固定外边距。',
    ],
  },

  flex: {
    icon: 'layout-2-line',
    label: '弹性布局',
    tag: '基础组件',
    summary: '基于 Flexbox 的一维布局容器，内置 OpenDesign 11 档间距刻度与语义别名，统一管理主轴分布、交叉轴对齐与自动换行。',
    usage: [
      '适合设置元素之间的间距。',
      '适合设置各种水平、垂直对齐方式。',
    ],
    Preview: FlexBasicDemo,
    code: FlexBasicDemoCode.trim(),
    migration:
      '将零散的 flex 容器替换为 Flex，使用语义 gap（xs–xl）或 11 档刻度（"1"–"11"）替代硬编码间距。',
    examples: [
      {
        id: 'flex-basic',
        title: '基本布局',
        description: '通过 vertical 或 direction 切换水平排布与垂直堆叠，快速搭建一维结构。',
        stage: 'block',
        catalogId: 'catalog-flex-direction',
        Demo: FlexBasicDemo,
        code: FlexBasicDemoCode.trim(),
      },
      {
        id: 'flex-align',
        title: '对齐方式',
        description: '交互式组合 justify 与 align 属性，实时预览主轴分布与交叉轴对齐效果。',
        stage: 'block',
        catalogId: 'catalog-flex-align',
        Demo: FlexAlignDemo,
        code: FlexAlignDemoCode.trim(),
      },
      {
        id: 'flex-gap',
        title: '设置间隙',
        description:
          '可在 xs / sm / md / lg / xl 语义别名与 OpenDesign 1–11 档间距阶梯（2px–40px）之间自由切换。',
        stage: 'block',
        catalogId: 'catalog-flex-gap',
        Demo: FlexGapDemo,
        code: FlexGapDemoCode.trim(),
      },
      {
        id: 'flex-wrap',
        title: '自动换行',
        description: '开启 wrap 后，子元素超出容器宽度会自动折行，并支持以元组分别配置列间距和行间距。',
        stage: 'block',
        catalogId: 'catalog-flex-wrap',
        Demo: FlexWrapDemo,
        code: FlexWrapDemoCode.trim(),
      },
      {
        id: 'flex-composition',
        title: '组合使用',
        description: '嵌套横向与纵向 Flex，将左侧视觉图、右侧文案与底部操作区整齐对齐。',
        stage: 'block',
        catalogId: 'catalog-flex-composition',
        Demo: FlexCompositionDemo,
        code: FlexCompositionDemoCode.trim(),
      },
    ],
    props: [
      ['vertical', 'boolean', 'false', '纵向排布简写，显式传入时优先级高于 direction。'],
      ['direction', '"horizontal" | "vertical"', '"horizontal"', '主轴排列方向。'],
      ['gap', '"none" | "xs".."xl" | "1".."11" | number | [FlexGapValue, FlexGapValue]', '"md"', '元素间距，支持语义别名、11 档刻度、像素值或 [列, 行] 元组。'],
      ['justify', '"start" | "center" | "end" | "between" | "around" | "evenly"', '—', '主轴对齐与分布方式（justify-content）。'],
      ['align', '"start" | "center" | "end" | "baseline" | "stretch"', '—', '交叉轴对齐方式（align-items）。'],
      ['wrap', 'boolean | "wrap" | "nowrap" | "wrap-reverse"', '—', '是否允许自动换行及换行方向。'],
      ['inline', 'boolean', 'false', '是否渲染为行内弹性容器（inline-flex）。'],
      ['flex', 'string | number', '—', '设置容器自身的 CSS flex 简写值。'],
      ['as', '"div" | "section" | "nav" | "ul" | "ol" | "span"', '"div"', '渲染的语义化 HTML 标签。'],
    ],
    guidance: [
      '需要完整主轴/交叉轴控制或语义容器标签时优先使用 Flex；需要在相邻项之间自动插入分隔线时使用 Space。',
      '优先使用语义间距别名或 1–11 档刻度，保证全站视觉节奏一致。',
    ],
  },

  grid: {
    icon: 'apps-2-line',
    label: '栅格',
    tag: '基础组件',
    summary: '基于 24 列基准的 CSS Grid 栅格系统，采用 62px 固定列宽、16px 槽宽与 6 档流式边距断点，在不同视口下保持稳定比例。',
    usage: [
      '用统一的列数、槽宽和边距组织页面内容。',
      '在移动端到超宽屏之间保持稳定的版面比例。',
    ],
    Preview: Grid24ColumnsDemo,
    code: Grid24ColumnsDemoCode.trim(),
    migration:
      '将自定义多列 CSS Grid 替换为 Grid（或 Row）与 Col，利用 24 列 span、offset、响应式断点及 fluidMargin 统一页面版心。',
    examples: [
      ...columnExamples,
      {
        id: 'grid-24-columns',
        title: '24 列栅格',
        description:
          '基于 1920px 画布划分为 24 列（列宽 62px、槽宽 16px、边距 32px），展示 12+12、8+8+8 与 6+6+6+6 等分组合及对应像素宽度。',
        stage: 'block',
        catalogId: 'catalog-grid-example',
        Demo: Grid24ColumnsDemo,
        code: Grid24ColumnsDemoCode.trim(),
      },
      {
        id: 'grid-span-wrap',
        title: '跨列与换行',
        description:
          '拖动滑块调整最后一项跨列数（1–24），实时查看像素宽与总跨度超过 24 列时的自动换行效果。',
        stage: 'block',
        catalogId: 'catalog-grid-wrap',
        Demo: GridSpanWrapDemo,
        code: GridSpanWrapDemoCode.trim(),
      },
      {
        id: 'grid-breakpoints',
        title: '断点',
        description:
          '拖动 320–1920px 视口滑块或点击 6 档断点预设，通过 resolveResponsiveGridMetrics 实时计算列数、62px 列宽、16px 槽宽与对称流式左右边距。',
        stage: 'block',
        catalogId: 'catalog-grid-breakpoints',
        Demo: GridBreakpointsDemo,
        code: GridBreakpointsDemoCode.trim(),
      },
    ],
    props: [
      ['gutter (Grid / Row)', '"none" | "xs".."xl" | number | [GridGutterValue, GridGutterValue]', '"md"', '列与行之间的槽宽，fluidMargin 模式下默认 16px。'],
      ['columns (Grid / Row)', 'number', '24', '栅格总列数。'],
      ['fluidMargin (Grid / Row)', 'boolean', 'false', '开启 v33 整列响应式模式：保持列宽和槽宽固定，动态增减整列并计算对称左右边距。'],
      ['columnWidth / minMargin', 'number / number', '62 / 32', 'fluidMargin 模式下的固定列宽与最小左右边距（单位 px）。'],
      ['align / justify / wrap', 'GridAlign / GridJustify / boolean', '"stretch" / — / true', '控制网格项交叉轴对齐、轨道主轴分布与换行流向。'],
      ['span (Col)', 'number', '整行', '当前列占据的栅格轨道数（1–columns）。'],
      ['offset / order (Col)', 'number / number', '0 / —', '前置偏移列数与视觉排序顺序。'],
      ['sm / md / lg / xl (Col)', 'number | { span?, offset?, order? }', '—', '各响应式断点下的列宽、偏移与排序覆盖。'],
    ],
    guidance: [
      '统一使用设计 Token 槽宽，确保嵌套栅格中的卡片与表单边界对齐。',
      '优先使用响应式断点属性或 fluidMargin，而非硬编码容器像素宽度。',
    ],
  },

  layout: {
    icon: 'sidebar-fold-line',
    label: '布局',
    tag: '基础组件',
    summary: '页面级整体布局骨架，提供 Header、Sider、Content、Footer 语义组件，并支持侧栏折叠、自适应收起与无感双细线拖拽调宽。',
    usage: ['为页面划分页头、主内容、侧栏和页脚区域。'],
    Preview: LayoutBasicDemo,
    code: LayoutBasicDemoCode.trim(),
    migration:
      '使用 Layout 及其子组件替代手写应用骨架与拖拽侧栏逻辑；在局部预览场景中为 Layout.Content 传入 as="div" 避免重复 <main> 地标。',
    examples: [
      {
        id: 'layout-basic',
        title: '基础用法',
        description:
          '典型的页头、侧边栏、主内容区与页脚四段式骨架；当 Layout 直接包含 Layout.Sider 时会自动切换为横向排布。',
        stage: 'block',
        catalogId: 'catalog-layout-basic',
        Demo: LayoutBasicDemo,
        code: LayoutBasicDemoCode.trim(),
      },
      {
        id: 'layout-builtin-trigger',
        title: '侧栏内的折叠图标',
        description:
          '在 Layout.Sider 上启用 collapsible，自动在侧栏底部渲染圆形折叠按钮并同步展开/收起宽度。',
        stage: 'block',
        catalogId: 'catalog-layout-icon',
        Demo: LayoutBuiltinTriggerDemo,
        code: LayoutBuiltinTriggerDemoCode.trim(),
      },
      {
        id: 'layout-custom-trigger',
        title: '自定义折叠按钮',
        description:
          '传入 trigger={null} 隐藏内置底部触发器，通过受控 collapsed / onCollapse 由页头按钮自由控制侧栏状态。',
        stage: 'block',
        catalogId: 'catalog-layout-example',
        Demo: LayoutCustomTriggerDemo,
        code: LayoutCustomTriggerDemoCode.trim(),
      },
      ...siderExamples,
      {
        id: 'layout-resizable-dual',
        title: '伸缩与折叠组合',
        description:
          '组合主侧栏与二级侧栏，悬停边缘显露无感双细线拖拽条；向左拖过阈值可折叠为 0px，重新展开后恢复上次记忆宽度。',
        stage: 'block',
        catalogId: 'catalog-layout-combined',
        Demo: LayoutResizableDualDemo,
        code: LayoutResizableDualDemoCode.trim(),
      },
    ],
    props: [
      ['hasSider (Layout)', 'boolean', '自动检测', '显式指定是否存在侧栏（true 为横向排布，false 为纵向排布）。'],
      ['width / collapsedWidth (Sider)', 'number / number', '220 / 60', '展开与收起状态的宽度（px）；支持设为 0 实现完全收起。'],
      ['collapsible / collapsed / defaultCollapsed', 'boolean', 'false', '启用折叠功能以及受控/非受控折叠状态。'],
      ['onCollapse (Sider)', '(collapsed: boolean) => void', '—', '侧栏折叠状态切换时触发。'],
      ['collapseAt (Sider)', 'number', '—', '父容器宽度低于该像素阈值时通过 ResizeObserver 自动折叠。'],
      ['resizable / minWidth / maxWidth', 'boolean / number / number', 'false / 160 / 420', '启用无感双细线拖拽和键盘调宽及其范围限制。'],
      ['onWidthChange (Sider)', '(width: number) => void', '—', '拖拽或键盘调节宽度后回传最新像素值。'],
      ['trigger / position (Sider)', 'ReactNode | null / "start" | "end"', '默认图标 / "start"', '自定义内置折叠按钮内容（传 null 隐藏）及侧栏停靠方向。'],
      ['as (Layout.Content)', '"main" | "div" | "section"', '"main"', '主内容区的语义化 HTML 元素标签。'],
    ],
    guidance: [
      '整页应只保留一个 <main> 地标；在卡片预览或嵌套布局中为 Layout.Content 指定 as="div" 或 as="section"。',
      '聚焦侧栏拖拽分隔条后，可使用 ArrowLeft / ArrowRight（按住 Shift 为双倍步进）、Home 与 End 键无鼠标调宽。',
    ],
  },

  masonry: {
    icon: 'stack-line',
    label: '瀑布流',
    tag: '基础组件',
    summary: '按真实卡片高度自动排布多列内容，适配窄容器自动减列。',
    usage: [
      '图库、作品集与灵感广场等卡片高度参差不齐的多列浏览场景。',
      '需要保持自然阅读顺序并完整展示卡片阴影，避免 CSS column-count 裁剪时。',
    ],
    Preview: MasonryPhotosDemo,
    code: MasonryPhotosDemoCode.trim(),
    migration:
      '使用 Masonry 与 Masonry.Item 替代 CSS column-count 方案；卡片含图片或明显高差时建议同时补充图片宽高属性或 estimatedHeight。',
    examples: [
      {
        id: 'masonry-photos',
        title: '瀑布流排列',
        description:
          '自动监听子项真实高度与图片加载事件并将卡片排入当前最短列；支持切换 2 / 3 / 4 列与 sm / md 间距，容器变窄时自动减列。',
        stage: 'block',
        catalogId: 'catalog-masonry-example',
        Demo: MasonryPhotosDemo,
        code: MasonryPhotosDemoCode.trim(),
      },
    ],
    props: [
      ['columns', 'number | Partial<Record<"base"|"sm"|"md"|"lg"|"xl", number>>', '3', '目标列数或按容器宽度的断点列数映射。'],
      ['minColumnWidth', 'number', '—', '单列最小宽度（px），容器变窄时自动减少列数避免卡片被挤压。'],
      ['responsive', 'boolean', 'true', '数字列数模式下启用默认窄容器自动减列（≤500px 最多 2 列，≤300px 为 1 列）。'],
      ['gap', '"xs".."xl" | number | [MasonryGap, MasonryGap]', '"sm"', '列间距与垂直间距，默认 sm（8px / --Spacing-4）。'],
      ['sequential', 'boolean', 'false', '是否强制按行优先轮询分配列，而非最短列优先平衡。'],
      ['onColumnsChange', '(columns: number) => void', '—', '实际生效的响应式列数发生变化时回调。'],
      ['estimatedHeight (Masonry.Item)', 'number', '1', 'SSR 或首帧回退排布时的预估高度权重。'],
    ],
    guidance: [
      '为图片提供明确的 width / height 属性或给 Masonry.Item 传入 estimatedHeight，可显著减少首次渲染时的列重排跳动。',
      '动态增删列表项时请使用稳定的 key，避免列数变化导致子项被重新挂载。',
    ],
  },

  space: {
    icon: 'space',
    label: '间距',
    tag: '基础组件',
    summary: '避免组件紧贴在一起，按设计 Token 梯度拉开统一的空间。',
    usage: [
      '在按钮组、标签组、工具条或表单控件之间保持一致的间距梯度。',
      '需要在非空子元素之间自动插入视觉分隔符时。',
    ],
    Preview: SpaceDirectionGapDemo,
    code: SpaceDirectionGapDemoCode.trim(),
    migration:
      '用 Space 替代重复手写的 gap 包裹层；支持直接传 size（xs–xl）或 1–11 档 step 刻度，并可通过 split 自动渲染分隔线。',
    examples: [
      {
        id: 'space-direction-gap',
        title: '方向与间距',
        description:
          '切换水平/垂直方向并滑动调节 OpenDesign 1–11 档间距刻度（--Spacing 2px 至 --Spacing-11 40px）。',
        catalogId: 'catalog-space-example',
        Demo: SpaceDirectionGapDemo,
        code: SpaceDirectionGapDemoCode.trim(),
      },
    ],
    props: [
      ['size', '"xs".."xl" | "1".."11" | number | [SpaceSizeValue, SpaceSizeValue]', '"md"', '子项间距，支持语义别名、11 档字符串刻度、像素值或 [列, 行] 元组。'],
      ['step', '1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11', '—', '未传 size 时直接按数字档位选择 --Spacing 至 --Spacing-11。'],
      ['direction', '"horizontal" | "vertical"', '"horizontal"', '排列方向。'],
      ['align', '"start" | "center" | "end" | "baseline" | "stretch"', '水平 "center" / 垂直 "start"', '交叉轴对齐方式。'],
      ['justify', '"start" | "center" | "end" | "between"', '—', '主轴对齐与分布方式。'],
      ['wrap', 'boolean', 'false', '是否允许子元素超出宽度后自动换行。'],
      ['split', 'ReactNode', '—', '自动插入在每两个非空子元素之间的分隔节点。'],
    ],
    guidance: [
      '空节点（null、undefined、false、空字符串）会被自动跳过，不会产生多余的 split 分隔符。',
      '建议优先使用命名尺寸或 1–11 档 step，避免在业务中散落零星像素值。',
    ],
  },

  splitter: {
    icon: 'sidebar-unfold-line',
    label: '分隔面板',
    tag: '基础组件',
    summary: '自由切分空间，支持无感双细线拖拽与方向键 2% 微调。',
    usage: [
      '在画布与属性面板、代码与预览区等双栏/多栏工作台中自由分配空间。',
      '需要兼顾鼠标拖拽、触摸操作以及完整 WAI-ARIA 键盘调宽体验时。',
    ],
    Preview: SplitterHorizontalDemo,
    code: SplitterHorizontalDemoCode.trim(),
    migration:
      '将自定义拖拽分栏替换为 Splitter 与 Splitter.Panel，自动获得无感双细线交互、百分比约束与 WAI-ARIA Window Splitter 键盘语义。',
    examples: [
      {
        id: 'splitter-horizontal',
        title: '可拖动的分隔面板',
        description:
          '拖动左右接缝处的无感双细线调节宽度，实时反馈百分比比例；松手后双细线立即收起，双击分隔条复位。',
        stage: 'block',
        catalogId: 'catalog-splitter-example',
        Demo: SplitterHorizontalDemo,
        code: SplitterHorizontalDemoCode.trim(),
      },
    ],
    props: [
      ['orientation', '"horizontal" | "vertical"', '"horizontal"', '面板排列方向；分隔手柄的 aria-orientation 会自动取反以符合 WAI-ARIA 规范。'],
      ['sizes / defaultSizes', 'number[]', '均分', '受控或初始面板百分比数组（自动归一化为总和 100）。'],
      ['onResize / onResizeEnd', '(sizes: number[]) => void', '—', '拖拽或步进过程中持续触发，以及交互提交时触发一次。'],
      ['step', 'number', '2', '键盘方向键每次调节的百分比步进值（按住 Shift 双倍步进）。'],
      ['disabled', 'boolean', 'false', '禁用所有分隔手柄的指针与键盘拖拽。'],
      ['defaultSize / min / max / collapsible (Panel)', 'number / number / number / boolean', '— / 10 / 90 / false', '单个面板的初始占比、最小/最大百分比限制及是否允许折叠到 0%。'],
    ],
    guidance: [
      '按 Tab 聚焦任意分隔条后，可使用方向键按 2% 微调、Home / End 跳转边界、Enter 切换可折叠面板、双击恢复初始比例。',
      '建议为每个 Splitter.Panel 设置合理的 min 与 max，防止极端拖拽导致表单或工具栏被裁切。',
    ],
  },

  'dark-mode': {
    icon: 'moon-line',
    label: '深色模式',
    tag: 'OpenDesign',
    summary: '在浅色、深色与跟随系统三种外观间平滑切换。',
    usage: [
      '在应用导航栏或偏好设置中提供滑动胶囊式的三态或双态主题切换器。',
      '通过 target="document" 与 storageKey 一键同步整站 data-theme 并持久化用户偏好。',
    ],
    Preview: DarkModeSwitchDemo,
    code: DarkModeSwitchDemoCode.trim(),
    migration:
      '将自定义主题切换按钮替换为 DarkMode；局部演示保留默认 target="none"，接入应用根节点时设置 target="document" 与 storageKey。',
    examples: [
      {
        id: 'dark-mode-switcher',
        catalogId: 'catalog-dark-mode-example',
        title: '切换外观',
        description:
          '使用滑动胶囊 <DarkMode> 驱动局部主题预览卡片，实时对比浅色、深色与跟随系统外观。',
        stage: 'block',
        Demo: DarkModeSwitchDemo,
        code: DarkModeSwitchDemoCode.trim(),
      },
    ],
    props: [
      ['value / defaultValue', '"system" | "light" | "dark"', '"system"', '受控或初始主题偏好模式。'],
      ['onValueChange', '(mode: ThemeMode, resolved: "light" | "dark") => void', '—', '切换模式时同时回传选中的模式与实际生效外观。'],
      ['options', 'readonly ThemeMode[]', '["system", "light", "dark"]', '自定义展示的选项集合与排列顺序。'],
      ['size', '"sm" | "md"', '"md"', '胶囊尺寸（sm 紧凑 / md 默认）。'],
      ['showLabels', 'boolean', 'false', '是否在图标旁显示可读文字标签。'],
      ['labels / icons', 'Partial<Record<ThemeMode, string | ReactNode>>', '默认英文 / 几何图标', '覆盖各模式的文案标签（兼作无障碍名称）或图标节点。'],
      ['disabled', 'boolean', 'false', '禁用全部选项交互。'],
      ['target', '"none" | "document"', '"none"', '设为 "document" 时自动同步 document.documentElement 的 data-theme 与 color-scheme。'],
      ['storageKey', 'string', '—', '配合 target="document" 使用的 localStorage 持久化键名。'],
    ],
    guidance: [
      '组件采用 WAI-ARIA radiogroup 与漫游 tabIndex，聚焦后可通过左右/上下方向键、Home 和 End 立即切换模式。',
      '在文档预览或局部演示卡片中保持 target="none"，避免影响宿主页面的全局主题。',
    ],
  },

  'bend-slider': {
    icon: 'equalizer-line',
    label: '弹性滑块',
    tag: 'Bend Slider',
    summary:
      '点击或拖动圆形手柄调整数值，刻度曲线同步弯曲，松手后弹簧平滑回落。支持点击定位、键盘调节与触屏拖动。',
    usage: [
      '席位购买、算力配额、导出画质等需要强视觉反馈与手感表现的数值选择器。',
      '高密度属性面板或窄侧栏表单调节请使用标准 Slider 组件。',
    ],
    Preview: BendSliderInteractiveDemo,
    code: BendSliderInteractiveDemoCode.trim(),
    migration:
      '在强调互动表现力的数值调节区域引入 BendSlider，监听 onValueChange 更新即时视图、监听 onValueCommit 提交持久化结果。',
    examples: [
      {
        id: 'bend-slider-interactive',
        catalogId: 'catalog-bend-slider-example',
        title: '弹性滑块 · 交互预览',
        description:
          '全宽 61 刻度标尺随圆形手柄拖动产生弹性弯曲，松手后阻尼弹簧平滑回落。',
        stage: 'block',
        Demo: BendSliderInteractiveDemo,
        code: BendSliderInteractiveDemoCode.trim(),
      },
    ],
    props: [
      ['label', 'string', '必填', '滑块手柄的无障碍名称（aria-label）。'],
      ['value / defaultValue', 'number', '44', '受控或初始数值。'],
      ['min / max / step', 'number / number / number', '0 / 60 / 1', '数值上下限与步进增量。'],
      ['unit', 'string', '"seats"', '大号衬线读数旁展示的单位文本，同时用于 aria-valuetext。'],
      ['onValueChange', '(value: number) => void', '—', '拖动或按键微调时持续触发，返回最新数值。'],
      ['onValueCommit', '(value: number) => void', '—', '松开指针或键盘步进确认后触发，适合用于提交保存。'],
      ['disabled', 'boolean', 'false', '禁用指针拖拽与键盘操作。'],
    ],
    guidance: [
      '支持方向键按 1 个步进调整、PageUp / PageDown 按 10 个步进跳跃、Home / End 直达最小或最大值。',
      '当系统开启 prefers-reduced-motion: reduce 时，弹性抬升动画会自动降级为即时定位。',
    ],
  },
};
