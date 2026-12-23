import { Tabs, TabsList, TabsPanel, TabsTrigger } from "./tabs.js";
import { cn } from "./cn.js";
import type { ReactNode } from "react";
export interface TabsSlidingProps {
  items: readonly { value: string; label: ReactNode; content: ReactNode }[];
  label: string;
  className?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}
export function TabsSliding({ items, label, className, defaultValue, onValueChange }: TabsSlidingProps) {
  return (
    <div
      data-slot="tabs-sliding"
      data-odui-component="tabs-sliding"
      className={cn("min-w-0", className)}
    >
      <Tabs
        defaultValue={defaultValue ?? items[0]?.value}
        onValueChange={(v) => onValueChange?.(String(v))}
        variant="sliding"
      >
        <TabsList aria-label={label}>
          {items.map((item) => (
            <TabsTrigger
              value={item.value}
              key={item.value}
              className="text-step-13 data-[active]:font-normal"
            >
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {items.map((item) => (
          <TabsPanel key={item.value} value={item.value}>
            {item.content}
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  );
}
