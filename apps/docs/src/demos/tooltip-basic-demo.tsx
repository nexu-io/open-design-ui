import { Button } from 'open-design-ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from 'open-design-ui/tooltip';

export function TooltipBasicDemo() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button type="button" variant="primary" />}>
        悬停查看
      </TooltipTrigger>
      <TooltipContent placement="top">这是一段单行文字提示</TooltipContent>
    </Tooltip>
  );
}
