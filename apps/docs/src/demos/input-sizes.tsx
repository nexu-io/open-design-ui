import { useState } from 'react';
import { cn } from 'open-design-ui/cn';

const sizes = {
  mini: { height: 24, field: 'rounded-(--r2) text-step-12', selector: 'text-step-12' },
  small: { height: 28, field: 'rounded-(--r3) text-step-12', selector: 'text-step-13' },
  default: { height: 32, field: 'rounded-(--r3) text-step-13', selector: 'text-step-14' },
  large: { height: 38, field: 'rounded-(--r4) text-step-14', selector: 'text-step-14' },
};
type Size = keyof typeof sizes;

export function InputSizes() {
  const [size, setSize] = useState<Size>('default');
  const { height, field, selector } = sizes[size];

  return (
    <div className="mx-auto grid w-full max-w-[400px] gap-4 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="输入框尺寸"
          className={cn('flex rounded-full bg-hover p-0.5', selector)}
          style={{ height }}
        >
          {(Object.keys(sizes) as Size[]).map((key) => (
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
      <input
        type="text"
        aria-label="尺寸示例输入框"
        placeholder="please enter..."
        style={{ height }}
        className={cn(
          'w-full min-w-0 border border-outline-border bg-(--od-bg) px-3 leading-tight font-normal text-text-0',
          'outline-none ring-outline-border focus:ring-1',
          field,
        )}
      />
    </div>
  );
}
