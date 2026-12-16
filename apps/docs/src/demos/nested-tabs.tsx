import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

export function NestedTabs() {
  const ids = Array.from({ length: 3 }, (_, i) => String(i + 1));
  return (
    <div className="grid gap-7 w-full min-w-0">
      <Tabs variant="text" defaultValue="1" className="w-full min-w-0 gap-y-8">
        <TabsList aria-label="标签页">
          {ids.map((id) => (
            <TabsTrigger value={id} key={id}>
              Tab {id}
            </TabsTrigger>
          ))}
        </TabsList>
        {ids.map((id) => (
          <TabsPanel value={id} key={id} className="text-center leading-relaxed">
            {id === '1' ? (
              <Tabs variant="text" defaultValue="1" className="w-full min-w-0 gap-y-8">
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
            ) : (
              <>标签 {id} 的内容</>
            )}
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  );
}
