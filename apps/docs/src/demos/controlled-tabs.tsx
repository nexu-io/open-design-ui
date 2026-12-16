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

const activeOptions = [
  ['1', 'Tab 1'],
  ['2', 'Tab 2'],
  ['3', 'Tab 3'],
] as const;

export function ControlledTabs() {
  const ids = Array.from({ length: 3 }, (_, i) => String(i + 1));
  const [active, setActive] = useState('1');
  return (
    <div className="grid gap-7 w-full min-w-0">
      <div className="flex items-center gap-2">
        当前页签
        <Dropdown>
          <DropdownTrigger className="min-h-8! h-8! rounded-xl! px-3! text-step-13!" aria-label="当前页签">
            {activeOptions.find(([value]) => value === active)?.[1]}
            <RiArrowDownSLine />
          </DropdownTrigger>
          <DropdownContent>
            <DropdownRadioGroup value={active} onValueChange={(v) => setActive(v as typeof active)}>
              {activeOptions.map(([value, text]) => (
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
        value={active || null}
        onValueChange={(v) => setActive(String(v))}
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
