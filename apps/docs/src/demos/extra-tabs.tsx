import { Button } from 'open-design-ui/button';
import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

export function ExtraTabs() {
  const [active, setActive] = useState('概览');
  const items = ['概览', '设计变量', '设置'];
  return (
    <Tabs value={active} onValueChange={(v) => setActive(String(v))} className="w-full min-w-0">
      <TabsList
        aria-label="附加"
        extra={
          <Button size="xs" onClick={() => setActive('设置')}>
            设置
          </Button>
        }
      >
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
