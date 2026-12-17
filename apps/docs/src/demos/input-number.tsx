import { useState, type FormEvent } from 'react';
import { NumberField } from '@base-ui/react/number-field';
import { cn } from 'open-design-ui/cn';
import { RiAddLine, RiSubtractLine, RiArrowUpSLine, RiArrowDownSLine } from 'open-design-ui/icons';

const sizes = {
  mini: { height: 24, field: 'rounded-(--r2) text-step-12', selector: 'text-step-12' },
  small: { height: 28, field: 'rounded-(--r3) text-step-12', selector: 'text-step-13' },
  default: { height: 32, field: 'rounded-(--r3) text-step-13', selector: 'text-step-14' },
  large: { height: 38, field: 'rounded-(--r4) text-step-14', selector: 'text-step-14' },
};
type Size = keyof typeof sizes;
const row = 'mx-auto flex w-full max-w-[400px] flex-wrap gap-4 font-sans';
const action =
  'grid shrink-0 cursor-pointer place-items-center text-text-1 hover:bg-hover disabled:cursor-not-allowed disabled:text-foreground-disabled';

type NumericInputProps = {
  label: string;
  initial: number;
  size?: Size;
  buttons?: boolean;
  separateControls?: boolean;
  disabled?: boolean;
  min?: number;
  max?: number;
  precision?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  grouping?: 'live' | 'blur';
};

// Preserve the caret when adding thousands separators during editing.
function groupDigits(event: FormEvent<HTMLInputElement>) {
  const input = event.currentTarget;
  const raw = input.value;
  const caret = input.selectionStart ?? raw.length;
  const digits = raw.replaceAll(',', '');
  if (!/^-?\d+(\.\d*)?$/.test(digits)) return;
  const formatted = digits.replace(/^(-?\d+)/, (part) => part.replace(/\B(?=(\d{3})+(?!\d))/g, ','));
  if (formatted === raw) return;
  const remaining = raw.slice(caret).replaceAll(',', '').length;
  let position = formatted.length;
  for (let n = 0; position && n < remaining; ) {
    if (formatted[--position] !== ',') n++;
  }
  input.value = formatted;
  input.setSelectionRange(position, position);
}

function NumericInput({
  label,
  initial,
  size = 'large',
  buttons,
  separateControls,
  disabled,
  min,
  max,
  precision = 0,
  step = 1,
  prefix,
  suffix,
  grouping,
}: NumericInputProps) {
  const digits = Math.max(precision, String(step).split('.')[1]?.length ?? 0);
  const separator = separateControls && (
    <span aria-hidden="true" className="-mx-1 h-4 w-px shrink-0 bg-outline-border" />
  );
  return (
    <NumberField.Root
      defaultValue={initial}
      disabled={disabled}
      min={min}
      max={max}
      step={step}
      smallStep={step}
      largeStep={step * 10}
      locale="zh-CN"
      format={{ useGrouping: !!grouping, maximumFractionDigits: digits }}
      className="min-w-0 flex-[1_1_160px]"
    >
      <NumberField.Group
        style={{ height: sizes[size].height }}
        className={cn(
          'flex items-center gap-2 overflow-hidden border border-outline-border bg-(--od-bg) text-text-0 ring-outline-border focus-within:ring-1',
          sizes[size].field,
          buttons ? 'px-0.5' : 'pl-3 pr-2',
          disabled && 'bg-disabled text-foreground-disabled'
        )}
      >
        {buttons && (
          <NumberField.Decrement
            aria-label="减少"
            className={cn(action, 'aspect-square h-[calc(100%-4px)] rounded-full')}
          >
            <RiSubtractLine size={16} />
          </NumberField.Decrement>
        )}
        {buttons && separator}
        {prefix && <span className="text-text-muted">{prefix}</span>}
        <NumberField.Input
          aria-label={label}
          onChangeCapture={grouping === 'live' ? groupDigits : undefined}
          className={cn(
            'h-full min-w-0 flex-1 bg-transparent tabular-nums outline-none disabled:cursor-not-allowed',
            buttons && 'text-center'
          )}
        />
        {suffix && <span className="text-text-muted">{suffix}</span>}
        {(buttons || !disabled) && separator}
        {buttons ? (
          <NumberField.Increment
            aria-label="增加"
            className={cn(action, 'aspect-square h-[calc(100%-4px)] rounded-full')}
          >
            <RiAddLine size={16} />
          </NumberField.Increment>
        ) : (
          !disabled && (
            <div className="grid h-full w-5 grid-rows-2 py-px">
              <NumberField.Increment aria-label="增加" className={cn(action, 'rounded-t-md')}>
                <RiArrowUpSLine size={size === 'mini' ? 10 : 14} />
              </NumberField.Increment>
              <NumberField.Decrement aria-label="减少" className={cn(action, 'rounded-b-md')}>
                <RiArrowDownSLine size={size === 'mini' ? 10 : 14} />
              </NumberField.Decrement>
            </div>
          )
        )}
      </NumberField.Group>
    </NumberField.Root>
  );
}

export function BasicNumbers() {
  return (
    <div className={row}>
      <NumericInput label="数值（0 到 10）" initial={6} min={0} max={10} />
      <NumericInput label="禁用数值" initial={500} disabled />
    </div>
  );
}

export function ButtonNumbers() {
  return (
    <div className={row}>
      <NumericInput label="按钮调节数值" initial={504} buttons />
      <NumericInput label="禁用按钮调节" initial={500} buttons disabled />
    </div>
  );
}

export function NumberSizes() {
  const [size, setSize] = useState<Size>('default');
  const { height, selector } = sizes[size];
  return (
    <div className="mx-auto grid w-full max-w-[400px] gap-4 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="数字输入框尺寸"
          className={cn('flex rounded-full bg-hover p-0.5', selector)}
          style={{ height }}
        >
          {(Object.keys(sizes) as Size[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === size}
              onClick={() => setSize(key)}
              className="cursor-pointer rounded-full px-2 text-text-1 aria-pressed:bg-bg-0 aria-pressed:text-text-0 sm:px-3"
            >
              {key}
            </button>
          ))}
        </div>
        <output aria-label="输入框高度" className="text-step-13 text-text-1 tabular-nums">
          {height}px
        </output>
      </div>
      <div className={row}>
        <NumericInput label="标准模式尺寸" initial={2} size={size} />
        <NumericInput label="按钮模式尺寸" initial={2} size={size} buttons />
      </div>
    </div>
  );
}

export function NumberPrecision() {
  return (
    <div className={row}>
      <NumericInput label="步长 0.1" initial={3.5} precision={1} step={0.1} />
      <NumericInput label="步长 0.01" initial={1.11} precision={1} step={0.01} />
    </div>
  );
}

export function FormattedNumbers() {
  return (
    <div className={row}>
      <NumericInput label="实时格式化金额" initial={12000} prefix="¥" grouping="live" precision={2} />
      <NumericInput label="失焦格式化金额" initial={12000} prefix="¥" grouping="blur" precision={2} />
    </div>
  );
}

export function NumberAffixes() {
  return (
    <div className={cn(row, 'max-w-[608px]')}>
      <NumericInput label="百分比" initial={50} suffix="%" min={0} max={100} separateControls />
      <NumericInput label="金额" initial={500} prefix="¥" precision={2} separateControls />
      <NumericInput label="按钮调节金额" initial={500} prefix="¥" precision={2} buttons separateControls />
    </div>
  );
}
