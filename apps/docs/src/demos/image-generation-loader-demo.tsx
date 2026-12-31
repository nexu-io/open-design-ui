'use client';

import { useState } from 'react';
import {
  HalftoneGlassSquircle,
  type HalftoneGlassSquircleRatio,
} from '@/components/ui/image-generation-loader';

const RATIOS: readonly HalftoneGlassSquircleRatio[] = ['1:1', '4:3', '16:9', '3:4', '9:16'];

export default function HalftoneGlassSquircleDemo() {
  const [ratio, setRatio] = useState<HalftoneGlassSquircleRatio>('1:1');

  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      <div
        role="group"
        aria-label="图片比例"
        className="flex h-8 items-center rounded-full bg-hover p-0.5 text-step-13"
      >
        {RATIOS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === ratio}
            className="h-full cursor-pointer rounded-full px-3 text-text-1 tabular-nums aria-pressed:bg-bg-0 aria-pressed:text-text-0"
            onClick={() => setRatio(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="flex min-h-80 w-full items-center justify-center">
        <HalftoneGlassSquircle size="lg" ratio={ratio} radius={16} interactive />
      </div>
    </div>
  );
}
