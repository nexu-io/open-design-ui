import { useState } from 'react';
import {
  Blur,
  type BlurDirection,
  type BlurVariant,
} from 'open-design-ui/blur';
import { Button } from 'open-design-ui/button';

const DIRECTIONS: BlurDirection[] = ['bottom', 'top', 'left', 'right'];

export function BlurDemo() {
  const [variant, setVariant] = useState<BlurVariant>('progressive');
  const [direction, setDirection] = useState<BlurDirection>('bottom');
  const [backdropStrength, setBackdropStrength] = useState<number>(8);
  const [enabled, setEnabled] = useState<boolean>(true);

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant={variant === 'progressive' ? 'primary' : 'secondary'}
          onClick={() => setVariant('progressive')}
        >
          Progressive (6 layers)
        </Button>
        <Button
          type="button"
          size="sm"
          variant={variant === 'backdrop' ? 'primary' : 'secondary'}
          onClick={() => setVariant('backdrop')}
        >
          Backdrop (8px glass)
        </Button>
        {variant === 'progressive' ? (
          DIRECTIONS.map((dir) => (
            <Button
              key={dir}
              type="button"
              size="sm"
              variant={direction === dir ? 'primary' : 'ghost'}
              onClick={() => setDirection(dir)}
            >
              {dir}
            </Button>
          ))
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-step-12 text-text-1">
            <label htmlFor="blur-demo-strength" className="flex items-center gap-2">
              Blur
              <input
                id="blur-demo-strength"
                type="range"
                min={0}
                max={20}
                step={1}
                disabled={!enabled}
                value={backdropStrength}
                onChange={(e) => setBackdropStrength(Number(e.target.value))}
                className="w-28 accent-(--od-action)"
              />
              <output className="w-9 font-mono text-step-11 text-text-0 tabular-nums">
                {enabled ? `${backdropStrength}px` : '0px'}
              </output>
            </label>
            <Button
              type="button"
              size="sm"
              variant={enabled ? 'secondary' : 'ghost'}
              onClick={() => setEnabled((prev) => !prev)}
            >
              {enabled ? 'Enabled' : 'Disabled'}
            </Button>
          </div>
        )}
      </div>

      <div
        className="relative isolate flex h-64 w-full items-center justify-center overflow-hidden rounded-xl border border-outline-border bg-surface"
        style={{ clipPath: 'inset(0 round var(--r3))' }}
      >
        {/* Vibrant multi-layer artwork backdrop so optical blur transitions are clearly legible */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-br from-tag-4/65 via-tag-3/45 to-tag-1/65"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-5 grid grid-cols-3 gap-3 opacity-85"
        >
          <div className="rounded-lg bg-(--N0)/75 p-3 shadow-sm" />
          <div className="rounded-lg bg-(--B5)/45 p-3" />
          <div className="rounded-lg bg-(--Link)/55 p-3" />
        </div>

        {variant === 'progressive' ? (
          <Blur
            variant="progressive"
            direction={direction}
            className="absolute inset-0 flex flex-col justify-end p-6"
          >
            <div className="text-step-18 font-semibold tracking-tight text-(--od-overlay-ink)">
              OpenDesign
            </div>
            <p className="m-0 mt-1 text-step-14 leading-normal text-(--od-overlay-ink)/90">
              6-layer optical progressive blur (1–24px) with dark legibility gradient.
            </p>
          </Blur>
        ) : (
          <Blur
            variant="backdrop"
            strength={backdropStrength}
            disabled={!enabled}
            className="z-10 max-w-xs p-6"
          >
            <strong className="block text-step-16 font-medium text-text-0">
              Backdrop Glass
            </strong>
            <p className="m-0 mt-2 text-step-13 leading-normal text-text-1">
              65% translucent semantic surface with 8px default optical blur.
            </p>
          </Blur>
        )}
      </div>
    </div>
  );
}
