import { TabsSliding } from 'open-design-ui/tabs-sliding';

export function SlidingNavigation() {
  return (
    <TabsSliding
      label="组件导航"
      items={[
        { value: 'overview', label: '概览', content: '查看组件与状态。' },
        { value: 'tokens', label: '设计变量', content: '查看颜色、字号、间距和圆角。' },
        { value: 'usage', label: '使用说明', content: '使用方向键在标签之间切换。' },
      ]}
    />
  );
}
