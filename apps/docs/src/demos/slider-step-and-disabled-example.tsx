import { useState } from 'react';
import { Slider } from 'open-design-ui/slider';

export function SliderStepAndDisabledExample() {
  const [stepPreview, setStepPreview] = useState(50);
  const [stepValue, setStepValue] = useState(50);
  const [scalePreview, setScalePreview] = useState(7.5);
  const [scaleValue, setScaleValue] = useState(7.5);

  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <div>
        <div className="mb-(--Spacing-3) flex justify-between gap-2.5 text-step-13">
          <span>采样步进（0–100，step=10）</span>
          <output className="font-mono text-text-0 tabular-nums">{stepPreview}%</output>
        </div>
        <Slider
          label="采样步进"
          min={0}
          max={100}
          step={10}
          value={stepValue}
          onPreview={setStepPreview}
          onCommit={(next) => {
            setStepValue(next);
            setStepPreview(next);
          }}
        />
      </div>

      <div>
        <div className="mb-(--Spacing-3) flex justify-between gap-2.5 text-step-13">
          <span>引导系数（1–10，step=0.5）</span>
          <output className="font-mono text-text-0 tabular-nums">{scalePreview.toFixed(1)}</output>
        </div>
        <Slider
          label="引导系数"
          min={1}
          max={10}
          step={0.5}
          value={scaleValue}
          onPreview={setScalePreview}
          onCommit={(next) => {
            setScaleValue(next);
            setScalePreview(next);
          }}
        />
      </div>

      <div className="opacity-55">
        <div className="mb-(--Spacing-3) flex justify-between gap-2.5 text-step-13">
          <span>禁用状态（只读锁定）</span>
          <output className="font-mono text-text-2 tabular-nums">60%</output>
        </div>
        <Slider
          label="禁用的不透明度滑块"
          min={0}
          max={100}
          step={1}
          value={60}
          disabled
          onCommit={() => {}}
        />
      </div>
    </div>
  );
}
