import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { ThinkingStatus } from 'open-design-ui/thinking-status';

export function ThinkingStatusDemo() {
  const [status, setStatus] = useState<'thinking' | 'done'>('thinking');

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant={status === 'thinking' ? 'primary' : 'outline'}
          onClick={() => setStatus('thinking')}
        >
          思考中
        </Button>
        <Button
          size="sm"
          variant={status === 'done' ? 'primary' : 'outline'}
          onClick={() => setStatus('done')}
        >
          已完成
        </Button>
      </div>
      <ThinkingStatus
        status={status}
        label={status === 'thinking' ? '思考中' : '已完成思考'}
        duration="3.2s"
      >
        {'正在分析页面结构与信息层级。\n已提取主色调与字体字号，准备生成响应式布局骨架。\n检查深浅色模式对比度，所有正文均达到 AA 级以上。'}
      </ThinkingStatus>
    </div>
  );
}
