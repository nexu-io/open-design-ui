import { useState } from 'react';
import { TimePicker, timePickerHeights, type TimePickerSize } from 'open-design-ui/time-picker';

export function TimePickerSizes() {
  const [size, setSize] = useState<TimePickerSize>('large');
  const height = timePickerHeights[size];

  return (
    <div className="mx-auto grid w-full max-w-[400px] gap-4 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="时间选择框尺寸"
          className="flex rounded-full bg-hover p-0.5 text-step-14 data-[size=small]:text-step-13"
          data-size={size}
          style={{ height }}
        >
          {(Object.keys(timePickerHeights) as TimePickerSize[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === size}
              className="cursor-pointer rounded-full px-2.5 text-text-1 aria-pressed:bg-bg-0 aria-pressed:text-text-0 sm:px-3"
              onClick={() => setSize(key)}
            >
              {key}
            </button>
          ))}
        </div>
        <output aria-label="时间选择框高度" className="text-step-13 text-text-1 tabular-nums">
          {height}px
        </output>
      </div>
      <TimePicker size={size} defaultValue="16:05:17" label="尺寸示例时间选择框" />
    </div>
  );
}
