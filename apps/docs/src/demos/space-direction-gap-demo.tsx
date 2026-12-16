import {
  Dropdown,
  DropdownTrigger,
  DropdownContent,
  DropdownRadioGroup,
  DropdownRadioItem,
} from 'open-design-ui/dropdown';
import { RiArrowDownSLine } from 'open-design-ui/icons';
import { useState } from 'react';
import { Space } from 'open-design-ui/space';
import { Button } from 'open-design-ui/button';

const directionOptions = [
  ['horizontal', '水平'],
  ['vertical', '垂直'],
] as const;

export function SpaceDirectionGapDemo() {
  const [direction, setDirection] = useState<'horizontal' | 'vertical'>('horizontal');
  const steps = [2, 4, 6, 8, 10, 12, 18, 22, 26, 32, 40];
  const [index, setIndex] = useState(5);
  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          方向
          <Dropdown>
            <DropdownTrigger aria-label="方向">
              {directionOptions.find(([value]) => value === direction)?.[1]}
              <RiArrowDownSLine />
            </DropdownTrigger>
            <DropdownContent>
              <DropdownRadioGroup
                value={direction}
                onValueChange={(v) => setDirection(v as typeof direction)}
              >
                {directionOptions.map(([value, text]) => (
                  <DropdownRadioItem key={value} value={value}>
                    {text}
                  </DropdownRadioItem>
                ))}
              </DropdownRadioGroup>
            </DropdownContent>
          </Dropdown>
        </div>
        <label>
          间距{' '}
          <input
            type="range"
            min={0}
            max={10}
            value={index}
            onChange={(e) => setIndex(e.target.valueAsNumber)}
          />{' '}
          {steps[index]}px
        </label>
      </div>
      <Space direction={direction} size={steps[index]} className="min-w-0 overflow-auto ">
        <Button>确认</Button>
        <Button variant="secondary">取消</Button>
        <Button variant="outline">更多</Button>
      </Space>
    </div>
  );
}
