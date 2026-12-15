import { useState } from 'react';
import {
  Blur,
  type BlurDirection,
  type BlurIntensity,
  type BlurVariant,
} from 'open-design-ui/blur';
import { Button } from 'open-design-ui/button';

const INTENSITIES: BlurIntensity[] = ['sm', 'md', 'lg'];
const DIRECTIONS: BlurDirection[] = ['bottom', 'top', 'left', 'right'];

export function BlurDemo() {
  const [variant, setVariant] = useState<BlurVariant>('progressive');
  const [intensity, setIntensity] = useState<BlurIntensity>('lg');
  const [direction, setDirection] = useState<BlurDirection>('bottom');

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant={variant === 'progressive' ? 'primary' : 'secondary'}
          onClick={() => setVariant('progressive')}
        >
          Progressive
        </Button>
        <Button
          type="button"
          size="sm"
          variant={variant === 'backdrop' ? 'primary' : 'secondary'}
          onClick={() => setVariant('backdrop')}
        >
          Backdrop
        </Button>
        {INTENSITIES.map((step) => (
          <Button
            key={step}
            type="button"
            size="sm"
            variant={intensity === step ? 'primary' : 'ghost'}
            onClick={() => setIntensity(step)}
          >
            {step.toUpperCase()}
          </Button>
        ))}
        {variant === 'progressive'
          ? DIRECTIONS.map((dir) => (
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
          : null}
      </div>

      <div className="relative flex h-52 w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-br from-brand-gradient-from/45 via-tag-3/30 to-brand-gradient-to/45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 grid grid-cols-3 gap-3 opacity-80"
        >
          <div className="rounded-lg bg-bg-0/80 p-3 shadow-xs" />
          <div className="rounded-lg bg-accent/35 p-3" />
          <div className="rounded-lg bg-info/35 p-3" />
        </div>

        {variant === 'progressive' ? (
          <Blur
            variant="progressive"
            direction={direction}
            intensity={intensity}
            gradientScrim
            className="absolute inset-0 flex flex-col justify-end p-5"
          >
            <div className="text-step-16 font-semibold leading-tight text-text-0">OpenDesign</div>
            <p className="m-0 mt-1 text-step-13 leading-normal text-text-1">
              Stepped masked layers transition optical blur cleanly toward the edge.
            </p>
          </Blur>
        ) : (
          <Blur variant="backdrop" intensity={intensity} className="z-10 max-w-xs p-5">
            <div className="text-step-15 font-semibold leading-tight text-text-0">
              Frosted Backdrop
            </div>
            <p className="m-0 mt-1 text-step-13 leading-normal text-text-1">
              Softens background detail while keeping foreground copy legible.
            </p>
          </Blur>
        )}
      </div>
    </div>
  );
}
