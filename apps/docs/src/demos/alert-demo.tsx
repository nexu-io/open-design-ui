import { useState } from 'react';
import { Alert } from 'open-design-ui/alert';
import { Button } from 'open-design-ui/button';

export function AlertDemo() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return (
      <Button type="button" variant="secondary" onClick={() => setDismissed(false)}>
        Restore alert
      </Button>
    );
  }

  return (
    <Alert
      variant="info"
      title="Workspace synced"
      description="Project settings apply immediately across your active workspace."
      closable
      onClose={() => setDismissed(true)}
    />
  );
}
