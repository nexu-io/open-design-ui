import type { ComponentDocs, ComponentExample } from './types';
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
import { CheckboxIndeterminate } from '../demos/checkbox-indeterminate';
import CheckboxIndeterminateCode from '../demos/checkbox-indeterminate.tsx?raw';
import { CheckboxVariants } from '../demos/checkbox-variants';
import CheckboxVariantsCode from '../demos/checkbox-variants.tsx?raw';
import { BasicColorPicker } from '../demos/basic-color-picker';
import BasicColorPickerCode from '../demos/basic-color-picker.tsx?raw';
import { ControlledColor } from '../demos/controlled-color';
import ControlledColorCode from '../demos/controlled-color.tsx?raw';
import { ColorPickerOpaqueDemo } from '../demos/color-picker-opaque-demo';
import ColorPickerOpaqueDemoCode from '../demos/color-picker-opaque-demo.tsx?raw';
import { BasicInput } from '../demos/basic-input';
import { InputStatus } from '../demos/input-status';
import BasicInputCode from '../demos/basic-input.tsx?raw';
import InputStatusCode from '../demos/input-status.tsx?raw';
import { InputAffixes } from '../demos/input-affixes';
import { InputWordCount } from '../demos/input-word-count';
import { InputAutoSizeTextarea } from '../demos/input-auto-size-textarea';
import InputAffixesCode from '../demos/input-affixes.tsx?raw';
import InputWordCountCode from '../demos/input-word-count.tsx?raw';
import InputAutoSizeTextareaCode from '../demos/input-auto-size-textarea.tsx?raw';
import { InputSizes } from '../demos/input-sizes';
import InputSizesCode from '../demos/input-sizes.tsx?raw';
import { PageInput } from '../demos/page-input';
import PageInputCode from '../demos/page-input.tsx?raw';
import { PlainPromptInput } from '../demos/plain-prompt-input';
import PlainPromptInputCode from '../demos/plain-prompt-input.tsx?raw';
import { DockInput } from '../demos/dock-input';
import DockInputCode from '../demos/dock-input.tsx?raw';
import { CompactInput } from '../demos/compact-input';
import CompactInputCode from '../demos/compact-input.tsx?raw';
import { ControlledForm } from '../demos/controlled-form';
import ControlledFormCode from '../demos/controlled-form.tsx?raw';
import { LoginForm } from '../demos/login-form';
import LoginFormCode from '../demos/login-form.tsx?raw';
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
import { BasicMentions } from '../demos/mentions';
import mentionsCode from '../demos/mentions.tsx?raw';
import * as numbers from '../demos/input-number';
import numberSource from '../demos/input-number.tsx?raw';

// Copy the imports, shared layout and only the selected example.
const [numberFieldSource, ...numberExamples] = numberSource.split('export function ');
function numberExample(id: string, title: string, name: keyof typeof numbers, description?: string): ComponentExample {
  const source = numberExamples.find(part => part.startsWith(name + '('));
  return {
    title,
    id,
    description,
    Demo: numbers[name],
    code: source ? numberFieldSource + 'export function ' + source.trim() : numberSource.trim(),
    stage: 'center',
  };
}

const basicNumbers = numberExample('basic', '基础用法', 'BasicNumbers', '输入 0 到 10 之间的整数，或使用上下方向键调节。');
const inputSize = ['size', 'mini | small | default | large', '继承表单或 default', '高度依次为 24、28、32、38px'] as const;
const inputStatus = ['status', 'default | warning | error', 'default', '常规、警告或错误状态'] as const;
const inputDisabled = ['disabled', 'boolean', 'false', '禁用输入和交互'] as const;
const inputValue = ['value / defaultValue', 'string', '空字符串', '受控值或初始值'] as const;
const inputChange = ['onValueChange', '(value: string) => void', '—', '输入内容变化时返回完整文本'] as const;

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
      {
        title: '选中颜色',
        description: '默认使用品牌色。设置 variant="white" 后，选中和半选都使用白底深色标记，未选中时保持原样。',
        Demo: CheckboxVariants,
        code: CheckboxVariantsCode.trim(),
        stage: 'block',
      },
      {
        title: '半选状态',
        description: '传入 indeterminate 展示部分选中横杠态，并同步原生 DOM indeterminate 与 aria-checked="mixed"。',
        Demo: CheckboxIndeterminate,
        code: CheckboxIndeterminateCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['checked / defaultChecked', 'boolean', 'false', '受控或初始选中状态'],
      ['variant', '"brand" | "white"', '"brand"', '选中和半选时的颜色'],
      ['indeterminate', 'boolean', 'false', '半选态，渲染横杠图标并设置 aria-checked="mixed"'],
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
    summary: '点击色块可展开或收起颜色选择器，拖动选色区调整饱和度与明度，或输入色值。点阵区域内的颜色与纯白色（#FFFFFF）的对比度低于 4.5:1（按完全不透明计算）。',
    Preview: BasicColorPicker,
    code: BasicColorPickerCode.trim(),
    migration: '点击色块打开面板，调节颜色和透明度，或从色板中选择。',
    examples: [
      { title: '基础用法', Demo: BasicColorPicker, code: BasicColorPickerCode.trim(), stage: 'block' },
      { title: '受控颜色', Demo: ControlledColor, code: ControlledColorCode.trim(), stage: 'block' },
      {
        title: '纯色模式、提交回调与自定义触发器',
        description: '开启 opaque 隐藏透明度通道，关闭预设色板，并用 onPreview / onCommit / onCancel 区分实时预览与落定提交。',
        Demo: ColorPickerOpaqueDemo,
        code: ColorPickerOpaqueDemoCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['value / defaultValue', 'string', '#999999', '三位、六位或八位 HEX 色值'],
      ['onValueChange', '(hex: string) => void', '—', '每次颜色变化（预览与提交）均触发，返回带 # 的色值'],
      ['onPreview / onCommit / onCancel', '(hex: string) => void / (prev: string) => void', '—', '拖拽实时预览、松手/回车/色板点击提交、Esc 或指针取消回调'],
      ['opaque', 'boolean', 'false', '仅选择不透明颜色，隐藏透明度滑块与数值框，输出 6 位 HEX'],
      ['showSwatches / swatches', 'boolean / readonly string[]', 'true / 36 预设色', '控制预设色板显隐或传入自定义色板'],
      ['trigger', 'ReactElement', '默认色块按钮', '自定义弹出触发元素，通过 Base UI render 组合'],
      ['open / defaultOpen / onOpenChange', 'boolean / (open: boolean) => void', 'false', '受控或非受控面板展开状态'],
      ['labels', 'ColorPickerLabels', '默认中文文案', '覆盖触发器、色域、滑块、通道与色板的全部无障碍文案'],
      ['label', 'string', '修改颜色', '默认触发按钮名称'],
      ['side / align / sideOffset / modal', 'Popover 定位属性', 'right / start / 8 / false', '控制色板浮层的弹出方向、间距与模态拦截'],
      ['disabled', 'boolean', 'false', '禁用取色'],
    ],
    guidance: ['从常用颜色中选择，或切换 Hex、RGB、HSL 格式编辑色值。', '方向键调整饱和度与明度，Shift 加速，Esc 关闭面板。'],
  },
  mentions: {
    icon: 'font-size',
    label: '提及',
    summary: '在文本中输入 @ 提及成员或团队，也可以用带头像的单人输入框选择一位成员。',
    Preview: BasicMentions,
    code: mentionsCode.trim(),
    migration: '使用 Mentions 在光标处插入提及。',
    examples: [
      { title: '基础用法', id: 'mentions-basic', Demo: BasicMentions, code: mentionsCode.trim(), stage: 'center' },
    ],
    props: [
      ['options', 'readonly string[]', '必填', '不含 @ 前缀的成员或团队名称，名称需唯一'],
      ['mode', 'inline | single', 'inline', '在光标处插入提及，或选择单人并随内容调整宽度'],
      inputValue,
      inputChange,
      ['renderOption', '(name: string) => ReactNode', '—', '自定义每一行候选内容，可加入头像'],
      ['renderPrefix', '(name?: string) => ReactNode', '—', '自定义输入框前缀，单人模式选中时可获取名称'],
      inputSize,
      inputStatus,
      inputDisabled,
    ],
    guidance: ['输入 @ 后继续输入名称可过滤候选项。上下方向键切换，回车确认，Esc 收起并保留草稿。'],
  },
  'input-number': {
    icon: 'font-size',
    label: '数字输入框',
    summary: '通过键盘或按钮调节数值，支持范围限制、精度设置和金额格式化。',
    Preview: numbers.BasicNumbers,
    code: basicNumbers.code,
    migration: '使用 InputNumber 管理数值范围、精度与步长。',
    examples: [
      basicNumbers,
      numberExample('buttons', '按钮模式', 'ButtonNumbers'),
      numberExample('sizes', '输入框尺寸', 'NumberSizes'),
      numberExample('precision', '精度和步长', 'NumberPrecision', '两个输入框的步长分别为 0.1 和 0.01，精度随步长自动调整。'),
      numberExample('format', '格式化展示值', 'FormattedNumbers', '左侧输入时实时添加千分位分隔符，右侧在失去焦点后格式化。'),
      numberExample('affixes', '前缀及后缀', 'NumberAffixes'),
      numberExample('compact', '无步进器紧凑模式', 'CompactNumbers', '设置 controls={false} 隐藏步进按钮列，配合 onValueCommitted 在失焦或方向键步进后提交数值。'),
    ],
    props: [
      ['mode', 'stepper | buttons', 'stepper', '右侧上下箭头，或左右减号与加号'],
      ['controls', 'boolean', 'true', '是否显示加减步进按钮；设为 false 时收紧内边距以适配紧凑属性面板'],
      ['value / defaultValue', 'number | null', 'null', '受控值或初始值，null 表示空值'],
      ['onValueChange', '(value: number | null) => void', '—', '输入或调节时返回数值，清空时返回 null'],
      ['onValueCommitted', '(value: number | null, details) => void', '—', '失焦、方向键、清空或步进确认后触发的提交回调'],
      ['locale', 'Intl.LocalesArgument', '运行时默认区域', '数字格式化与解析区域，默认跟随运行环境'],
      ['min / max', 'number', '—', '允许的最小值和最大值'],
      ['step', 'number', '1', '每次调节的增量'],
      ['precision', 'number', '0', '最大小数位数，至少保留步长所需的精度'],
      ['grouping', 'live | blur', '不分组', '输入时或失焦后显示千分位分隔符'],
      ['prefix / suffix', 'ReactNode', '—', '数值前后的货币符号或单位'],
      ['separateControls', 'boolean', 'false', '在步进按钮和编辑区域之间显示分隔线'],
      ['labels', '{ increase?: string; decrease?: string }', '增加 / 减少', '自定义步进按钮无障碍标签'],
      inputSize,
      inputStatus,
      inputDisabled,
    ],
    guidance: ['上下方向键按步长调节数值。货币符号、单位和分隔符只影响显示，提交时保留数值。'],
  },
  input: {
    icon: 'font-size',
    label: '输入框',
    summary: '输入单行文本，支持四档尺寸、校验状态、前后缀、组合区和字数统计。',
    Preview: BasicInput,
    code: BasicInputCode.trim(),
    migration: '单行文本使用 Input，输入提示词和发送消息使用 PromptInput。',
    examples: [
      { title: '基础用法', Demo: BasicInput, code: BasicInputCode.trim() },
      { title: '输入框状态', Demo: InputStatus, code: InputStatusCode.trim() },
      { title: '输入框尺寸', Demo: InputSizes, code: InputSizesCode.trim() },
      { title: '前后缀', Demo: InputAffixes, code: InputAffixesCode.trim() },
      {
        title: '字数统计',
        description: '第一个输入框最多输入 10 字，第二个允许超过 10 字并标红提示。固定高度的文本域在下方显示字数，最多输入 50 字。',
        Demo: InputWordCount,
        code: InputWordCountCode.trim(),
      },
      {
        id: 'auto-size-textarea',
        title: '适应文本高度文本域',
        description: '文本域随内容增减自动调整高度，也可拖动右下角手动调节。第一个自由增高，第二个限制在 2 到 6 行之间。',
        Demo: InputAutoSizeTextarea,
        code: InputAutoSizeTextareaCode.trim(),
      },
    ],
    props: [
      inputValue,
      inputChange,
      inputSize,
      inputStatus,
      inputDisabled,
      ['prefix / suffix', 'ReactNode', '—', '输入区域内的图标或文字'],
      ['addonBefore / addonAfter', 'ReactNode', '—', '带分隔线的前后组合区，可放置区号或按钮'],
      ['showCount', 'boolean', 'false', '显示当前长度，设置 maxLength 后同时显示上限'],
      ['maxLength', 'number', '—', '允许输入的最大长度'],
      ['allowOverflow', 'boolean', 'false', '允许超限并显示错误。需要拦截提交时请配合 FormItem.validate'],
      ['className / inputClassName', 'string', '—', '分别应用于外层容器和原生输入框'],
      ['ref', 'Ref<HTMLInputElement>', '—', '指向原生输入框，可用于聚焦或选中文本'],
    ],
    guidance: [
      '用 FormItem 的 label 或 aria-label 标明字段用途。支持原生输入属性和 onChange 事件。',
      '固定高度和自适应高度的多行示例均使用原生 textarea。编辑提示词并发送消息请使用 PromptInput。',
    ],
  },
  'prompt-input': {
    icon: 'font-size',
    label: '提示词输入框',
    tag: '基础组件',
    summary: '支持首页完整、纯输入框、悬浮展开和缩小状态。不传 footer 时自动去掉外层灰底，点击缩小的输入框可展开，按 Esc 收起。',
    Preview: PageInput,
    code: PageInputCode.trim(),
    migration: '在首页或浮动面板中输入设计需求，收起时保留草稿。',
    examples: [
      { title: '首页完整状态', Demo: PageInput, code: PageInputCode.trim(), stage: 'center' },
      { title: '纯输入框状态', Demo: PlainPromptInput, code: PlainPromptInputCode.trim(), stage: 'center' },
      { title: '悬浮展开状态', Demo: DockInput, code: DockInputCode.trim(), stage: 'center' },
      { title: '缩小状态', Demo: CompactInput, code: CompactInputCode.trim(), stage: 'center' },
    ],
    props: [
      ['mode', 'page | dock | compact', 'page', '展示形式'],
      ['onSend', '(message: string) => void', '—', '提交非空文本'],
      ['tools', 'ReactNode', '—', '附加工具'],
      ['footer', 'ReactNode', '—', '展开时在输入区域下方显示的内容；省略时不显示外层灰底'],
    ],
    guidance: ['Enter 提交，Shift + Enter 换行，Esc 收起浮动输入框。'],
  },
  form: {
    icon: 'file-copy-line',
    label: '表单',
    summary: '通过登录和受控表单示例体验字段校验、尺寸切换和状态管理。输入内容和图片仅在本地处理。',
    Preview: LoginForm,
    code: LoginFormCode.trim(),
    migration: '用 FormItem 将标签、输入控件、说明和校验结果关联起来。',
    examples: [
      { title: '基础用法', id: 'form', Demo: LoginForm, code: LoginFormCode.trim() },
      { title: '受控表单', id: 'form-controlled', Demo: ControlledForm, code: ControlledFormCode.trim() },
    ],
    props: [
      ['layout', 'vertical | horizontal', 'vertical', '标签显示在上方或左侧，窄屏时自动上下排列'],
      ['labelWidth', 'number | string', '144', '横向布局的标签列宽，数字以 px 为单位'],
      ['size', 'mini | small | default | large', 'default', '为 Input、InputNumber 和 Mentions 设置默认尺寸'],
      ['validationMode', 'onSubmit | onBlur | onChange', 'onSubmit', '首次触发校验的时机'],
      ['onFormSubmit', '(values, details) => void', '—', '同步校验通过后接收字段值并阻止页面跳转'],
      ['errors', 'Record<string, string | string[]>', '—', '按字段名提供外部校验错误'],
      ['FormItem.name', 'string', '—', '提交和校验时使用的字段名'],
      ['FormItem.label / description', 'ReactNode', '—', '字段标签及辅助说明'],
      ['FormItem.required', 'boolean', 'false', '显示必填标记，并将必填约束传给输入组件'],
      ['FormItem.validate', '(value, values) => string | string[] | null | Promise', '—', '通过时返回 null，失败时返回错误提示。异步结果用于更新提示'],
      ['FormItem.error', 'ReactNode', '—', '立即显示受控错误信息'],
      ['FormItem.errorMessage', 'ReactNode', '—', '替换默认的校验失败提示'],
    ],
    guidance: ['每个字段使用独立的 FormItem 和唯一的 name。控件单独设置的 size 优先于表单尺寸。', '受控字段可通过 value 和 onValueChange 保存内容，在 onReset 中恢复初始值。', '提交时只等待同步校验。如需先查询远端结果，请在 onFormSubmit 中等待检查完成后再保存。'],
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
