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

const wrapOptions = [
  ['wrap', '自动换行'],
  ['nowrap', '保持单行'],
] as const;

export function FlexWrapDemo() {
  const [wrap, setWrap] = useState<'wrap' | 'nowrap'>('wrap');
  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          换行
          <Dropdown>
            <DropdownTrigger aria-label="换行">
              {wrapOptions.find(([value]) => value === wrap)?.[1]}
              <RiArrowDownSLine />
            </DropdownTrigger>
            <DropdownContent>
              <DropdownRadioGroup value={wrap} onValueChange={(v) => setWrap(v as typeof wrap)}>
                {wrapOptions.map(([value, text]) => (
                  <DropdownRadioItem key={value} value={value}>
                    {text}
                  </DropdownRadioItem>
                ))}
              </DropdownRadioGroup>
            </DropdownContent>
          </Dropdown>
        </div>
      </div>
      <Flex wrap={wrap} className="min-w-0 overflow-auto ">
        {' '}
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className="grid min-w-16 place-items-center rounded-lg bg-(--od-shell) p-4"
            style={{ flexShrink: 0, width: '22%', minHeight: 48 }}
          >
            {i + 1}
          </div>
        ))}
      </Flex>
    </div>
  );
}
