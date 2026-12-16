import { useState } from 'react';
import { V33_GRID_SPEC, Row, Col } from 'open-design-ui/grid';
import { Flex } from 'open-design-ui/flex';
import { Text } from 'open-design-ui/typography';
import { Slider } from 'open-design-ui/slider';

function spanWidthPx(span: number): number {
  return span * V33_GRID_SPEC.columnWidth + (span - 1) * V33_GRID_SPEC.gutter;
}

export function GridSpanWrapDemo() {
  const [lastSpan, setLastSpan] = useState<number>(10);
  const wraps = 8 + 8 + lastSpan > V33_GRID_SPEC.columns;

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex align="center" wrap gap="md" className="w-full">
        <Text size="xs" strong className="shrink-0">
          最后一项跨列
        </Text>
        <div className="min-w-36 flex-1">
          <Slider
            label="最后一项跨列数"
            min={1}
            max={24}
            step={1}
            value={lastSpan}
            onPreview={setLastSpan}
            onCommit={setLastSpan}
          />
        </div>
        <Text size="xs" className="shrink-0 font-mono text-text-0 tabular-nums">
          {lastSpan} 列 · {spanWidthPx(lastSpan)}px · {wraps ? '超出 24 列已换行' : '同排容纳'}
        </Text>
      </Flex>

      <Row gutter="sm">
        <Col span={8}>
          <div className="rounded-sm bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 text-text-0 tabular-nums">
            8 列 · {spanWidthPx(8)}px
          </div>
        </Col>
        <Col span={8}>
          <div className="rounded-sm bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 text-text-0 tabular-nums">
            8 列 · {spanWidthPx(8)}px
          </div>
        </Col>
        <Col span={lastSpan}>
          <div className="rounded-sm border border-(--od-grid-annotation) bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 font-medium text-text-0 tabular-nums">
            {lastSpan} 列 · {spanWidthPx(lastSpan)}px
          </div>
        </Col>
      </Row>
    </Flex>
  );
}
