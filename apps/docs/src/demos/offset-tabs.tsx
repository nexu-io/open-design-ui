import { useState } from 'react';
import { type TabsScrollAlign, Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

export function OffsetTabs() {
  const [align, setAlign] = useState<TabsScrollAlign>('auto');
  const items = Array.from({ length: 16 }, (_, i) => '项目 ' + (i + 1));
  return (
    <Tabs defaultValue="项目 8" scrollable className="w-full min-w-0">
      <label>
        对齐{' '}
        <select value={align} onChange={(e) => setAlign(e.target.value as TabsScrollAlign)}>
          <option value="auto">自动</option>
          <option value="start">起始</option>
          <option value="center">居中</option>
          <option value="end">末尾</option>
        </select>
      </label>
      <TabsList aria-label="滚动偏移位置" scrollAlign={align}>
        {items.map((x) => (
          <TabsTrigger value={x} key={x}>
            {x}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((x) => (
        <TabsPanel key={x} value={x}>
          {x}内容
        </TabsPanel>
      ))}
    </Tabs>
  );
}
