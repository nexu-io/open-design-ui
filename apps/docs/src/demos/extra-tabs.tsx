import { RiArrowRightLine } from 'open-design-ui/icons';
import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

export function ExtraTabs() {
  const ids = Array.from({ length: 3 }, (_, i) => String(i + 1));
  const [active, setActive] = useState('1');
  return (
    <div className="grid gap-7 w-full min-w-0">
      <Tabs
        variant="text"
        value={active || null}
        onValueChange={(v) => setActive(String(v))}
        className="w-full min-w-0 gap-y-8"
      >
        <TabsList
          extra={
            <button
              type="button"
              aria-label="切换下一项"
              onClick={() => setActive(String((Number(active) % 3) + 1))}
            >
              <RiArrowRightLine />
            </button>
          }
          aria-label="标签页"
        >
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
