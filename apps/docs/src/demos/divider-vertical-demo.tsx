import { useState } from 'react';
import { Divider } from 'open-design-ui/divider';

function DividerDashedToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-step-13 text-text-1 select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 cursor-pointer accent-accent"
      />
      <span>虚线</span>
    </label>
  );
}

export function DividerVerticalDemo() {
  const [dashed, setDashed] = useState(false);

  return (
    <div className="flex flex-col items-center gap-5">
      <DividerDashedToggle checked={dashed} onChange={setDashed} />
      <div className="flex items-center justify-center gap-3 text-step-14 text-text-0">
        <span>设计</span>
        <Divider orientation="vertical" dashed={dashed} />
        <span>开发</span>
        <Divider orientation="vertical" dashed={dashed} />
        <span>交付</span>
      </div>
    </div>
  );
}
