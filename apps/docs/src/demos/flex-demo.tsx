import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import {
  FLEX_SPACING_STEPS,
  Flex,
  type FlexAlign,
  type FlexDirection,
  type FlexJustify,
} from 'open-design-ui/flex';

const JUSTIFIES: FlexJustify[] = ['start', 'center', 'end', 'between', 'around', 'evenly'];
const ALIGNS: FlexAlign[] = ['start', 'center', 'end', 'stretch'];
const DEFAULT_GAP_INDEX = FLEX_SPACING_STEPS.findIndex((s) => s.step === '6');

export function FlexDemo() {
  const [direction, setDirection] = useState<FlexDirection>('horizontal');
  const [justify, setJustify] = useState<FlexJustify>('start');
  const [align, setAlign] = useState<FlexAlign>('start');
  const [gapIndex, setGapIndex] = useState<number>(DEFAULT_GAP_INDEX);
  const [wrap, setWrap] = useState<boolean>(false);

  const activeStep = FLEX_SPACING_STEPS[gapIndex] ?? FLEX_SPACING_STEPS[DEFAULT_GAP_INDEX];

  const reset = () => {
    setDirection('horizontal');
    setJustify('start');
    setAlign('start');
    setGapIndex(DEFAULT_GAP_INDEX);
    setWrap(false);
  };

  return (
    <Flex vertical gap="md" className="w-full max-w-xl">
      <Flex wrap justify="between" align="center" gap="sm">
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
          <Button
            type="button"
            size="sm"
            variant={wrap ? 'primary' : 'secondary'}
            onClick={() => setWrap((prev) => !prev)}
          >
            {wrap ? 'Wrap' : 'Nowrap'}
          </Button>
        </Flex>
        <Button type="button" size="sm" variant="ghost" onClick={reset}>
          Reset
        </Button>
      </Flex>

      <Flex align="center" gap="sm" className="text-step-12 text-text-1">
        <label htmlFor="flex-demo-gap" className="shrink-0 font-medium text-text-0">
          Gap ({activeStep.token})
        </label>
        <input
          id="flex-demo-gap"
          type="range"
          min={0}
          max={FLEX_SPACING_STEPS.length - 1}
          step={1}
          value={gapIndex}
          aria-valuetext={`${activeStep.px}px`}
          onChange={(e) => setGapIndex(Number(e.target.value))}
          className="min-w-0 flex-1 accent-(--od-action)"
        />
        <output
          htmlFor="flex-demo-gap"
          className="w-12 text-right font-mono text-step-12 text-text-muted tabular-nums"
        >
          {activeStep.px}px
        </output>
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
        wrap={wrap}
        gap={activeStep.step}
        className="min-h-32 overflow-auto rounded-md border border-(--od-border-subtle) bg-(--od-shell) p-2"
      >
        <div className="grid min-h-9 min-w-9 shrink-0 place-items-center rounded-sm bg-hover px-3 text-step-13 text-text-0">
          1
        </div>
        <div className="grid min-h-14 min-w-9 shrink-0 place-items-center rounded-sm bg-hover px-3 text-step-13 text-text-0">
          2
        </div>
        <div className="grid min-h-9 min-w-9 shrink-0 place-items-center rounded-sm bg-hover px-3 text-step-13 text-text-0">
          3
        </div>
        {wrap ? (
          <>
            <div className="grid min-h-9 min-w-16 shrink-0 place-items-center rounded-full bg-hover px-3 text-step-12 text-text-0">
              4
            </div>
            <div className="grid min-h-9 min-w-16 shrink-0 place-items-center rounded-full bg-hover px-3 text-step-12 text-text-0">
              5
            </div>
            <div className="grid min-h-9 min-w-16 shrink-0 place-items-center rounded-full bg-hover px-3 text-step-12 text-text-0">
              6
            </div>
          </>
        ) : null}
      </Flex>
    </Flex>
  );
}
