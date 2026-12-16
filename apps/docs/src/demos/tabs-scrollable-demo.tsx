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

const axisOptions = [
  ['horizontal', '横向'],
  ['vertical', '纵向'],
] as const;

export function TabsScrollableDemo() {
  const [axis, setAxis] = useState<'horizontal' | 'vertical'>('horizontal');
  const ids = Array.from({ length: 20 }, (_, i) => String(i + 1));
  return (
    <div className="grid gap-7 w-full min-w-0">
      <div className="flex items-center gap-2">
        方向
        <Dropdown>
          <DropdownTrigger className="min-h-8! h-8! rounded-xl! px-3! text-step-13!" aria-label="方向">
            {axisOptions.find(([value]) => value === axis)?.[1]}
            <RiArrowDownSLine />
          </DropdownTrigger>
          <DropdownContent>
            <DropdownRadioGroup value={axis} onValueChange={(v) => setAxis(v as typeof axis)}>
              {axisOptions.map(([value, text]) => (
                <DropdownRadioItem key={value} value={value}>
                  {text}
                </DropdownRadioItem>
              ))}
            </DropdownRadioGroup>
          </DropdownContent>
        </Dropdown>
      </div>
      <Tabs
        variant="text"
        position={axis === 'horizontal' ? 'top' : 'left'}
        scrollable
        defaultValue="1"
        className="w-full min-w-0 gap-y-8"
      >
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
