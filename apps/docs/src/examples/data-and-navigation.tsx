import { navigationExamples, tabExamples } from './extended';
import type { ComponentDocs } from './types';
import { AvatarBasicDemo } from '../demos/avatar-basic-demo';
import AvatarBasicDemoCode from '../demos/avatar-basic-demo.tsx?raw';
import { AvatarSizesDemo } from '../demos/avatar-sizes-demo';
import AvatarSizesDemoCode from '../demos/avatar-sizes-demo.tsx?raw';
import { AvatarGroupDemo } from '../demos/avatar-group-demo';
import AvatarGroupDemoCode from '../demos/avatar-group-demo.tsx?raw';
import { AvatarTriggerDemo } from '../demos/avatar-trigger-demo';
import AvatarTriggerDemoCode from '../demos/avatar-trigger-demo.tsx?raw';
import { AvatarAutoFitDemo } from '../demos/avatar-auto-fit-demo';
import AvatarAutoFitDemoCode from '../demos/avatar-auto-fit-demo.tsx?raw';
import { BadgeInteractiveDemo } from '../demos/badge-interactive-demo';
import BadgeInteractiveDemoCode from '../demos/badge-interactive-demo.tsx?raw';
import { PopoverPlacementsDemo } from '../demos/popover-placements-demo';
import PopoverPlacementsDemoCode from '../demos/popover-placements-demo.tsx?raw';
import { PopoverTriggersAndSizeDemo } from '../demos/popover-triggers-and-size-demo';
import PopoverTriggersAndSizeDemoCode from '../demos/popover-triggers-and-size-demo.tsx?raw';
import { PopoverContentReferenceDemo } from '../demos/popover-content-reference-demo';
import PopoverContentReferenceDemoCode from '../demos/popover-content-reference-demo.tsx?raw';
import { BreadcrumbBasicDemo } from '../demos/breadcrumb-basic-demo';
import BreadcrumbBasicDemoCode from '../demos/breadcrumb-basic-demo.tsx?raw';
import { BreadcrumbDropdownDemo } from '../demos/breadcrumb-dropdown-demo';
import BreadcrumbDropdownDemoCode from '../demos/breadcrumb-dropdown-demo.tsx?raw';
import { BreadcrumbEllipsisDemo } from '../demos/breadcrumb-ellipsis-demo';
import BreadcrumbEllipsisDemoCode from '../demos/breadcrumb-ellipsis-demo.tsx?raw';
import { DropdownBasicDemo } from '../demos/dropdown-basic-demo';
import DropdownBasicDemoCode from '../demos/dropdown-basic-demo.tsx?raw';
import { DropdownTriggerModeDemo } from '../demos/dropdown-trigger-mode-demo';
import DropdownTriggerModeDemoCode from '../demos/dropdown-trigger-mode-demo.tsx?raw';
import { DropdownPlacementsDemo } from '../demos/dropdown-placements-demo';
import DropdownPlacementsDemoCode from '../demos/dropdown-placements-demo.tsx?raw';
import { DropdownSplitAndRadioDemo } from '../demos/dropdown-split-and-radio-demo';
import DropdownSplitAndRadioDemoCode from '../demos/dropdown-split-and-radio-demo.tsx?raw';
import { MenuHorizontalDemo } from '../demos/menu-horizontal-demo';
import MenuHorizontalDemoCode from '../demos/menu-horizontal-demo.tsx?raw';
import { PaginationBasicDemo } from '../demos/pagination-basic-demo';
import PaginationBasicDemoCode from '../demos/pagination-basic-demo.tsx?raw';
import { PaginationPageSizeDemo } from '../demos/pagination-page-size-demo';
import PaginationPageSizeDemoCode from '../demos/pagination-page-size-demo.tsx?raw';
import { TabsBasicDemo } from '../demos/tabs-basic-demo';
import TabsBasicDemoCode from '../demos/tabs-basic-demo.tsx?raw';
import { TabsWithIconDemo } from '../demos/tabs-with-icon-demo';
import TabsWithIconDemoCode from '../demos/tabs-with-icon-demo.tsx?raw';
import { TabsPositionDemo } from '../demos/tabs-position-demo';
import TabsPositionDemoCode from '../demos/tabs-position-demo.tsx?raw';
import { TabsVariantsDemo } from '../demos/tabs-variants-demo';
import TabsVariantsDemoCode from '../demos/tabs-variants-demo.tsx?raw';
import { TabsEditableDemo } from '../demos/tabs-editable-demo';
import TabsEditableDemoCode from '../demos/tabs-editable-demo.tsx?raw';
import { TabsSizesDemo } from '../demos/tabs-sizes-demo';
import TabsSizesDemoCode from '../demos/tabs-sizes-demo.tsx?raw';
import { TabsDraggableDemo } from '../demos/tabs-draggable-demo';
import TabsDraggableDemoCode from '../demos/tabs-draggable-demo.tsx?raw';
import { TabsScrollableDemo } from '../demos/tabs-scrollable-demo';
import TabsScrollableDemoCode from '../demos/tabs-scrollable-demo.tsx?raw';

export const dataAndNavigationDocs: Record<
  'avatar' | 'badge' | 'popover' | 'breadcrumb' | 'dropdown' | 'menu' | 'pagination' | 'tabs',
  ComponentDocs
> = {
  avatar: {
    icon: 'robot-line',
    label: '头像',
    tag: '基础组件',
    summary: '用来代表用户或事物，支持图片、图标或字符展示，以及头像组折叠与交互角标。',
    Preview: AvatarBasicDemo,
    code: AvatarBasicDemoCode.trim(),
    migration:
      '使用 Avatar 与 AvatarGroup 替换自定义圆角/圆形用户缩略图，务必传入 alt 与 fallback 以保障无障碍与断图回退体验。',
    examples: [
      {
        id: 'avatar-basic',
        catalogId: 'catalog-avatar-basic',
        title: '基础用法',
        description: '支持人像照片、首字母字符、图标与图片加载失败自动回退。',
        Demo: AvatarBasicDemo,
        code: AvatarBasicDemoCode.trim(),
      },
      {
        id: 'avatar-sizes',
        catalogId: 'catalog-avatar-size',
        title: '大小和形状',
        description:
          '提供圆形与圆角方形两种外观，以及 xl（56px）、lg（48px）、md（40px）、sm（32px）、xs（24px）五档尺寸。',
        Demo: AvatarSizesDemo,
        code: AvatarSizesDemoCode.trim(),
      },
      {
        id: 'avatar-group',
        catalogId: 'catalog-avatar-group',
        title: '头像组',
        description: '通过 AvatarGroup 的 max 属性重叠排布并折叠多余成员，点击 +N 弹出其余成员名单。',
        Demo: AvatarGroupDemo,
        code: AvatarGroupDemoCode.trim(),
      },
      {
        id: 'avatar-trigger',
        catalogId: 'catalog-avatar-trigger',
        title: '交互按钮',
        description: '使用 triggerMode="badge"（右下角相机徽标）或 triggerMode="mask"（悬停遮罩）触发头像编辑操作。',
        Demo: AvatarTriggerDemo,
        code: AvatarTriggerDemoCode.trim(),
      },
      {
        id: 'avatar-autofit',
        catalogId: 'catalog-avatar-fit',
        title: '自动调整文字大小',
        description: '当字符长度超过两个字时，组件自动按容器尺寸缩放字号以完整展示文本。',
        Demo: AvatarAutoFitDemo,
        code: AvatarAutoFitDemoCode.trim(),
      },
    ],
    props: [
      ['src', 'string', '—', '头像图片地址，加载失败时自动回退至 fallback 或图标。'],
      ['alt', 'string', '—', '图片替代文本及无障碍名称。'],
      ['fallback', 'ReactNode', '—', '无图片或图片加载失败时展示的回退内容（常为姓名首字母）。'],
      ['icon', 'ReactNode', '默认人物 SVG', '未传入图片、fallback 或 children 时的回退图标。'],
      ['size', '"xs" | "sm" | "md" | "lg" | "xl" | number', '"md"', '预设五档尺寸（24/32/40/48/56px）或自定义像素值。'],
      ['shape', '"circle" | "square"', '"circle"', '圆形或圆角方形外框。'],
      ['variant', '"neutral" | "accent" | "inverted"', '"neutral"', '字符与图标回退态的表面与文字语义配色。'],
      ['triggerMode', '"none" | "badge" | "mask"', '"none"', '交互触发样式：右下角相机徽标或悬停半透明遮罩。'],
      ['actionIcon', 'ReactNode', '相机 SVG', '自定义 badge 或 mask 覆盖层内显示的动作图标。'],
      ['interactive', 'boolean', 'false', '以原生可聚焦 button 渲染头像，具备悬停、按压与焦点态。'],
      ['AvatarGroup max', 'number', '—', '限制展示头像上限，超额自动折叠为可展开的 +N 按钮。'],
    ],
    guidance: [
      '始终提供有意义的 alt 文本，确保图片加载成功与回退字符态都能被屏幕阅读器正确播报。',
      '多人协作列表请搭配 AvatarGroup 与 max 使用，防止头像行在窄屏下无序换行。',
      '仅在头像承担上传或打开资料菜单等明确动作时开启 interactive 或 triggerMode。',
    ],
  },

  badge: {
    icon: 'shapes-line',
    label: '徽标数',
    tag: '基础组件',
    summary: '图标或头像右上角的圆形徽标数字与提示圆点。',
    Preview: BadgeInteractiveDemo,
    code: BadgeInteractiveDemoCode.trim(),
    migration:
      '使用 Badge 包裹目标图标、头像或按钮以自动定位右上角计数与红点，省略 children 即可作为独立状态徽标使用。',
    examples: [
      {
        id: 'badge-counter-dot',
        catalogId: 'catalog-badge-example',
        title: '数字徽标和提示圆点',
        description: '输入未读数量或切换提示圆点，预览右上角徽标数与红点状态。',
        Demo: BadgeInteractiveDemo,
        code: BadgeInteractiveDemoCode.trim(),
      },
    ],
    props: [
      ['count', 'number', '—', '展示的数字计数；小于等于 0 时默认隐藏，除非设置 showZero。'],
      ['overflowCount', 'number', '99', '数字封顶阈值，超出时显示为 `${overflowCount}+`。'],
      ['showZero', 'boolean', 'false', '当 count 为 0 时是否仍然展示徽标。'],
      ['dot', 'boolean', 'false', '仅展示紧凑状态圆点而非数字胶囊。'],
      ['variant', '"inverted" | "danger" | "brand" | "success" | "warning" | "info" | "neutral"', '数字 "inverted" / 圆点 "danger"', '徽标语义色彩变体。'],
      ['size', '"sm" | "md"', '"md"', '控制数字胶囊与提示圆点的尺寸档位。'],
      ['label', 'string', '—', '供辅助技术播报的状态文本（自动设置 role="status" 与 aria-label）。'],
      ['children', 'ReactNode', '—', '被徽标包裹的目标元素；省略时以独立徽标渲染。'],
    ],
    guidance: [
      '当周围文案未重复说明未读数量或提醒状态时，务必传入 label 供屏幕阅读器播报。',
      '仅表示“有新更新”而无需精确数字时，优先使用 dot 模式以减少视觉噪音。',
      '未读计数默认使用 inverted 或 danger，将 success / warning / info 留给明确的业务状态。',
    ],
  },

  popover: {
    icon: 'book-open-line',
    label: '气泡卡片',
    tag: '基础组件',
    summary: '锚定在目标元素旁弹出的无描边柔和阴影卡片或深色提示气泡，支持 12 方向定位与碰撞避让。',
    usage: ['当目标元素有进一步的描述和相关操作时，可以收纳到卡片中，根据用户的操作行为进行展现。'],
    Preview: PopoverPlacementsDemo,
    code: PopoverPlacementsDemoCode.trim(),
    migration:
      '使用 Popover、PopoverTrigger、PopoverContent 与 PopoverTitle / PopoverDescription 替换自定义浮层，以自动接入碰撞翻转与焦点恢复。',
    examples: [
      {
        id: 'popover-placements',
        catalogId: 'catalog-popover-placement',
        title: '位置',
        description: '支持上、下、左、右及首尾对齐共 12 个方向，点击对应方位弹出无描边柔和阴影气泡卡片。',
        Demo: PopoverPlacementsDemo,
        code: PopoverPlacementsDemoCode.trim(),
      },
      {
        id: 'popover-triggers',
        catalogId: 'catalog-popover-triggers',
        title: '触发元素与尺寸',
        description: '使用 variant="hint" 呈现深色提示气泡，支持默认 38px / 迷你 30px 尺寸、悬停或点击触发及多种触发元素。',
        Demo: PopoverTriggersAndSizeDemo,
        code: PopoverTriggersAndSizeDemoCode.trim(),
      },
      {
        id: 'popover-content',
        title: '展示内容参考',
        description: '组合 PopoverTitle、PopoverDescription、PopoverClose 与按钮承载操作确认，并可按需通过 arrow={false} 关闭指示箭头。',
        Demo: PopoverContentReferenceDemo,
        code: PopoverContentReferenceDemoCode.trim(),
      },
    ],
    props: [
      ['triggerMode', '"click" | "hover"', '"click"', '控制点击展开或悬停预览（悬停模式同时支持点击固定）。'],
      ['open / defaultOpen', 'boolean', 'false', '受控或非受控的展开状态。'],
      ['onOpenChange', '(open: boolean, details) => void', '—', '气泡展开或关闭时触发的回调。'],
      ['placement', 'PopoverPlacement', '"bottom"', '12 方向快捷定位，自动映射为底层 side 与 align。'],
      ['variant', '"card" | "hint"', '"card"', '无描边柔和阴影内容卡片（card）或高对比度深色提示气泡（hint）。'],
      ['size', '"default" | "mini"', '"default"', '深色提示气泡高度：默认 38px 或迷你 30px。'],
      ['arrow', 'boolean', 'true', '是否显示与浮层表面同色的指向箭头。'],
      ['side / align / sideOffset', 'Side / Align / number', '"bottom" / "center" / 8', '精细控制锚定边、对齐方式与像素偏移。'],
      ['modal', 'boolean | "trap-focus"', 'false', '控制外部交互拦截与焦点锁定策略。'],
    ],
    guidance: [
      '内容卡片应搭配 PopoverTitle 与 PopoverDescription，确保辅助技术自动关联弹窗标题与说明。',
      '当卡片内包含表单或确认操作时，请提供清晰的 PopoverClose 关闭入口。',
      '按下 Escape 或点击外部区域可关闭浮层，并将键盘焦点自动还原至触发元素。',
    ],
  },

  breadcrumb: {
    icon: 'arrow-right-s-line',
    label: '面包屑',
    tag: '基础组件',
    summary: '显示当前页面在系统层级结构中的位置，并能向上返回。',
    Preview: BreadcrumbBasicDemo,
    code: BreadcrumbBasicDemoCode.trim(),
    migration:
      '使用 Breadcrumb 系列原子替换自定义路径条，祖先层级使用 BreadcrumbLink，当前位置使用 BreadcrumbPage 以保持语义一致。',
    examples: [
      {
        id: 'breadcrumb-basic',
        title: '基础用法',
        description: '清晰呈现系统层级路径，点击上级节点可快速返回并更新当前所在位置。',
        catalogId: 'catalog-breadcrumb-example',
        Demo: BreadcrumbBasicDemo,
        code: BreadcrumbBasicDemoCode.trim(),
      },
      {
        id: 'breadcrumb-dropdown',
        title: '带有下拉菜单',
        description: '通过 BreadcrumbDropdown 在中间节点展开同级目录菜单，实现横向快速切换。',
        catalogId: 'catalog-breadcrumb-dropdown-example',
        Demo: BreadcrumbDropdownDemo,
        code: BreadcrumbDropdownDemoCode.trim(),
      },
      {
        id: 'breadcrumb-ellipsis',
        title: '显示省略',
        description: '路径较深时使用 BreadcrumbEllipsis 折叠中间层级，点击省略号即可展开选择。',
        catalogId: 'catalog-breadcrumb-ellipsis-example',
        Demo: BreadcrumbEllipsisDemo,
        code: BreadcrumbEllipsisDemoCode.trim(),
      },
    ],
    props: [
      ['separator', 'ReactNode', '右箭头 SVG', '默认分隔符，自动透传给内部所有 BreadcrumbSeparator。'],
      ['aria-label', 'string', '"Breadcrumb"', '外层 nav 地标元素的无障碍标签。'],
      ['BreadcrumbDropdown', '{ label, items, onSelect, triggerIcon? }', '—', '在面包屑节点中内嵌可键盘操作的同级下拉菜单。'],
      ['BreadcrumbEllipsis', '{ items?, children?, label?, icon? }', '—', '折叠中间路径并在传入 items 或 children 时支持点击展开浮层。'],
      ['BreadcrumbPage', 'HTMLAttributes<HTMLSpanElement>', '—', '标识当前所在页面，自动设置 aria-current="page" 与 aria-disabled="true"。'],
    ],
    guidance: [
      '当前所在页面请始终使用 BreadcrumbPage 而非可点击链接，保证 aria-current="page" 语义准确。',
      'BreadcrumbSeparator 自动附带 role="presentation" 与 aria-hidden="true"，避免屏幕阅读器冗余朗读分隔符。',
      '层级超过四级时优先使用 BreadcrumbEllipsis 折叠中间路径，避免窄屏折行过长。',
    ],
  },

  dropdown: {
    icon: 'arrow-down-s-line',
    label: '下拉菜单',
    tag: '基础组件',
    summary: '由触发器展开的上下文操作菜单，支持分组、快捷键、二级子菜单、组合按钮与单选菜单项。',
    usage: ['当页面上的操作命令过多时，用此组件可以收纳操作元素。'],
    Preview: DropdownBasicDemo,
    code: DropdownBasicDemoCode.trim(),
    migration:
      '使用 Dropdown、DropdownTrigger、DropdownContent 与 DropdownItem 替换自定义弹出菜单，危险操作统一设置 tone="danger"。',
    examples: [
      {
        id: 'dropdown-basic',
        title: '基础用法',
        description: '胶囊触发器搭配柔和阴影菜单，支持分组标题、图标、快捷键、二级子菜单、禁用项与危险操作。',
        catalogId: 'catalog-dropdown-example',
        Demo: DropdownBasicDemo,
        code: DropdownBasicDemoCode.trim(),
      },
      {
        id: 'dropdown-trigger',
        title: '触发方式',
        description: '支持点击触发（triggerMode="click"）与悬停触发（triggerMode="hover"）两种展开方式。',
        catalogId: 'catalog-dropdown-trigger-modes-example',
        Demo: DropdownTriggerModeDemo,
        code: DropdownTriggerModeDemoCode.trim(),
      },
      {
        id: 'dropdown-placements',
        title: '弹出位置',
        description: '支持 bottom-start、bottom、bottom-end、top-start、top、top-end 六个常用上下弹出方位。',
        catalogId: 'catalog-dropdown-placement-example',
        Demo: DropdownPlacementsDemo,
        code: DropdownPlacementsDemoCode.trim(),
      },
      {
        id: 'dropdown-split',
        title: '组合按钮',
        description: '通过 DropdownSplit 组合主操作与右侧下拉菜单，并支持 DropdownRadioGroup 实现单选菜单项。',
        catalogId: 'catalog-dropdown-split-button-example',
        Demo: DropdownSplitAndRadioDemo,
        code: DropdownSplitAndRadioDemoCode.trim(),
      },
    ],
    props: [
      ['triggerMode', '"click" | "hover"', '"click"', '菜单展开方式：点击触发或悬停触发。'],
      ['open / defaultOpen', 'boolean', 'false', '受控或非受控展开状态。'],
      ['onOpenChange', '(open: boolean, details) => void', '—', '菜单打开或关闭时触发的回调。'],
      ['placement', 'DropdownPlacement', '"bottom-start"', '12 方向快捷定位，设置在 DropdownContent 上。'],
      ['DropdownItem tone', '"default" | "danger"', '"default"', '菜单项语义强调；破坏性操作使用 "danger"。'],
      ['DropdownItem icon / shortcut', 'ReactNode', '—', '菜单项前置图标与右侧等宽快捷键提示。'],
      ['DropdownSplit', '{ primary, onPrimaryClick, triggerLabel?, triggerIcon?, disabled? }', '—', '主按钮与下拉触发器拼接而成的组合按钮。'],
      ['DropdownRadioGroup / RadioItem', '{ value, onValueChange }', '—', '内置勾选指示器的单选菜单项组。'],
    ],
    guidance: [
      'Dropdown 适用于上下文操作命令收纳，表单字段取值选择请优先使用选择器组件。',
      '菜单展开后支持方向键移动高亮、Enter / Space 执行操作、Escape 关闭菜单。',
      '破坏性操作应通过 DropdownSeparator 与常规操作隔开，并标注 tone="danger"。',
    ],
  },

  menu: {
    icon: 'menu-line',
    label: '导航菜单',
    tag: '基础组件',
    summary: '用于应用顶部或侧边的主导航组件，支持多种激活视觉样式、分组、可折叠子菜单与收起态。',
    usage: ['在应用顶部或侧边提供主要导航入口。'],
    Preview: MenuHorizontalDemo,
    code: MenuHorizontalDemoCode.trim(),
    migration:
      '使用 Menu、Menu.Item、Menu.Group 与 Menu.Sub 替换手写顶栏和侧栏导航；路由跳转可传入 href 渲染原生链接，视图切换则省略 href 使用按钮语义。',
    examples: [
      {
        id: 'menu-horizontal',
        title: '顶部导航菜单',
        description: '极简顶部导航栏，展示品牌标识与主导航项选中状态。',
        catalogId: 'catalog-nav-menu-example',
        Demo: MenuHorizontalDemo,
        code: MenuHorizontalDemoCode.trim(),
        stage: 'block',
      },
      ...navigationExamples,
    ],
    props: [
      ['mode', '"horizontal" | "vertical"', '"horizontal"', '顶部水平导航或侧边纵向导航，自动切换方向键移动轴。'],
      ['variant', '"minimal" | "pill" | "line" | "subtle"', '"minimal"', '激活项视觉风格，默认 minimal 对齐 v33 极简顶栏规范。'],
      ['size', '"sm" | "md"', '"md"', '控制导航项高度与字号密度。'],
      ['value / defaultValue', 'string', '—', '受控或初始选中项标识。'],
      ['onValueChange', '(value: string) => void', '—', '点击启用导航项时触发的回调。'],
      ['collapsed', 'boolean', 'false', '纵向模式下收起为紧凑图标侧栏。'],
      ['brand / trailing', 'ReactNode', '—', '导航栏首尾扩展插槽（如品牌标识或工具按钮）。'],
    ],
    guidance: [
      'Menu 用于站点或模块级主导航（自动设置 aria-current="page"），局部操作菜单请使用 Dropdown。',
      '支持方向键、Home 与 End 在启用项间移动焦点；纵向模式下可在 Menu.Sub 上按 → / ← 展开或收起子菜单。',
      '收起态（collapsed）下请为每个 Menu.Item 传入 icon，组件会自动保留标题用于无障碍朗读与悬停提示。',
    ],
  },

  pagination: {
    icon: 'menu-line',
    label: '分页',
    tag: '基础组件',
    summary: '采用分页的形式分隔长列表，每次只加载一个页面。',
    Preview: PaginationBasicDemo,
    code: PaginationBasicDemoCode.trim(),
    migration:
      '将现有页码、总条数与每页条数状态接入 Pagination，通过 onChange(page, pageSize) 统一同步列表请求。',
    examples: [
      {
        id: 'pagination-basic',
        title: '基础分页',
        description: '圆形高亮当前页码并自动以省略号折叠超长页码区间，实时反馈当前所在页。',
        catalogId: 'catalog-pagination-example',
        Demo: PaginationBasicDemo,
        code: PaginationBasicDemoCode.trim(),
      },
      {
        id: 'pagination-page-size',
        title: '每页条数',
        description: '通过 showSizeChanger 集成 v33 胶囊下拉条数切换器，同时支持简洁模式（simple）与禁用态（disabled）。',
        catalogId: 'catalog-pagination-page-size-example',
        Demo: PaginationPageSizeDemo,
        code: PaginationPageSizeDemoCode.trim(),
      },
    ],
    props: [
      ['total', 'number', '必填', '数据总条数，用于计算总页数。'],
      ['page / defaultPage', 'number', '1', '受控或初始当前页码（从 1 开始）。'],
      ['pageSize / defaultPageSize', 'number', '10', '受控或初始每页条数。'],
      ['onChange', '(page: number, pageSize: number) => void', '—', '页码或每页条数变化时触发。'],
      ['siblingCount', 'number', '1', '当前页左右两侧相邻展示的页码数量。'],
      ['showSizeChanger', 'boolean', 'false', '在页码右侧显示胶囊 Dropdown 每页条数选择器。'],
      ['pageSizeOptions', 'number[]', '[10, 20, 50, 100]', '每页条数下拉选项列表。'],
      ['formatPageSize', '(size: number) => string', '`${size} / page`', '自定义每页条数选项文案格式。'],
      ['simple', 'boolean', 'false', '开启简洁模式，仅展示“当前页 / 总页数”与上下页按钮。'],
      ['size', '"sm" | "md"', '"md"', '分页按钮尺寸（24px 或 32px）。'],
      ['disabled', 'boolean', 'false', '禁用全部翻页按钮与条数选择器。'],
    ],
    guidance: [
      '切换每页条数时组件会自动重算页码，尽可能保持当前首条可见记录仍在视野内。',
      '处于首页或末页时，上一页与下一页按钮会自动禁用并更新 aria-disabled 状态。',
      '数据加载期间可设置 disabled 防止重复触发翻页请求。',
    ],
  },

  tabs: {
    icon: 'stack-line',
    label: '标签页',
    tag: '基础组件',
    summary: '多视图选项卡切换组件，支持六种视觉样式、四向位置、图标、滚动、动态增删与拖拽排序。',
    usage: ['将同级内容分组，并在同一内容区域中切换展示。'],
    Preview: TabsBasicDemo,
    code: TabsBasicDemoCode.trim(),
    migration:
      '使用 Tabs、TabsList、TabsTrigger、TabsIndicator 与 TabsPanel 替换自定义选项卡，保留受控 value / onValueChange、禁用项与 tablist 无障碍名称。',
    examples: [
      {
        id: 'tabs-basic',
        title: '基础用法',
        description: '默认线型（line）样式，支持平滑下划线指示器与单个页签禁用状态。',
        catalogId: 'catalog-tabs-basic',
        Demo: TabsBasicDemo,
        code: TabsBasicDemoCode.trim(),
        stage: 'block',
      },
      {
        id: 'tabs-icon',
        title: '带图标的页签',
        description: '通过 TabsTrigger 的 icon 插槽在文字前添加图标，提升分类辨识度。',
        catalogId: 'catalog-tabs-icons',
        Demo: TabsWithIconDemo,
        code: TabsWithIconDemoCode.trim(),
        stage: 'block',
      },
      {
        id: 'tabs-position',
        title: '位置',
        description: '支持顶部（top）、底部（bottom）、左侧（left）与右侧（right）四个方向灵活切换。',
        catalogId: 'catalog-tabs-position',
        Demo: TabsPositionDemo,
        code: TabsPositionDemoCode.trim(),
        stage: 'block',
      },
      {
        id: 'tabs-variants',
        title: '不同类型',
        description: '内置 line、text、rounded、capsule、sliding 与 card 六种视觉风格，满足不同层级导航需求。',
        catalogId: 'catalog-tabs-types',
        Demo: TabsVariantsDemo,
        code: TabsVariantsDemoCode.trim(),
        stage: 'block',
      },
      tabExamples.extra,
      {
        id: 'tabs-editable',
        title: '动态增减页签',
        description: '开启 editable 后支持通过 + 新增页签与 × 关闭页签，并自动衔接相邻激活项。',
        catalogId: 'catalog-tabs-editable',
        Demo: TabsEditableDemo,
        code: TabsEditableDemoCode.trim(),
        stage: 'block',
      },
      tabExamples.controlled,
      tabExamples.nested,
      {
        id: 'tabs-sizes',
        title: '不同尺寸',
        description: '提供 mini、small、large 三档尺寸，分别对应 12px、14px、16px 字号与留白节奏。',
        catalogId: 'catalog-tabs-sizes',
        Demo: TabsSizesDemo,
        code: TabsSizesDemoCode.trim(),
        stage: 'block',
      },
      tabExamples.custom,
      {
        id: 'tabs-draggable',
        title: '可拖拽页签',
        description: '开启 draggable 并监听 onReorder，支持鼠标拖拽及聚焦后按 Alt + 方向键重新排序。',
        catalogId: 'catalog-tabs-draggable',
        Demo: TabsDraggableDemo,
        code: TabsDraggableDemoCode.trim(),
        stage: 'block',
      },
      {
        id: 'tabs-scrollable',
        title: '滚动',
        description: '页签数量超出宽度时开启 scrollable，自动呈现左右翻页按钮与边缘模糊渐隐遮罩。',
        catalogId: 'catalog-tabs-scroll',
        Demo: TabsScrollableDemo,
        code: TabsScrollableDemoCode.trim(),
        stage: 'block',
      },
      tabExamples.offset,
    ],
    props: [
      ['variant', '"line" | "text" | "rounded" | "capsule" | "sliding" | "pill" | "card"', '"line"', '标签页视觉风格，自动透传给 TabsList、TabsTrigger 与 TabsIndicator。'],
      ['size', '"mini" | "small" | "large" | "sm" | "md"', '"md"', '控制页签字号（12 / 14 / 16px）与内边距。'],
      ['position', '"top" | "bottom" | "left" | "right"', '"top"', '标签栏所在方位，左右方向自动切换为纵向排列。'],
      ['value / defaultValue', 'string | number | null', '0', '受控或初始激活页签值。'],
      ['onValueChange', '(value, eventDetails) => void', '—', '激活页签变化时触发的回调。'],
      ['scrollable', 'boolean', 'false', '开启溢出滚动、左右翻页按钮与边缘模糊渐隐遮罩。'],
      ['editable / onAdd / onRemove', 'boolean / () => void / (value: string) => void', 'false', '开启动态新增（+）与删除（×）页签能力。'],
      ['draggable / onReorder', 'boolean / (from: number, to: number) => void', 'false', '开启鼠标拖拽与 Alt + 方向键重排顺序。'],
      ['sticky', 'boolean', 'false', '使标签栏在滚动容器顶部吸顶固定。'],
      ['TabsTrigger icon', 'ReactNode', '—', '渲染在页签标题前的装饰图标。'],
    ],
    guidance: [
      '当页签组上方没有明确可见标题时，请为 TabsList 传入 aria-label。',
      '支持方向键在同级页签间移动，Home / End 键快速跳至首个与最后一个可用页签。',
      '启用 draggable 时除鼠标拖动外，也可通过聚焦页签并按 Alt + 方向键完成无障碍排序。',
    ],
  },
};
