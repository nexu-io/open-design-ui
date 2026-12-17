import { useState } from 'react';
import { type ButtonSize, Button } from 'open-design-ui/button';

const BUTTON_SIZE_ITEMS: readonly { size: ButtonSize; label: string; height: number; className?: string }[] = [
  { size: 'xs', label: '迷你按钮', height: 24, className: 'px-2' },
  { size: 'sm', label: '小按钮', height: 28, className: 'px-2' },
  { size: 'md', label: '默认按钮', height: 32, className: 'px-3' },
  { size: 'lg', label: '大按钮', height: 36 },
];

export function ButtonSizesExample() {
  const [selectedSize, setSelectedSize] = useState<ButtonSize | null>(null);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {BUTTON_SIZE_ITEMS.map(({ size, label, height, className }) => (
        <Button
          key={size}
          type="button"
          variant="primary"
          size={size}
          className={className}
          aria-pressed={selectedSize === size}
          onClick={() => setSelectedSize(selectedSize === size ? null : size)}
          style={{ height }}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
