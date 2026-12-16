import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

export function CustomTabs() {
  const ids = Array.from({ length: 3 }, (_, i) => String(i + 1));
  return (
    <div className="grid gap-7 w-full min-w-0">
      <Tabs variant="text" sticky defaultValue="1" className="w-full min-w-0 gap-y-8">
        <TabsList aria-label="标签页">
          {ids.map((id) => (
            <TabsTrigger value={id} key={id}>
              Tab {id}
            </TabsTrigger>
          ))}
        </TabsList>
        {ids.map((id) => (
          <TabsPanel value={id} key={id} className="text-center leading-relaxed">
            标签 {id} 的内容<p>向下滚动页面，查看页签头部吸顶效果。</p>
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  );
}
