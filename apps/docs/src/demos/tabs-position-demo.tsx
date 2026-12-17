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

const positionOptions = [
  ['top', '上'],
  ['bottom', '下'],
  ['left', '左'],
  ['right', '右'],
] as const;

export function TabsPositionDemo() {
  const [position, setPosition] = useState<'top' | 'bottom' | 'left' | 'right'>('top');
  const ids = Array.from({ length: 3 }, (_, i) => String(i + 1));
  return (
    <div className="grid gap-7 w-full min-w-0">
      <div className="flex items-center gap-2">
        位置
        <Dropdown>
          <DropdownTrigger className="min-h-8! h-8! rounded-xl! px-3! text-step-13!" aria-label="位置">
            {positionOptions.find(([value]) => value === position)?.[1]}
            <RiArrowDownSLine />
          </DropdownTrigger>
          <DropdownContent>
            <DropdownRadioGroup value={position} onValueChange={(v) => setPosition(v as typeof position)}>
              {positionOptions.map(([value, text]) => (
                <DropdownRadioItem key={value} value={value}>
                  {text}
                </DropdownRadioItem>
              ))}
            </DropdownRadioGroup>
          </DropdownContent>
        </Dropdown>
      </div>
      <Tabs variant="text" position={position} defaultValue="1" className="w-full min-w-0 gap-y-8">
        <TabsList aria-label="标签页">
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
