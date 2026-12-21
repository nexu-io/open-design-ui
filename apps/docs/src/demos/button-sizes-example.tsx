import { useState } from 'react';
import { type ButtonSize, Button } from 'open-design-ui/button';

const BUTTON_SIZE_ITEMS: readonly { size: ButtonSize; label: string }[] = [
  { size: 'xxs', label: '紧凑按钮' },
  { size: 'xs', label: '迷你按钮' },
  { size: 'sm', label: '小按钮' },
  { size: 'md', label: '默认按钮' },
  { size: 'lg', label: '大按钮' },
];

export function ButtonSizesExample() {
  const [selectedSize, setSelectedSize] = useState<ButtonSize | null>(null);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {BUTTON_SIZE_ITEMS.map(({ size, label }) => (
        <Button
          key={size}
          type="button"
          variant="primary"
          size={size}
          aria-pressed={selectedSize === size}
          onClick={() => setSelectedSize(selectedSize === size ? null : size)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
