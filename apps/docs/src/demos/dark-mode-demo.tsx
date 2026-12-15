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
        className="rounded-xl border border-border bg-bg-0 p-4 text-text-0 transition-colors ease-out-quint duration-hover"
      >
        <div className="text-step-14 font-semibold leading-normal text-text-0">
          Scoped Theme Preview
        </div>
        <p className="m-0 mt-1 text-step-13 leading-normal text-text-2">
          Mode: <strong className="font-medium text-text-0">{mode}</strong> · Resolved:{' '}
          <strong className="font-medium text-text-0">{resolved}</strong>
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="rounded-md border border-border bg-bg-0 px-2.5 py-2 text-step-11 leading-none text-text-2">
            Page
          </div>
          <div className="rounded-md border border-border bg-card px-2.5 py-2 text-step-11 leading-none text-text-2">
            Card
          </div>
          <div className="rounded-md border border-border bg-hover px-2.5 py-2 text-step-11 leading-none text-text-0">
            Hover
          </div>
        </div>
      </div>
    </div>
  );
}
