import { useState } from 'react';
import { Row, Col, V33_GRID_SPEC } from 'open-design-ui/grid';

export function GridSpanWrapDemo() {
  const [span, setSpan] = useState(10);
  const widths = [[8, 8, span]];
  const pixels = (n: number) => n * V33_GRID_SPEC.columnWidth + (n - 1) * V33_GRID_SPEC.gutter;
  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-3">
      <label>
        最后一个区块的跨度{' '}
        <input type="range" min={1} max={24} value={span} onChange={(e) => setSpan(e.target.valueAsNumber)} />
        {span} 列 · {pixels(span)} px
      </label>
      <div className="grid min-w-0 grid-cols-1 gap-7 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-lg border border-outline-border px-[6%] pt-12 pb-8">
        <div className="flex flex-wrap justify-between gap-2 text-xs">
          <span>安全边距 32 px</span>
          <span>沟槽 16 px</span>
          <span>列宽 62 px</span>
        </div>
        {widths.map((row, i) => (
          <Row key={i} gutter={8}>
            {row.map((n, j) => (
              <Col key={j} span={n}>
                <div className="grid min-h-10 place-items-center bg-(--od-grid-column-fill) text-center text-xs">
                  {n} 列 {pixels(n)} px
                </div>
              </Col>
            ))}
          </Row>
        ))}
      </div>
    </div>
  );
}
