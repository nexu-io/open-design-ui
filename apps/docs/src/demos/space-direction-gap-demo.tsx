import { useState } from 'react';
import { type SpaceDirection, type SpaceStep, Space } from 'open-design-ui/space';
import { Flex } from 'open-design-ui/flex';
import { Button } from 'open-design-ui/button';
import { Text } from 'open-design-ui/typography';
import { Slider } from 'open-design-ui/slider';

const SPACE_STEPS_META: readonly { step: SpaceStep; token: string; px: number }[] = [
  { step: 1, token: '--Spacing', px: 2 },
  { step: 2, token: '--Spacing-2', px: 4 },
  { step: 3, token: '--Spacing-3', px: 6 },
  { step: 4, token: '--Spacing-4', px: 8 },
  { step: 5, token: '--Spacing-5', px: 10 },
  { step: 6, token: '--Spacing-6', px: 12 },
  { step: 7, token: '--Spacing-7', px: 18 },
  { step: 8, token: '--Spacing-8', px: 22 },
  { step: 9, token: '--Spacing-9', px: 26 },
  { step: 10, token: '--Spacing-10', px: 32 },
  { step: 11, token: '--Spacing-11', px: 40 },
];

export function SpaceDirectionGapDemo() {
  const [direction, setDirection] = useState<SpaceDirection>('horizontal');
  const [step, setStep] = useState<SpaceStep>(6);

  const meta = SPACE_STEPS_META[step - 1] ?? SPACE_STEPS_META[5];

  return (
    <Flex vertical gap="md" className="w-full max-w-xl">
      <Flex justify="between" align="center" wrap gap="sm">
        <Flex gap="xs">
          <Button
            type="button"
            size="xs"
            variant={direction === 'horizontal' ? 'primary' : 'secondary'}
            onClick={() => setDirection('horizontal')}
          >
            水平 horizontal
          </Button>
          <Button
            type="button"
            size="xs"
            variant={direction === 'vertical' ? 'primary' : 'secondary'}
            onClick={() => setDirection('vertical')}
          >
            垂直 vertical
          </Button>
        </Flex>
        <Text size="xs" strong className="font-mono tabular-nums">
          step={meta.step} · {meta.token} ({meta.px}px)
        </Text>
      </Flex>

      <Flex align="center" gap="md" className="w-full">
        <Text size="xs" tone="secondary" className="shrink-0">
          间距刻度 1–11
        </Text>
        <div className="min-w-0 flex-1">
          <Slider
            label="间距档位"
            min={1}
            max={11}
            step={1}
            value={step}
            onPreview={(v) => setStep(v as SpaceStep)}
            onCommit={(v) => setStep(v as SpaceStep)}
          />
        </div>
      </Flex>

      <div className="w-full rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-4">
        <Space direction={direction} step={step} wrap>
          <Button type="button" size="sm" variant="primary">
            确认提交
          </Button>
          <Button type="button" size="sm" variant="secondary">
            保存草稿
          </Button>
          <Button type="button" size="sm" variant="outline">
            取消
          </Button>
        </Space>
      </div>
    </Flex>
  );
}
