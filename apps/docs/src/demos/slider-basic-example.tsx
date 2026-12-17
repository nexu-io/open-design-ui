import { useState } from 'react';
import { Slider } from 'open-design-ui/slider';

export function SliderBasicExample() {
  const [preview, setPreview] = useState(40);
  const [committed, setCommitted] = useState(40);

  return (
    <div className="w-full max-w-[23rem] text-text-0">
      <div className="mb-(--Spacing-3) flex justify-between gap-2.5 text-step-13">
        <span>不透明度</span>
        <output aria-label="不透明度实时预览" className="font-mono text-text-0 tabular-nums">
          {preview}%
        </output>
      </div>
      <Slider
        label="不透明度"
        min={0}
        max={100}
        step={1}
        value={committed}
        onPreview={setPreview}
        onCommit={(next) => {
          setCommitted(next);
          setPreview(next);
        }}
      />
      <div className="mt-3 flex items-center justify-between gap-3 text-step-12 text-text-2">
        <span className="tabular-nums">实时预览（onPreview）：{preview}%</span>
        <span className="tabular-nums">已提交（onCommit）：{committed}%</span>
      </div>
    </div>
  );
}
