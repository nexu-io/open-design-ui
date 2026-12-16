import { Row, Col, V33_GRID_SPEC } from 'open-design-ui/grid';

export function Grid24ColumnsDemo() {
  const widths = [24, 12, 8, 6, 4].map((n) => Array(24 / n).fill(n) as number[]);
  const pixels = (n: number) => n * V33_GRID_SPEC.columnWidth + (n - 1) * V33_GRID_SPEC.gutter;
  return (
    <div className="grid w-full gap-3">
      <div className="flex justify-between text-xs">
        <span>安全边距 32 px</span>
        <span>沟槽 16 px</span>
        <span>列宽 62 px</span>
      </div>
      {widths.map((row, i) => (
        <Row key={i} gutter={16}>
          {row.map((n, j) => (
            <Col key={j} span={n}>
              <div className="bg-(--od-grid-column-fill) py-3 text-center text-xs">
                {n} 列·{pixels(n)} px
              </div>
            </Col>
          ))}
        </Row>
      ))}
      <p>总宽 1920 px</p>
    </div>
  );
}
