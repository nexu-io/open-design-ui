import { useState } from 'react';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverTitle,
  PopoverDescription,
  PopoverClose,
} from 'open-design-ui/popover';
import { Button } from 'open-design-ui/button';

export function PopoverContentReferenceDemo({ arrow = true }: { arrow?: boolean } = {}) {
  const [feedback, setFeedback] = useState('点击按钮确认发布或查看发布说明');

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Popover>
          <PopoverTrigger render={<Button type="button" variant="primary" size="sm" />}>
            发布设计令牌
          </PopoverTrigger>
          <PopoverContent arrow={arrow} placement="bottom" className="w-72">
            <PopoverTitle>确认发布到工作区</PopoverTitle>
            <PopoverDescription>
              本次变更将同步更新亮色与暗色语义令牌，所有接入组件会立即应用新样式。
            </PopoverDescription>
            <div className="mt-3 flex items-center justify-end gap-2">
              <PopoverClose>取消</PopoverClose>
              <PopoverClose
                render={<Button type="button" variant="primary" size="xs" />}
                onClick={() => setFeedback('已确认发布设计令牌到工作区')}
              >
                确认发布
              </PopoverClose>
            </div>
          </PopoverContent>
        </Popover>

        <Popover>
          <PopoverTrigger render={<Button type="button" variant="outline" size="sm" />}>
            查看发布说明
          </PopoverTrigger>
          <PopoverContent arrow={arrow} placement="bottom-start" className="w-64">
            <PopoverTitle>发布说明</PopoverTitle>
            <PopoverDescription>
              发布前请检查亮色与暗色主题下的预览效果，确认文字和背景的对比度。
            </PopoverDescription>
            <div className="mt-2 flex justify-end">
              <PopoverClose onClick={() => setFeedback('已查看发布说明')}>知道了</PopoverClose>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <p className="m-0 text-step-12 text-text-muted" role="status">
        {feedback}
      </p>
    </div>
  );
}
