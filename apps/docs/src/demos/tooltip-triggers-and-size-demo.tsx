import { useState } from 'react';
import {
  type TooltipSize,
  type TooltipTriggerMode,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'open-design-ui/tooltip';
import { Button } from 'open-design-ui/button';
import { RiInformationLine } from 'open-design-ui/icons';

export function TooltipTriggersAndSizeDemo() {
  const [size, setSize] = useState<TooltipSize>('standard');
  const [triggerMode, setTriggerMode] = useState<TooltipTriggerMode>('hover');

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-5 text-step-12 text-text-2">
        <div className="inline-flex items-center gap-3">
          <span className="text-text-muted">尺寸：</span>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="tooltip-size"
              checked={size === 'large'}
              onChange={() => setSize('large')}
            />
            <span>大号 38px</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="tooltip-size"
              checked={size === 'standard'}
              onChange={() => setSize('standard')}
            />
            <span>标准 30px</span>
          </label>
        </div>

        <div className="inline-flex items-center gap-3">
          <span className="text-text-muted">触发：</span>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="tooltip-trigger-mode"
              checked={triggerMode === 'hover'}
              onChange={() => setTriggerMode('hover')}
            />
            <span>悬停触发</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="tooltip-trigger-mode"
              checked={triggerMode === 'click'}
              onChange={() => setTriggerMode('click')}
            />
            <span>点击触发</span>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-5">
        <Tooltip triggerMode={triggerMode}>
          <TooltipTrigger render={<Button type="button" variant="outline" size="sm" />}>
            操作按钮
          </TooltipTrigger>
          <TooltipContent size={size} placement="top">
            这里是针对操作按钮的简短说明
          </TooltipContent>
        </Tooltip>

        <Tooltip triggerMode={triggerMode}>
          <TooltipTrigger className="bg-transparent px-1 underline decoration-dashed underline-offset-4">
            设计规范
          </TooltipTrigger>
          <TooltipContent size={size} placement="top">
            OpenDesign
          </TooltipContent>
        </Tooltip>

        <Tooltip triggerMode={triggerMode}>
          <TooltipTrigger aria-label="查看功能说明" className="size-9 rounded-full bg-transparent p-0">
            <RiInformationLine className="size-4" />
          </TooltipTrigger>
          <TooltipContent size={size} placement="top">
            支持键盘焦点预览与点击固定
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
