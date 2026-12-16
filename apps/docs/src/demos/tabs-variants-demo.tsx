import {
  type TabsVariant,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsIndicator,
  TabsPanel,
} from 'open-design-ui/tabs';

const TABS_VARIANT_SPECS: ReadonlyArray<{
  variant: TabsVariant;
  label: string;
  withIndicator?: boolean;
}> = [
  { variant: 'line', label: 'line · 线型', withIndicator: true },
  { variant: 'text', label: 'text · 纯文字' },
  { variant: 'rounded', label: 'rounded · 圆角填充' },
  { variant: 'capsule', label: 'capsule · 胶囊' },
  { variant: 'sliding', label: 'sliding · 滑动胶囊' },
  { variant: 'card', label: 'card · 卡片' },
];

export function TabsVariantsDemo() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-2">
      {TABS_VARIANT_SPECS.map(({ variant, label, withIndicator }) => (
        <div key={variant} className="flex min-w-0 flex-col gap-2.5">
          <span className="text-step-11 font-medium text-text-muted">{label}</span>
          <Tabs defaultValue="tab-1" variant={variant}>
            <TabsList aria-label={`${variant} 类型标签页`}>
              <TabsTrigger value="tab-1">概览</TabsTrigger>
              <TabsTrigger value="tab-2">令牌</TabsTrigger>
              <TabsTrigger value="tab-3">规范</TabsTrigger>
              {withIndicator ? <TabsIndicator /> : null}
            </TabsList>
            <TabsPanel value="tab-1">{label} — 概览内容</TabsPanel>
            <TabsPanel value="tab-2">{label} — 令牌内容</TabsPanel>
            <TabsPanel value="tab-3">{label} — 规范内容</TabsPanel>
          </Tabs>
        </div>
      ))}
    </div>
  );
}
