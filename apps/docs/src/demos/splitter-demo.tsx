import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Splitter, type SplitterOrientation } from 'open-design-ui/splitter';

export function SplitterDemo() {
  const [orientation, setOrientation] = useState<SplitterOrientation>('horizontal');
  const [sizes, setSizes] = useState<number[]>([50, 50]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={orientation === 'horizontal' ? 'primary' : 'secondary'}
            onClick={() => setOrientation('horizontal')}
          >
            Horizontal
          </Button>
          <Button
            type="button"
            size="sm"
            variant={orientation === 'vertical' ? 'primary' : 'secondary'}
            onClick={() => setOrientation('vertical')}
          >
            Vertical
          </Button>
        </div>
        <Button type="button" size="sm" variant="ghost" onClick={() => setSizes([50, 50])}>
          Reset split
        </Button>
      </div>

      <Splitter
        orientation={orientation}
        sizes={sizes}
        defaultSizes={[50, 50]}
        onResize={setSizes}
        className="h-60 overflow-hidden rounded-md border border-outline-border bg-bg-0"
      >
        <Splitter.Panel min={20} max={80} className="bg-(--od-shell) p-5">
          <div className="flex flex-col gap-1">
            <span className="text-step-14 leading-snug font-semibold text-text-0">
              {orientation === 'horizontal' ? 'Left panel' : 'Top panel'}
            </span>
            <span className="text-step-12 leading-normal text-text-muted">
              Hover the 4px seam between panels to reveal dual hairlines; drag or use arrow keys (2% step).
            </span>
          </div>
        </Splitter.Panel>
        <Splitter.Panel min={20} max={80} className="bg-(--od-shell) p-5">
          <div className="flex flex-col gap-1">
            <span className="text-step-14 leading-snug font-semibold text-text-0">
              {orientation === 'horizontal' ? 'Right panel' : 'Bottom panel'}
            </span>
            <span className="text-step-12 leading-normal text-text-muted">
              Hairlines clear immediately on pointer release until the cursor leaves and re-enters.
            </span>
          </div>
        </Splitter.Panel>
      </Splitter>

      <output
        className="text-step-12 leading-normal text-text-muted tabular-nums"
        aria-label="Current split ratio"
      >
        Left panel: {Math.round(sizes[0])}% · Right panel: {Math.round(sizes[1])}%
      </output>
    </div>
  );
}
