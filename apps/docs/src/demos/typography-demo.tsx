import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Typography } from 'open-design-ui/typography';

export function TypographyDemo() {
  const [expanded, setExpanded] = useState(false);

  return (
    <Typography className="flex w-full max-w-lg flex-col gap-3">
      <Typography.Title level={2}>Design system</Typography.Title>
      <Typography.Paragraph ellipsis={expanded ? false : { rows: 2 }}>
        A design system collects reusable tokens, typography, and accessible components so teams
        can apply consistent visual decisions across products and evolve interfaces without
        drifting from the shared baseline.
      </Typography.Paragraph>
      <div className="flex flex-wrap items-center gap-3">
        <Typography.Text code>open-design-ui</Typography.Text>
        <Typography.Text tone="secondary">Body scale</Typography.Text>
        <Typography.Link href="#typography">Read guidelines</Typography.Link>
        <Button type="button" size="sm" variant="ghost" onClick={() => setExpanded((v) => !v)}>
          {expanded ? 'Collapse' : 'Expand'}
        </Button>
      </div>
    </Typography>
  );
}
