import { Divider } from 'open-design-ui/divider';

export function HorizontalDivider() {
  return (
    <div className="flex w-full flex-col gap-4">
      <p>内容区块一</p>
      <Divider />
      <p>内容区块二</p>
    </div>
  );
}
