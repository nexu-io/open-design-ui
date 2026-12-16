import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

export function CustomTabs() {
  const items = ['概览', '设计变量', '设置'];
  return (
    <Tabs defaultValue="概览" variant="text" sticky className="max-h-56 w-full min-w-0 overflow-y-auto">
      <TabsList aria-label="自定义选项卡头部" className="rounded-xl bg-(--od-raised) p-2 shadow-sm">
        {items.map((x) => (
          <TabsTrigger value={x} key={x}>
            {x}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((x) => (
        <TabsPanel key={x} value={x}>
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i} className="py-2">
              {x}内容 {i + 1}
            </p>
          ))}
        </TabsPanel>
      ))}
    </Tabs>
  );
}
