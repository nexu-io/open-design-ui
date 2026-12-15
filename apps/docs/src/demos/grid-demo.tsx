import { useState } from 'react';
import {
  Col,
  Grid,
  Row,
  V33_GRID_BREAKPOINTS,
  V33_GRID_SPEC,
  resolveResponsiveGridMetrics,
} from 'open-design-ui/grid';

function spanWidthPx(span: number): number {
  return span * V33_GRID_SPEC.columnWidth + (span - 1) * V33_GRID_SPEC.gutter;
}

export function GridDemo() {
  const [viewportWidth, setViewportWidth] = useState<number>(1024);
  const [lastSpan, setLastSpan] = useState<number>(10);

  const metrics = resolveResponsiveGridMetrics(viewportWidth);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      {/* 1920px-baseline 24-column anatomy & wrap demo */}
      <div className="flex flex-col gap-3 rounded-md border border-(--od-border-subtle) p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-step-12">
          <span className="font-medium text-text-0">
            24-Column Grid ({V33_GRID_SPEC.width}px · {V33_GRID_SPEC.columnWidth}px col ·{' '}
            {V33_GRID_SPEC.gutter}px gutter · {V33_GRID_SPEC.margin}px margin)
          </span>
          <label className="flex items-center gap-2 text-text-2">
            Last span
            <input
              type="range"
              min={1}
              max={24}
              step={1}
              value={lastSpan}
              onChange={(e) => setLastSpan(Number(e.target.value))}
              className="w-24 accent-(--od-action)"
            />
            <span className="font-mono text-step-11 text-text-0 tabular-nums">
              {lastSpan} cols · {spanWidthPx(lastSpan)}px
            </span>
          </label>
        </div>

        <Grid gutter="sm">
          <Grid.Col span={12}>
            <div className="rounded-sm bg-(--od-grid-column-fill) py-2 text-center text-step-12 text-text-0">
              12 cols · {spanWidthPx(12)}px
            </div>
          </Grid.Col>
          <Grid.Col span={12}>
            <div className="rounded-sm bg-(--od-grid-column-fill) py-2 text-center text-step-12 text-text-0">
              12 cols · {spanWidthPx(12)}px
            </div>
          </Grid.Col>
        </Grid>

        <Row gutter="sm">
          <Col span={8}>
            <div className="rounded-sm bg-(--od-grid-column-fill) py-2 text-center text-step-12 text-text-0">
              8 cols · {spanWidthPx(8)}px
            </div>
          </Col>
          <Col span={8}>
            <div className="rounded-sm bg-(--od-grid-column-fill) py-2 text-center text-step-12 text-text-0">
              8 cols · {spanWidthPx(8)}px
            </div>
          </Col>
          <Col span={lastSpan}>
            <div className="rounded-sm border border-(--od-grid-annotation) bg-(--od-grid-column-fill) py-2 text-center text-step-12 font-medium text-text-0">
              {lastSpan} cols · {spanWidthPx(lastSpan)}px
            </div>
          </Col>
        </Row>
      </div>

      {/* v33 Responsive Breakpoint Simulator */}
      <div className="flex flex-col gap-3 rounded-md border border-(--od-border-subtle) p-4">
        <div className="flex flex-wrap items-center gap-3 text-step-12">
          <label htmlFor="grid-demo-width" className="font-medium text-text-0">
            Simulated Viewport
          </label>
          <input
            id="grid-demo-width"
            type="range"
            min={320}
            max={2560}
            step={8}
            value={viewportWidth}
            onChange={(e) => setViewportWidth(Number(e.target.value))}
            className="min-w-28 flex-1 accent-(--od-action)"
          />
          <output
            htmlFor="grid-demo-width"
            className="font-mono text-step-12 text-text-0 tabular-nums"
          >
            {viewportWidth} px ({metrics.breakpoint.label})
          </output>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {V33_GRID_BREAKPOINTS.map((bp) => {
            const active = bp.id === metrics.breakpoint.id;
            return (
              <button
                key={bp.id}
                type="button"
                onClick={() => setViewportWidth(bp.minWidth)}
                className={`rounded-sm border px-2 py-1 font-mono text-step-11 transition-colors cursor-pointer ${
                  active
                    ? 'border-(--od-grid-annotation) bg-hover font-medium text-text-0'
                    : 'border-(--od-border-subtle) bg-bg-0 text-text-2 hover:bg-hover'
                }`}
              >
                {bp.label} ≥{bp.minWidth}
              </button>
            );
          })}
        </div>

        {/* Visual track diagram scaled proportionally to 2560px */}
        <div className="overflow-hidden rounded-sm bg-(--od-shell) p-3">
          <div
            className="mx-auto grid h-16 transition-[width] duration-hover ease-standard"
            style={{
              width: `${Math.max(18, (viewportWidth / 2560) * 100)}%`,
              gridTemplateColumns: `minmax(0,${metrics.margin}fr) minmax(0,${metrics.columnWidth}fr) ${
                metrics.gaps > 0
                  ? `repeat(${metrics.gaps}, minmax(0,${metrics.gutter}fr) minmax(0,${metrics.columnWidth}fr)) `
                  : ''
              }minmax(0,${metrics.margin}fr)`,
            }}
          >
            <span className="bg-(--od-grid-annotation)" style={{ gridColumn: 1 }} />
            {Array.from({ length: metrics.columns }, (_, i) => (
              <span
                key={i}
                className="bg-(--od-grid-column-fill)"
                style={{ gridColumn: 2 * i + 2 }}
              />
            ))}
            <span className="bg-(--od-grid-annotation)" style={{ gridColumn: -2 }} />
          </div>
        </div>

        <dl className="m-0 flex flex-wrap justify-between gap-3 text-step-11">
          <div className="flex gap-1.5">
            <dt className="text-text-2">Columns</dt>
            <dd className="m-0 font-mono text-text-0">{metrics.columns}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-text-2">Col width</dt>
            <dd className="m-0 font-mono text-text-0">{metrics.columnWidth}px</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-text-2">Gutters</dt>
            <dd className="m-0 font-mono text-text-0">
              {metrics.gaps} × {metrics.gutter}px
            </dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-text-2">L / R Margin</dt>
            <dd className="m-0 font-mono text-text-0">
              {metrics.margin} / {metrics.margin}px
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
