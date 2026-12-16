import { Tabs, TabsList, TabsTrigger, TabsIndicator, TabsPanel } from 'open-design-ui/tabs';

const SCROLLABLE_TABS = Array.from({ length: 12 }, (_, idx) => ({
  value: `s-${idx + 1}`,
  label: `标签 ${idx + 1}`,
}));

export function TabsScrollableDemo() {
  return (
    <Tabs defaultValue="s-1" variant="line" scrollable className="mx-auto w-full max-w-lg">
      <TabsList aria-label="可滚动标签页">
        {SCROLLABLE_TABS.map((item) => (
          <TabsTrigger key={item.value} value={item.value}>
            {item.label}
          </TabsTrigger>
        ))}
        <TabsIndicator />
      </TabsList>
      {SCROLLABLE_TABS.map((item) => (
        <TabsPanel key={item.value} value={item.value}>
          {item.label} 内容区 — 点击左右翻页箭头或横向滚动查看全部 12 个页签。
        </TabsPanel>
      ))}
    </Tabs>
  );
}
