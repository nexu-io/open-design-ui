import { TabsSliding } from 'open-design-ui/tabs-sliding';

export function TabsSlidingDemo() {
  return (
    <TabsSliding
      label="内容视图"
      items={[
        { value: 'overview', label: '概览', content: '查看组件核心能力与推荐场景。' },
        { value: 'tokens', label: '设计变量', content: '所有配色、圆角与间距来自语义变量。' },
        { value: 'a11y', label: '无障碍', content: '支持方向键、Home 与 End 键盘切换。' },
      ]}
    />
  );
}
