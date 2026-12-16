import { useRef, useState } from 'react';
import { Input } from 'open-design-ui/input';
import { Button } from 'open-design-ui/button';
import {
  RiAddLine,
  RiPaletteLine,
  RiSlideshowLine,
  RiCloseLine,
  RiFolderLine,
  RiOpenaiLine,
  RiArrowDownSLine,
  RiArrowUpLine,
} from 'open-design-ui/icons';

export function CompactInput() {
  const prompt =
    '像克制的 COO 一样写经营复盘——一份可商业交付的企业战略 Deck，围绕真实主题、证据链与决策目标组织。';
  const [slides, setSlides] = useState(true);
  const [status, setStatus] = useState('');
  const [collapsed, setCollapsed] = useState(true);
  const [draft, setDraft] = useState(prompt);
  const panel = useRef<HTMLDivElement>(null);
  if (collapsed)
    return (
      <button
        type="button"
        onClick={() => {
          setCollapsed(false);
          requestAnimationFrame(() => panel.current?.querySelector('textarea')?.focus());
        }}
        className="flex items-center w-full max-w-[480px] gap-3 rounded-full border border-(--od-border-subtle) bg-(--od-bg) p-1 pl-4 text-sm font-normal text-text-muted focus:font-medium focus:text-text-0"
      >
        <span className="flex-1 truncate text-left">{draft || '输入需求'}</span>
        <RiArrowUpLine className="size-9 rounded-full bg-white p-2 text-[#121212]" />
      </button>
    );
  return (
    <div
      ref={panel}
      className="w-full max-w-[600px] rounded-[20px] bg-(--od-neutral-n3) p-1 [[data-theme=dark]_&]:bg-(--N1)"
      onInput={(e) => {
        if (e.target instanceof HTMLTextAreaElement) setDraft(e.target.value);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setCollapsed(true);
      }}
    >
      <Input
        defaultValue={draft}
        placeholder="输入需求"
        className="[&>div>span:empty]:hidden max-w-none! rounded-2xl! border-0! bg-(--od-bg)! p-4! [&_textarea]:mb-3 [&_textarea]:field-sizing-content [&_textarea]:min-h-14 [&_textarea]:max-h-[180px] [&_button[aria-label=发送]]:bg-white! [&_button[aria-label=发送]]:text-[#121212]!"
        onSend={() => {
          setStatus('已触发运行演示，未提交到真实服务。');
          setDraft('');
        }}
        tools={
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="secondary"
              aria-label="添加"
              icon={<RiAddLine />}
              onClick={() => setStatus('添加')}
            />
            <Button
              type="button"
              variant="secondary"
              aria-label="设计体系"
              icon={<RiPaletteLine />}
              onClick={() => setStatus('设计体系')}
            />
            {slides && (
              <Button
                type="button"
                variant="secondary"
                className="text-(--od-accent)!"
                aria-label="清除幻灯片"
                onClick={() => setSlides(false)}
              >
                <RiSlideshowLine />
                幻灯片
                <RiCloseLine />
              </Button>
            )}
            <Button
              type="button"
              className="ml-auto shrink-0"
              variant="secondary"
              title="GPT-6.1-Sol"
              onClick={() => setStatus('GPT-6.1-Sol')}
            >
              <span className="size-2 rounded-full bg-emerald-500" />
              <RiOpenaiLine className="text-text-0" />
              <span className="sr-only">GPT-6.1-Sol</span>
            </Button>
          </div>
        }
      />
      <Button type="button" variant="ghost" onClick={() => setStatus('工作目录')}>
        <RiFolderLine />
        工作目录
        <RiArrowDownSLine />
      </Button>
      <output className="sr-only">{status}</output>
    </div>
  );
}
