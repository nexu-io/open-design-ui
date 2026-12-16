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

const justifyOptions = [
  ['start', '起点'],
  ['center', '居中'],
  ['end', '终点'],
  ['between', '两端对齐'],
  ['around', '两侧留白'],
  ['evenly', '均匀分布'],
] as const;
const alignOptions = [
  ['start', '起点'],
  ['center', '居中'],
  ['end', '终点'],
  ['stretch', '拉伸'],
] as const;

export function FlexAlignDemo() {
  const [justify, setJustify] = useState<'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'>(
    'start'
  );
  const [align, setAlign] = useState<'start' | 'center' | 'end' | 'stretch'>('start');
  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          主轴对齐
          <Dropdown>
            <DropdownTrigger aria-label="主轴对齐">
              {justifyOptions.find(([value]) => value === justify)?.[1]}
              <RiArrowDownSLine />
            </DropdownTrigger>
            <DropdownContent>
              <DropdownRadioGroup value={justify} onValueChange={(v) => setJustify(v as typeof justify)}>
                {justifyOptions.map(([value, text]) => (
                  <DropdownRadioItem key={value} value={value}>
                    {text}
                  </DropdownRadioItem>
                ))}
              </DropdownRadioGroup>
            </DropdownContent>
          </Dropdown>
        </div>
        <div className="flex items-center gap-2">
          交叉轴对齐
          <Dropdown>
            <DropdownTrigger aria-label="交叉轴对齐">
              {alignOptions.find(([value]) => value === align)?.[1]}
              <RiArrowDownSLine />
            </DropdownTrigger>
            <DropdownContent>
              <DropdownRadioGroup value={align} onValueChange={(v) => setAlign(v as typeof align)}>
                {alignOptions.map(([value, text]) => (
                  <DropdownRadioItem key={value} value={value}>
                    {text}
                  </DropdownRadioItem>
                ))}
              </DropdownRadioGroup>
            </DropdownContent>
          </Dropdown>
        </div>
      </div>
      <Flex justify={justify} align={align} className="min-w-0 overflow-auto min-h-40">
        {' '}
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            className="grid min-w-16 place-items-center rounded-lg bg-(--od-shell) p-4"
            style={{ flexShrink: 0, width: 80, minHeight: 40 + i * 16 }}
          >
            {i + 1}
          </div>
        ))}
      </Flex>
    </div>
  );
}
