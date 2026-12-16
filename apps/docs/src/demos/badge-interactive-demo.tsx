import { useState } from 'react';
import { Badge } from 'open-design-ui/badge';
import { RiBookOpenLine } from 'open-design-ui/icons';

export function BadgeInteractiveDemo() {
  const [count, setCount] = useState(8);
  const [showDot, setShowDot] = useState(true);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-5 text-step-13 text-text-1">
        <label className="inline-flex items-center gap-2">
          <span>未读数</span>
          <input
            type="number"
            min={0}
            max={9999}
            step={1}
            value={count}
            onChange={(event) => {
              const next = Number(event.target.value);
              setCount(Number.isFinite(next) ? Math.max(0, Math.min(9999, Math.trunc(next))) : 0);
            }}
            className="w-20 rounded-md border border-border bg-bg-0 px-2 py-1 font-mono text-step-13 text-text-0 tabular-nums"
          />
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2 select-none">
          <input
            type="checkbox"
            checked={showDot}
            onChange={(event) => setShowDot(event.target.checked)}
            className="size-4 cursor-pointer accent-accent"
          />
          <span>显示提示圆点</span>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-0.5">
          消息
          <Badge
            count={count}
            variant="danger"
            className="min-w-5! h-5! -translate-y-1/2"
            label={count + ' 条未读消息'}
          />
        </span>
        <Badge
          dot
          count={showDot ? undefined : 0}
          badgeClassName="translate-x-0! -translate-y-[15%]!"
          label="有新的系统通知"
        >
          <span className="rounded-full bg-(--od-shell) p-2 leading-6">通知</span>
        </Badge>
        <Badge
          count={count}
          variant="danger"
          badgeClassName="min-w-6! translate-x-[20%]! -translate-y-[45%]!"
          label={'书本，' + count + ' 条未读'}
        >
          <span className="grid size-10 place-items-center rounded-full border border-border bg-(--od-shell)">
            <RiBookOpenLine className="size-4" />
          </span>
        </Badge>
      </div>
      <p className="m-0 text-step-12 text-text-muted" role="status">
        当前未读消息 {count} 条{showDot ? '，提示圆点已开启。' : '，提示圆点已隐藏。'}
      </p>
    </div>
  );
}
