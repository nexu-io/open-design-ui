import { RiLayoutGridLine } from 'open-design-ui/icons';
import { TabsSliding } from 'open-design-ui/tabs-sliding';

export function SlidingNavigation() {
  return (
    <TabsSliding
      label="组件导航"
      items={[
        {
          value: 'overview',
          label: (
            <span className="inline-flex items-center gap-1">
              <RiLayoutGridLine />
              概览
            </span>
          ),
          content: null,
        },
        { value: 'tokens', label: '设计变量', content: null },
        { value: 'usage', label: '使用说明', content: null },
      ]}
    />
  );
}
