import { useState } from 'react';
import { inputHeights, type InputSize } from 'open-design-ui/input';
import { InputNumber } from 'open-design-ui/input-number';

const row = 'mx-auto flex w-full max-w-[400px] flex-wrap gap-4 font-sans';
const field = 'flex-[1_1_160px]';

export function BasicNumbers() {
  return (
    <div className={row}>
      <InputNumber className={field} size="large" aria-label="数值（0 到 10）" defaultValue={6} min={0} max={10} />
      <InputNumber className={field} size="large" aria-label="禁用数值" defaultValue={500} disabled />
    </div>
  );
}

export function ButtonNumbers() {
  return (
    <div className={row}>
      <InputNumber className={field} size="large" aria-label="按钮调节数值" defaultValue={504} mode="buttons" />
      <InputNumber className={field} size="large" aria-label="禁用按钮调节" defaultValue={500} mode="buttons" disabled />
    </div>
  );
}

export function NumberSizes() {
  const [size, setSize] = useState<InputSize>('default');
  const height = inputHeights[size];
  return (
    <div className="mx-auto grid w-full max-w-[400px] gap-4 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="数字输入框尺寸"
          className="flex rounded-full bg-hover p-0.5 text-step-14 data-[size=mini]:text-step-12 data-[size=small]:text-step-13"
          data-size={size}
          style={{ height }}
        >
          {(Object.keys(inputHeights) as InputSize[]).map((key) => (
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
        <InputNumber className={field} aria-label="标准模式尺寸" defaultValue={2} size={size} />
        <InputNumber className={field} aria-label="按钮模式尺寸" defaultValue={2} size={size} mode="buttons" />
      </div>
    </div>
  );
}

export function NumberPrecision() {
  return (
    <div className={row}>
      <InputNumber className={field} size="large" aria-label="步长 0.1" defaultValue={3.5} precision={1} step={0.1} />
      <InputNumber className={field} size="large" aria-label="步长 0.01" defaultValue={1.11} precision={1} step={0.01} />
    </div>
  );
}

export function FormattedNumbers() {
  return (
    <div className={row}>
      <InputNumber className={field} size="large" aria-label="实时格式化金额" defaultValue={12000} prefix="¥" grouping="live" precision={2} />
      <InputNumber className={field} size="large" aria-label="失焦格式化金额" defaultValue={12000} prefix="¥" grouping="blur" precision={2} />
    </div>
  );
}

export function NumberAffixes() {
  return (
    <div className="mx-auto flex w-full max-w-[608px] flex-wrap gap-4 font-sans">
      <InputNumber className={field} size="large" aria-label="百分比" defaultValue={50} suffix="%" min={0} max={100} separateControls />
      <InputNumber className={field} size="large" aria-label="金额" defaultValue={500} prefix="¥" precision={2} separateControls />
      <InputNumber className={field} size="large" aria-label="按钮调节金额" defaultValue={500} prefix="¥" precision={2} mode="buttons" separateControls />
    </div>
  );
}

export function CompactNumbers() {
  const [committed, setCommitted] = useState<number | null>(100);
  return (
    <div className="mx-auto flex w-full max-w-[400px] flex-wrap items-center gap-3 font-sans">
      <InputNumber
        className="w-24"
        size="mini"
        controls={false}
        aria-label="不透明度"
        defaultValue={100}
        min={0}
        max={100}
        suffix="%"
        onValueCommitted={(value) => setCommitted(value)}
      />
      <output className="font-mono text-step-12 text-text-muted">已提交：{committed ?? '空'}%</output>
    </div>
  );
}
