import { Grid, Col } from 'open-design-ui/grid';

export function GridComposition() {
  return (
    <div className="grid w-full gap-5 leading-relaxed">
      <p>栅格由列（Column）、槽（Gutter）和安全边距（Margin）组成。</p>
      <p>
        <strong>列</strong>列是对齐文字、图片和卡片的纵向区域。列宽可以固定，也可以随容器宽度变化。下图总宽
        1920 px，分为 24 列，每列宽 62 px。
      </p>
      <p>
        <strong>槽</strong>槽是相邻两列之间的空隙。图中 24 列之间有 23 个槽，每个槽宽 16 px。
      </p>
      <p>
        <strong>安全边距</strong>安全边距是内容与容器边缘之间的留白。图中左右各留 32 px，可根据屏幕宽度按 8 px
        的倍数调整。
      </p>
      <div className="grid min-w-0 grid-cols-1 gap-7 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-lg border border-outline-border px-[6%] pt-12 pb-8">
        <div className="flex flex-wrap justify-between gap-2 text-xs">
          <span>安全边距 32 px</span>
          <span>沟槽 16 px</span>
          <span>列宽 62 px</span>
        </div>
        <Grid gutter={4}>
          {Array.from({ length: 24 }, (_, i) => (
            <Col key={i} span={1} className="h-60 bg-(--od-grid-column-fill)" />
          ))}
        </Grid>
      </div>
    </div>
  );
}
