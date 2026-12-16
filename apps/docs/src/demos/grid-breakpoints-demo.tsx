import { useState } from 'react';
import { resolveResponsiveGridMetrics, V33_GRID_BREAKPOINTS, V33_GRID_SPEC } from 'open-design-ui/grid';
import { Flex } from 'open-design-ui/flex';
import { Text } from 'open-design-ui/typography';
import { Slider } from 'open-design-ui/slider';
import { Button } from 'open-design-ui/button';

export function GridBreakpointsDemo() {
  const [viewportWidth, setViewportWidth] = useState<number>(1024);
  const metrics = resolveResponsiveGridMetrics(viewportWidth);

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex align="center" wrap gap="md" className="w-full">
        <Text size="xs" strong className="shrink-0">
          模拟视口宽度
        </Text>
        <div className="min-w-36 flex-1">
          <Slider
            label="模拟视口宽度"
            min={320}
            max={1920}
            step={1}
            value={viewportWidth}
            onPreview={setViewportWidth}
            onCommit={setViewportWidth}
          />
        </div>
        <Text size="xs" strong className="shrink-0 font-mono tabular-nums">
          {viewportWidth}px（{metrics.breakpoint.label}）
        </Text>
      </Flex>

      <Flex wrap gap="xs">
        {V33_GRID_BREAKPOINTS.map((bp) => {
          const active = bp.id === metrics.breakpoint.id;
          return (
            <Button
              key={bp.id}
              type="button"
              size="xs"
              variant={active ? 'primary' : 'outline'}
              onClick={() => setViewportWidth(bp.minWidth)}
            >
              {bp.label} ≥{bp.minWidth}
            </Button>
          );
        })}
      </Flex>

      <div className="overflow-hidden rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-3">
        <div
          className="mx-auto grid h-16 transition-[width] duration-hover ease-standard"
          style={{
            width: `${Math.max(18, (viewportWidth / V33_GRID_SPEC.width) * 100)}%`,
            gridTemplateColumns: `minmax(0,${metrics.margin}fr) minmax(0,${metrics.columnWidth}fr) ${
              metrics.gaps > 0
                ? `repeat(${metrics.gaps}, minmax(0,${metrics.gutter}fr) minmax(0,${metrics.columnWidth}fr)) `
                : ''
            }minmax(0,${metrics.margin}fr)`,
          }}
        >
          <span className="rounded-l-xs bg-(--od-grid-annotation)" style={{ gridColumn: 1 }} />
          {Array.from({ length: metrics.columns }, (_, i) => (
            <span key={i} className="bg-(--od-grid-column-fill)" style={{ gridColumn: 2 * i + 2 }} />
          ))}
          <span className="rounded-r-xs bg-(--od-grid-annotation)" style={{ gridColumn: -2 }} />
        </div>
      </div>

      <dl className="m-0 grid grid-cols-2 gap-3 rounded-md border border-(--od-border-subtle) bg-surface px-3 py-2.5 text-step-12 sm:grid-cols-4">
        <div className="flex flex-col gap-0.5">
          <dt className="text-step-11 text-text-muted">当前列数</dt>
          <dd className="m-0 font-mono font-medium text-text-0 tabular-nums">{metrics.columns} 列</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-step-11 text-text-muted">固定列宽</dt>
          <dd className="m-0 font-mono font-medium text-text-0 tabular-nums">{metrics.columnWidth}px</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-step-11 text-text-muted">列间槽宽</dt>
          <dd className="m-0 font-mono font-medium text-text-0 tabular-nums">
            {metrics.gaps} × {metrics.gutter}px
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-step-11 text-text-muted">流式左右边距</dt>
          <dd className="m-0 font-mono font-medium text-text-0 tabular-nums">
            {metrics.margin} / {metrics.margin}px
          </dd>
        </div>
      </dl>
    </Flex>
  );
}
