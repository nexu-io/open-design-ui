import { useEffect, useRef, useState } from 'react';
import { Button } from 'open-design-ui/button';
import { RiAddLine } from 'open-design-ui/icons';

export function ButtonDemo() {
  const [saving, setSaving] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSave = () => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    setSaving(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setSaving(false);
    }, 900);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button type="button" variant="primary" loading={saving} onClick={handleSave}>
        {saving ? 'Saving…' : 'Save changes'}
      </Button>
      <Button type="button" variant="secondary">
        Secondary
      </Button>
      <Button type="button" variant="outline" icon={<RiAddLine size={16} />}>
        New project
      </Button>
      <Button type="button" variant="ghost">
        Ghost
      </Button>
    </div>
  );
}
