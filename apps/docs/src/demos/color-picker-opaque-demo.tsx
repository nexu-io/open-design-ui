import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { ColorPicker } from 'open-design-ui/color-picker';

export function ColorPickerOpaqueDemo() {
  const [committed, setCommitted] = useState('#1F68FE');
  const [preview, setPreview] = useState('#1F68FE');

  return (
    <div className="inline-flex flex-wrap items-center gap-3">
      <ColorPicker
        value={preview}
        opaque
        showSwatches={false}
        onPreview={setPreview}
        onCommit={(next) => {
          setPreview(next);
          setCommitted(next);
        }}
        onCancel={() => setPreview(committed)}
        trigger={
          <Button type="button" variant="outline" size="sm" className="gap-2">
            <span
              className="size-3.5 rounded-full border border-outline-border"
              style={{ background: preview }}
            />
            <span className="font-mono">{preview}</span>
          </Button>
        }
      />
      <output className="font-mono text-step-12 text-text-muted">已提交：{committed}</output>
    </div>
  );
}
