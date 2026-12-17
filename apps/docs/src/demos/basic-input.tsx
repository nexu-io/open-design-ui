import { cn } from 'open-design-ui/cn';

export function BasicInput() {
  return (
    <input
      type="text"
      aria-label="文本输入框"
      defaultValue="像克制的 COO 一样写经营复盘——一份可商业交付的企业战略 Deck，围绕真实主题、证据链与决策目标组织。"
      placeholder="输入需求"
      className={cn(
        'mx-auto block h-[38px] w-full max-w-[400px] rounded-(--r3) px-2',
        'border border-outline-border bg-(--od-bg) outline-none ring-outline-border focus:ring-1',
        'font-sans text-step-14 font-normal text-text-muted focus:font-medium focus:text-text-0',
        'text-ellipsis focus:text-clip',
      )}
    />
  );
}
