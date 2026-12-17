import { useState } from 'react';
import { Flex } from 'open-design-ui/flex';

export function FlexGapDemo() {
  const steps = [2, 4, 6, 8, 10, 12, 18, 22, 26, 32, 40];
  const [index, setIndex] = useState(5);
  return (
    <div className="grid w-full gap-3">
      <div className="flex flex-wrap items-center gap-4">
        <label>
          间距{' '}
          <input
            type="range"
            min={0}
            max={10}
            value={index}
            onChange={(e) => setIndex(e.target.valueAsNumber)}
          />{' '}
          {steps[index]}px
        </label>
      </div>
      <Flex
        gap={steps[index]}
        className="min-w-0 overflow-auto rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-2 min-h-24 items-start"
      >
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            className="grid shrink-0 place-items-center bg-(--N2) p-2 text-step-13 min-h-9 min-w-9 rounded"
          >
            {i + 1}
          </div>
        ))}
      </Flex>
    </div>
  );
}
