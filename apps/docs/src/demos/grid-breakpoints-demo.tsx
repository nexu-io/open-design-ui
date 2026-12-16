import { useEffect, useState } from 'react';
import { resolveResponsiveGridMetrics, V33_GRID_BREAKPOINTS } from 'open-design-ui/grid';
import { Flex } from 'open-design-ui/flex';
import { Text } from 'open-design-ui/typography';
import { Slider } from 'open-design-ui/slider';

export function GridBreakpointsDemo() {
  const [viewportWidth, setViewportWidth] = useState<number>(1024);
  useEffect(() => setViewportWidth(Math.max(320, Math.min(2560, document.documentElement.clientWidth))), []);
  const metrics = resolveResponsiveGridMetrics(viewportWidth);

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex align="center" wrap gap="md" className="w-full">
        <Text size="xs" strong className="shrink-0">
          预览宽度
        </Text>
        <div className="min-w-36 flex-1">
          <Slider
            label="预览宽度"
            min={320}
            max={2560}
            step={1}
            value={viewportWidth}
            onPreview={setViewportWidth}
            onCommit={setViewportWidth}
          />
        </div>
        <Text size="xs" strong className="shrink-0 font-mono tabular-nums">
          {viewportWidth} px
        </Text>
      </Flex>

      <table className="w-full text-left text-step-13 [&_td]:py-3 [&_th]:py-3">
        <thead>
          <tr>
            <th>尺寸类别</th>
            <th>视口宽度范围</th>
            <th>起始断点</th>
          </tr>
        </thead>
        <tbody>
          {V33_GRID_BREAKPOINTS.map((bp, i) => {
            const next = V33_GRID_BREAKPOINTS[i + 1];
            return (
              <tr
                key={bp.id}
                aria-current={bp.id === metrics.breakpoint.id}
                className="aria-current:bg-(--N2)"
              >
                <td>{bp.label}</td>
                <td>
                  {bp.minWidth}
                  {next ? '–' + (next.minWidth - 1) + ' px' : ' px 及以上'}
                </td>
                <td>≥ {bp.minWidth} px</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="flex justify-between">
        <span>安全边距</span>
        <span>槽</span>
        <span>列</span>
      </div>

      <div className="overflow-hidden rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-3">
        <div
          className="mx-auto grid h-44 transition-[width] duration-hover ease-standard"
          style={{
            width: `${(viewportWidth / 2560) * 100}%`,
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

      <dl className="m-0 grid grid-cols-2 gap-3 rounded-md border border-(--od-border-subtle) bg-surface px-3 py-2.5 text-step-12 sm:grid-cols-5">
        <div className="flex flex-col gap-0.5">
          <dt className="text-step-11 text-text-muted">列数</dt>
          <dd className="m-0 font-mono font-medium text-text-0 tabular-nums">{metrics.columns} 列</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-step-11 text-text-muted">列宽</dt>
          <dd className="m-0 font-mono font-medium text-text-0 tabular-nums">{metrics.columnWidth}px</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-step-11 text-text-muted">槽数</dt>
          <dd className="m-0 font-mono font-medium text-text-0 tabular-nums">{metrics.gaps} 个</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-step-11 text-text-muted">槽宽</dt>
          <dd className="m-0 font-mono font-medium text-text-0 tabular-nums">{metrics.gutter}px</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-step-11 text-text-muted">左 / 右安全边距</dt>
          <dd className="m-0 font-mono font-medium text-text-0 tabular-nums">
            {metrics.margin} / {metrics.margin}px
          </dd>
        </div>
      </dl>
    </Flex>
  );
}
