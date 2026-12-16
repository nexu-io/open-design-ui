import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

export function NestedTabs() {
  const items = ['概览', '设计变量', '设置'];
  return (
    <Tabs defaultValue="概览" className="w-full min-w-0">
      <TabsList aria-label="嵌套使用">
        {items.map((x) => (
          <TabsTrigger value={x} key={x}>
            {x}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsPanel value="概览" keepMounted>
        <Tabs defaultValue="颜色" variant="rounded">
          <TabsList aria-label="设计基础">
            <TabsTrigger value="颜色">颜色</TabsTrigger>
            <TabsTrigger value="间距">间距</TabsTrigger>
          </TabsList>
          <TabsPanel value="颜色">品牌色</TabsPanel>
          <TabsPanel value="间距">间距规范</TabsPanel>
        </Tabs>
      </TabsPanel>
      {items.slice(1).map((x) => (
        <TabsPanel key={x} value={x}>
          {x}内容
        </TabsPanel>
      ))}
    </Tabs>
  );
}
