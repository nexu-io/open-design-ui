import { Button } from 'open-design-ui/button';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverTitle,
  PopoverDescription,
} from 'open-design-ui/popover';

export function PopoverBasicDemo({ arrow = true }: { arrow?: boolean } = {}) {
  return (
    <Popover triggerMode="hover">
      <PopoverTrigger render={<Button type="button" variant="primary" />}>
        悬停查看
      </PopoverTrigger>
      <PopoverContent arrow={arrow} placement="top">
        <PopoverTitle>标题</PopoverTitle>
        <PopoverDescription>
          <span className="block">这是一段浮层说明内容。</span>
          <span className="block">浮层宽度随内容区域自适应。</span>
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  );
}
