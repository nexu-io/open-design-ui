import {
  Dropdown,
  DropdownTrigger,
  DropdownContent,
  DropdownRadioGroup,
  DropdownRadioItem,
} from 'open-design-ui/dropdown';
import { RiArrowDownSLine } from 'open-design-ui/icons';
import { useState } from 'react';
import { Flex } from 'open-design-ui/flex';

const directionOptions = [
  ['horizontal', '水平'],
  ['vertical', '垂直'],
] as const;

export function FlexBasicDemo() {
  const [direction, setDirection] = useState<'horizontal' | 'vertical'>('horizontal');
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
      </div>
      <Flex direction={direction} className="min-w-0 overflow-auto ">
        {' '}
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            className="grid min-w-16 place-items-center rounded-lg bg-(--od-shell) p-4"
            style={{ flexShrink: 0, width: 80, minHeight: 48 }}
          >
            {i + 1}
          </div>
        ))}
      </Flex>
    </div>
  );
}
