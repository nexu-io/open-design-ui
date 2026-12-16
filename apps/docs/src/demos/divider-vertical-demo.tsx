import { Divider } from 'open-design-ui/divider';

export function DividerVerticalDemo() {
  return (
    <div className="flex items-center gap-3">
      设计
      <Divider orientation="vertical" />
      开发
      <Divider orientation="vertical" />
      交付
    </div>
  );
}
