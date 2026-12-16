import { useState } from 'react';
import { type FlexJustify, type FlexAlign, Flex } from 'open-design-ui/flex';
import { Text } from 'open-design-ui/typography';
import { Button } from 'open-design-ui/button';

const FLEX_JUSTIFY_OPTIONS: readonly { value: FlexJustify; label: string }[] = [
  { value: 'start', label: 'start' },
  { value: 'center', label: 'center' },
  { value: 'end', label: 'end' },
  { value: 'between', label: 'between' },
  { value: 'around', label: 'around' },
  { value: 'evenly', label: 'evenly' },
];

const FLEX_ALIGN_OPTIONS: readonly { value: FlexAlign; label: string }[] = [
  { value: 'start', label: 'start' },
  { value: 'center', label: 'center' },
  { value: 'end', label: 'end' },
  { value: 'baseline', label: 'baseline' },
  { value: 'stretch', label: 'stretch' },
];

export function FlexAlignDemo() {
  const [justify, setJustify] = useState<FlexJustify>('start');
  const [align, setAlign] = useState<FlexAlign>('center');

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex vertical gap="xs">
        <Flex align="center" wrap gap="xs">
          <Text size="xs" tone="secondary" className="w-14 shrink-0 font-mono">
            justify
          </Text>
          {FLEX_JUSTIFY_OPTIONS.map((option) => (
            <Button
              key={option.value}
              type="button"
              size="xs"
              variant={justify === option.value ? 'primary' : 'secondary'}
              onClick={() => setJustify(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </Flex>

        <Flex align="center" wrap gap="xs">
          <Text size="xs" tone="secondary" className="w-14 shrink-0 font-mono">
            align
          </Text>
          {FLEX_ALIGN_OPTIONS.map((option) => (
            <Button
              key={option.value}
              type="button"
              size="xs"
              variant={align === option.value ? 'primary' : 'secondary'}
              onClick={() => setAlign(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </Flex>
      </Flex>

      <Flex
        justify={justify}
        align={align}
        gap="sm"
        className="min-h-36 w-full rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-3"
      >
        <div className="grid min-h-9 min-w-16 place-items-center rounded-md border border-(--od-border-subtle) bg-surface px-3 text-step-12 font-medium text-text-0">
          卡片 1
        </div>
        <div className="grid min-h-16 min-w-16 place-items-center rounded-md border border-(--od-border-subtle) bg-hover px-3 text-step-14 font-medium text-text-0">
          卡片 2
        </div>
        <div className="grid min-h-11 min-w-16 place-items-center rounded-md border border-(--od-border-subtle) bg-surface px-3 text-step-12 font-medium text-text-0">
          卡片 3
        </div>
        <div className="grid min-h-14 min-w-16 place-items-center rounded-md border border-(--od-border-subtle) bg-hover px-3 text-step-13 font-medium text-text-0">
          卡片 4
        </div>
      </Flex>
    </Flex>
  );
}
