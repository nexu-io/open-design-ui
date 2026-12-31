import { useState } from 'react';
import { Select, selectHeights, type SelectOption, type SelectSize } from 'open-design-ui/select';

const options: SelectOption[] = [
  { value: 'jack', label: 'Jack' },
  { value: 'lucy', label: 'Lucy' },
  { value: 'yiminghe', label: 'yiminghe' },
  { value: 'happy', label: 'Happy' },
  { value: 'angry', label: 'Angry' },
];

export function SelectSizesDemo() {
  const [size, setSize] = useState<SelectSize>('large');
  const height = selectHeights[size];

  return (
    <div className="grid w-full max-w-[760px] items-start gap-6 font-sans lg:grid-cols-2 lg:gap-10">
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="选择器尺寸"
          className="flex rounded-full bg-hover p-0.5 text-step-14 data-[size=mini]:text-step-12 data-[size=small]:text-step-13"
          data-size={size}
          style={{ height }}
        >
          {(Object.keys(selectHeights) as SelectSize[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === size}
              className="cursor-pointer rounded-full px-2 text-text-1 aria-pressed:bg-bg-0 aria-pressed:text-text-0 sm:px-3"
              onClick={() => setSize(key)}
            >
              {key}
            </button>
          ))}
        </div>
        <output aria-label="选择器高度" className="text-step-13 text-text-1 tabular-nums">
          {height}px
        </output>
      </div>

      <div className="grid min-w-0 gap-4">
        <Select
          size={size}
          defaultValue="lucy"
          options={options}
          aria-label="不同尺寸单选选择器"
        />
        <Select
          mode="multiple"
          size={size}
          defaultValue={['happy', 'angry']}
          options={options}
          aria-label="不同尺寸多选选择器"
        />
      </div>
    </div>
  );
}
