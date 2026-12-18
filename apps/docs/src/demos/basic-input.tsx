import { Input } from 'open-design-ui/input';

export function BasicInput() {
  return (
    <Input
      size="large"
      aria-label="文本输入框"
      defaultValue="像克制的 COO 一样写经营复盘——一份可商业交付的企业战略 Deck，围绕真实主题、证据链与决策目标组织。"
      placeholder="输入需求"
      className="mx-auto max-w-[400px] rounded-(--r3)"
      inputClassName="px-2 text-ellipsis text-text-muted focus:text-clip focus:font-medium focus:text-text-0"
    />
  );
}
