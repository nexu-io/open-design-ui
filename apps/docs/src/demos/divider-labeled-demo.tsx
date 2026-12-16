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

export function DividerLabeledDemo() {
  const [dashed, setDashed] = useState(false);

  return (
    <div className="flex w-full flex-col gap-5">
      <div>
        <DividerDashedToggle checked={dashed} onChange={setDashed} />
      </div>
      <Divider dashed={dashed}>文字分割线</Divider>
    </div>
  );
}
