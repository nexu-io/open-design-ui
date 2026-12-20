import { Grid, Col, V33_GRID_SPEC } from 'open-design-ui/grid';

function GridLabel({ label, value, left = '50%' }: { label: string; value: number; left?: string }) {
  return (
    <span className="absolute top-2 text-(--od-grid-annotation)" style={{ left }}>
      <span
        aria-hidden="true"
        className="absolute bottom-0 h-6 origin-bottom-left border-l @[501px]:-skew-x-45"
      />
      <span
        aria-hidden="true"
        className="absolute size-1.5 -translate-1/2 rounded-full bg-current ring-1 ring-bg-0"
      />
      <span className="absolute -left-0.5 bottom-7 flex items-center whitespace-nowrap text-step-13 font-medium leading-4
                       @[501px]:bottom-6 @[501px]:left-6 @[501px]:translate-y-1/2">
        <span aria-hidden="true" className="mr-1.5 hidden w-[min(7cqi,48px)] border-t @[501px]:block" />
        <span>
          {label} <span className="block @[501px]:inline">{value} px</span>
        </span>
      </span>
    </span>
  );
}

export function GridComposition() {
  const { width, columns, margin, gutter, columnWidth } = V33_GRID_SPEC;
  const scale = (px: number) => `${(px / width) * 100}cqi`;

  return (
    <div className="grid w-full gap-5 leading-relaxed">
      <p>栅格由列（Column）、槽（Gutter）和安全边距（Margin）组成。</p>
      <p>
        <strong>列</strong>是对齐文字、图片和卡片的纵向区域。列宽可以固定，也可以随容器宽度变化。
        下图以 {width} px 为基准等比缩放，分为 {columns} 列，每列宽 {columnWidth} px。
      </p>
      <p>
        <strong>槽</strong>是相邻两列之间的空隙。图中 {columns} 列之间有 {columns - 1} 个槽，每个槽宽 {gutter} px。
      </p>
      <p>
        <strong>安全边距</strong>是内容与容器边缘之间的留白。图中左右各留 {margin} px，可根据屏幕宽度按 8 px
        的倍数调整。
      </p>
      <figure
        aria-label="两侧蓝色区域为安全边距，灰色区域为列，列间空隙为沟槽"
        className="@container m-0 min-w-0 rounded-lg border border-outline-border px-[6%] pt-18 pb-8"
      >
        <div className="flex h-[clamp(128px,32cqi,248px)]">
          <div className="relative bg-(--od-grid-annotation)" style={{ width: scale(margin) }}>
            <GridLabel label="安全边距" value={margin} />
          </div>
          <Grid columns={columns} className="flex-1" style={{ columnGap: scale(gutter) }}>
            {Array.from({ length: columns }, (_, i) => (
              <Col key={i} span={1} className="relative bg-(--od-grid-column-fill)">
                {i === 9 && <GridLabel label="沟槽" value={gutter} left={scale(-gutter / 2)} />}
                {i === 16 && <GridLabel label="列宽" value={columnWidth} />}
              </Col>
            ))}
          </Grid>
          <div className="bg-(--od-grid-annotation)" style={{ width: scale(margin) }} />
        </div>
      </figure>
    </div>
  );
}
