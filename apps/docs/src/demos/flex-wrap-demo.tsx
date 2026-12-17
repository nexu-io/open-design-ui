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
    <div className="grid w-full gap-3">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          换行
          <Dropdown>
            <DropdownTrigger size="sm" aria-label="换行">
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
      <Flex
        wrap={wrap}
        gap="sm"
        className="min-w-0 overflow-auto rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-2 min-h-24 items-start max-w-[320px]"
      >
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className="grid shrink-0 place-items-center bg-(--N2) p-2 text-step-13 min-h-8 min-w-12 rounded-full"
          >
            {i + 1}
          </div>
        ))}
      </Flex>
    </div>
  );
}
