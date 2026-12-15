import { useState } from 'react';
import { BendSlider } from 'open-design-ui/bend-slider';
import { Button } from 'open-design-ui/button';

export function BendSliderDemo() {
  const [seats, setSeats] = useState<number>(44);
  const [committed, setCommitted] = useState<number>(44);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-step-12 text-text-2">
        <span>
          Click or drag the circular handle to bend the ruler curve; supports keyboard arrows, PageUp/Down, Home/End.
        </span>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => {
            setSeats(44);
            setCommitted(44);
          }}
        >
          Reset (44)
        </Button>
      </div>

      <div className="rounded-xl border border-(--od-border-subtle) bg-(--od-shell) px-4 py-6">
        <BendSlider
          label="Team seats"
          value={seats}
          min={0}
          max={60}
          step={1}
          unit="seats"
          onValueChange={setSeats}
          onValueCommit={setCommitted}
        />
      </div>

      <output className="text-step-12 text-text-muted tabular-nums">
        Live value: <strong className="font-medium text-text-0">{seats}</strong> seats · Last
        committed: <strong className="font-medium text-text-0">{committed}</strong> seats
      </output>
    </div>
  );
}
