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
import { BasicRadio } from '../demos/basic-radio';
import BasicRadioCode from '../demos/basic-radio.tsx?raw';
import { BasicSwitch } from '../demos/basic-switch';
import BasicSwitchCode from '../demos/basic-switch.tsx?raw';
import { SwitchContent } from '../demos/switch-content';
import SwitchContentCode from '../demos/switch-content.tsx?raw';
import { SwitchSize } from '../demos/switch-size';
import SwitchSizeCode from '../demos/switch-size.tsx?raw';
import { BasicRate } from '../demos/basic-rate';
import BasicRateCode from '../demos/basic-rate.tsx?raw';
import { BasicSelect } from '../demos/basic-select';
import BasicSelectCode from '../demos/basic-select.tsx?raw';
import { SelectBasicDemo } from '../demos/select-basic-demo';
import SelectBasicDemoCode from '../demos/select-basic-demo.tsx?raw';
import { SelectSizesDemo } from '../demos/select-sizes-demo';
import SelectSizesDemoCode from '../demos/select-sizes-demo.tsx?raw';
import { UploadDraggerDemo } from '../demos/upload-dragger-demo';
import UploadDraggerDemoCode from '../demos/upload-dragger-demo.tsx?raw';
import { UploadBasicDemo } from '../demos/upload-basic-demo';
import UploadBasicDemoCode from '../demos/upload-basic-demo.tsx?raw';
import { LikeRate } from '../demos/like-rate';
import LikeRateCode from '../demos/like-rate.tsx?raw';
import { RateSizes } from '../demos/rate-sizes';
import RateSizesCode from '../demos/rate-sizes.tsx?raw';
import { CheckboxIndeterminate } from '../demos/checkbox-indeterminate';
import CheckboxIndeterminateCode from '../demos/checkbox-indeterminate.tsx?raw';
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
import { BasicTimePicker } from '../demos/time-picker-basic';
import BasicTimePickerCode from '../demos/time-picker-basic.tsx?raw';
import { TimePickerSizes } from '../demos/time-picker-sizes';
import TimePickerSizesCode from '../demos/time-picker-sizes.tsx?raw';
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
        title: '半选状态',
        description: '传入 indeterminate 展示部分选中横杠态，并同步原生 DOM indeterminate 与 aria-checked="mixed"。',
        Demo: CheckboxIndeterminate,
        code: CheckboxIndeterminateCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['checked / defaultChecked', 'boolean', 'false', '受控或初始选中状态'],
      ['indeterminate', 'boolean', 'false', '半选态，渲染横杠图标并设置 aria-checked="mixed"'],
      ['onChange', 'ChangeEventHandler<HTMLInputElement>', '—', '选中状态变化'],
      ['disabled', 'boolean', 'false', '禁用选项'],
    ],
    guidance: ['使用可见标签，按空格切换选中状态。'],
  },
  radio: {
    icon: 'stack-line',
    label: '单选框',
    summary: '在一组互斥选项中进行单选。点击圆点或文字即可选中。',
    Preview: BasicRadio,
    code: BasicRadioCode.trim(),
    migration: '在一组互斥选项中选择一项，同一组选项共享相同的 name 属性。',
    examples: [
      {
        id: 'radio-basic',
        title: '基本',
        description: '最简单的用法。',
        Demo: BasicRadio,
        code: BasicRadioCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['checked / defaultChecked', 'boolean', 'false', '受控或初始选中状态'],
      ['name', 'string', '—', '单选分组名称，相同 name 的单选框互斥'],
      ['value', 'string', '—', '单选框提交的值'],
      ['onChange', 'ChangeEventHandler<HTMLInputElement>', '—', '选中状态变化'],
      ['disabled', 'boolean', 'false', '禁用选项'],
    ],
    guidance: ['使用可见标签，同一组互斥选项共享相同的 name 属性，按空格或方向键切换选中状态。'],
  },
  switch: {
    icon: 'stack-line',
    label: '开关',
    summary: '切换单个设置的开启与关闭状态，点击后立即生效。',
    Preview: BasicSwitch,
    code: BasicSwitchCode.trim(),
    migration: '使用 Switch 切换单个设置的开关状态；需要随表单一起提交的多选项使用 Checkbox。',
    examples: [
      {
        id: 'switch-basic',
        title: '基本',
        description: '最简单的用法。',
        Demo: BasicSwitch,
        code: BasicSwitchCode.trim(),
        stage: 'block',
      },
      {
        id: 'switch-content',
        title: '文字和图标',
        description: '带有文字和图标。',
        Demo: SwitchContent,
        code: SwitchContentCode.trim(),
        stage: 'block',
      },
      {
        id: 'switch-size',
        title: '大小',
        description: '默认高度 24px；size="lg" 为大号，高度 28px。',
        Demo: SwitchSize,
        code: SwitchSizeCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['checked / defaultChecked', 'boolean', 'false', '受控或初始开关状态'],
      ['onChange', 'ChangeEventHandler<HTMLInputElement>', '—', '开关状态变化，通过 event.target.checked 读取'],
      ['disabled', 'boolean', 'false', '禁用开关'],
      ['size', '"md" | "lg"', '"md"', '开关尺寸：md 高 24px，lg 高 28px'],
      ['checkedChildren', 'ReactNode', '—', '打开时显示在开关内的文字或图标，仅作装饰'],
      ['uncheckedChildren', 'ReactNode', '—', '关闭时显示在开关内的文字或图标，仅作装饰'],
      ['children', 'ReactNode', '—', '开关右侧的可见标签，点击标签同样可以切换'],
      ['aria-label', 'string', '—', '没有可见标签时提供的无障碍名称'],
    ],
    guidance: ['提供可见标签或 aria-label，按空格切换开关状态。'],
  },
  rate: {
    icon: 'star-line',
    label: '评分',
    summary: '对事物进行快捷星级评分或只读展示。悬停预览星级，点击选择，再次点击已选星级可清空。',
    Preview: BasicRate,
    code: BasicRateCode.trim(),
    migration: '使用 Rate 收集用户星级评分，支持半星、清空、禁用展示和自定义字符。',
    examples: [
      {
        id: 'rate-basic',
        title: '基本',
        description: '最简单的用法。',
        Demo: BasicRate,
        code: BasicRateCode.trim(),
        stage: 'block',
      },
      {
        id: 'rate-like',
        title: '点赞按钮',
        description: '使用图标库中的点赞图标替换默认星标，点击切换点赞与取消状态。',
        Demo: LikeRate,
        code: LikeRateCode.trim(),
        stage: 'block',
      },
      {
        id: 'rate-sizes',
        title: '尺寸',
        description: '三种尺寸，分别为 32px（lg）、24px（md）、16px（sm）。',
        Demo: RateSizes,
        code: RateSizesCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['value / defaultValue', 'number', '0', '受控值或初始分值'],
      ['count', 'number', '5', 'star 总数'],
      ['allowHalf', 'boolean', 'false', '是否允许半选'],
      ['allowClear', 'boolean', 'true', '再次点击当前星级时是否清除评分'],
      ['disabled', 'boolean', 'false', '只读，无法进行交互'],
      ['size', 'sm | md | lg', 'md', '星标尺寸（16 / 24 / 32px）'],
      ['character', 'ReactNode', '—', '自定义星标字符或图标'],
      ['tooltips', 'readonly string[]', '—', '自定义每项的提示文案'],
      ['onChange', '(value: number) => void', '—', '选择分值时的回调'],
      ['onHoverChange', '(value: number) => void', '—', '鼠标经过时数值变化的回调'],
    ],
    guidance: ['使用左右或上下方向键调节分值，Home / End 快速跳至最低或最高分，再次点击当前星级可清空。'],
  },
  select: {
    icon: 'arrow-down-s-line',
    label: '选择器',
    summary: '支持基础单选、禁用、加载中、可清除以及多选标签与自定义下拉选项渲染。点击输入框展开列表，按方向键选择，按 Esc 关闭。',
    Preview: SelectBasicDemo,
    code: SelectBasicDemoCode.trim(),
    migration: '使用 Select 替代原生下拉或多选控件，支持 loading、allowClear、disabled，以及 mode="multiple" 与 optionRender 定制。',
    examples: [
      {
        id: 'select-basic',
        title: '基本使用',
        description: '基本使用，包含默认选择、禁用、加载中与可清除状态。',
        Demo: SelectBasicDemo,
        code: SelectBasicDemoCode.trim(),
        stage: 'block',
      },
      {
        id: 'select-custom-option',
        title: '自定义下拉选项',
        description: '使用 optionRender 自定义下拉列表展示内容，选中后在输入框内以简洁标签回填，并支持输入搜索与移除标签。',
        Demo: BasicSelect,
        code: BasicSelectCode.trim(),
        stage: 'block',
      },
      {
        id: 'select-sizes',
        title: '不同尺寸',
        description: '提供 mini（24px）、small（28px）、default（32px）与 large（38px，默认）四种尺寸，单选与多选标签自动适配对应高度。',
        Demo: SelectSizesDemo,
        code: SelectSizesDemoCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['mode', '"single" | "multiple"', '"single"', '单选或多选标签模式'],
      ['size', '"mini" | "small" | "default" | "large"', '"large"', '选择器高度，依次为 24、28、32、38px'],
      ['options', 'readonly SelectOption[]', '必填', '可选项列表（包含 value、label、disabled 及自定义字段）'],
      ['value / defaultValue', 'string | string[]', '—', '受控值或初始选中值'],
      ['onChange', '(value: string | string[]) => void', '—', '选中值变化时触发'],
      ['optionRender', '(option: SelectOption) => ReactNode', '—', '自定义下拉列表中的选项内容'],
      ['tagRender', '(props) => ReactNode', '—', '自定义多选模式下的标签渲染'],
      ['showSearch', 'boolean', '多选默认 true / 单选 false', '是否开启输入搜索过滤'],
      ['filterOption', 'boolean | ((input, option) => boolean)', 'true', '自定义搜索过滤逻辑，false 关闭内置过滤'],
      ['allowClear', 'boolean', 'false', '是否显示清除按钮'],
      ['loading', 'boolean', 'false', '加载中状态'],
      ['open / defaultOpen', 'boolean', 'false', '受控或初始下拉展开状态'],
      ['disabled', 'boolean', 'false', '禁用选择器与标签操作'],
    ],
    guidance: ['输入框支持上下方向键高亮、Enter 选中或取消选中、Backspace 删除末尾标签、Esc 收起下拉面板。'],
  },
  upload: {
    icon: 'upload-2-line',
    label: '上传',
    summary: '支持拖拽上传区域、经典点击上传按钮以及加号触发上传，附带圆角进度卡片列表与移除操作。',
    Preview: UploadDraggerDemo,
    code: UploadDraggerDemoCode.trim(),
    migration: '使用 Upload 替代原生 file input，按场景选择 dragger、button 或 plus 触发形式，并通过 customRequest 接入真实上传接口。',
    examples: [
      {
        id: 'upload-dragger',
        title: '拖拽上传',
        description: '把文件拖入虚线区域或点击 browse 弹出文件选择框，下方展示上传进度卡片与百分比。',
        Demo: UploadDraggerDemo,
        code: UploadDraggerDemoCode.trim(),
        stage: 'block',
      },
      {
        id: 'upload-basic',
        title: '点击上传',
        description: '经典按钮、圆形加号按钮与虚线加号卡片三种触发形式，点击后直接弹出文件选择框并添加至文件列表。',
        Demo: UploadBasicDemo,
        code: UploadBasicDemoCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['variant', '"button" | "dragger" | "plus"', '"button"', '触发形态：经典按钮、拖拽区域或加号触发器'],
      ['plusShape', '"circle" | "card"', '"circle"', 'variant="plus" 时展示圆形加号按钮或虚线加号卡片'],
      ['accept', 'string', '—', '接受上传的文件类型，透传至原生 input[type="file"]'],
      ['multiple', 'boolean', 'false', '是否支持一次选择或拖入多个文件'],
      ['maxSize', 'number', '—', '单文件大小上限（字节），超出时标记为错误状态'],
      ['maxCount', 'number', '—', '文件列表保留的最大文件数'],
      ['fileList / defaultFileList', 'readonly UploadFile[]', '[]', '受控或初始上传文件列表'],
      ['onFileListChange', '(files: UploadFile[]) => void', '—', '文件列表新增、进度更新或移除时触发'],
      ['onSelectFiles', '(files: File[]) => void', '—', '选择或拖入文件后立即回调原始 File 数组'],
      ['onRemove', '(file: UploadFile) => void', '—', '点击移除单个文件项时触发'],
      ['customRequest', '(options: UploadRequestOptions) => void', '—', '接管实际上传请求，通过 onProgress / onSuccess / onError 更新状态'],
      ['showFileList', 'boolean', 'true', '是否在触发器下方展示上传进度列表'],
      ['title / hint', 'ReactNode', '—', '拖拽上传区的主标题与辅助提示文案'],
      ['disabled', 'boolean', 'false', '禁用文件选择、拖拽与移除操作'],
    ],
    guidance: [
      '所有触发器均使用原生 button 元素，支持键盘 Tab 聚焦及 Enter / Space 打开文件选择框。',
      '生产环境请传入 customRequest 与服务端交互，并在前端同时配置 accept 与 maxSize 做前置校验。',
    ],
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
  'time-picker': {
    icon: 'time-line',
    label: '时间选择框',
    summary: '通过时、分、秒滚动列或直接输入 HH:mm:ss 选择时间，支持「此刻」快速填充与「确定」确认。',
    usage: ['用于设置预约时刻、定时任务或日志筛选的时间点。', '点击输入框或时钟图标展开面板，点击时/分/秒滚动选中后点击「确定」，或直接点击「此刻」填入当前时间。'],
    Preview: BasicTimePicker,
    code: BasicTimePickerCode.trim(),
    migration: '使用 TimePicker 替代原生时间输入，统一深浅色面板、时分秒滚动列与键盘无障碍交互。',
    examples: [
      {
        id: 'time-picker-basic',
        title: '基础用法',
        description: '通过三列时、分、秒滚动选择时间，支持直接输入、点击「此刻」快速定位当前时间并点击「确定」提交。',
        Demo: BasicTimePicker,
        code: BasicTimePickerCode.trim(),
        stage: 'block',
      },
      {
        id: 'time-picker-sizes',
        title: '尺寸',
        description: '提供三种尺寸（small 28px、default 32px、large 38px），高度与 Input 输入框保持一致。',
        Demo: TimePickerSizes,
        code: TimePickerSizesCode.trim(),
        stage: 'block',
      },
    ],
    props: [
      ['size', '"small" | "default" | "large"', '"large"', '选择器高度，依次为 28、32、38px，与 Input / Select 保持一致'],
      ['value / defaultValue', 'string | null', 'null', '受控值或初始时间字符串（格式 HH:mm:ss，关闭秒列时为 HH:mm）'],
      ['onValueChange', '(value: string | null) => void', '—', '点击「确定」、「此刻」、按回车或清空时返回最新时间'],
      ['placeholder', 'string', '"请选择时间"', '未选择时间时的占位提示'],
      ['showSeconds', 'boolean', 'true', '是否展示秒列（为 false 时仅展示时、分两列）'],
      ['hourStep / minuteStep / secondStep', 'number', '1', '时、分、秒选项的步进间隔'],
      ['showNow', 'boolean', 'true', '是否在面板底部展示「此刻」快捷按钮'],
      ['allowClear', 'boolean', 'true', '已有值时是否显示清空按钮'],
      ['defaultOpen', 'boolean', 'false', '初始渲染时默认展开下拉面板'],
      ['disabled', 'boolean', 'false', '禁用输入与面板弹出'],
      ['locale', '"zh-CN" | "en"', '"zh-CN"', '内置按钮文案与无障碍标签语言'],
    ],
    guidance: ['输入框支持直接键入 HH:mm:ss 并按 Enter 确认；面板内支持上下键微调、左右键切换时/分/秒列，按 Esc 取消未确认的草稿。'],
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
      ['loading', 'boolean', 'false', '生成中状态：发送按钮变为停止按钮并显示旋转进度弧，期间不可提交'],
      ['onStop', '() => void', '—', '生成中点击停止按钮时触发'],
      ['attachments', 'ReactNode', '—', '显示在输入区顶部的已上传文件或附件插槽'],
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
