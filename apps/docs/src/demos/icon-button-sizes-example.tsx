import { type ButtonSize } from 'open-design-ui/button';
import { IconButton } from 'open-design-ui/icon-button';
import { RiMusic2Line } from 'open-design-ui/icons';

const ICON_BUTTON_SIZES: readonly { size: ButtonSize; px: string }[] = [
  { size: 'xxs', px: '24px' },
  { size: 'xs', px: '28px' },
  { size: 'sm', px: '32px' },
  { size: 'md', px: '36px' },
  { size: 'lg', px: '40px' },
];

export function IconButtonSizesExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {ICON_BUTTON_SIZES.map(({ size, px }) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <IconButton
            type="button"
            variant="outline"
            size={size}
            aria-label={`添加音乐（${size}）`}
            icon={<RiMusic2Line />}
          />
          <span className="font-mono text-step-11 text-text-muted">
            {size} · {px}
          </span>
        </div>
      ))}
    </div>
  );
}
