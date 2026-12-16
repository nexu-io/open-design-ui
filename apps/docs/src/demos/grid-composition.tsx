import { Grid } from 'open-design-ui/grid';

export function GridComposition() {
  return (
    <div className="space-y-3">
      <Grid gutter="sm">
        {Array.from({ length: 24 }, (_, i) => (
          <Grid.Col key={i} span={1}>
            <div className="h-24 rounded-sm bg-(--od-grid-column-fill)" />
          </Grid.Col>
        ))}
      </Grid>
      <p>24 列 · 列宽 62px · 槽宽 16px · 两侧各留 32px</p>
    </div>
  );
}
