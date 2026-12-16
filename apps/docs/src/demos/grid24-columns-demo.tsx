import { Flex } from 'open-design-ui/flex';
import { Text } from 'open-design-ui/typography';
import { V33_GRID_SPEC, Grid, Col } from 'open-design-ui/grid';

function spanWidthPx(span: number): number {
  return span * V33_GRID_SPEC.columnWidth + (span - 1) * V33_GRID_SPEC.gutter;
}

export function Grid24ColumnsDemo() {
  return (
    <Flex vertical gap="md" className="w-full">
      <Flex
        justify="between"
        align="center"
        wrap
        gap="xs"
        className="rounded-md border border-(--od-border-subtle) bg-(--od-shell) px-3 py-2"
      >
        <Text size="xs" strong>
          1920px 基准 · {V33_GRID_SPEC.columns} 列栅格
        </Text>
        <Text size="xs" tone="muted" className="font-mono tabular-nums">
          列宽 {V33_GRID_SPEC.columnWidth}px · 槽宽 {V33_GRID_SPEC.gutter}px · 左右边距{' '}
          {V33_GRID_SPEC.margin}px
        </Text>
      </Flex>

      <Grid gutter="sm">
        <Grid.Col span={12}>
          <div className="rounded-sm bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 text-text-0 tabular-nums">
            12 列 · {spanWidthPx(12)}px
          </div>
        </Grid.Col>
        <Grid.Col span={12}>
          <div className="rounded-sm bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 text-text-0 tabular-nums">
            12 列 · {spanWidthPx(12)}px
          </div>
        </Grid.Col>
      </Grid>

      <Grid gutter="sm">
        {[1, 2, 3].map((i) => (
          <Grid.Col key={i} span={8}>
            <div className="rounded-sm bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 text-text-0 tabular-nums">
              8 列 · {spanWidthPx(8)}px
            </div>
          </Grid.Col>
        ))}
      </Grid>

      <Grid gutter="sm">
        {[1, 2, 3, 4].map((i) => (
          <Grid.Col key={i} span={6}>
            <div className="rounded-sm bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 text-text-0 tabular-nums">
              6 列 · {spanWidthPx(6)}px
            </div>
          </Grid.Col>
        ))}
      </Grid>
    </Flex>
  );
}
