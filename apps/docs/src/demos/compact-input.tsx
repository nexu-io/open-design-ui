import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { PromptInput } from 'open-design-ui/prompt-input';
import { Button } from 'open-design-ui/button';
import { Modal } from 'open-design-ui/modal';
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSub,
  DropdownSubTrigger,
  DropdownTrigger,
} from 'open-design-ui/dropdown';
import {
  RiAddLine,
  RiPaletteLine,
  RiSlideshowLine,
  RiCloseLine,
  RiFolderLine,
  RiOpenaiLine,
  RiArrowDownSLine,
  RiImageLine,
  RiVideoLine,
  RiMusic2Line,
  RiFilePdf2Line,
  RiFileLine,
  RiGlobalLine,
} from 'open-design-ui/icons';

type UploadKind = 'image' | 'video' | 'audio' | 'pdf' | 'html' | 'file';

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  kind: UploadKind;
  previewUrl: string;
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

const DESIGN_CASCADER = [
  { label: '视觉风格', items: ['极简现代', '瑞士网格', '编辑杂志', '科技未来'] },
  { label: '色彩体系', items: ['OpenDesign 浅色', 'OpenDesign 深色', '自然暖白', '高对比单色'] },
  { label: '排版体系', items: ['无衬线现代', '衬线编辑', '等宽技术'] },
  { label: '交付形态', items: ['幻灯片', '落地页', '产品界面', '品牌海报'] },
] as const;

function detectKind(file: File): UploadKind {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('audio/')) return 'audio';
  if (file.type === 'text/html' || /\.html?$/i.test(file.name)) return 'html';
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return 'pdf';
  return 'file';
}

function FileKindIcon({ kind }: { kind: UploadKind }) {
  if (kind === 'pdf') return <RiFilePdf2Line className="size-4 shrink-0 text-danger-ink" />;
  if (kind === 'html') return <RiGlobalLine className="size-4 shrink-0 text-text-0" />;
  if (kind === 'image') return <RiImageLine className="size-4 shrink-0 text-text-2" />;
  if (kind === 'video') return <RiVideoLine className="size-4 shrink-0 text-text-2" />;
  if (kind === 'audio') return <RiMusic2Line className="size-4 shrink-0 text-text-2" />;
  return <RiFileLine className="size-4 shrink-0 text-text-2" />;
}

export function CompactInput() {
  const prompt =
    '像克制的 COO 一样写经营复盘——一份可商业交付的企业战略 Deck，围绕真实主题、证据链与决策目标组织。';
  const model = 'GPT-6.1-Sol';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewStrip, setPreviewStrip] = useState<HTMLDivElement | null>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string | null>('幻灯片');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => {
      setLoading(false);
      setStatus('演示运行已完成。');
    }, 6000);
    return () => clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, []);

  useEffect(() => {
    if (!previewStrip) return;
    const rail = previewStrip;
    function handleWheel(event: WheelEvent) {
      const maxScroll = rail.scrollWidth - rail.clientWidth;
      if (maxScroll <= 0) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (delta === 0) return;
      event.preventDefault();
      event.stopPropagation();
      rail.scrollLeft = Math.max(0, Math.min(maxScroll, rail.scrollLeft + delta));
    }
    rail.addEventListener('wheel', handleWheel, { passive: false });
    return () => rail.removeEventListener('wheel', handleWheel);
  }, [previewStrip]);

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    if (!picked.length) return;
    setFiles((prev) => [
      ...prev,
      ...picked.map((file, idx) => {
        const kind = detectKind(file);
        const previewUrl = URL.createObjectURL(file);
        objectUrlsRef.current.add(previewUrl);
        return {
          id: `${file.name}-${file.lastModified}-${prev.length + idx}`,
          name: file.name,
          size: file.size,
          kind,
          previewUrl,
        };
      }),
    ]);
    setStatus(`已添加 ${picked.length} 个文件`);
    event.target.value = '';
  };

  const removeFile = (target: UploadedFile) => {
    URL.revokeObjectURL(target.previewUrl);
    objectUrlsRef.current.delete(target.previewUrl);
    setFiles((prev) => prev.filter((item) => item.id !== target.id));
    setPreviewFile((current) => (current?.id === target.id ? null : current));
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,video/*,audio/*,.pdf,application/pdf,.html,.htm"
        className="hidden"
        aria-label="上传图片、视频、音频、HTML 或 PDF 文件"
        onChange={handleFiles}
      />
      <PromptInput
        mode="compact"
        defaultValue={prompt}
        placeholder="输入需求"
        loading={loading}
        onSend={() => {
          setLoading(true);
          setStatus('已触发运行演示，未提交到真实服务。');
        }}
        onStop={() => {
          setLoading(false);
          setStatus('已停止运行演示。');
        }}
        attachments={
          files.length > 0
            ? files.map((file) => (
                <div
                  key={file.id}
                  className="group/file relative flex w-[144px] shrink-0 flex-col overflow-hidden rounded-(--r2) border border-outline-border bg-(--od-bg)"
                >
                  <button
                    type="button"
                    aria-label={`预览 ${file.name}`}
                    className="flex w-full cursor-pointer flex-col border-0 bg-transparent p-0 text-left outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                    onClick={() => setPreviewFile(file)}
                  >
                    <div className="flex h-[84px] w-full items-center justify-center overflow-hidden bg-surface">
                      {file.kind === 'image' ? (
                        <img src={file.previewUrl} alt="" className="h-full w-full object-cover" />
                      ) : file.kind === 'video' ? (
                        <video
                          src={file.previewUrl}
                          muted
                          playsInline
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <RiFileLine className="size-7 text-text-muted" />
                      )}
                    </div>
                    <div className="flex w-full items-center gap-1.5 border-t border-border-faint bg-(--od-bg) px-2.5 py-2">
                      <FileKindIcon kind={file.kind} />
                      <span className="min-w-0 flex-1 truncate text-step-12 font-medium text-text-0">
                        {file.name}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    aria-label={`移除 ${file.name}`}
                    className="absolute top-1.5 right-1.5 inline-grid size-5 cursor-pointer place-items-center rounded-full bg-text-0/80 text-bg-0 opacity-0 transition-opacity duration-hover group-hover/file:opacity-100 group-focus-within/file:opacity-100 focus-visible:opacity-100"
                    onClick={() => removeFile(file)}
                  >
                    <RiCloseLine className="size-3.5" />
                  </button>
                </div>
              ))
            : undefined
        }
        tools={
          <div className="contents min-w-0 flex-1 flex-wrap items-center gap-0.5 @sm:flex">
            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="size-9 md:size-9"
              aria-label="上传图片、视频、音频或 PDF"
              icon={<RiAddLine size={18} />}
              onClick={() => fileInputRef.current?.click()}
            />
            <Dropdown>
              <DropdownTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="lg"
                    className="size-9 md:size-9 data-[popup-open]:bg-hover"
                    aria-label="设计体系"
                    icon={<RiPaletteLine size={18} />}
                  />
                }
              />
              <DropdownContent placement="bottom-start">
                {DESIGN_CASCADER.map((group) => (
                  <DropdownSub key={group.label}>
                    <DropdownSubTrigger>{group.label}</DropdownSubTrigger>
                    <DropdownContent>
                      {group.items.map((item) => (
                        <DropdownItem
                          key={item}
                          onClick={() => {
                            setSelectedStyle(item);
                            setStatus(`已选择 ${group.label} / ${item}`);
                          }}
                        >
                          {item}
                        </DropdownItem>
                      ))}
                    </DropdownContent>
                  </DropdownSub>
                ))}
              </DropdownContent>
            </Dropdown>
            {selectedStyle && (
              <Button
                type="button"
                variant="ghost"
                className="group/tag h-9 border-0 gap-1 px-2 text-(--od-accent)"
                aria-label={`清除${selectedStyle}`}
                onClick={() => setSelectedStyle(null)}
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
                {selectedStyle}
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
      <Modal
        open={Boolean(previewFile)}
        onOpenChange={(open) => {
          if (!open) setPreviewFile(null);
        }}
        title={
          previewFile ? (
            <span className="flex h-8 items-center ps-2.5 pe-4 text-step-12 leading-none font-medium">
              <span className="truncate">{previewFile.name}</span>
            </span>
          ) : (
            ''
          )
        }
        size="lg"
        className="w-[min(760px,calc(100vw-32px))] px-1 pt-3 pb-1"
        footer={null}
      >
        {previewFile ? (
          <div className="flex flex-col gap-1.5">
            {previewFile.kind === 'image' ? (
              <img
                key={previewFile.id}
                src={previewFile.previewUrl}
                alt={previewFile.name}
                className="block max-h-[60vh] w-full rounded-(--r3) bg-surface object-contain"
              />
            ) : previewFile.kind === 'video' ? (
              <video
                key={previewFile.id}
                src={previewFile.previewUrl}
                controls
                className="block max-h-[60vh] w-full rounded-(--r3) bg-surface"
              />
            ) : previewFile.kind === 'audio' ? (
              <div key={previewFile.id} className="flex flex-col gap-3 p-3">
                <audio src={previewFile.previewUrl} controls className="w-full" />
              </div>
            ) : previewFile.kind === 'pdf' ? (
              <iframe
                key={previewFile.id}
                src={previewFile.previewUrl}
                title={previewFile.name}
                className="block h-[60vh] w-full rounded-(--r3) border border-outline-border bg-surface"
              />
            ) : previewFile.kind === 'html' ? (
              <iframe
                key={previewFile.id}
                src={previewFile.previewUrl}
                title={previewFile.name}
                sandbox=""
                className="block h-[60vh] w-full rounded-(--r3) border border-outline-border bg-(--od-bg)"
              />
            ) : (
              <div
                key={previewFile.id}
                className="flex items-center justify-between gap-3 rounded-(--r3) border border-outline-border bg-surface p-4"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileKindIcon kind={previewFile.kind} />
                  <div className="min-w-0">
                    <div className="truncate text-step-14 font-medium text-text-0">
                      {previewFile.name}
                    </div>
                    <div className="text-step-12 text-text-muted">
                      {formatBytes(previewFile.size)}
                    </div>
                  </div>
                </div>
                <a
                  href={previewFile.previewUrl}
                  download={previewFile.name}
                  className="shrink-0 text-step-13 font-medium text-link underline underline-offset-4"
                >
                  下载文件
                </a>
              </div>
            )}
            {files.length > 0 ? (
              <div
                ref={setPreviewStrip}
                aria-label="已上传文件列表"
                className="flex w-full min-w-0 flex-nowrap items-stretch gap-1.5 overflow-x-auto overflow-y-hidden overscroll-contain pt-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {files.map((item) => {
                  const active = item.id === previewFile.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={active ? 'true' : undefined}
                      aria-label={`切换到 ${item.name}`}
                      onClick={() => setPreviewFile(item)}
                      className={`flex w-[112px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-(--r2) border bg-(--od-bg) p-0 text-left outline-hidden transition-[border-color,opacity] duration-hover focus-visible:ring-1 focus-visible:ring-ring ${
                        active
                          ? 'border-border-selected opacity-100'
                          : 'border-outline-border opacity-70 hover:opacity-100'
                      }`}
                    >
                      <div className="flex h-11 w-full items-center justify-center overflow-hidden bg-surface">
                        {item.kind === 'image' ? (
                          <img src={item.previewUrl} alt="" className="h-full w-full object-cover" />
                        ) : item.kind === 'video' ? (
                          <video
                            src={item.previewUrl}
                            muted
                            playsInline
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <RiFileLine className="size-4 text-text-muted" />
                        )}
                      </div>
                      <div className="flex w-full items-center gap-1 border-t border-border-faint px-1.5 py-1">
                        <FileKindIcon kind={item.kind} />
                        <span className="min-w-0 flex-1 truncate text-step-11 font-medium text-text-0">
                          {item.name}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>
      <output className="sr-only">{status}</output>
    </>
  );
}
