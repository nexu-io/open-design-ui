import { useState } from 'react';
import { Divider } from 'open-design-ui/divider';

export function HorizontalDivider() {
  const [dashed, setDashed] = useState(false);
  return (
    <div className="flex w-full flex-col gap-4">
      <label className="inline-flex items-center gap-2 text-step-13">
        <input type="checkbox" checked={dashed} onChange={(event) => setDashed(event.target.checked)} />
        虚线
      </label>
      <p>内容区块一</p>
      <Divider dashed={dashed} />
      <p>内容区块二</p>
    </div>
  );
}
