import { useEffect, useState } from 'react';
import { Button } from 'open-design-ui/button';
import {
  DarkMode,
  resolveThemeMode,
  type ResolvedTheme,
  type ThemeMode,
} from 'open-design-ui/dark-mode';

export function DarkModeDemo() {
  const [mode, setMode] = useState<ThemeMode>('system');
  const [resolved, setResolved] = useState<ResolvedTheme>(() => resolveThemeMode('system', false));
  const [showLabels, setShowLabels] = useState(false);

  useEffect(() => {
    setResolved(resolveThemeMode(mode));
  }, [mode]);

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DarkMode
          value={mode}
          showLabels={showLabels}
          onValueChange={(nextMode, nextResolved) => {
            setMode(nextMode);
            setResolved(nextResolved);
          }}
          aria-label="Preview theme mode"
        />
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setShowLabels((prev) => !prev)}
        >
          {showLabels ? 'Icon only' : 'Show labels'}
        </Button>
      </div>

      <div
        data-theme={resolved}
        className="rounded-xl border border-border bg-bg-0 p-5 text-text-0 transition-colors ease-standard duration-hover"
      >
        <div className="rounded-md border border-border bg-card p-4">
          <div className="text-step-14 font-semibold leading-normal text-text-0">
            Project Overview
          </div>
          <p className="m-0 mt-1 text-step-13 leading-normal text-text-2">
            Compare text, border, and surface tokens inside one scoped preview card.
          </p>
        </div>

        <dl className="m-0 mt-4 grid grid-cols-3 gap-3 text-step-11">
          <div className="flex flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-text-1">
              <span className="size-4 rounded-sm border border-border bg-bg-0" aria-hidden="true" />
              Page
            </dt>
            <dd className="m-0 font-mono text-text-muted">--od-bg</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-text-1">
              <span className="size-4 rounded-sm border border-border bg-card" aria-hidden="true" />
              Card
            </dt>
            <dd className="m-0 font-mono text-text-muted">--od-card</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-text-1">
              <span
                className="size-4 rounded-sm border border-border bg-(--od-strong)"
                aria-hidden="true"
              />
              Text
            </dt>
            <dd className="m-0 font-mono text-text-muted">--od-strong</dd>
          </div>
        </dl>

        <p role="status" className="m-0 mt-3 text-step-12 text-text-muted">
          Active: <strong className="font-medium text-text-0">{resolved}</strong>
          {mode === 'system' ? ' (following system)' : ''}
        </p>
      </div>
    </div>
  );
}
