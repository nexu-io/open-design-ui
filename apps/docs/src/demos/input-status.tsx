import { Input } from 'open-design-ui/input';

export function InputStatus() {
  return (
    <div className="mx-auto grid w-full max-w-[400px] gap-4">
      <Input size="large" aria-label="错误状态" placeholder="error status" status="error" />
      <Input size="large" aria-label="禁用状态" placeholder="disabled input" disabled />
      <Input size="large" aria-label="警告状态" placeholder="warning status" status="warning" />
    </div>
  );
}
