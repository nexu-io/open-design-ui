import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

export function TabsDraggableDemo() {
  const [items, setItems] = useState([
    { value: 'overview', label: '概览' },
    { value: 'spec', label: '设计规范' },
    { value: 'motion', label: '动效参数' },
    { value: 'code', label: '代码片段' },
    { value: 'changelog', label: '更新日志' },
  ]);
  const [active, setActive] = useState('overview');

  const handleReorder = (fromIndex: number, toIndex: number) => {
    setItems((prev) => {
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length
      ) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <Tabs
        value={active}
        onValueChange={(value) => setActive(String(value))}
        variant="rounded"
        draggable
        scrollable
        onReorder={handleReorder}
        className="w-full"
      >
        <TabsList aria-label="可拖拽排序标签页">
          {items.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {items.map((item) => (
          <TabsPanel key={item.value} value={item.value}>
            当前面板：{item.label}。按住页签拖动排序，或聚焦后使用 Alt + ← / → 调整顺序。
          </TabsPanel>
        ))}
      </Tabs>
      <p className="m-0 text-step-12 text-text-muted" role="status">
        当前顺序：{items.map((item) => item.label).join(' → ')}
      </p>
    </div>
  );
}
