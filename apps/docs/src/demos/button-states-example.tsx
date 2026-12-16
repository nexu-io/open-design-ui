import { useState, useRef, useEffect } from 'react';
import { Button } from 'open-design-ui/button';

export function ButtonStatesExample() {
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('点击按钮体验交互。');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerSave = () => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    setSaving(true);
    setFeedback('正在保存更改…');
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setSaving(false);
      setFeedback('更改已保存（演示）。');
    }, 1200);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button type="button" variant="primary" loading={saving} onClick={triggerSave}>
          {saving ? '保存中…' : '保存更改'}
        </Button>
        <Button type="button" variant="primary" disabled>
          主按钮禁用
        </Button>
      </div>
      <p role="status" aria-live="polite" className="m-0 text-step-12 text-text-muted">
        {feedback}
      </p>
    </div>
  );
}
