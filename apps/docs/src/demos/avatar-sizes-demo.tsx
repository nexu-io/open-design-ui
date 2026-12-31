import { type AvatarSize, Avatar } from 'open-design-ui/avatar';

const AVATAR_SIZE_SPECS: ReadonlyArray<{ size: AvatarSize; px: number; file: string }> = [
  { size: 'xl', px: 56, file: 'avatar-01.svg' },
  { size: 'md', px: 40, file: 'avatar-02.svg' },
  { size: 'sm', px: 32, file: 'avatar-03.svg' },
  { size: 'xs', px: 24, file: 'avatar-04.svg' },
];

export function AvatarSizesDemo({ assetBase = '' }: { assetBase?: string } = {}) {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-end justify-center gap-5">
        {AVATAR_SIZE_SPECS.map(({ size, px, file }) => (
          <div key={`circle-${size}`} className="flex flex-col items-center gap-2">
            <Avatar src={assetBase + '/assets/avatars/' + file} size={size} shape="circle" fallback="LY" alt={`圆形 ${size}`} />
            <span className="text-step-11 tabular-nums text-text-muted">
              {size} · {px}px
            </span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-end justify-center gap-5">
        {AVATAR_SIZE_SPECS.map(({ size, px }) => (
          <div key={`square-${size}`} className="flex flex-col items-center gap-2">
            <Avatar size={size} shape="square" variant="accent" fallback="OD" alt={`圆角方形 ${size}`} />
            <span className="text-step-11 tabular-nums text-text-muted">
              {size} · {px}px
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
