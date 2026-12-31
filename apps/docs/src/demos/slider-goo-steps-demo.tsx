import { useState } from 'react';
import { GooSteps } from 'open-design-ui/slider';

const STEPS = ['240p', '480p', '720p', '1080p', '4K'] as const;

export function SliderGooStepsDemo() {
  const [step, setStep] = useState(3);

  return (
    <div className="flex w-full max-w-[20rem] flex-col gap-3">
      <div className="flex items-baseline justify-between text-step-13">
        <span className="text-text-2">画质</span>
        <span className="font-medium tabular-nums text-text-0">{STEPS[step]}</span>
      </div>
      <GooSteps
        steps={STEPS}
        value={step}
        onValueChange={(index) => setStep(index)}
        label="画质"
      />
    </div>
  );
}
