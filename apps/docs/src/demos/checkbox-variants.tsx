import { Checkbox } from 'open-design-ui/checkbox';

export function CheckboxVariants() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Checkbox defaultChecked>品牌色（默认）</Checkbox>
      <Checkbox variant="white" defaultChecked>白色</Checkbox>
      <Checkbox variant="white" indeterminate disabled>白色半选</Checkbox>
    </div>
  );
}
