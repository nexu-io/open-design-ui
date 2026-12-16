import { useState } from 'react';
import { BendSlider } from 'open-design-ui/bend-slider';

export function BendSliderInteractiveDemo() {
  const [seats, setSeats] = useState<number>(44);

  return (
    <div className="w-full rounded-xl border border-(--od-border-subtle) bg-(--od-shell) px-4 py-6">
      <BendSlider
        label="席位数量"
        value={seats}
        min={0}
        max={60}
        step={1}
        unit="seats"
        onValueChange={setSeats}
        onValueCommit={setSeats}
      />
    </div>
  );
}
