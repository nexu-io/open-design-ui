import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Divider } from 'open-design-ui/divider';

export function DividerDemo() {
  const [dashed, setDashed] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-text-2">Line style: {dashed ? 'Dashed' : 'Solid'}</span>
        <Button type="button" size="sm" onClick={() => setDashed((value) => !value)}>
          Toggle dashed
        </Button>
      </div>
      <Divider dashed={dashed} />
      <Divider dashed={dashed}>Section label</Divider>
      <div className="flex items-center justify-center gap-3 text-sm text-text-1">
        <span>Design</span>
        <Divider orientation="vertical" dashed={dashed} />
        <span>Develop</span>
        <Divider orientation="vertical" dashed={dashed} />
        <span>Ship</span>
      </div>
    </div>
  );
}
