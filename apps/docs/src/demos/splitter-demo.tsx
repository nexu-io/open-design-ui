import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Splitter, type SplitterOrientation } from 'open-design-ui/splitter';

export function SplitterDemo() {
  const [orientation, setOrientation] = useState<SplitterOrientation>('horizontal');
  const [sizes, setSizes] = useState<number[]>([35, 65]);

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
        <Button type="button" size="sm" variant="ghost" onClick={() => setSizes([35, 65])}>
          Reset split
        </Button>
      </div>

      <Splitter
        orientation={orientation}
        sizes={sizes}
        defaultSizes={[35, 65]}
        onResize={setSizes}
        className="h-52 overflow-hidden rounded-md border border-border bg-bg-0"
      >
        <Splitter.Panel min={20} max={80} collapsible className="bg-card p-4">
          <div className="flex flex-col gap-1">
            <span className="text-step-13 leading-snug font-medium text-text-0">
              {orientation === 'horizontal' ? 'Navigator' : 'Canvas'}
            </span>
            <span className="text-step-12 leading-normal text-text-2">
              Files, layers, and outline tools.
            </span>
          </div>
        </Splitter.Panel>
        <Splitter.Panel min={20} max={80} className="bg-bg-0 p-4">
          <div className="flex flex-col gap-1">
            <span className="text-step-13 leading-snug font-medium text-text-0">
              {orientation === 'horizontal' ? 'Workspace' : 'Inspector'}
            </span>
            <span className="text-step-12 leading-normal text-text-2">
              Drag the divider or focus it and press arrow keys. Double-click to reset.
            </span>
          </div>
        </Splitter.Panel>
      </Splitter>

      <output
        className="text-step-12 leading-normal text-text-muted tabular-nums"
        aria-label="Current split ratio"
      >
        Split: {Math.round(sizes[0])}% / {Math.round(sizes[1])}%
      </output>
    </div>
  );
}
