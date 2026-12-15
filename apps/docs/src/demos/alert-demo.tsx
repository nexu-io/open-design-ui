import { useState } from 'react';
import { Alert, alertActionClasses } from 'open-design-ui/alert';
import { Button } from 'open-design-ui/button';

export function AlertDemo() {
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [lastAction, setLastAction] = useState<string | null>(null);

  const isVisible = (id: string) => !dismissed.includes(id);
  const dismiss = (id: string) => setDismissed((prev) => (prev.includes(id) ? prev : [...prev, id]));

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {isVisible('single') ? (
        <Alert
          variant="info"
          description="New project activity is available in the log."
          action={
            <button
              type="button"
              className={alertActionClasses}
              onClick={() => setLastAction('Opened activity log')}
            >
              View
            </button>
          }
          closable
          closeLabel="Dismiss activity notice"
          onClose={() => dismiss('single')}
        />
      ) : null}

      {isVisible('titled') ? (
        <Alert
          variant="success"
          title="Project invitation"
          description="You received a new collaboration invite for this workspace."
          closable
          closeLabel="Dismiss invitation notice"
          onClose={() => dismiss('titled')}
        />
      ) : null}

      {isVisible('compact') ? (
        <Alert
          variant="warning"
          compact
          showIcon={false}
          description="Unsaved edits remain in this draft."
          closable
          closeLabel="Dismiss unsaved edits warning"
          onClose={() => dismiss('compact')}
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        {dismissed.length > 0 ? (
          <Button type="button" size="sm" variant="outline" onClick={() => setDismissed([])}>
            Restore dismissed alerts
          </Button>
        ) : null}
        {lastAction ? <span className="text-xs text-text-2">{lastAction}</span> : null}
      </div>
    </div>
  );
}
