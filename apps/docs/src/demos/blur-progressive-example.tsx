import { Blur } from 'open-design-ui/blur';

export function BlurProgressiveExample({ assetBase = '' }: { assetBase?: string } = {}) {
  return (
    <figure
      className="relative isolate w-full m-0 h-[380px] overflow-hidden rounded-2xl bg-surface"
      style={{ clipPath: 'inset(0 round var(--r4))' }}
    >
      <img
        src={assetBase + '/assets/blur-photo.jpg'}
        alt="渐进式模糊背景示例"
        className="block size-full object-cover object-[center_44%]"
      />
      <Blur
        variant="progressive"
        direction="bottom"
        intensity="md"
        gradientScrim
        className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8"
      >
        <span className="block text-[clamp(28px,5vw,48px)] leading-[1.1] font-semibold tracking-[-1px] text-(--od-overlay-ink)">
          OpenDesign
        </span>
        <span className="mt-2 block text-step-14 leading-relaxed text-(--od-overlay-ink)/90">
          让设计意图清晰可见
        </span>
      </Blur>
    </figure>
  );
}
