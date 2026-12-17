import registry from 'open-design-ui/registry.json';

// Documentation links stay out of the package registry and its public exports.
// Reference categories follow https://ant.design/components/menu-cn/.
export interface CatalogEntry {
  id: string;
  name: string;
  label: string;
  reference?: boolean;
  exampleOnly?: boolean;
  deprecated?: boolean;
}

interface CatalogGroup {
  title: string;
  items: readonly CatalogEntry[];
}

export const CATALOG_GROUPS: readonly CatalogGroup[] = [
  {
    title: '通用',
    items: [
      { id: 'button', name: 'Button', label: '按钮' },
      { id: 'icons', name: 'Icon', label: '图标' },
      { id: 'typography', name: 'Typography', label: '排版' },
      { id: 'blur', name: 'Blur', label: '模糊效果' },
    ],
  },
  {
    title: '布局',
    items: [
      { id: 'divider', name: 'Divider', label: '分割线' },
      { id: 'flex', name: 'Flex', label: '弹性布局' },
      { id: 'grid', name: 'Grid', label: '栅格' },
      { id: 'layout', name: 'Layout', label: '布局' },
      { id: 'masonry', name: 'Masonry', label: '瀑布流' },
      { id: 'space', name: 'Space', label: '间距' },
      { id: 'splitter', name: 'Splitter', label: '分隔面板' },
    ],
  },
  {
    title: '导航',
    items: [
      { id: 'breadcrumb', name: 'Breadcrumb', label: '面包屑' },
      { id: 'dropdown', name: 'Dropdown', label: '下拉菜单' },
      { id: 'menu', name: 'Menu', label: '菜单' },
      { id: 'pagination', name: 'Pagination', label: '分页' },
      { id: 'tabs', name: 'Tabs', label: '标签页' },
    ],
  },
  {
    title: '数据录入',
    items: [
      { id: 'cascader', name: 'Cascader', label: '级联选择' },
      { id: 'checkbox', name: 'Checkbox', label: '多选框' },
      { id: 'color-picker', name: 'ColorPicker', label: '颜色选择器' },
      { id: 'date-picker', name: 'DatePicker', label: '日期选择框' },
      { id: 'input', name: 'Input', label: '输入框', exampleOnly: true },
      { id: 'prompt-input', name: 'Prompt Input', label: '提示词输入框' },
      { id: 'form', name: 'Form', label: '表单', exampleOnly: true },
      { id: 'input-number', name: 'InputNumber', label: '数字输入框', exampleOnly: true },
      { id: 'mentions', name: 'Mentions', label: '提及', exampleOnly: true },
      { id: 'radio', name: 'Radio', label: '单选框', reference: true },
      { id: 'rate', name: 'Rate', label: '评分', reference: true },
      { id: 'select', name: 'Select', label: '选择器', reference: true },
      { id: 'slider', name: 'Slider', label: '滑动输入条' },
      { id: 'switch', name: 'Switch', label: '开关', reference: true },
      { id: 'time-picker', name: 'TimePicker', label: '时间选择框', reference: true },
      { id: 'transfer', name: 'Transfer', label: '穿梭框', reference: true },
      { id: 'tree-select', name: 'TreeSelect', label: '树选择', reference: true },
      { id: 'upload', name: 'Upload', label: '上传', reference: true },
    ],
  },
  {
    title: '数据展示',
    items: [
      { id: 'avatar', name: 'Avatar', label: '头像' },
      { id: 'badge', name: 'Badge', label: '徽标数' },
      { id: 'calendar', name: 'Calendar', label: '日历', reference: true },
      { id: 'card', name: 'Card', label: '卡片', reference: true },
      { id: 'carousel', name: 'Carousel', label: '走马灯', reference: true },
      { id: 'collapse', name: 'Collapse', label: '折叠面板', reference: true },
      { id: 'descriptions', name: 'Descriptions', label: '描述列表', reference: true },
      { id: 'empty', name: 'Empty', label: '空状态', reference: true },
      { id: 'image', name: 'Image', label: '图片', reference: true },
      { id: 'list', name: 'List', label: '列表', reference: true, deprecated: true },
      { id: 'listy', name: 'Listy', label: '虚拟列表', reference: true },
      { id: 'popover', name: 'Popover', label: '气泡卡片' },
      { id: 'qr-code', name: 'QRCode', label: '二维码', reference: true },
      { id: 'segmented', name: 'Segmented', label: '分段控制器', reference: true },
      { id: 'statistic', name: 'Statistic', label: '统计数值', reference: true },
      { id: 'table', name: 'Table', label: '表格', reference: true },
      { id: 'tag', name: 'Tag', label: '标签', reference: true },
      { id: 'timeline', name: 'Timeline', label: '时间轴', reference: true },
      { id: 'tooltip', name: 'Tooltip', label: '文字提示', reference: true },
      { id: 'tour', name: 'Tour', label: '漫游式引导', reference: true },
      { id: 'tree', name: 'Tree', label: '树形控件', reference: true },
    ],
  },
  {
    title: '反馈',
    items: [
      { id: 'alert', name: 'Alert', label: '警告提示' },
      { id: 'drawer', name: 'Drawer', label: '抽屉', reference: true },
      { id: 'message', name: 'Message', label: '全局提示', reference: true },
      { id: 'modal', name: 'Modal', label: '对话框', reference: true },
      { id: 'notification', name: 'Notification', label: '通知提醒框', reference: true },
      { id: 'popconfirm', name: 'Popconfirm', label: '气泡确认框', reference: true },
      { id: 'progress', name: 'Progress', label: '进度条', reference: true },
      { id: 'result', name: 'Result', label: '结果', reference: true },
      { id: 'skeleton', name: 'Skeleton', label: '骨架屏', reference: true },
      { id: 'spin', name: 'Spin', label: '加载中', reference: true },
      { id: 'watermark', name: 'Watermark', label: '水印', reference: true },
    ],
  },
  {
    title: '其他',
    items: [
      { id: 'affix', name: 'Affix', label: '固钉', reference: true },
      { id: 'app', name: 'App', label: '包裹组件', reference: true },
      { id: 'border-beam', name: 'BorderBeam', label: '边框流光', reference: true },
      { id: 'config-provider', name: 'ConfigProvider', label: '全局化配置', reference: true },
      { id: '_util', name: 'Util', label: '工具类', reference: true },
    ],
  },
  {
    title: 'OpenDesign',
    items: [
      { id: 'dark-mode', name: 'DarkMode', label: '深色模式' },
      { id: 'canvas-dock', name: 'CanvasDock', label: '画布工具栏' },
      { id: 'rail-recent-menu', name: 'RailRecentMenu', label: '操作菜单' },
      { id: 'thinking-status', name: 'ThinkingStatus', label: '思考中' },
      { id: 'tabs-sliding', name: 'TabsSliding', label: '滑动标签' },
      { id: 'task-progress', name: 'TaskProgress', label: '任务进度' },
      { id: 'bend-slider', name: 'BendSlider', label: '弹性滑块' },
    ],
  },
];

export const catalogEntries = CATALOG_GROUPS.flatMap((group) => group.items);
export const references = catalogEntries.filter((entry) => entry.reference);
const mentionsIndex = catalogEntries.findIndex((entry) => entry.id === 'mentions');
export const brandEntries = new Set(catalogEntries.slice(mentionsIndex + 1).map((entry) => entry.id));

// The published Input is the prompt editor. Plain text fields are standalone recipes.
export const previewPages = [
  ...registry.items.map((item) => ({
    id: item.name === 'input' ? 'prompt-input' : item.name,
    title: item.name === 'input' ? 'Prompt Input' : item.title,
    item,
  })),
  ...catalogEntries.filter((entry) => entry.exampleOnly).map((entry) => ({
    id: entry.id,
    title: entry.name,
    item: undefined,
  })),
];
