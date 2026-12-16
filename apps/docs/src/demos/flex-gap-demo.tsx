import { useState } from 'react';
import { FLEX_SPACING_STEPS, Flex, type FlexNamedGap, type FlexSpacingStep } from 'open-design-ui/flex';
import { Button } from 'open-design-ui/button';
import { Text } from 'open-design-ui/typography';
import { Slider } from 'open-design-ui/slider';

const FLEX_NAMED_GAP_PRESETS: readonly {
  alias: FlexNamedGap;
  step: FlexSpacingStep;
  label: string;
}[] = [
  { alias: 'xs', step: '2', label: 'xs · 4px' },
  { alias: 'sm', step: '4', label: 'sm · 8px' },
  { alias: 'md', step: '6', label: 'md · 12px' },
  { alias: 'lg', step: '7', label: 'lg · 18px' },
  { alias: 'xl', step: '10', label: 'xl · 32px' },
];

const DEFAULT_FLEX_STEP_INDEX = FLEX_SPACING_STEPS.findIndex((item) => item.step === '6');

export function FlexGapDemo() {
  const [stepIndex, setStepIndex] = useState<number>(DEFAULT_FLEX_STEP_INDEX);
  const activeStep = FLEX_SPACING_STEPS[stepIndex] ?? FLEX_SPACING_STEPS[DEFAULT_FLEX_STEP_INDEX];

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex wrap align="center" gap="xs">
        {FLEX_NAMED_GAP_PRESETS.map((preset) => {
          const targetIndex = FLEX_SPACING_STEPS.findIndex((item) => item.step === preset.step);
          const isActive = stepIndex === targetIndex;
          return (
            <Button
              key={preset.alias}
              type="button"
              size="xs"
              variant={isActive ? 'primary' : 'secondary'}
              onClick={() => setStepIndex(targetIndex)}
            >
              {preset.label}
            </Button>
          );
        })}
      </Flex>

      <Flex align="center" gap="md" className="w-full">
        <Text size="xs" tone="secondary" className="shrink-0 font-mono">
          {activeStep.token}
        </Text>
        <div className="min-w-0 flex-1">
          <Slider
            label="弹性布局间距阶梯"
            min={0}
            max={FLEX_SPACING_STEPS.length - 1}
            step={1}
            value={stepIndex}
            onPreview={setStepIndex}
            onCommit={setStepIndex}
          />
        </div>
        <Text size="xs" strong className="w-16 shrink-0 text-right font-mono tabular-nums">
          档位 {activeStep.step} · {activeStep.px}px
        </Text>
      </Flex>

      <Flex
        wrap
        gap={activeStep.step}
        className="w-full rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-4"
      >
        <Button type="button" size="sm" variant="primary">
          主要操作
        </Button>
        <Button type="button" size="sm" variant="secondary">
          次要操作
        </Button>
        <Button type="button" size="sm" variant="outline">
          描边按钮
        </Button>
        <Button type="button" size="sm" variant="ghost">
          幽灵按钮
        </Button>
      </Flex>
    </Flex>
  );
}
