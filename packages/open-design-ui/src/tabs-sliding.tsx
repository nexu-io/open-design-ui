import { forwardRef, type ReactNode } from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";
import { Tabs, TabsList, TabsPanel, TabsTrigger, type TabsSize } from "./tabs.js";

export interface TabsSlidingItem {
  value: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsSlidingProps {
  items: readonly TabsSlidingItem[];
  label: string;
  className?: string;
  value?: string;
  defaultValue?: string;
  size?: TabsSize;
  onValueChange?: (value: string) => void;
  "data-preview-state"?: PreviewState;
}

export const TabsSliding = forwardRef<HTMLDivElement, TabsSlidingProps>(function TabsSliding(
  {
    items,
    label,
    className,
    value,
    defaultValue,
    size,
    onValueChange,
    "data-preview-state": previewState,
  },
  ref
) {
  return (
    <div
      ref={ref}
      data-slot="tabs-sliding"
      data-odui-component="tabs-sliding"
      data-preview-state={previewState}
      className={cn("min-w-0", className)}
    >
      <Tabs
        value={value}
        defaultValue={defaultValue ?? items[0]?.value}
        size={size}
        onValueChange={(v) => onValueChange?.(String(v))}
        variant="sliding"
      >
        <TabsList aria-label={label}>
          {items.map((item) => (
            <TabsTrigger
              value={item.value}
              key={item.value}
              disabled={item.disabled}
              data-preview-state={previewState}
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
});
TabsSliding.displayName = "TabsSliding";
