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
    <div className="grid w-full gap-3">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          方向
          <Dropdown>
            <DropdownTrigger className="min-h-8! h-8! rounded-xl! px-3! text-step-13!" aria-label="方向">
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
      <Flex
        direction={direction}
        className="min-w-0 overflow-auto rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-2 min-h-24 items-start"
      >
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            className="grid shrink-0 place-items-center bg-(--N2) p-2 text-step-13 min-h-9 min-w-9 rounded"
          >
            {i + 1}
          </div>
        ))}
      </Flex>
    </div>
  );
}
