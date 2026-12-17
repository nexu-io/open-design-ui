import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';
import { RiHome5Line, RiPaletteLine, RiCodeSSlashLine } from 'open-design-ui/icons';

export function TabsWithIconDemo() {
  const ids = Array.from({ length: 3 }, (_, i) => String(i + 1));
  return (
    <div className="grid gap-7 w-full min-w-0">
      <Tabs variant="text" defaultValue="1" className="w-full min-w-0 gap-y-8">
        <TabsList aria-label="标签页">
          {ids.map((id) => (
            <TabsTrigger
              icon={[<RiHome5Line />, <RiPaletteLine />, <RiCodeSSlashLine />][Number(id) - 1]}
              value={id}
              key={id}
            >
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
