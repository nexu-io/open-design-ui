import { useState } from 'react';
import { Input, inputHeights, type InputSize } from 'open-design-ui/input';

export function InputSizes() {
  const [size, setSize] = useState<InputSize>('default');
  const height = inputHeights[size];

  return (
    <div className="mx-auto grid w-full max-w-[400px] gap-4 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="输入框尺寸"
          className="flex rounded-full bg-hover p-0.5 text-step-14 data-[size=mini]:text-step-12 data-[size=small]:text-step-13"
          data-size={size}
          style={{ height }}
        >
          {(Object.keys(inputHeights) as InputSize[]).map((key) => (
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
        <output aria-label="输入框高度" className="text-step-13 text-text-1 tabular-nums">
          {height}px
        </output>
      </div>
      <Input size={size} aria-label="尺寸示例输入框" placeholder="please enter..." />
    </div>
  );
}
