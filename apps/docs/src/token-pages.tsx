import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from 'react';
import { DocIcon } from './icons';
import { useCopyFeedback } from './copy-button';
import {
  buildExportCss,
  buildExportJson,
  compositeColor,
  contrastRatio,
  formatColorDisplay,
  getColorEntries,
  getPageBackgroundHex,
  radiusEntries,
  spacingEntries,
  textEntries,
  TOTAL_TOKEN_COUNT,
  type ColorEntry,
  type NumericEntry,
  type ResolvedTheme,
} from './token-data';

function useCopyAction() {
  const notify = useCopyFeedback();
  return async (value: string, label?: string) => {
    try {
      await navigator.clipboard.writeText(value);
      notify(label ? `已复制 ${label}` : `已复制 ${value.length > 56 ? '代码' : value}`);
    } catch {
      notify('复制失败，请手动复制。');
    }
  };
}

function isOutsideDialogBox(dialog: HTMLDialogElement, clientX: number, clientY: number): boolean {
  const rect = dialog.getBoundingClientRect();
  return clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom;
}

export function useDialogBackdropClose(dialogRef: RefObject<HTMLDialogElement | null>, onClose: () => void) {
  const startedOnBackdropRef = useRef(false);

  const onPointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    const el = dialogRef.current;
    startedOnBackdropRef.current = Boolean(
      el && event.target === el && isOutsideDialogBox(el, event.clientX, event.clientY),
    );
  };

  const onClick = (event: MouseEvent<HTMLDialogElement>) => {
    const el = dialogRef.current;
    const shouldClose =
      startedOnBackdropRef.current &&
      Boolean(el && event.target === el && isOutsideDialogBox(el, event.clientX, event.clientY));
    startedOnBackdropRef.current = false;
    if (shouldClose) onClose();
  };

  return { onPointerDown, onClick };
}

export function ColorDetailDialog({
  entry,
  theme,
  onClose,
}: {
  entry: ColorEntry | null;
  theme: ResolvedTheme;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const backdropHandlers = useDialogBackdropClose(dialogRef, onClose);
  const copy = useCopyAction();

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (entry && !el.open) el.showModal();
    if (!entry && el.open) el.close();
  }, [entry]);

  if (!entry) return <dialog ref={dialogRef} className="od-dialog" aria-label="颜色详情" />;

  const pageBg = getPageBackgroundHex(theme);
  const composite = entry.hex ? compositeColor(entry.hex, entry.alpha, pageBg) : null;
  const whiteContrast = composite ? contrastRatio(composite, '#FFFFFF') : null;
  const darkContrast = composite ? contrastRatio(composite, '#121212') : null;
  const swatchInk =
    whiteContrast !== null && darkContrast !== null
      ? whiteContrast > darkContrast
        ? '#FFFFFF'
        : '#121212'
      : theme === 'dark'
        ? '#FFFFFF'
        : '#121212';

  return (
    <dialog
      ref={dialogRef}
      className="od-dialog"
      aria-label={`${entry.label} 颜色详情`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      {...backdropHandlers}
    >
      <div className="dialog-header">
        <h2>{entry.label}</h2>
        <button type="button" className="icon-btn" aria-label="关闭对话框" onClick={onClose}>
          <DocIcon name="close-line" size={18} />
        </button>
      </div>
      <div className="dialog-body">
        <div className="detail-color-base" style={{ background: pageBg }}>
          <div
            className="dialog-color"
            style={{
              background: entry.cssValue,
              color: swatchInk,
            }}
          >
            <code>{entry.hex ?? entry.cssValue}</code>
          </div>
        </div>
        <div className="detail-row">
          <span>变量名称</span>
          <code>--{entry.name}</code>
        </div>
        <div className="detail-row">
          <span>当前模式</span>
          <span>{theme === 'dark' ? '深色模式' : '浅色模式'}</span>
        </div>
        <div className="detail-row">
          <span>不透明度</span>
          <code>{Math.round(entry.alpha * 100)}%</code>
        </div>
        <div className="detail-row">
          <span>CSS 色值</span>
          <code>{entry.cssValue}</code>
        </div>
        <div className="detail-row">
          <span>白色文字对比度</span>
          <code>
            {whiteContrast !== null
              ? `${whiteContrast.toFixed(2)}:1 · ${whiteContrast >= 4.5 ? 'AA 通过' : '未通过 AA'}`
              : '—（非 sRGB/Hex）'}
          </code>
        </div>
        <div className="detail-row">
          <span>深色文字对比度</span>
          <code>
            {darkContrast !== null
              ? `${darkContrast.toFixed(2)}:1 · ${darkContrast >= 4.5 ? 'AA 通过' : '未通过 AA'}`
              : '—（非 sRGB/Hex）'}
          </code>
        </div>
      </div>
      <div className="dialog-footer">
        <button type="button" className="od-btn ghost" onClick={() => copy(entry.cssValue)}>
          复制色值
        </button>
        <button type="button" className="od-btn primary" onClick={() => copy(`var(--${entry.name})`)}>
          复制变量
        </button>
      </div>
    </dialog>
  );
}

export function ExportTokensDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const backdropHandlers = useDialogBackdropClose(dialogRef, onClose);
  const [format, setFormat] = useState<'css' | 'json'>('css');
  const copy = useCopyAction();
  const notify = useCopyFeedback();

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const payload = format === 'css' ? buildExportCss() : buildExportJson();

  const downloadFile = () => {
    const mime = format === 'css' ? 'text/css' : 'application/json';
    const url = URL.createObjectURL(new Blob([payload], { type: mime }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `open-design-tokens.${format}`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('设计变量已导出');
  };

  return (
    <dialog
      ref={dialogRef}
      className="od-dialog"
      aria-label="导出设计变量"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      {...backdropHandlers}
    >
      <div className="dialog-header">
        <h2>导出设计变量</h2>
        <button type="button" className="icon-btn" aria-label="关闭对话框" onClick={onClose}>
          <DocIcon name="close-line" size={18} />
        </button>
      </div>
      <div className="dialog-body">
        <p>共 {TOTAL_TOKEN_COUNT} 个变量，包含基础变量和背景层级的浅色与深色值。</p>
        <div className="tab-strip" role="tablist" aria-label="导出格式">
          <button
            type="button"
            role="tab"
            aria-selected={format === 'css'}
            onClick={() => setFormat('css')}
          >
            CSS 变量
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={format === 'json'}
            onClick={() => setFormat('json')}
          >
            JSON 数据
          </button>
        </div>
        <pre>{payload}</pre>
      </div>
      <div className="dialog-footer">
        <button type="button" className="od-btn ghost" onClick={() => copy(payload, format.toUpperCase())}>
          复制代码
        </button>
        <button type="button" className="od-btn primary" onClick={downloadFile}>
          <DocIcon name="download-2-line" size={15} />
          下载 {format.toUpperCase()}
        </button>
      </div>
    </dialog>
  );
}

export function ColorsPage({
  theme,
  onSelectTheme,
  selectedColorName,
  onSelectColor,
}: {
  theme: ResolvedTheme;
  onSelectTheme: (next: ResolvedTheme) => void;
  selectedColorName: string | null;
  onSelectColor: (name: string | null) => void;
}) {
  const copy = useCopyAction();
  const all = getColorEntries(theme);
  const surfaces = all.filter((e) => e.group === 'surface');
  const borders = all.filter((e) => e.group === 'border');
  const neutrals = all.filter((e) => e.group === 'neutral');
  const statusColors = all.filter((e) => e.subGroup === 'status');
  const tagColors = all.filter((e) => e.subGroup === 'tags');
  const brandColors = all.filter((e) => e.group === 'brand');
  const activeDetail = selectedColorName ? all.find((e) => e.name === selectedColorName) ?? null : null;

  const renderGrid = (items: ColorEntry[]) => (
    <div className="swatch-grid">
      {items.map((entry) => (
        <div className="swatch-entry" key={entry.name}>
          <button
            type="button"
            className="swatch"
            aria-label={`复制 ${entry.name} 颜色值`}
            onClick={() => copy(entry.cssValue)}
          >
            <span
              className={entry.alpha < 1 ? 'swatch-color has-alpha' : 'swatch-color'}
              style={{ ['--swatch' as string]: entry.cssValue }}
            >
              <span className="swatch-fill" aria-hidden="true" />
              <span className="swatch-copy">
                <DocIcon name="file-copy-line" size={13} />
              </span>
            </span>
            <span className="swatch-label">
              <span>{entry.label}</span>
              <span className="swatch-value">{formatColorDisplay(entry)}</span>
            </span>
          </button>
          <div className="swatch-actions">
            <code className="swatch-token">--{entry.name}</code>
            <button
              type="button"
              className="detail-trigger"
              aria-label={`查看 ${entry.name} 颜色详情`}
              onClick={() => onSelectColor(entry.name)}
            >
              详情 <DocIcon name="arrow-right-s-line" size={13} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <div className="page-header">
        <h1>颜色</h1>
        <div
          className="page-mode-control"
          role="group"
          aria-label="颜色显示模式"
          style={{ ['--mode-index' as string]: theme === 'dark' ? 1 : 0 }}
        >
          <span className="page-mode-indicator" aria-hidden="true" />
          <button
            type="button"
            aria-pressed={theme === 'light'}
            onClick={() => onSelectTheme('light')}
          >
            浅色模式
          </button>
          <button
            type="button"
            aria-pressed={theme === 'dark'}
            onClick={() => onSelectTheme('dark')}
          >
            深色模式
          </button>
        </div>
      </div>

      <section id="colors-surfaces" className="docs-section">
        <div className="section-heading">
          <h2>背景层级</h2>
          <span className="count">{surfaces.length}</span>
        </div>
        {renderGrid(surfaces)}
      </section>

      <section id="colors-borders" className="docs-section">
        <div className="section-heading">
          <h2>边框层级</h2>
          <span className="count">{borders.length}</span>
        </div>
        <p className="section-desc">
          极弱边框用于面板和卡片的装饰性轮廓。需要标识控件边界、键盘焦点或选中状态时，请使用对应的控件样式。
        </p>
        {renderGrid(borders)}
      </section>

      <section id="colors-neutral" className="docs-section">
        <div className="section-heading">
          <h2>中性色</h2>
          <span className="count">{neutrals.length}</span>
        </div>
        {renderGrid(neutrals)}
      </section>

      <section id="colors-functional" className="docs-section">
        <div className="section-heading">
          <h2>功能色</h2>
          <span className="count">{statusColors.length + tagColors.length}</span>
        </div>
        <h3 className="color-sub-heading">状态颜色</h3>
        {renderGrid(statusColors)}
        <h3 className="color-sub-heading">标签颜色</h3>
        {renderGrid(tagColors)}
      </section>

      <section id="colors-brand" className="docs-section">
        <div className="section-heading">
          <h2>品牌色</h2>
          <span className="count">{brandColors.length}</span>
        </div>
        {renderGrid(brandColors)}
      </section>

      <ColorDetailDialog
        entry={activeDetail}
        theme={theme}
        onClose={() => onSelectColor(null)}
      />
    </>
  );
}

function ValuesTable({ items }: { items: NumericEntry[] }) {
  const copy = useCopyAction();
  return (
    <section id="values" className="docs-section">
      <div className="section-heading">
        <h2>变量明细</h2>
        <span className="count">{items.length}</span>
      </div>
      <div className="table-scroll">
        <table className="property-table">
          <thead>
            <tr>
              <th>变量名</th>
              <th>数值</th>
              <th>CSS 变量</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.cssVar}>
                <td>
                  <code>{item.name}</code>
                </td>
                <td>{item.value} 像素</td>
                <td>
                  <code>{item.cssVar}</code>
                </td>
                <td>
                  <button
                    type="button"
                    className="od-btn ghost small"
                    aria-label={`复制 ${item.name}`}
                    onClick={() => copy(`var(${item.cssVar})`)}
                  >
                    <DocIcon name="file-copy-line" size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function RadiusPage() {
  const copy = useCopyAction();
  return (
    <>
      <div className="page-header">
        <h1>圆角</h1>
      </div>
      <section id="scale" className="docs-section">
        <div className="section-heading">
          <h2>圆角梯度</h2>
          <span className="count">{radiusEntries.length}</span>
        </div>
        <div className="radius-grid imported-radius">
          {radiusEntries.map((entry) => (
            <button
              type="button"
              className="radius-example"
              key={entry.cssVar}
              onClick={() => copy(`var(${entry.cssVar})`)}
            >
              <div className="radius-shape" style={{ borderRadius: `var(${entry.cssVar})` }} />
              <strong>{entry.name}</strong>
              <code>
                {entry.name === 'full' ? '全圆角 · ' : ''}
                {entry.value} 像素
              </code>
              {entry.usage ? (
                <span className="radius-usage">
                  <span>适用范围</span>
                  {entry.usage}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </section>
      <ValuesTable items={radiusEntries} />
    </>
  );
}

const FONT_FAMILIES = {
  product: {
    label: '产品字体',
    name: 'Albert Sans',
    sample: 'Aa Bb Cc 0123456789 · 让设计意图清晰可见',
    sampleClass: 'font-product',
    cssVar: 'var(--od-font-sans)',
    weights: [
      { label: '常规', name: 'Regular', weight: 400, use: '正文、说明与长段文字' },
      { label: '中等', name: 'Medium', weight: 500, use: '按钮、标签与重点信息' },
      { label: '半粗', name: 'SemiBold', weight: 600, use: '标题、列表标题与强调内容' },
    ],
  },
  numeric: {
    label: '数字字体',
    name: 'JetBrains Mono',
    sample: '0123456789 · var(--T2) · RiSearchLine',
    sampleClass: 'font-numeric',
    cssVar: 'var(--od-font-mono)',
    weights: [
      { label: '中等', name: 'Medium', weight: 500, use: '金额、统计数据、编号与代码' },
    ],
  },
  campaign: {
    label: '活动运营字体',
    name: 'DM Serif Text',
    sample: 'Make Every Moment Matter.',
    sampleClass: 'font-campaign',
    cssVar: 'var(--od-font-display)',
    weights: [
      { label: '常规', name: 'Regular', weight: 400, use: '活动标题、运营海报与专题视觉' },
    ],
  },
} as const;

type FontFamilyKey = keyof typeof FONT_FAMILIES;
const FONT_FAMILY_KEYS: FontFamilyKey[] = ['product', 'numeric', 'campaign'];

export function TextPage() {
  const copy = useCopyAction();
  const [familyKey, setFamilyKey] = useState<FontFamilyKey>('product');
  const [previewWeight, setPreviewWeight] = useState<400 | 500 | 600>(400);
  const family = FONT_FAMILIES[familyKey];

  return (
    <>
      <div className="page-header">
        <h1>文本</h1>
      </div>

      <section id="font-types" className="docs-section">
        <div className="section-heading">
          <h2>字体家族</h2>
        </div>
        <div
          className="page-mode-control inline-section wide"
          role="tablist"
          aria-label="字体用途"
          style={{
            ['--seg-count' as string]: FONT_FAMILY_KEYS.length,
            ['--mode-index' as string]: FONT_FAMILY_KEYS.indexOf(familyKey),
          }}
        >
          <span className="page-mode-indicator" aria-hidden="true" />
          {FONT_FAMILY_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={familyKey === key}
              onClick={() => setFamilyKey(key)}
            >
              {FONT_FAMILIES[key].label}
            </button>
          ))}
        </div>
        <div className="font-type-list">
          {family.weights.map((item) => (
            <article className="font-type-card" key={item.weight}>
              <div className="font-type-heading">
                <h3>
                  {item.label}
                  <span>{item.name}</span>
                </h3>
                <code>{item.weight}</code>
              </div>
              <p
                className={`font-type-sample ${family.sampleClass}`}
                style={{ fontWeight: item.weight }}
              >
                {family.sample}
              </p>
              <div className="font-type-footer">
                <span>{item.use}</span>
                <button
                  type="button"
                  className="od-btn ghost small"
                  onClick={() =>
                    copy(
                      `font-family: ${family.cssVar};\nfont-weight: ${item.weight};${familyKey === 'numeric' ? '\nfont-variant-numeric: tabular-nums;' : ''}`,
                      `${family.name} ${item.weight}`,
                    )
                  }
                >
                  <DocIcon name="file-copy-line" size={14} /> 复制 CSS
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="scale" className="docs-section">
        <div className="section-heading">
          <h2>字号层级</h2>
          <div
            className="page-mode-control compact"
            role="group"
            aria-label="字号预览字重"
            style={{
              ['--seg-count' as string]: 3,
              ['--mode-index' as string]: previewWeight === 400 ? 0 : previewWeight === 500 ? 1 : 2,
            }}
          >
            <span className="page-mode-indicator" aria-hidden="true" />
            {([400, 500, 600] as const).map((w) => (
              <button
                key={w}
                type="button"
                aria-pressed={previewWeight === w}
                onClick={() => setPreviewWeight(w)}
              >
                {w}
              </button>
            ))}
          </div>
        </div>
        <div
          className="imported-type-list"
          style={{ ['--type-preview-weight' as string]: previewWeight }}
        >
          {textEntries.map((entry) => (
            <button
              type="button"
              className="imported-type-row"
              key={entry.cssVar}
              onClick={() => copy(`var(${entry.cssVar})`)}
            >
              <span className="type-key">
                <strong>{entry.name}</strong>
                <code>{entry.value} 像素</code>
              </span>
              <span className="imported-type-sample" style={{ fontSize: `var(${entry.cssVar})` }}>
                让设计意图清晰可见
              </span>
              <span className="copy-mark">
                <DocIcon name="file-copy-line" size={15} />
              </span>
            </button>
          ))}
        </div>
      </section>

      <ValuesTable items={textEntries} />
    </>
  );
}

export function SpacingPage() {
  const copy = useCopyAction();
  return (
    <>
      <div className="page-header">
        <h1>间距</h1>
      </div>
      <section id="scale" className="docs-section">
        <div className="section-heading">
          <h2>间距梯度</h2>
          <span className="count">{spacingEntries.length}</span>
        </div>
        <div className="imported-spacing-list">
          {spacingEntries.map((entry) => (
            <button
              type="button"
              className="imported-spacing-row"
              key={entry.cssVar}
              onClick={() => copy(`var(${entry.cssVar})`)}
            >
              <span>
                <strong>{entry.name}</strong>
                <code>{entry.value} 像素</code>
              </span>
              <span className="spacing-ruler">
                <span className="spacing-bar" style={{ width: `var(${entry.cssVar})` }} />
              </span>
              <code>var({entry.cssVar})</code>
              <DocIcon name="file-copy-line" size={15} className="copy-mark" />
            </button>
          ))}
        </div>
      </section>
      <ValuesTable items={spacingEntries} />
    </>
  );
}
