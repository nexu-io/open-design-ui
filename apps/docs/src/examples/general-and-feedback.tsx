import type { ComponentDocs } from './types';
import { ButtonTypes } from '../demos/button-types';
import buttonTypesCode from '../demos/button-types.tsx?raw';
import { AlertDemo } from '../demos/alert-demo';
import alertCode from '../demos/alert-demo.tsx?raw';
import { BlurDemo } from '../demos/blur-demo';
import blurCode from '../demos/blur-demo.tsx?raw';
import { ButtonDemo } from '../demos/button-demo';
import buttonCode from '../demos/button-demo.tsx?raw';
import { IconButtonDemo } from '../demos/icon-button-demo';
import iconButtonCode from '../demos/icon-button-demo.tsx?raw';
import { SliderDemo } from '../demos/slider-demo';
import sliderCode from '../demos/slider-demo.tsx?raw';
import { TypographyDemo } from '../demos/typography-demo';
import typographyCode from '../demos/typography-demo.tsx?raw';
import { BlurProgressiveExample } from '../demos/blur-progressive-example';
import BlurProgressiveExampleCode from '../demos/blur-progressive-example.tsx?raw';
import { BlurBackdropExample } from '../demos/blur-backdrop-example';
import BlurBackdropExampleCode from '../demos/blur-backdrop-example.tsx?raw';
import { ButtonSizesExample } from '../demos/button-sizes-example';
import ButtonSizesExampleCode from '../demos/button-sizes-example.tsx?raw';
import { ButtonIconsExample } from '../demos/button-icons-example';
import ButtonIconsExampleCode from '../demos/button-icons-example.tsx?raw';
import { ButtonStatesExample } from '../demos/button-states-example';
import ButtonStatesExampleCode from '../demos/button-states-example.tsx?raw';
import { ButtonWideExample } from '../demos/button-wide-example';
import ButtonWideExampleCode from '../demos/button-wide-example.tsx?raw';
import { IconButtonVariantsExample } from '../demos/icon-button-variants-example';
import IconButtonVariantsExampleCode from '../demos/icon-button-variants-example.tsx?raw';
import { IconButtonSizesExample } from '../demos/icon-button-sizes-example';
import IconButtonSizesExampleCode from '../demos/icon-button-sizes-example.tsx?raw';
import { IconButtonStatesExample } from '../demos/icon-button-states-example';
import IconButtonStatesExampleCode from '../demos/icon-button-states-example.tsx?raw';
import { TypographyTextExample } from '../demos/typography-text-example';
import TypographyTextExampleCode from '../demos/typography-text-example.tsx?raw';
import { TypographyParagraphExample } from '../demos/typography-paragraph-example';
import TypographyParagraphExampleCode from '../demos/typography-paragraph-example.tsx?raw';
import { TypographyEllipsisExample } from '../demos/typography-ellipsis-example';
import TypographyEllipsisExampleCode from '../demos/typography-ellipsis-example.tsx?raw';
import { AlertBasicExample } from '../demos/alert-basic-example';
import AlertBasicExampleCode from '../demos/alert-basic-example.tsx?raw';
import { AlertTypesExample } from '../demos/alert-types-example';
import AlertTypesExampleCode from '../demos/alert-types-example.tsx?raw';
import { AlertActionsExample } from '../demos/alert-actions-example';
import AlertActionsExampleCode from '../demos/alert-actions-example.tsx?raw';
import { AlertNoIconExample } from '../demos/alert-no-icon-example';
import AlertNoIconExampleCode from '../demos/alert-no-icon-example.tsx?raw';
import { AlertWithTitleExample } from '../demos/alert-with-title-example';
import AlertWithTitleExampleCode from '../demos/alert-with-title-example.tsx?raw';
import { AlertClosableExample } from '../demos/alert-closable-example';
import AlertClosableExampleCode from '../demos/alert-closable-example.tsx?raw';
import { SliderBasicExample } from '../demos/slider-basic-example';
import SliderBasicExampleCode from '../demos/slider-basic-example.tsx?raw';
import { SliderStepAndDisabledExample } from '../demos/slider-step-and-disabled-example';
import SliderStepAndDisabledExampleCode from '../demos/slider-step-and-disabled-example.tsx?raw';
import { SliderRangeAndDisabledExample } from '../demos/slider-range-and-disabled-example';
import SliderRangeAndDisabledExampleCode from '../demos/slider-range-and-disabled-example.tsx?raw';
import { SliderGooValueDemo } from '../demos/slider-goo-value-demo';
import SliderGooValueDemoCode from '../demos/slider-goo-value-demo.tsx?raw';
import { SliderGooStepsDemo } from '../demos/slider-goo-steps-demo';
import SliderGooStepsDemoCode from '../demos/slider-goo-steps-demo.tsx?raw';
import { SliderGooLiquidDemo } from '../demos/slider-goo-liquid-demo';
import SliderGooLiquidDemoCode from '../demos/slider-goo-liquid-demo.tsx?raw';
import { ModalBasicDemo } from '../demos/modal-basic-demo';
import ModalBasicDemoCode from '../demos/modal-basic-demo.tsx?raw';
import { SkeletonBasicDemo } from '../demos/skeleton-basic-demo';
import SkeletonBasicDemoCode from '../demos/skeleton-basic-demo.tsx?raw';

export const generalAndFeedbackDocs: Record<
  'button' | 'icon-button' | 'typography' | 'blur' | 'alert' | 'modal' | 'skeleton' | 'slider',
  ComponentDocs
> = {
  blur: {
    icon: 'eye-line',
    label: '模糊效果',
    tag: '基础组件',
    summary: '通过渐进式模糊与背景模糊，让图像自然过渡到清晰的文字信息。',
    usage: ['在图片底部渐进模糊背景，突出文字信息，或为浮层提供背景模糊效果。'],
    Preview: BlurDemo,
    code: blurCode.trim(),
    migration:
      '用 Blur 替代手写的 backdrop-filter 与多层 linear-gradient 遮罩，复用语义化的光学压暗层、圆角裁剪与深浅色表面变量。',
    examples: [
      {
        id: 'progressive',
        title: '渐进式模糊',
        stage: 'bleed',
        Demo: BlurProgressiveExample,
        code: BlurProgressiveExampleCode.trim(),
      },
      {
        id: 'backdrop',
        title: '背景模糊',
        description: '背景随强度变化，前景文字保持清晰。',
        stage: 'block',
        Demo: BlurBackdropExample,
        code: BlurBackdropExampleCode.trim(),
      },
    ],
    props: [
      ['variant', '"backdrop" | "progressive"', '"backdrop"', '选择统一毛玻璃背景模糊或 6 层渐进式边缘模糊。'],
      ['intensity', '"sm" | "md" | "lg"', '"md"', '预设模糊强度：backdrop 模式为 4 / 8 / 16px，progressive 模式峰值为 12 / 24 / 48px。'],
      ['strength', 'number', '—', '显式像素模糊半径；传入时覆盖 intensity 预设。'],
      ['direction', '"top" | "bottom" | "left" | "right"', '"bottom"', '渐进式模糊与渐变遮罩增强的边缘方向。'],
      ['layers', 'number', '6', '渐进模式下的遮罩层数（范围 2–8，默认 6 层 1/2/4/8/16/24px）。'],
      ['gradientScrim', 'boolean', 'true（渐进模式）', '在渐进式模糊上叠加深色光学渐变，保障叠加文字的对比度。'],
      ['bordered', 'boolean', 'true（backdrop）/ false（progressive）', '是否为模糊容器添加语义细边框。'],
      ['disabled', 'boolean', 'false', '禁用模糊滤镜，同时保留容器布局与半透明底色。'],
    ],
    guidance: [
      '在摄影图片或高对比背景上叠加文字时，建议保持 gradientScrim 开启以满足 WCAG AA 可读对比度。',
      '在长列表或高频滚动区域使用渐进式模糊时，建议将 layers 控制在 4–6 层以保持流畅帧率。',
      '可通过 disabled 动态关闭背景模糊滤镜，避免销毁重建容器导致的闪烁。',
    ],
  },

  button: {
    icon: 'cursor-line',
    label: '按钮',
    tag: '基础组件',
    summary: '主按钮、次按钮、描边按钮与文字按钮，包含四种尺寸、图标、下拉菜单、加载及禁用状态，并展示主导航的首页按钮。点击「加载按钮」或「保存更改」体验加载状态。',
    Preview: ButtonDemo,
    code: buttonCode.trim(),
    migration:
      '将现有操作按钮映射到对应的 Button variant 与 size，保留原生 type（尤其是表单中的 submit）、加载与禁用逻辑，以及可见或无障碍名称。',
    examples: [
      {
        id: 'types',
        title: '按钮类型',
        Demo: ButtonTypes,
        code: buttonTypesCode.trim(),
      },
      {
        id: 'sizes',
        title: '按钮尺寸',
        description: '通过 size 选择紧凑、迷你、小、默认和大按钮；纯图标按钮同步支持 xxs（24px）至 lg 档位。',
        Demo: ButtonSizesExample,
        code: ButtonSizesExampleCode.trim(),
      },
      {
        id: 'with-icons',
        title: '图标按钮',
        Demo: ButtonIconsExample,
        code: ButtonIconsExampleCode.trim(),
      },
      {
        id: 'states',
        title: '按钮状态',
        Demo: ButtonStatesExample,
        code: ButtonStatesExampleCode.trim(),
      },
      {
        id: 'wide',
        title: '宽版按钮',
        Demo: ButtonWideExample,
        code: ButtonWideExampleCode.trim(),
      },
    ],
    props: [
      ['variant', '"primary" | "secondary" | "outline" | "ghost" | "plain" | "danger"', '"secondary"', '主按钮、次按钮、描边与文字按钮为核心类型；plain 保留无样式焦点环，danger 仅为历史兼容保留。'],
      ['size', '"xxs" | "xs" | "sm" | "md" | "lg"', '"md"', '带字按钮高 24（xxs/xs）、28、32、38px；纯图标按钮提供 24px（xxs，14px 图标）及 28/32/36/40px 圆形档位。'],
      ['wide', 'boolean', 'false', '启用 224px × 48px 宽版 CTA 按钮布局，前置图标自动放大至 18px。'],
      ['type', '"button" | "submit" | "reset"', '浏览器默认', '常规按钮请显式指定 type="button"，表单提交使用 type="submit"。'],
      ['icon', 'ReactNode', '—', '前置图标插槽；仅传 icon 不传 children 时自动渲染为纯图标圆形按钮（须同时提供 aria-label）。'],
      ['loading', 'boolean', 'false', '显示旋转加载指示器，设置 aria-busy="true" 并禁用点击。'],
      ['disabled', 'boolean', 'false', '禁用原生按钮激活并应用禁用态语义变量。'],
      ['aria-pressed', 'boolean', '—', '用于可切换选中状态的按钮。文字默认字重为 400，悬停、按下或选中时为 500。'],
      ['data-preview-state', '"hover" | "active" | "focus"', '—', '仅用于视觉审查，强制展示悬停、按下或聚焦状态。'],
    ],
    guidance: [
      '按钮文案应直接说明结果（例如「保存更改」「新建项目」），减少含糊的「确认/提交」。',
      '通过 Tab 聚焦按钮后，按 Enter 或 Space 均可触发点击事件。',
      '纯图标操作直接使用 <Button icon={...} aria-label="..." />；历史 IconButton 已标记弃用，仅作向后兼容保留。',
    ],
  },

  'icon-button': {
    icon: 'music-2-line',
    label: '图标按钮（已弃用）',
    tag: '已弃用',
    summary: '已弃用：请改用 Button 的纯图标模式（<Button icon={...} aria-label="..." />）。此子路径仅保留给存量业务平滑兼容，将在下个大版本移除。',
    usage: [
      '新代码请直接使用 <Button variant="ghost" icon={<RiHome5Line />} aria-label="首页" />，无需单独引入 open-design-ui/icon-button。',
      '存量 IconButton 调用仍保持完整兼容，可在后续版本迭代中逐步替换为 Button。',
    ],
    Preview: IconButtonDemo,
    code: iconButtonCode.trim(),
    migration:
      '迁移纯图标按钮时保留原有图标、aria-label、悬浮提示、禁用态与原生按钮点击行为。',
    examples: [
      {
        id: 'variants',
        title: '按钮类型',
        description: '支持 primary、secondary、outline、ghost 与 danger 五种语义变体。',
        Demo: IconButtonVariantsExample,
        code: IconButtonVariantsExampleCode.trim(),
      },
      {
        id: 'sizes',
        title: '按钮尺寸',
        description: '提供 xxs（24px）、xs（28px）、sm（32px）、md（36px）与 lg（40px）五档正圆尺寸。',
        Demo: IconButtonSizesExample,
        code: IconButtonSizesExampleCode.trim(),
      },
      {
        id: 'states',
        title: '交互状态',
        description: '并排展示悬停、按下、聚焦与禁用四种状态，便于校验圆形边界与焦点环对比度。',
        Demo: IconButtonStatesExample,
        code: IconButtonStatesExampleCode.trim(),
      },
    ],
    props: [
      ['icon', 'ReactNode', '必填', '显示在圆形按钮内部的图标元素。'],
      ['aria-label', 'string', '必填', '为读屏器与辅助技术提供操作名称。'],
      ['variant', '"primary" | "secondary" | "outline" | "danger" | "ghost" | "plain"', '"ghost"', '设置视觉强调级别；plain 保留宿主容器样式并维持键盘焦点环。'],
      ['size', '"xxs" | "xs" | "sm" | "md" | "lg"', '"md"', '设置圆形按钮直径为 24px / 28px / 32px / 36px / 40px。'],
      ['disabled', 'boolean', 'false', '禁用原生按钮激活并切换为禁用态样式。'],
      ['data-preview-state', '"hover" | "active" | "focus"', '—', '仅用于视觉审查，强制展示悬停、按下或聚焦样式。'],
    ],
    guidance: [
      '用具体动词短语命名 aria-label（如「静音音频」「添加音乐」）；两态开关请配合 aria-pressed 使用。',
      '工具栏内的纯图标按钮应始终传入 type="button"，聚焦后支持 Enter 与 Space 激活。',
    ],
  },

  typography: {
    icon: 'font-size',
    label: '排版',
    tag: '基础组件',
    summary: '排版组件用于展示标题、段落、文本内容，这里展示了排版的组合使用',
    Preview: TypographyDemo,
    code: typographyCode.trim(),
    migration:
      '使用 Typography.Title、Paragraph、Text 与 Link 替代原生标题、段落、行内代码与链接样式，自动继承 OpenDesign 字阶、行高与深浅色语义前景色。',
    examples: [
      {
        id: 'composition',
        title: '何时使用',
        description: [
          '当需要展示标题、段落、列表内容时使用，如文章/博客/日志的文本样式。',
          '当需要一列基于文本的基础操作时，如拷贝/省略/可编辑。',
        ],
        Demo: TypographyDemo,
        code: typographyCode.trim(),
      },
      {
        id: 'text',
        title: '文本',
        description: '展示下划线、删除线和行内代码。',
        Demo: TypographyTextExample,
        code: TypographyTextExampleCode.trim(),
      },
      {
        id: 'paragraph',
        title: '段落',
        description: '文本段落样式。',
        Demo: TypographyParagraphExample,
        code: TypographyParagraphExampleCode.trim(),
      },
      {
        id: 'ellipsis',
        title: '文本省略 · 操控按钮',
        description: '使用箭头展开或收起长段落。',
        Demo: TypographyEllipsisExample,
        code: TypographyEllipsisExampleCode.trim(),
      },
    ],
    props: [
      ['Title.level', '1 | 2 | 3 | 4 | 5', '1', '渲染 h1–h5 语义标题，映射到 --T7、--T6、--T5、--T3、--T2 字阶。'],
      ['Text.tone / Paragraph.tone', '"default" | "secondary" | "muted" | "accent" | "success" | "warning" | "danger"', '"default"', '应用深浅色主题均达标的语义前景色。'],
      ['Text.size', '"xs" | "sm" | "md" | "lg"', '"md"', '设置行内字号阶梯（12 / 13 / 14 / 16px）。'],
      ['Text 格式属性', 'strong | italic | underline | delete | code | kbd | disabled | ellipsis', 'false', '组合语义化格式标签（加粗、斜体、下划线、删除线、胶囊代码、按键帽与截断）。'],
      ['Paragraph.spacing', '"tight" | "body" | "prose"', '"body"', '应用 --od-leading-tight（1.25）、body（1.5）或 prose（1.7）行高节奏。'],
      ['Paragraph.ellipsis', 'boolean | ParagraphEllipsisConfig', 'false', '单行截断、多行省略（rows），或通过 expandable 开启展开/收起操控按钮。'],
      ['Link.tone', '"inherit" | "link" | TypographyTone', '"inherit"', '默认继承父级文本色并在悬停时显示下划线；设为 "link" 使用链接蓝。'],
      ['Link.disabled / data-preview-state', 'boolean / "hover" | "active" | "focus"', 'false / —', '安全禁用链接跳转并暴露 aria-disabled，或强制预览悬停/按下/聚焦态。'],
    ],
    guidance: [
      '页面标题应保持 h1 至 h5 逻辑层级连贯，不要仅为了字号大小跳级使用；如需视觉覆盖可通过 className 调整。',
      'Paragraph 默认通过 max-w-[76ch] 控制单行长度，提升宽屏阅读舒适度。',
      'Link 在 target="_blank" 时会自动补齐 rel="noopener noreferrer"，并完整配对悬停、按下与键盘聚焦可见样式。',
    ],
  },

  alert: {
    icon: 'eye-line',
    label: '警告提示',
    tag: '基础组件',
    summary: '在页面内展示需要关注的信息，包含信息、成功、警告和错误四种状态。',
    Preview: AlertDemo,
    code: alertCode.trim(),
    migration:
      '用 Alert 替代业务内的自定义提示横幅：将语义色调映射到 variant，保持 warning/error 的 role="alert" 与 info/success 的 role="status"，并为可关闭提示补充明确的 closeLabel。',
    examples: [
      {
        id: 'basic',
        title: '基本用法',
        description: '在页面内展示需要关注的简短信息。',
        Demo: AlertBasicExample,
        code: AlertBasicExampleCode.trim(),
      },
      {
        id: 'types',
        title: '不同类型',
        description: '按消息用途区分信息、成功、警告和错误。',
        Demo: AlertTypesExample,
        code: AlertTypesExampleCode.trim(),
      },
      {
        id: 'actions',
        title: '操作项',
        description: '点击「查看」了解详情，项目邀请可单独关闭。',
        Demo: AlertActionsExample,
        code: AlertActionsExampleCode.trim(),
      },
      {
        id: 'no-icon',
        title: '不含图标',
        description: '在消息本身已说明状态时，可以省略图标。',
        Demo: AlertNoIconExample,
        code: AlertNoIconExampleCode.trim(),
      },
      {
        id: 'with-title',
        title: '含有标题',
        description: '使用标题概括状态，在下方补充说明。',
        Demo: AlertWithTitleExample,
        code: AlertWithTitleExampleCode.trim(),
      },
      {
        id: 'closable',
        title: '可关闭',
        description: '关闭单条提示后，可在当前示例中恢复。',
        Demo: AlertClosableExample,
        code: AlertClosableExampleCode.trim(),
      },
    ],
    props: [
      ['variant', '"info" | "success" | "warning" | "error" | "neutral"', '"info"', '设置语义背景与前景变量，并决定默认无障碍 live-region 角色。'],
      ['title', 'ReactNode', '—', '可选标题；传入时容器从胶囊圆角切换为 16px 圆角卡片。'],
      ['description', 'ReactNode', '—', '提示的主说明内容。'],
      ['icon', 'ReactNode', '内置几何图标', '自定义前置图标插槽（当 showIcon 为 true 时渲染）。'],
      ['showIcon', 'boolean', 'true', '控制是否渲染前置状态图标。'],
      ['compact', 'boolean', 'false', '单行提示使用紧凑的 12px（--T0）正文字号。'],
      ['closable', 'boolean', 'false', '在右侧渲染可聚焦关闭按钮。'],
      ['onClose', '() => void', '—', '点击关闭按钮时触发的回调。'],
      ['closeLabel', 'string', '"Close alert"', '关闭按钮的无障碍名称，建议按提示主题传入中文描述。'],
      ['action', 'ReactNode', '—', '可选右侧操作控件，推荐配合 alertActionClasses 使用。'],
    ],
    guidance: [
      'warning 与 error 默认使用 role="alert" 传达紧急提示；info、success 与 neutral 默认使用 role="status"，避免过度打断读屏。',
      '同一页面存在多条可关闭提示时，请通过 closeLabel 区分对应的提示主题。',
      '提示文案建议控制在简短一两句内，确保在窄屏下依然清晰易读。',
    ],
  },

  modal: {
    icon: 'stack-line',
    label: '对话框',
    tag: '基础组件',
    summary: '在当前页面上方展示需要用户确认或取消的操作。',
    usage: ['在提交更改或删除内容前，说明操作的影响并请用户确认。'],
    Preview: ModalBasicDemo,
    code: ModalBasicDemoCode.trim(),
    migration: '将原有触发按钮传给 trigger，用 onConfirm 执行操作，用 onCancel 处理取消。',
    examples: [
      {
        id: 'modal-basic',
        title: '基础用法',
        description: '点击「打开对话框」查看内容，按 Esc 可取消并返回。',
        Demo: ModalBasicDemo,
        code: ModalBasicDemoCode.trim(),
      },
    ],
    props: [
      ['trigger', 'ReactElement', '—', '打开对话框的触发元素。省略时可通过 open 控制显示。'],
      ['title', 'ReactNode', '必填', '对话框标题，同时为辅助技术提供名称。'],
      ['children', 'ReactNode', '—', '对话框正文。'],
      ['open', 'boolean', '—', '受控模式下是否打开对话框。'],
      ['defaultOpen', 'boolean', 'false', '非受控模式下是否默认打开。'],
      ['onOpenChange', '(open: boolean) => void', '—', '请求打开或关闭时接收新的显示状态。'],
      ['onConfirm', '() => void | boolean | Promise<void | boolean>', '—', '点击确认按钮时触发；返回 false、Promise 解析为 false 或抛错时保持弹窗打开，异步期间自动展示确认按钮加载态。'],
      ['onCancel', '() => void', '—', '点击取消、右上角关闭按钮或遮罩，或按 Esc 时触发。'],
      ['footer', 'ReactNode | null', '默认取消+确认按钮', '自定义底部操作区，传 null 隐藏底部区域。'],
      ['size', '"sm" | "md" | "lg"', '"md"', '弹窗宽度预设：360px（sm）、420px（md）或 560px（lg）。'],
      ['confirmVariant', 'ButtonVariant', '"primary"', '默认确认按钮样式变体（如危险操作可传 danger）。'],
      ['confirmLoading', 'boolean', 'false', '受控确认按钮加载状态，加载期间自动禁用重复点击与关闭。'],
      ['labels', '{ cancel?: string; confirm?: string; close?: string }', '内置中文文案', '分别设置取消、确认按钮的文字和关闭按钮的无障碍名称。'],
      ['className', 'string', '—', '自定义对话框面板的样式。'],
      ['data-preview-state', '"hover" | "active" | "focus"', '—', '预览悬停、按下或聚焦样式。'],
    ],
    guidance: [
      '对话框默认宽 420px，四周内边距为 16px。窄屏下自动收窄，左右各保留至少 16px。',
      '受控模式下请在 onOpenChange 中更新 open。将提交逻辑放在 onConfirm 中，避免取消时误提交。',
    ],
  },

  skeleton: {
    icon: 'stack-line',
    label: '骨架屏',
    tag: '基础组件',
    summary: '在需要等待加载内容的位置提供一个占位图形组合。',
    usage: ['页面或卡片数据加载期间用于占位，减少内容到达时的布局跳动。'],
    Preview: SkeletonBasicDemo,
    code: SkeletonBasicDemoCode.trim(),
    migration: '使用 Skeleton 替代手写灰色占位块，直接复用语义令牌 --od-skeleton-base 与加载态无障碍属性。',
    examples: [
      {
        id: 'skeleton-basic',
        title: '基础用法',
        description: '骨架屏的基本使用。',
        stage: 'block',
        Demo: SkeletonBasicDemo,
        code: SkeletonBasicDemoCode.trim(),
      },
    ],
    props: [
      ['loading', 'boolean', 'true', '是否处于加载态；为 false 时直接渲染 children。'],
      ['animation', 'boolean', 'true', '是否开启持续扫光（shimmer）动画（自动尊重 prefers-reduced-motion）。'],
      ['text', 'boolean | { rows?: number; width?: number | string | (number | string)[] }', 'true', '是否显示文本占位行，默认 3 行且末行宽度为 60%。'],
      ['image', 'boolean | { shape?: "circle" | "square"; size?: "small" | "default" | "large"; position?: "left" | "right" }', 'false', '是否显示左侧或右侧图片/头像占位块。'],
      ['label', 'string', '"加载中"', '加载态下通过 aria-label 提供给读屏的无障碍状态描述。'],
      ['SkeletonBlock (width / height / shape / animation)', 'number | string / "rect" | "circle" | "pill" / boolean', '— / "rect" / true', '轻量单块占位原语（无 role="status"），适合编辑器或列表页按需拼装。'],
    ],
    guidance: [
      '骨架屏的行数与宽度应尽量贴近真实内容排布，避免数据返回后出现明显高度跳变。',
      '编辑器或复杂列表按需拼装多块占位时，请使用 SkeletonBlock 并仅在外层容器声明一次 role="status" 与 aria-busy="true"。',
      '默认开启平滑扫光动效，在系统偏好减少动态效果时会自动静止；如需静态骨架可传入 animation={false}。',
    ],
  },

  slider: {
    icon: 'equalizer-line',
    label: '滑动输入条',
    tag: '基础组件',
    summary: '在限定区间内通过拖动或键盘调节连续或步进数值，明确区分实时预览与最终提交回调。',
    usage: [
      '适用于不透明度、缩放比例、圆角、音量等有明确上下界的数值微调场景。',
      '拖动期间使用 onPreview 驱动即时视觉预览，松手确认后通过 onCommit 写入持久状态。',
    ],
    Preview: SliderDemo,
    code: sliderCode.trim(),
    migration:
      '迁移现有滑块控件时保留 min、max、step、无障碍 label 与受控值；将高频预览逻辑绑定至 onPreview，持久化操作绑定至 onCommit。',
    examples: [
      {
        id: 'basic',
        title: '基础用法',
        description: '按住滑块时从圆点中拉出带实时数值的液态水滴，拖动时沿弹簧柔和拖尾，松手后自然回落融合。',
        Demo: SliderGooValueDemo,
        code: SliderGooValueDemoCode.trim(),
      },
      {
        id: 'goo-steps',
        title: '液态分段滑块（Steps）',
        description: '离散档位滑块，拖动时液珠顺势吞并沿途刻度点，松手后带弹性回弹吸附至对应档位，也支持直接点击刻度标签。',
        Demo: SliderGooStepsDemo,
        code: SliderGooStepsDemoCode.trim(),
      },
      {
        id: 'goo-liquid',
        title: '液态胶囊滑块（Liquid）',
        description: '胶囊形液态音量条，拖动时液面前沿顺着液桥涌动追随并回稳，归零时扬声器声波自动隐藏。',
        Demo: SliderGooLiquidDemo,
        code: SliderGooLiquidDemoCode.trim(),
      },
      {
        id: 'preview-and-commit',
        title: '实时预览与提交',
        description: '拖动滑块实时触发 onPreview，释放或键盘确认后触发 onCommit；拖动中按 Esc 或右键可取消调整。',
        Demo: SliderBasicExample,
        code: SliderBasicExampleCode.trim(),
      },
      {
        id: 'step-and-disabled',
        title: '步进与禁用',
        description: '灵活配置 min、max 与 step 实现整数或小数步进，不可编辑时传入 disabled。',
        Demo: SliderStepAndDisabledExample,
        code: SliderStepAndDisabledExampleCode.trim(),
      },
      {
        id: 'range-and-disabled',
        title: '双滑块与禁用切换',
        description: '拖动两端滑块选择区间，并可切换禁用状态。',
        Demo: SliderRangeAndDisabledExample,
        code: SliderRangeAndDisabledExampleCode.trim(),
      },
    ],
    props: [
      ['label', 'string', '必填', '为滑块手柄提供无障碍名称（aria-label）。'],
      ['range', 'boolean', 'false', '为 true 时渲染双滑块区间选择器，value 与回调变为 [number, number]。'],
      ['thumbLabels', '[string, string]', '—', '双滑块模式下分别指定起点与终点手柄的无障碍名称。'],
      ['value', 'number | [number, number]', '必填', '由调用方控制的已提交数值或区间元组。'],
      ['min / max', 'number', '必填', '滑块的最小值与最大值范围。'],
      ['step', 'number', '1', '指针拖动与键盘方向键的步进增量。'],
      ['onPreview', '(next: number) => void', '—', '拖动或步进期间实时回调的临时数值，不代表持久化提交。'],
      ['onCommit', '(next: number) => void', '必填', '编辑边界结束且数值发生变化时触发，用于保存或写入状态。'],
      ['onTrack', '() => void', '—', '每次提交边界触发一次，便于接入交互埋点。'],
      ['disabled', 'boolean', 'false', '禁用指针拖动与键盘调节。'],
      ['data-preview-state', '"hover" | "active" | "focus"', '—', '仅用于视觉审查，强制展示手柄悬停、拖动或聚焦状态。'],
      ['GooSlider / GooRange / GooSteps / GooLiquid', '独立导出组件', '—', '从 open-design-ui/slider 导出的 4 个液态动效滑块变体，支持受控/非受控值、键盘调节与 prefers-reduced-motion 自动降级。'],
    ],
    guidance: [
      '始终传入明确的 label，并在滑块旁以等宽数字（tabular-nums）展示当前值，避免拖动时文本跳动。',
      '方向键每次按一个 step 调节；拖动过程中按 Esc 或点击右键可立即取消并恢复拖动前的数值。',
      '将即时渲染反馈放在 onPreview，将状态保存或撤销栈记录放在 onCommit。',
    ],
  },
};
