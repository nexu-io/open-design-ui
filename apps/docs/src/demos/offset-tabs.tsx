import {
  Dropdown,
  DropdownTrigger,
  DropdownContent,
  DropdownRadioGroup,
  DropdownRadioItem,
} from 'open-design-ui/dropdown';
import { RiArrowDownSLine } from 'open-design-ui/icons';
import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

const alignOptions = [
  ['auto', '自动'],
  ['start', '起始'],
  ['center', '居中'],
  ['end', '末尾'],
] as const;

export function OffsetTabs() {
  const [align, setAlign] = useState<'auto' | 'start' | 'center' | 'end'>('auto');
  const ids = Array.from({ length: 20 }, (_, i) => String(i + 1));
  return (
    <div className="grid gap-7 w-full min-w-0">
      <div className="flex items-center gap-2">
        对齐
        <Dropdown>
          <DropdownTrigger className="min-h-8! h-8! rounded-xl! px-3! text-step-13!" aria-label="对齐">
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
      <Tabs variant="text" scrollable defaultValue="1" className="w-full min-w-0 gap-y-8">
        <TabsList scrollAlign={align} aria-label="标签页">
          {ids.map((id) => (
            <TabsTrigger value={id} key={id}>
              Tab {id}
            </TabsTrigger>
          ))}
        </TabsList>
        {ids.map((id) => (
          <TabsPanel value={id} key={id} className="text-center leading-relaxed">
            标签 {id} 的内容
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  );
}
