import { useState } from 'react';
import { GooRange } from 'open-design-ui/slider';

export function SliderRangeAndDisabledExample() {
  const [range, setRange] = useState<[number, number]>([20, 50]);
  const [disabled, setDisabled] = useState(false);

  return (
    <div className="flex w-full max-w-[20rem] flex-col gap-5 text-text-0">
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between text-step-13">
          <span className="text-text-2">双滑块区间</span>
          <span className="font-medium tabular-nums text-text-0">
            {range[0]} – {range[1]}
          </span>
        </div>
        <GooRange
          min={0}
          max={100}
          step={1}
          value={range}
          disabled={disabled}
          onValueChange={setRange}
          labels={['区间起点', '区间终点']}
        />
      </div>

      <div className="flex items-center gap-2.5 text-step-13 text-text-1">
        <span id="slider-disabled-label">Disabled:</span>
        <button
          type="button"
          role="switch"
          aria-checked={disabled}
          aria-labelledby="slider-disabled-label"
          onClick={() => setDisabled((prev) => !prev)}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors ease-out-quint duration-hover outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
            disabled ? 'bg-accent' : 'bg-(--od-border-strong)'
          }`}
        >
          <span
            aria-hidden="true"
            className={`block size-4 rounded-full bg-bg-0 transition-transform ease-out-quint duration-hover ${
              disabled ? 'translate-x-4' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  );
}
