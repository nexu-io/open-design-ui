import { Select, type SelectOption } from 'open-design-ui/select';

const options: SelectOption[] = [
  { value: 'jack', label: 'Jack' },
  { value: 'lucy', label: 'Lucy' },
  { value: 'yiminghe', label: 'yiminghe' },
  { value: 'disabled', label: 'Disabled', disabled: true },
];

export function SelectBasicDemo() {
  return (
    <div className="flex max-w-[420px] flex-wrap items-center gap-3">
      <Select className="w-[120px]" defaultValue="lucy" options={options} aria-label="基本选择器" />
      <Select
        className="w-[120px]"
        defaultValue="lucy"
        disabled
        options={[{ value: 'lucy', label: 'Lucy' }]}
        aria-label="禁用选择器"
      />
      <Select
        className="w-[120px]"
        defaultValue="lucy"
        loading
        options={[{ value: 'lucy', label: 'Lucy' }]}
        aria-label="加载中选择器"
      />
      <Select
        className="w-[120px]"
        defaultValue="lucy"
        allowClear
        options={options}
        aria-label="可清除选择器"
      />
    </div>
  );
}
