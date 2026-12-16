import { Cascader } from 'open-design-ui/cascader';

export function ClearCascader() {
  return (
    <Cascader
      mode="clear"
      label="可清空"
      defaultValue="示例"
      defaultOpen
      suggestions={(value) => [1, 2, 3].map((count) => value.trim().repeat(count))}
    />
  );
}
