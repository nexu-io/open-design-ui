import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

export function TabsEditableDemo() {
  const [ids, setIds] = useState(['1', '2', '3']);
  const [next, setNext] = useState(4);
  function add() {
    setIds([...ids, String(next)]);
    setActive(String(next));
    setNext(next + 1);
  }
  function remove(id: string) {
    const rest = ids.filter((i) => i !== id);
    setIds(rest);
    if (active === id) setActive(rest[Math.max(0, ids.indexOf(id) - 1)] ?? '');
  }
  const [active, setActive] = useState('1');
  return (
    <div className="grid gap-7 w-full min-w-0">
      <Tabs
        variant="rounded"
        editable
        onAdd={add}
        onRemove={remove}
        value={active || null}
        onValueChange={(v) => setActive(String(v))}
        className="w-full min-w-0 gap-y-8"
      >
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
      {!ids.length && <p>暂无页签，点击 + 新增。</p>}
    </div>
  );
}
