import { useState } from 'react';
import { PromptInput } from 'open-design-ui/prompt-input';
import { Button } from 'open-design-ui/button';
import {
  RiAddLine,
  RiPaletteLine,
  RiSlideshowLine,
  RiCloseLine,
  RiFolderLine,
  RiOpenaiLine,
  RiArrowDownSLine,
} from 'open-design-ui/icons';

export function CompactInput() {
  const prompt =
    '像克制的 COO 一样写经营复盘——一份可商业交付的企业战略 Deck，围绕真实主题、证据链与决策目标组织。';
  const model = 'GPT-6.1-Sol';
  const [slides, setSlides] = useState(true);
  const [status, setStatus] = useState('');
  return (
    <>
      <PromptInput
        mode="compact"
        defaultValue={prompt}
        placeholder="输入需求"
        onSend={() => {
          setStatus('已触发运行演示，未提交到真实服务。');
        }}
        tools={
          <div className="contents min-w-0 flex-1 flex-wrap items-center gap-0.5 @sm:flex">
            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="size-9 md:size-9"
              aria-label="添加"
              icon={<RiAddLine size={18} />}
              onClick={() => setStatus('添加')}
            />
            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="size-9 md:size-9"
              aria-label="设计体系"
              icon={<RiPaletteLine size={18} />}
              onClick={() => setStatus('设计体系')}
            />
            {slides && (
              <Button
                type="button"
                variant="ghost"
                className="group/tag h-9 border-0 gap-1 px-2 text-(--od-accent)"
                aria-label="清除幻灯片"
                onClick={() => setSlides(false)}
              >
                <span className="relative inline-grid size-4 shrink-0 place-items-center [&>svg]:col-start-1 [&>svg]:row-start-1 [&>svg]:size-4">
                  <RiSlideshowLine
                    className="motion-safe:transition-opacity duration-hover
                      group-hover/tag:opacity-0 group-focus-visible/tag:opacity-0
                      group-data-[preview-state=hover]/tag:opacity-0 group-data-[preview-state=focus]/tag:opacity-0"
                  />
                  <RiCloseLine
                    className="opacity-0 motion-safe:transition-opacity duration-hover
                      group-hover/tag:opacity-100 group-focus-visible/tag:opacity-100
                      group-data-[preview-state=hover]/tag:opacity-100 group-data-[preview-state=focus]/tag:opacity-100"
                  />
                </span>
                幻灯片
              </Button>
            )}
            <span className="ml-auto flex w-36 max-w-full justify-end">
              <Button
                type="button"
                className="group/model h-9 max-w-full border-0 px-[15px]"
                variant="ghost"
                aria-label={model}
                onClick={() => setStatus(model)}
              >
                <span className="size-2 shrink-0 rounded-full bg-success" />
                <RiOpenaiLine className="text-text-0" />
                <span
                  className="-ms-(--Spacing-4) max-w-0 truncate text-step-12 font-semibold leading-tight opacity-0
                    motion-safe:transition-[max-width,margin-inline-start,opacity] motion-safe:duration-[180ms,180ms,120ms] ease-(--od-ease-out)
                    group-hover/model:ms-0 group-hover/model:max-w-40 group-hover/model:opacity-100
                    group-focus-visible/model:ms-0 group-focus-visible/model:max-w-40 group-focus-visible/model:opacity-100
                    group-aria-expanded/model:ms-0 group-aria-expanded/model:max-w-40 group-aria-expanded/model:opacity-100
                    group-data-[preview-state=hover]/model:ms-0 group-data-[preview-state=hover]/model:max-w-40 group-data-[preview-state=hover]/model:opacity-100
                    group-data-[preview-state=focus]/model:ms-0 group-data-[preview-state=focus]/model:max-w-40 group-data-[preview-state=focus]/model:opacity-100"
                >
                  {model}
                </span>
              </Button>
            </span>
          </div>
        }
        footer={
          <Button
            type="button"
            variant="ghost"
            className="ms-3 mt-1 ps-[9px] pe-[15px]"
            onClick={() => setStatus('工作目录')}
          >
            <RiFolderLine />
            工作目录
            <RiArrowDownSLine />
          </Button>
        }
      />
      <output className="sr-only">{status}</output>
    </>
  );
}
