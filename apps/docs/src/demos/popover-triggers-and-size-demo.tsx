import { useState } from 'react';
import {
  type PopoverSize,
  type PopoverTriggerMode,
  Popover,
  PopoverTrigger,
  PopoverContent,
} from 'open-design-ui/popover';
import { Button } from 'open-design-ui/button';
import { RiInformationLine } from 'open-design-ui/icons';

export function PopoverTriggersAndSizeDemo({ arrow = true }: { arrow?: boolean } = {}) {
  const [hintSize, setHintSize] = useState<PopoverSize>('default');
  const [triggerMode, setTriggerMode] = useState<PopoverTriggerMode>('hover');

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-5 text-step-12 text-text-2">
        <div className="inline-flex items-center gap-3">
          <span className="text-text-muted">尺寸：</span>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="popover-hint-size"
              checked={hintSize === 'default'}
              onChange={() => setHintSize('default')}
            />
            <span>默认 38px</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="popover-hint-size"
              checked={hintSize === 'mini'}
              onChange={() => setHintSize('mini')}
            />
            <span>迷你 30px</span>
          </label>
        </div>

        <div className="inline-flex items-center gap-3">
          <span className="text-text-muted">触发：</span>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="popover-trigger-mode"
              checked={triggerMode === 'hover'}
              onChange={() => setTriggerMode('hover')}
            />
            <span>悬停触发</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="popover-trigger-mode"
              checked={triggerMode === 'click'}
              onChange={() => setTriggerMode('click')}
            />
            <span>点击触发</span>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-5">
        <Popover triggerMode={triggerMode}>
          <PopoverTrigger render={<Button type="button" variant="outline" size="sm" />}>
            操作按钮
          </PopoverTrigger>
          <PopoverContent arrow={arrow} variant="hint" size={hintSize} placement="top">
            这里是针对操作按钮的简短说明
          </PopoverContent>
        </Popover>

        <Popover triggerMode={triggerMode}>
          <PopoverTrigger className="bg-transparent px-1 underline decoration-dashed underline-offset-4">
            规范版本
          </PopoverTrigger>
          <PopoverContent arrow={arrow} variant="hint" size={hintSize} placement="top">
            OpenDesign
          </PopoverContent>
        </Popover>

        <Popover triggerMode={triggerMode}>
          <PopoverTrigger aria-label="查看功能说明" className="size-9 rounded-full bg-transparent p-0">
            <RiInformationLine className="size-4" />
          </PopoverTrigger>
          <PopoverContent arrow={arrow} variant="hint" size={hintSize} placement="top">
            支持键盘焦点预览与点击固定
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
