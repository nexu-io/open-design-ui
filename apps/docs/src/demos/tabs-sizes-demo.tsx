import { type TabsSize, Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

const TABS_SIZE_SPECS: ReadonlyArray<{ size: TabsSize; label: string }> = [
  { size: 'mini', label: 'mini · 12px' },
  { size: 'small', label: 'small · 14px' },
  { size: 'large', label: 'large · 16px' },
];

export function TabsSizesDemo() {
  return (
    <div className="flex w-full flex-col gap-6">
      {TABS_SIZE_SPECS.map(({ size, label }) => (
        <div key={size} className="flex flex-col gap-2">
          <span className="text-step-11 font-medium text-text-muted">{label}</span>
          <Tabs defaultValue="a" variant="sliding" size={size}>
            <TabsList aria-label={`${size} 尺寸标签页`}>
              <TabsTrigger value="a">设计稿</TabsTrigger>
              <TabsTrigger value="b">原型交互</TabsTrigger>
              <TabsTrigger value="c">切图标注</TabsTrigger>
            </TabsList>
            <TabsPanel value="a">当前尺寸：{label} — 设计稿视图</TabsPanel>
            <TabsPanel value="b">当前尺寸：{label} — 原型交互视图</TabsPanel>
            <TabsPanel value="c">当前尺寸：{label} — 切图标注视图</TabsPanel>
          </Tabs>
        </div>
      ))}
    </div>
  );
}
