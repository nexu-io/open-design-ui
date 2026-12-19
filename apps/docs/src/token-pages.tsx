import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from 'react';
import { DocIcon } from './icons';
import { useCopyFeedback } from './copy-button';
import { useLocale } from './locale';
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
  const { t } = useLocale();
  return async (value: string, label?: string) => {
    try {
      await navigator.clipboard.writeText(value);
      notify(
        label
          ? t(`已复制 ${label}`, `Copied ${label}`)
          : t(`已复制 ${value.length > 56 ? '代码' : value}`, `Copied ${value.length > 56 ? 'snippet' : value}`),
      );
    } catch {
      notify(t('复制失败，请手动复制。', 'Copy failed. Please copy manually.'));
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
  const { t } = useLocale();

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (entry && !el.open) el.showModal();
    if (!entry && el.open) el.close();
  }, [entry]);

  if (!entry) return <dialog ref={dialogRef} className="od-dialog" aria-label={t('颜色详情', 'Color details')} />;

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
      aria-label={t(`${entry.label} 颜色详情`, `${entry.name} color details`)}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      {...backdropHandlers}
    >
      <div className="dialog-header">
        <h2>{t(entry.label, entry.name)}</h2>
        <button type="button" className="icon-btn" aria-label={t('关闭对话框', 'Close dialog')} onClick={onClose}>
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
          <span>{t('变量名称', 'Token')}</span>
          <code>--{entry.name}</code>
        </div>
        <div className="detail-row">
          <span>{t('当前模式', 'Theme')}</span>
          <span>{theme === 'dark' ? t('深色模式', 'Dark') : t('浅色模式', 'Light')}</span>
        </div>
        <div className="detail-row">
          <span>{t('不透明度', 'Opacity')}</span>
          <code>{Math.round(entry.alpha * 100)}%</code>
        </div>
        <div className="detail-row">
          <span>{t('CSS 色值', 'CSS value')}</span>
          <code>{entry.cssValue}</code>
        </div>
        <div className="detail-row">
          <span>{t('白色文字对比度', 'Contrast on white')}</span>
          <code>
            {whiteContrast !== null
              ? `${whiteContrast.toFixed(2)}:1 · ${whiteContrast >= 4.5 ? t('AA 通过', 'AA pass') : t('未通过 AA', 'Below AA')}`
              : t('—（非 sRGB/Hex）', '— (non-sRGB/Hex)')}
          </code>
        </div>
        <div className="detail-row">
          <span>{t('深色文字对比度', 'Contrast on dark')}</span>
          <code>
            {darkContrast !== null
              ? `${darkContrast.toFixed(2)}:1 · ${darkContrast >= 4.5 ? t('AA 通过', 'AA pass') : t('未通过 AA', 'Below AA')}`
              : t('—（非 sRGB/Hex）', '— (non-sRGB/Hex)')}
          </code>
        </div>
      </div>
      <div className="dialog-footer">
        <button type="button" className="od-btn ghost" onClick={() => copy(entry.cssValue)}>
          {t('复制色值', 'Copy value')}
        </button>
        <button type="button" className="od-btn primary" onClick={() => copy(`var(--${entry.name})`)}>
          {t('复制变量', 'Copy token')}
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
  const { locale, t } = useLocale();

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const payload = format === 'css' ? buildExportCss(locale) : buildExportJson();

  const downloadFile = () => {
    const mime = format === 'css' ? 'text/css' : 'application/json';
    const url = URL.createObjectURL(new Blob([payload], { type: mime }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `open-design-tokens.${format}`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(t('设计变量已导出', 'Tokens exported'));
  };

  return (
    <dialog
      ref={dialogRef}
      className="od-dialog"
      aria-label={t('导出设计变量', 'Export design tokens')}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      {...backdropHandlers}
    >
      <div className="dialog-header">
        <h2>{t('导出设计变量', 'Export Design Tokens')}</h2>
        <button type="button" className="icon-btn" aria-label={t('关闭对话框', 'Close dialog')} onClick={onClose}>
          <DocIcon name="close-line" size={18} />
        </button>
      </div>
      <div className="dialog-body">
        <p>
          {t(
            `共 ${TOTAL_TOKEN_COUNT} 个变量，包含基础变量和背景层级的浅色与深色值。`,
            `${TOTAL_TOKEN_COUNT} tokens covering primitive scales and light/dark surface roles.`,
          )}
        </p>
        <div className="tab-strip" role="tablist" aria-label={t('导出格式', 'Export format')}>
          <button
            type="button"
            role="tab"
            aria-selected={format === 'css'}
            onClick={() => setFormat('css')}
          >
            {t('CSS 变量', 'CSS Variables')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={format === 'json'}
            onClick={() => setFormat('json')}
          >
            {t('JSON 数据', 'JSON Data')}
          </button>
        </div>
        <pre>{payload}</pre>
      </div>
      <div className="dialog-footer">
        <button type="button" className="od-btn ghost" onClick={() => copy(payload, format.toUpperCase())}>
          {t('复制代码', 'Copy code')}
        </button>
        <button type="button" className="od-btn primary" onClick={downloadFile}>
          <DocIcon name="download-2-line" size={15} />
          {t(`下载 ${format.toUpperCase()}`, `Download ${format.toUpperCase()}`)}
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
  const { t } = useLocale();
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
            aria-label={t(`复制 ${entry.name} 颜色值`, `Copy ${entry.name} value`)}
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
              <span>{t(entry.label, entry.name)}</span>
              <span className="swatch-value">{formatColorDisplay(entry)}</span>
            </span>
          </button>
          <div className="swatch-actions">
            <code className="swatch-token">--{entry.name}</code>
            <button
              type="button"
              className="detail-trigger"
              aria-label={t(`查看 ${entry.name} 颜色详情`, `Inspect ${entry.name} details`)}
              onClick={() => onSelectColor(entry.name)}
            >
              {t('详情', 'Details')} <DocIcon name="arrow-right-s-line" size={13} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <div className="page-header">
        <h1>{t('颜色', 'Colors')}</h1>
        <div
          className="page-mode-control"
          role="group"
          aria-label={t('颜色显示模式', 'Color theme mode')}
          style={{ ['--mode-index' as string]: theme === 'dark' ? 1 : 0 }}
        >
          <span className="page-mode-indicator" aria-hidden="true" />
          <button
            type="button"
            aria-pressed={theme === 'light'}
            onClick={() => onSelectTheme('light')}
          >
            {t('浅色模式', 'Light')}
          </button>
          <button
            type="button"
            aria-pressed={theme === 'dark'}
            onClick={() => onSelectTheme('dark')}
          >
            {t('深色模式', 'Dark')}
          </button>
        </div>
      </div>

      <section id="colors-surfaces" className="docs-section">
        <div className="section-heading">
          <h2>{t('背景层级', 'Surface Roles')}</h2>
          <span className="count">{surfaces.length}</span>
        </div>
        {renderGrid(surfaces)}
      </section>

      <section id="colors-borders" className="docs-section">
        <div className="section-heading">
          <h2>{t('边框层级', 'Border Roles')}</h2>
          <span className="count">{borders.length}</span>
        </div>
        <p className="section-desc">
          {t(
            '极弱边框用于面板和卡片的装饰性轮廓。需要标识控件边界、键盘焦点或选中状态时，请使用对应的控件样式。',
            'Use faint borders for decorative panel and card outlines. Keep control boundaries, keyboard focus, and selected states on their dedicated styles.',
          )}
        </p>
        {renderGrid(borders)}
      </section>

      <section id="colors-neutral" className="docs-section">
        <div className="section-heading">
          <h2>{t('中性色', 'Neutral Scale')}</h2>
          <span className="count">{neutrals.length}</span>
        </div>
        {renderGrid(neutrals)}
      </section>

      <section id="colors-functional" className="docs-section">
        <div className="section-heading">
          <h2>{t('功能色', 'Functional Colors')}</h2>
          <span className="count">{statusColors.length + tagColors.length}</span>
        </div>
        <h3 className="color-sub-heading">{t('状态颜色', 'Status')}</h3>
        {renderGrid(statusColors)}
        <h3 className="color-sub-heading">{t('标签颜色', 'Tags')}</h3>
        {renderGrid(tagColors)}
      </section>

      <section id="colors-brand" className="docs-section">
        <div className="section-heading">
          <h2>{t('品牌色', 'Brand Scale')}</h2>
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
  const { t } = useLocale();
  return (
    <section id="values" className="docs-section">
      <div className="section-heading">
        <h2>{t('变量明细', 'Token Values')}</h2>
        <span className="count">{items.length}</span>
      </div>
      <div className="table-scroll">
        <table className="property-table">
          <thead>
            <tr>
              <th>{t('变量名', 'Name')}</th>
              <th>{t('数值', 'Value')}</th>
              <th>{t('CSS 变量', 'CSS Variable')}</th>
              <th>{t('操作', 'Copy')}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.cssVar}>
                <td>
                  <code>{item.name}</code>
                </td>
                <td>{t(`${item.value} 像素`, `${item.value}px`)}</td>
                <td>
                  <code>{item.cssVar}</code>
                </td>
                <td>
                  <button
                    type="button"
                    className="od-btn ghost small"
                    aria-label={t(`复制 ${item.name}`, `Copy ${item.name}`)}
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
  const { isEn, t } = useLocale();
  return (
    <>
      <div className="page-header">
        <h1>{t('圆角', 'Radius')}</h1>
      </div>
      <section id="scale" className="docs-section">
        <div className="section-heading">
          <h2>{t('圆角梯度', 'Radius Scale')}</h2>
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
                {entry.name === 'full' ? t('全圆角 · ', 'Full pill · ') : ''}
                {t(`${entry.value} 像素`, `${entry.value}px`)}
              </code>
              {!isEn && entry.usage ? (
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
    enLabel: 'Product UI',
    name: 'Albert Sans',
    sample: 'Aa Bb Cc 0123456789 · 让设计意图清晰可见',
    enSample: 'Aa Bb Cc 0123456789 · Make design intent legible',
    sampleClass: 'font-product',
    cssVar: 'var(--od-font-sans)',
    weights: [
      { label: '常规', name: 'Regular', weight: 400, use: '正文、说明与长段文字', enUse: 'Body copy, descriptions, and long text' },
      { label: '中等', name: 'Medium', weight: 500, use: '按钮、标签与重点信息', enUse: 'Buttons, tabs, and emphasized labels' },
      { label: '半粗', name: 'SemiBold', weight: 600, use: '标题、列表标题与强调内容', enUse: 'Headings, card titles, and strong emphasis' },
    ],
  },
  numeric: {
    label: '数字字体',
    enLabel: 'Mono & Numerics',
    name: 'JetBrains Mono',
    sample: '0123456789 · var(--T2) · RiSearchLine',
    enSample: '0123456789 · var(--T2) · RiSearchLine',
    sampleClass: 'font-numeric',
    cssVar: 'var(--od-font-mono)',
    weights: [
      { label: '中等', name: 'Medium', weight: 500, use: '金额、统计数据、编号与代码', enUse: 'Metrics, serial numbers, tokens, and code' },
    ],
  },
  campaign: {
    label: '活动运营字体',
    enLabel: 'Editorial Display',
    name: 'DM Serif Text',
    sample: 'Make Every Moment Matter.',
    enSample: 'Make Every Moment Matter.',
    sampleClass: 'font-campaign',
    cssVar: 'var(--od-font-display)',
    weights: [
      { label: '常规', name: 'Regular', weight: 400, use: '活动标题、运营海报与专题视觉', enUse: 'Campaign headlines, posters, and editorial hero copy' },
    ],
  },
} as const;

type FontFamilyKey = keyof typeof FONT_FAMILIES;
const FONT_FAMILY_KEYS: FontFamilyKey[] = ['product', 'numeric', 'campaign'];

export function TextPage() {
  const copy = useCopyAction();
  const { isEn, t } = useLocale();
  const [familyKey, setFamilyKey] = useState<FontFamilyKey>('product');
  const [previewWeight, setPreviewWeight] = useState<400 | 500 | 600>(400);
  const family = FONT_FAMILIES[familyKey];

  return (
    <>
      <div className="page-header">
        <h1>{t('文本', 'Typography')}</h1>
      </div>

      <section id="font-types" className="docs-section">
        <div className="section-heading">
          <h2>{t('字体家族', 'Font Families')}</h2>
        </div>
        <div
          className="page-mode-control inline-section wide"
          role="tablist"
          aria-label={t('字体用途', 'Font role')}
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
              {isEn ? FONT_FAMILIES[key].enLabel : FONT_FAMILIES[key].label}
            </button>
          ))}
        </div>
        <div className="font-type-list">
          {family.weights.map((item) => (
            <article className="font-type-card" key={item.weight}>
              <div className="font-type-heading">
                <h3>
                  {isEn ? item.name : item.label}
                  {!isEn && <span>{item.name}</span>}
                </h3>
                <code>{item.weight}</code>
              </div>
              <p
                className={`font-type-sample ${family.sampleClass}`}
                style={{ fontWeight: item.weight }}
              >
                {isEn ? family.enSample : family.sample}
              </p>
              <div className="font-type-footer">
                <span>{isEn ? item.enUse : item.use}</span>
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
                  <DocIcon name="file-copy-line" size={14} /> {t('复制 CSS', 'Copy CSS')}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="scale" className="docs-section">
        <div className="section-heading">
          <h2>{t('字号层级', 'Type Scale')}</h2>
          <div
            className="page-mode-control compact"
            role="group"
            aria-label={t('字号预览字重', 'Preview font weight')}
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
                <code>{t(`${entry.value} 像素`, `${entry.value}px`)}</code>
              </span>
              <span className="imported-type-sample" style={{ fontSize: `var(${entry.cssVar})` }}>
                {t('让设计意图清晰可见', 'Make design intent legible')}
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
  const { t } = useLocale();
  return (
    <>
      <div className="page-header">
        <h1>{t('间距', 'Spacing')}</h1>
      </div>
      <section id="scale" className="docs-section">
        <div className="section-heading">
          <h2>{t('间距梯度', 'Spacing Scale')}</h2>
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
                <code>{t(`${entry.value} 像素`, `${entry.value}px`)}</code>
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
