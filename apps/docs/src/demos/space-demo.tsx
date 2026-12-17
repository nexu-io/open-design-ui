import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Space, type SpaceDirection, type SpaceStep } from 'open-design-ui/space';

const STEP_PX: Record<SpaceStep, number> = {
  1: 2,
  2: 4,
  3: 6,
  4: 8,
  5: 10,
  6: 12,
  7: 18,
  8: 22,
  9: 26,
  10: 32,
  11: 40,
};

export function SpaceDemo() {
  const [direction, setDirection] = useState<SpaceDirection>('horizontal');
  const [step, setStep] = useState<SpaceStep>(6);

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <div className="flex flex-wrap items-center gap-4 text-sm text-text-1">
        <label className="inline-flex items-center gap-2">
          <span>Direction</span>
          <select
            value={direction}
            onChange={(event) => setDirection(event.target.value as SpaceDirection)}
            className="rounded-sm border border-outline-border bg-bg-0 px-2 py-1 text-sm text-text-0"
          >
            <option value="horizontal">Horizontal</option>
            <option value="vertical">Vertical</option>
          </select>
        </label>

        <label className="inline-flex items-center gap-2">
          <span>Gap</span>
          <input
            type="range"
            min={1}
            max={11}
            step={1}
            value={step}
            aria-valuetext={`${STEP_PX[step]}px`}
            onChange={(event) => setStep(Number(event.target.value) as SpaceStep)}
          />
          <output className="w-10 font-mono text-xs text-text-2">{STEP_PX[step]}px</output>
        </label>
      </div>

      <div className="rounded-md border border-outline-border bg-surface p-4">
        <Space direction={direction} step={step} wrap>
          <Button type="button" variant="primary">Confirm</Button>
          <Button type="button" variant="secondary">Cancel</Button>
          <Button type="button" variant="outline">More</Button>
        </Space>
      </div>
    </div>
  );
}
