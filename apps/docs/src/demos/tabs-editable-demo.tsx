import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

export function TabsEditableDemo() {
  const [items, setItems] = useState([
    { value: 'tab-1', label: '画布 1' },
    { value: 'tab-2', label: '画布 2' },
    { value: 'tab-3', label: '画布 3' },
  ]);
  const [nextId, setNextId] = useState(4);
  const [active, setActive] = useState('tab-1');

  const handleAdd = () => {
    const value = `tab-${nextId}`;
    setItems((prev) => [...prev, { value, label: `画布 ${nextId}` }]);
    setActive(value);
    setNextId((id) => id + 1);
  };

  const handleRemove = (removedValue: string) => {
    setItems((prev) => {
      const idx = prev.findIndex((item) => item.value === removedValue);
      const next = prev.filter((item) => item.value !== removedValue);
      if (active === removedValue && next.length > 0) {
        setActive(next[Math.min(idx, next.length - 1)].value);
      }
      return next;
    });
  };

  return (
    <Tabs
      value={active}
      onValueChange={(value) => setActive(String(value))}
      variant="rounded"
      editable
      addLabel="新增画布页签"
      onAdd={handleAdd}
      onRemove={handleRemove}
      className="w-full"
    >
      <TabsList aria-label="可动态增删的标签页">
        {items.map((item) => (
          <TabsTrigger key={item.value} value={item.value} removeLabel={`关闭 ${item.label}`}>
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.length > 0 ? (
        items.map((item) => (
          <TabsPanel key={item.value} value={item.value}>
            正在编辑「{item.label}」，点击右侧 + 号新增页签，或点击页签内 × 按钮关闭。
          </TabsPanel>
        ))
      ) : (
        <p className="m-0 text-step-12 text-text-muted">暂无画布，请点击上方 + 按钮新增页签。</p>
      )}
    </Tabs>
  );
}
