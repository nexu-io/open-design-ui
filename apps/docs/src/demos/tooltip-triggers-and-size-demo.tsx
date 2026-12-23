import { useState } from 'react';
import {
  type TooltipSize,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from 'open-design-ui/tooltip';
import { Button } from 'open-design-ui/button';
import { RiInformationLine } from 'open-design-ui/icons';

export function TooltipTriggersAndSizeDemo() {
  const [size, setSize] = useState<TooltipSize>('standard');
  const [clicks, setClicks] = useState(0);

  return (
    <TooltipProvider delay={150}>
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
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setClicks((count) => count + 1)}
                />
              }
            >
              {clicks > 0 ? `操作按钮 (${clicks})` : '操作按钮'}
            </TooltipTrigger>
            <TooltipContent size={size} placement="top">
              这里是针对操作按钮的简短说明
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger className="bg-transparent px-1 underline decoration-dashed underline-offset-4">
              设计规范
            </TooltipTrigger>
            <TooltipContent size={size} placement="top">
              OpenDesign
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger aria-label="查看功能说明" className="size-9 rounded-full bg-transparent p-0">
              <RiInformationLine className="size-4" />
            </TooltipTrigger>
            <TooltipContent size={size} placement="top">
              支持悬停与键盘焦点预览
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
}
