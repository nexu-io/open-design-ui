import { useState } from 'react';
import { Avatar } from 'open-design-ui/avatar';
import { Button } from 'open-design-ui/button';

const AUTO_FIT_NAMES = ['U', 'Lucy', 'Tom', 'Edward', 'OpenDesign'] as const;

export function AvatarAutoFitDemo() {
  const [index, setIndex] = useState(0);
  const current = AUTO_FIT_NAMES[index];

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-5">
        <Avatar size="xl" variant="accent" fallback={current} alt={current} />
        <Avatar size="md" variant="inverted" fallback={current} alt={current} />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setIndex((prev) => (prev + 1) % AUTO_FIT_NAMES.length)}
        >
          切换文字
        </Button>
      </div>
      <p className="m-0 text-step-12 text-text-muted" role="status">
        当前字符：<strong className="font-medium text-text-0">{current}</strong>（共 {current.length}{' '}
        个字符，超出 2 字自动缩放）
      </p>
    </div>
  );
}
