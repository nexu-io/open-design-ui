import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

export function ControlledTabs() {
  const [active, setActive] = useState('概览');
  const items = ['概览', '设计变量', '设置'];
  return (
    <Tabs value={active} onValueChange={(v) => setActive(String(v))} className="w-full min-w-0">
      <label>
        当前页签{' '}
        <select value={active} onChange={(e) => setActive(e.target.value)}>
          {items.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <TabsList aria-label="受控模式">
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
