import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

export function TabsDraggableDemo() {
  const [ids, setIds] = useState(['1', '2', '3']);
  function reorder(from: number, to: number) {
    const result = [...ids];
    result.splice(to, 0, ...result.splice(from, 1));
    setIds(result);
  }
  return (
    <div className="grid gap-7 w-full min-w-0">
      <Tabs variant="text" draggable onReorder={reorder} defaultValue="1" className="w-full min-w-0 gap-y-8">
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
