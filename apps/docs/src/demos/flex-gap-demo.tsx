import { useState } from 'react';
import { Flex } from 'open-design-ui/flex';

export function FlexGapDemo() {
  const steps = [2, 4, 6, 8, 10, 12, 18, 22, 26, 32, 40];
  const [index, setIndex] = useState(5);
  return (
    <div className="grid w-full gap-4">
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
      <Flex gap={steps[index]} className="min-w-0 overflow-auto ">
        {' '}
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            className="grid min-w-16 place-items-center rounded-lg bg-(--od-shell) p-4"
            style={{ flexShrink: 0, width: 80, minHeight: 48 }}
          >
            {i + 1}
          </div>
        ))}
      </Flex>
    </div>
  );
}
