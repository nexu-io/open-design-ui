import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Divider } from 'open-design-ui/divider';

export function DividerDemo() {
  const [dashed, setDashed] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-text-0">
          <input
            type="checkbox"
            checked={dashed}
            onChange={(event) => setDashed(event.target.checked)}
          />
          <span>Dashed</span>
        </label>
        <Button type="button" size="sm" variant="ghost" onClick={() => setDashed(false)}>
          Reset
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        <p className="m-0 text-sm text-text-1">Section one</p>
        <Divider dashed={dashed} />
        <p className="m-0 text-sm text-text-1">Section two</p>
      </div>

      <Divider dashed={dashed}>Labeled divider</Divider>

      <div className="flex items-center justify-center gap-3 text-sm text-text-0">
        <span>Design</span>
        <Divider orientation="vertical" dashed={dashed} />
        <span>Develop</span>
        <Divider orientation="vertical" dashed={dashed} />
        <span>Deliver</span>
      </div>
    </div>
  );
}
