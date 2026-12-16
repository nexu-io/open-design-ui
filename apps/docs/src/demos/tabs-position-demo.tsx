import { useState } from 'react';
import {
  type TabsPosition,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsIndicator,
  TabsPanel,
} from 'open-design-ui/tabs';
import { Button } from 'open-design-ui/button';

const TABS_POSITION_OPTIONS: ReadonlyArray<{ value: TabsPosition; label: string }> = [
  { value: 'top', label: '顶部 top' },
  { value: 'bottom', label: '底部 bottom' },
  { value: 'left', label: '左侧 left' },
  { value: 'right', label: '右侧 right' },
];

export function TabsPositionDemo() {
  const [position, setPosition] = useState<TabsPosition>('top');

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {TABS_POSITION_OPTIONS.map((option) => (
          <Button
            key={option.value}
            type="button"
            size="xs"
            variant={position === option.value ? 'primary' : 'secondary'}
            onClick={() => setPosition(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      <Tabs defaultValue="general" variant="line" position={position} className="w-full">
        <TabsList aria-label="不同方向的标签页">
          <TabsTrigger value="general">基础设置</TabsTrigger>
          <TabsTrigger value="appearance">外观主题</TabsTrigger>
          <TabsTrigger value="shortcuts">快捷键</TabsTrigger>
          <TabsIndicator />
        </TabsList>
        <TabsPanel value="general" className="rounded-lg border border-(--od-border-subtle) p-4">
          配置工作区名称、默认语言与项目保存行为。
        </TabsPanel>
        <TabsPanel value="appearance" className="rounded-lg border border-(--od-border-subtle) p-4">
          切换浅色、深色或跟随系统的界面显示方案。
        </TabsPanel>
        <TabsPanel value="shortcuts" className="rounded-lg border border-(--od-border-subtle) p-4">
          自定义画布缩放、组件检索与常用编辑快捷键。
        </TabsPanel>
      </Tabs>
    </div>
  );
}
