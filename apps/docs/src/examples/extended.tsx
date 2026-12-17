import type { ComponentDocs } from './types';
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
import { ControlledColor } from '../demos/controlled-color';
import ControlledColorCode from '../demos/controlled-color.tsx?raw';
import { PageInput } from '../demos/page-input';
import PageInputCode from '../demos/page-input.tsx?raw';
import { DockInput } from '../demos/dock-input';
import DockInputCode from '../demos/dock-input.tsx?raw';
import { CompactInput } from '../demos/compact-input';
import CompactInputCode from '../demos/compact-input.tsx?raw';
import { CanvasTools } from '../demos/canvas-tools';
import CanvasToolsCode from '../demos/canvas-tools.tsx?raw';
import { RecentProjects } from '../demos/recent-projects';
import RecentProjectsCode from '../demos/recent-projects.tsx?raw';
import { ProjectActions } from '../demos/project-actions';
import ProjectActionsCode from '../demos/project-actions.tsx?raw';
import { SlidingNavigation } from '../demos/sliding-navigation';
import SlidingNavigationCode from '../demos/sliding-navigation.tsx?raw';
import { ThinkingExample } from '../demos/thinking-example';
import ThinkingExampleCode from '../demos/thinking-example.tsx?raw';
import { TaskExample } from '../demos/task-example';
import TaskExampleCode from '../demos/task-example.tsx?raw';
import { SingleDate } from '../demos/date-picker';
import singleCode from '../demos/date-picker.tsx?raw';
import { DateRange } from '../demos/date-picker-range';
import rangeCode from '../demos/date-picker-range.tsx?raw';

export const extendedDocs: Record<string, ComponentDocs> = {
  cascader: {
    icon: 'arrow-down-s-line',
    label: '级联选择',
    summary: '可直接输入文字，也可在带下拉箭头的输入框中选择建议。',
    Preview: BasicField,
    code: BasicFieldCode.trim(),
    migration: '根据输入内容显示可选建议，支持搜索和清空。',
    examples: [
      { title: '基础面板', Demo: BasicField, code: BasicFieldCode.trim(), stage: 'block' },
      {
        title: '级联选择',
        description: '点击选项，或用上下方向键切换、按回车确认。',
        Demo: KeywordCascader,
        code: KeywordCascaderCode.trim(),
        stage: 'block',
      },
      {
        title: '带搜索按钮',
        description: '左侧搜索框始终显示。点击右侧放大镜展开搜索框，按 Esc 收起。',
        Demo: SearchCascader,
        code: SearchCascaderCode.trim(),
        stage: 'block',
      },
      {
        title: '可清空',
        description: '点击右侧清除按钮，清空输入并收起建议。',
        Demo: ClearCascader,
        code: ClearCascaderCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['mode', 'input | select | search | compact | clear', 'select', '输入框形式'],
      ['suggestions', '(text: string) => readonly string[]', '—', '生成候选项'],
      ['label', 'string', '必填', '输入框名称'],
      ['value / defaultValue', 'string', '空字符串', '受控值或初始值'],
      ['onValueChange', '(text: string) => void', '—', '输入或选择时触发'],
    ],
    guidance: ['方向键移动，Enter 选择，Esc 收起。'],
  },
  checkbox: {
    icon: 'stack-line',
    label: '多选框',
    summary: '可同时选择多种水果。点击方框或名称即可选中或取消选择。',
    Preview: FruitCheckboxes,
    code: FruitCheckboxesCode.trim(),
    migration: '在一组独立选项中选择一项或多项。',
    examples: [
      { title: '多选框组', Demo: FruitCheckboxes, code: FruitCheckboxesCode.trim(), stage: 'block' },
    ],
    props: [
      ['checked / defaultChecked', 'boolean', 'false', '受控或初始选中状态'],
      ['onChange', 'ChangeEventHandler<HTMLInputElement>', '—', '选中状态变化'],
      ['disabled', 'boolean', 'false', '禁用选项'],
    ],
    guidance: ['使用可见标签，按空格切换选中状态。'],
  },
  'date-picker': {
    icon: 'arrow-down-s-line',
    label: '日期选择框',
    summary: '从日历中选择单个日期或一段时间。支持切换年份、月份和快捷选择。',
    usage: ['选择预约日期，或指定报表的起止日期。', '用方向键移动焦点，按回车确认，按 Esc 收起日历。'],
    Preview: SingleDate,
    code: singleCode.trim(),
    migration: '使用 range 开启日期范围选择。',
    examples: [
      { title: '选择日期', Demo: SingleDate, code: singleCode.trim(), stage: 'block' },
      {
        title: '选择日期范围',
        description: '依次选择两个日期，也可以直接选取近 7 天、近 30 天或本月。',
        Demo: DateRange,
        code: rangeCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['range', 'boolean', 'false', '选择连续日期范围'],
      ['value / defaultValue', 'DatePickerValue | DateRangeValue', 'null', '受控值或初始值。单日用 YYYY-MM-DD，范围用 [开始日期, 结束日期]，未选的日期用 null'],
      ['defaultOpen', 'boolean', 'false', '默认展开日历'],
      ['disabled', 'boolean', 'false', '禁用日期选择'],
      ['className', 'string', '—', '外层容器样式'],
      ['onValueChange', '(start: string | null, end: string | null) => void', '—', '返回本地日期 YYYY-MM-DD，未选时为 null'],
    ],
    guidance: ['使用方向键移动日期，Enter 确认，Esc 收起。'],
  },
  'color-picker': {
    icon: 'eye-line',
    label: '颜色选择器',
    summary: '点击色块可展开或收起颜色选择器，拖动选色区调整饱和度与明度，或输入色值。点阵区域内的颜色与白色的对比度低于 4.5:1（按完全不透明计算）。',
    Preview: BasicColorPicker,
    code: BasicColorPickerCode.trim(),
    migration: '点击色块打开面板，调节颜色和透明度，或从色板中选择。',
    examples: [
      { title: '基础用法', Demo: BasicColorPicker, code: BasicColorPickerCode.trim(), stage: 'block' },
      { title: '受控颜色', Demo: ControlledColor, code: ControlledColorCode.trim(), stage: 'block' },
    ],
    props: [
      ['value / defaultValue', 'string', '#999999', '六位或八位 HEX 色值'],
      ['onValueChange', '(hex: string) => void', '—', '返回带 # 的色值'],
      ['label', 'string', '修改颜色', '触发按钮名称'],
      ['defaultOpen', 'boolean', 'false', '默认展开色板'],
      ['disabled', 'boolean', 'false', '禁用取色'],
    ],
    guidance: ['默认展示常用颜色，切换到「在此页面」后采集页面颜色。', '方向键调整饱和度与明度，Shift 加速，Esc 关闭面板。'],
  },
  input: {
    icon: 'font-size',
    label: '输入框',
    summary: '支持完整输入、悬浮展开与缩小三种状态。可编辑内容，缩小状态点击展开，按 Esc 收起。',
    Preview: PageInput,
    code: PageInputCode.trim(),
    migration: '在首页或浮动面板中输入设计需求，收起时保留草稿。',
    examples: [
      { title: '首页完整状态', Demo: PageInput, code: PageInputCode.trim(), stage: 'center' },
      { title: '悬浮展开状态', Demo: DockInput, code: DockInputCode.trim(), stage: 'center' },
      { title: '缩小状态', Demo: CompactInput, code: CompactInputCode.trim(), stage: 'center' },
    ],
    props: [
      ['mode', 'page | dock | compact', 'page', '展示形式'],
      ['onSend', '(message: string) => void', '—', '提交非空文本'],
      ['tools', 'ReactNode', '—', '附加工具'],
      ['footer', 'ReactNode', '—', '展开时在输入区域下方显示的内容'],
    ],
    guidance: ['Enter 提交，Shift + Enter 换行，Esc 收起浮动输入框。'],
  },
  'canvas-dock': {
    icon: 'apps-2-line',
    label: '画布工具栏',
    summary: '点击按钮切换画布工具，再次点击取消选中，按 Esc 清空选择。',
    Preview: CanvasTools,
    code: CanvasToolsCode.trim(),
    migration: '切换画布工具，再次点击取消选中。',
    examples: [
      { title: '工具切换 · 原始样式', Demo: CanvasTools, code: CanvasToolsCode.trim(), stage: 'center' },
    ],
    props: [
      ['tools', '{id, label, icon, divider?, disabled?}[]', '必填', '可选工具'],
      ['onValueChange', '(id: string | null) => void', '—', '选中或取消'],
    ],
    guidance: ['左右键切换，Home 和 End 跳转到首尾可用工具，跳过禁用项。Esc 清空。'],
  },
  'rail-recent-menu': {
    icon: 'menu-line',
    label: '操作菜单',
    summary: '提供重命名、创建副本、分享、导出和删除入口，删除需要再次确认。',
    Preview: ProjectActions,
    code: ProjectActionsCode.trim(),
    migration: '提供重命名、创建副本、分享、导出和删除入口，删除需要再次确认。',
    examples: [
      { title: '原始菜单样式', Demo: ProjectActions, code: ProjectActionsCode.trim(), stage: 'center' },
      { title: '最近项目操作', Demo: RecentProjects, code: RecentProjectsCode.trim(), stage: 'block' },
    ],
    props: [['onAction', '(action: string) => void', '必填', '将操作交给宿主处理']],
    guidance: ['用方向键浏览菜单，Esc 取消。'],
  },
  'tabs-sliding': {
    icon: 'stack-line',
    label: '滑动标签',
    summary: '选中背景在标签之间平滑移动，并随文字宽度调整。支持方向键、Home / End，以及减少动态效果设置。',
    Preview: SlidingNavigation,
    code: SlidingNavigationCode.trim(),
    migration: '选中背景随标签宽度平滑移动。',
    examples: [
      { title: '滑动标签 · 交互预览', Demo: SlidingNavigation, code: SlidingNavigationCode.trim(), stage: 'center' },
    ],
    props: [
      ['items', '{value, label, content}[]', '必填', '标签与面板'],
      ['label', 'string', '必填', '标签组名称'],
      ['defaultValue', 'string', '首项', '初始标签'],
    ],
    guidance: ['使用方向键或 Home、End 切换。'],
  },
  'thinking-status': {
    icon: 'robot-line',
    label: '思考中',
    summary: '动态圆点与文字闪烁呈现思考状态，内容在固定高度窗口内自动滚动。点击标题展开或收起，支持重置演示。',
    Preview: ThinkingExample,
    code: ThinkingExampleCode.trim(),
    migration: '显示正在更新的内容，可折叠查看。',
    examples: [
      {
        title: '思考中 · 原始浅色样式',
        Demo: ThinkingExample,
        code: ThinkingExampleCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['children', 'ReactNode', '必填', '思考内容'],
      ['defaultOpen', 'boolean', 'true', '默认展开'],
    ],
    guidance: ['使用 Enter 展开和收起。启用减少动态效果后停止自动滚动。'],
  },
  'task-progress': {
    icon: 'stack-line',
    label: '任务进度',
    summary: '展示执行计划、任务状态与操作明细。点击标题和各步骤展开或收起，保留进行中动效、文件记录和图片生成占位效果。',
    Preview: TaskExample,
    code: TaskExampleCode.trim(),
    migration: '查看执行计划、各步骤的状态和文件记录。',
    examples: [{ title: '任务进度 · 原始浅色样式', Demo: TaskExample, code: TaskExampleCode.trim(), stage: 'block' }],
    props: [
      ['steps', '{id, title, status, details}[]', '必填', '步骤及详情'],
      ['elapsed', 'string', '—', '已用时间'],
    ],
    guidance: ['点击标题或按 Enter 独立切换各步骤。'],
  },
};
