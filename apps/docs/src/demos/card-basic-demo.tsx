import { Card } from 'open-design-ui/card';

export function CardBasicDemo() {
  return (
    <div className="grid w-full max-w-[36rem] grid-cols-1 gap-3 sm:grid-cols-2">
      <Card title="基础卡片" extra="默认表面">
        使用 --od-card 表面与 --od-outline-border 描边承载内联内容分组。
      </Card>
      <Card title="浮起卡片" extra="悬停反馈" variant="raised" hoverable>
        与基础卡片同用 --od-card 表面，叠加柔和阴影，适合可交互摘要或工具面板。
      </Card>
    </div>
  );
}
