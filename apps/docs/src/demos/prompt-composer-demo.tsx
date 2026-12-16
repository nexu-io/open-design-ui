import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { PromptComposer } from 'open-design-ui/prompt-composer';
import { RiAddLine, RiPaletteLine } from 'open-design-ui/icons';

export function PromptComposerDemo() {
  const [lastSent, setLastSent] = useState('');

  return (
    <div className="flex w-full flex-col gap-4">
      <PromptComposer
        mode="page"
        defaultValue="设计一套克制、高对比度的季度战略复盘演示稿。"
        onSend={setLastSent}
        tools={
          <>
            <Button size="sm" variant="outline" icon={<RiAddLine />} aria-label="添加附件" />
            <Button size="sm" variant="ghost" icon={<RiPaletteLine />}>
              视觉风格
            </Button>
          </>
        }
      />
      <PromptComposer
        mode="compact"
        placeholder="点击展开浮动输入框（Esc 收起）"
        onSend={setLastSent}
      />
      {lastSent && (
        <p className="m-0 text-step-13 text-text-muted">最近提交：{lastSent}</p>
      )}
    </div>
  );
}
