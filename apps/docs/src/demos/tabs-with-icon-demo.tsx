import { Tabs, TabsList, TabsTrigger, TabsIndicator, TabsPanel } from 'open-design-ui/tabs';
import { RiHome5Line, RiPaletteLine, RiCodeSSlashLine } from 'open-design-ui/icons';

export function TabsWithIconDemo() {
  return (
    <Tabs defaultValue="home" variant="line" className="w-full">
      <TabsList aria-label="带图标的标签页">
        <TabsTrigger value="home" icon={<RiHome5Line />}>
          工作台
        </TabsTrigger>
        <TabsTrigger value="palette" icon={<RiPaletteLine />}>
          主题样式
        </TabsTrigger>
        <TabsTrigger value="code" icon={<RiCodeSSlashLine />}>
          代码集成
        </TabsTrigger>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="home">快速浏览当前工作区下的活跃项目与草稿。</TabsPanel>
      <TabsPanel value="palette">管理全局品牌色、圆角阶梯与明暗模式令牌。</TabsPanel>
      <TabsPanel value="code">按需引入 open-design-ui 子路径组件与样式表。</TabsPanel>
    </Tabs>
  );
}
