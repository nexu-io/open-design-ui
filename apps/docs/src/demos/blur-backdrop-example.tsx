import { useState } from 'react';
import { Slider } from 'open-design-ui/slider';
import { Blur } from 'open-design-ui/blur';

export function BlurBackdropExample({ assetBase = '' }: { assetBase?: string } = {}) {
  const [strength, setStrength] = useState(8);
  const [liveStrength, setLiveStrength] = useState(8);
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="w-full">
      <div className="mb-5 flex flex-wrap items-center gap-5">
        <div className="flex items-center gap-3 text-step-13 text-text-1">
          <span>模糊强度</span>
          <Slider
            label="模糊强度"
            min={0}
            max={20}
            step={1}
            value={strength}
            disabled={!enabled}
            onPreview={setLiveStrength}
            onCommit={(next) => {
              setStrength(next);
              setLiveStrength(next);
            }}
            className={enabled ? 'w-36' : 'w-36 opacity-45'}
          />
          <output
            aria-label="当前模糊强度"
            className="min-w-9 font-mono text-step-12 text-text-0 tabular-nums"
          >
            {liveStrength}px
          </output>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-step-13 text-text-1 select-none">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
            className="size-4 cursor-pointer accent-accent"
          />
          <span>启用模糊</span>
        </label>
      </div>

      <div
        className="relative isolate grid min-h-[260px] place-items-center overflow-hidden rounded-2xl border border-outline-border p-8"
        style={{ clipPath: 'inset(0 round var(--r4))' }}
      >
        <img
          src={assetBase + '/assets/blur-photo.jpg'}
          alt="背景模糊示例背景图"
          className="absolute inset-0 size-full object-cover object-[center_44%]"
        />
        <Blur
          variant="backdrop"
          strength={liveStrength}
          disabled={!enabled}
          className="w-full max-w-[320px] p-6"
        >
          <strong className="mb-2 block text-step-16 font-medium text-text-0">背景模糊</strong>
          <p className="m-0 text-step-13 text-text-1">模糊背后的内容，保持卡片文字清晰。</p>
        </Blur>
      </div>
    </div>
  );
}
