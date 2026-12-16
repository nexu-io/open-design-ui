import { Tabs, TabsList, TabsTrigger, TabsIndicator, TabsPanel } from 'open-design-ui/tabs';

export function TabsBasicDemo() {
  return (
    <Tabs defaultValue="overview" variant="line" className="w-full">
      <TabsList aria-label="基础标签页">
        <TabsTrigger value="overview">概览</TabsTrigger>
        <TabsTrigger value="tokens">设计令牌</TabsTrigger>
        <TabsTrigger value="usage">使用规范</TabsTrigger>
        <TabsTrigger value="archive" disabled>
          已归档
        </TabsTrigger>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="overview">查看组件状态、核心规范与近期更新记录。</TabsPanel>
      <TabsPanel value="tokens">查阅亮色与暗色主题下的语义颜色、字号与间距变量。</TabsPanel>
      <TabsPanel value="usage">了解键盘导航、焦点管理与组合使用建议。</TabsPanel>
      <TabsPanel value="archive">该页签已禁用。</TabsPanel>
    </Tabs>
  );
}
