import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import {
  Flex,
  type FlexAlign,
  type FlexDirection,
  type FlexGap,
  type FlexJustify,
} from 'open-design-ui/flex';

const JUSTIFIES: FlexJustify[] = ['start', 'center', 'end', 'between', 'evenly'];
const ALIGNS: FlexAlign[] = ['start', 'center', 'end', 'stretch'];
const GAPS: FlexGap[] = ['xs', 'sm', 'md', 'lg'];

export function FlexDemo() {
  const [direction, setDirection] = useState<FlexDirection>('horizontal');
  const [justify, setJustify] = useState<FlexJustify>('start');
  const [align, setAlign] = useState<FlexAlign>('center');
  const [gap, setGap] = useState<FlexGap>('md');

  return (
    <Flex vertical gap="md" className="w-full max-w-lg">
      <Flex wrap gap="xs" align="center">
        <Button
          type="button"
          size="sm"
          variant={direction === 'horizontal' ? 'primary' : 'secondary'}
          onClick={() => setDirection('horizontal')}
        >
          Row
        </Button>
        <Button
          type="button"
          size="sm"
          variant={direction === 'vertical' ? 'primary' : 'secondary'}
          onClick={() => setDirection('vertical')}
        >
          Column
        </Button>
        {GAPS.map((step) => (
          <Button
            key={step}
            type="button"
            size="sm"
            variant={gap === step ? 'primary' : 'ghost'}
            onClick={() => setGap(step)}
          >
            {step.toUpperCase()}
          </Button>
        ))}
      </Flex>
      <Flex wrap gap="xs" align="center">
        {JUSTIFIES.map((mode) => (
          <Button
            key={mode}
            type="button"
            size="sm"
            variant={justify === mode ? 'primary' : 'ghost'}
            onClick={() => setJustify(mode)}
          >
            {mode}
          </Button>
        ))}
        {ALIGNS.map((mode) => (
          <Button
            key={mode}
            type="button"
            size="sm"
            variant={align === mode ? 'secondary' : 'ghost'}
            onClick={() => setAlign(mode)}
          >
            align: {mode}
          </Button>
        ))}
      </Flex>
      <Flex
        direction={direction}
        justify={justify}
        align={align}
        gap={gap}
        className="min-h-28 rounded-md border border-border bg-surface p-3"
      >
        <div className="flex min-h-9 min-w-12 items-center justify-center rounded-sm bg-hover px-3 text-step-12 text-text-0">
          01
        </div>
        <div className="flex min-h-14 min-w-12 items-center justify-center rounded-sm bg-hover px-3 text-step-12 text-text-0">
          02
        </div>
        <div className="flex min-h-9 min-w-12 items-center justify-center rounded-sm bg-hover px-3 text-step-12 text-text-0">
          03
        </div>
      </Flex>
    </Flex>
  );
}
