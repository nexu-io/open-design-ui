import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Col, Grid, Row, type GridGap } from 'open-design-ui/grid';

const GUTTERS: GridGap[] = ['none', 'xs', 'sm', 'md', 'lg'];
const LAST_SPANS = [4, 8, 12, 16] as const;

export function GridDemo() {
  const [gutter, setGutter] = useState<GridGap>('sm');
  const [lastSpan, setLastSpan] = useState<number>(8);

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {GUTTERS.map((step) => (
          <Button
            key={step}
            type="button"
            size="sm"
            variant={gutter === step ? 'primary' : 'ghost'}
            onClick={() => setGutter(step)}
          >
            {step}
          </Button>
        ))}
        {LAST_SPANS.map((span) => (
          <Button
            key={span}
            type="button"
            size="sm"
            variant={lastSpan === span ? 'secondary' : 'ghost'}
            onClick={() => setLastSpan(span)}
          >
            span {span}
          </Button>
        ))}
      </div>

      <Grid gutter={gutter}>
        <Grid.Col span={12}>
          <div className="rounded-sm bg-hover py-2 text-center text-step-12 text-text-0">12</div>
        </Grid.Col>
        <Grid.Col span={12}>
          <div className="rounded-sm bg-hover py-2 text-center text-step-12 text-text-0">12</div>
        </Grid.Col>
      </Grid>

      <Row gutter={gutter}>
        <Col span={8}>
          <div className="rounded-sm bg-hover py-2 text-center text-step-12 text-text-0">8</div>
        </Col>
        <Col span={8}>
          <div className="rounded-sm bg-hover py-2 text-center text-step-12 text-text-0">8</div>
        </Col>
        <Col span={lastSpan}>
          <div className="rounded-sm border border-border bg-surface py-2 text-center text-step-12 text-text-0">
            {lastSpan}
          </div>
        </Col>
      </Row>

      <Row gutter={gutter}>
        <Col span={12} offset={6}>
          <div className="rounded-sm bg-hover py-2 text-center text-step-12 text-text-1">
            span 12 · offset 6
          </div>
        </Col>
      </Row>
    </div>
  );
}
