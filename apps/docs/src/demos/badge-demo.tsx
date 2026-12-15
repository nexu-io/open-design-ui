import { useState } from 'react';
import { Badge } from 'open-design-ui/badge';
import { Button } from 'open-design-ui/button';
import { RiBellLine, RiMailLine } from 'open-design-ui/icons';

export function BadgeDemo() {
  const [count, setCount] = useState(8);
  const [showDot, setShowDot] = useState(true);

  const clampCount = (value: number) =>
    Number.isFinite(value) ? Math.max(0, Math.min(9999, Math.trunc(value))) : 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-4 text-sm text-text-1">
        <label className="inline-flex items-center gap-2">
          <span>Unread</span>
          <input
            type="number"
            min={0}
            max={9999}
            step={1}
            value={count}
            onChange={(event) => setCount(clampCount(event.target.valueAsNumber))}
            className="w-20 rounded-sm border border-border bg-bg-0 px-2 py-1 text-sm text-text-0"
          />
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={showDot}
            onChange={(event) => setShowDot(event.target.checked)}
          />
          <span>Show status dot</span>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <Badge count={count} label={`${count} unread messages`}>
          <Button
            type="button"
            variant="secondary"
            icon={<RiMailLine />}
            onClick={() => setCount((n) => clampCount(n + 1))}
          >
            Messages
          </Button>
        </Badge>
        <Badge dot={showDot} count={showDot ? undefined : 0} label="New notifications">
          <Button
            type="button"
            variant="secondary"
            icon={<RiBellLine />}
            onClick={() => setShowDot((v) => !v)}
          >
            Notifications
          </Button>
        </Badge>
      </div>

      <p className="m-0 text-xs text-text-muted" role="status">
        {count} unread messages · {showDot ? 'New notifications' : 'No new notifications'}
      </p>
    </div>
  );
}
