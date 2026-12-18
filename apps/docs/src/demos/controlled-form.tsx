import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Autocomplete } from '@base-ui/react/autocomplete';
import { Select } from '@base-ui/react/select';
import { Button } from 'open-design-ui/button';
import { Checkbox } from 'open-design-ui/checkbox';
import { DatePicker } from 'open-design-ui/date-picker';
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownRadioGroup,
  DropdownRadioItem,
  DropdownSub,
  DropdownSubTrigger,
  DropdownTrigger,
} from 'open-design-ui/dropdown';
import { RiAddLine, RiArrowDownSLine, RiCheckLine, RiCloseLine, RiStarFill } from 'open-design-ui/icons';
import { Slider } from 'open-design-ui/slider';

const sizes = { mini: 24, small: 28, default: 32, large: 38 };
const initialValues = (assetBase: string) => ({
  'Form size': 'default' as keyof typeof sizes,
  Username: '',
  Age: '',
  Province: '',
  'Auto-complete': '',
  Post: '',
  'Multiple Choice': ['b'],
  TreeSelect: '',
  Score: 0,
  Date: '',
  Switch: false,
  Radio: '',
  Slide: 42,
  Upload: [assetBase + '/assets/blur-photo.jpg'] as (File | string)[],
  'Employee manual': false,
});
type Values = ReturnType<typeof initialValues>;
type Key = keyof Values;
const provinces = ['Beijing', 'Guangdong', 'Jiangsu', 'Sichuan', 'Zhejiang'];
const departments = {
  Design: ['Product design', 'Visual design'],
  Engineering: ['Frontend', 'Backend'],
  Operations: ['Marketing', 'Support'],
};
const control =
  'w-full min-w-0 min-h-(--field-height) rounded-(--field-radius) border border-outline-border bg-(--od-bg) text-left leading-tight font-normal text-text-0 outline-none ring-outline-border focus:ring-1 aria-invalid:border-(color:--Error) aria-invalid:ring-(color:--Error)';
const trigger = control + ' flex items-center justify-between gap-1 py-0 px-2 text-inherit';
const popup = 'rounded-(--r4) bg-raised p-1 text-step-14 text-text-0 border border-outline-border outline-none';
const option =
  'flex min-h-8 items-center justify-between rounded-(--r3) px-2 cursor-pointer data-highlighted:bg-hover outline-none';

function Thumbnail({ source, remove }: { source: File | string; remove: () => void }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (typeof source === 'string') return;
    const preview = URL.createObjectURL(source);
    setUrl(preview);
    return () => URL.revokeObjectURL(preview);
  }, [source]);
  const name = typeof source === 'string' ? '示例图片' : source.name;
  return (
    <div className="relative size-20">
      <img
        src={typeof source === 'string' ? source : url || undefined}
        alt={name}
        className="size-full rounded-(--r4) object-cover"
      />
      <button
        type="button"
        aria-label={'移除' + name}
        className="absolute top-1 right-1 grid size-5 cursor-pointer place-items-center rounded-full bg-bg-0 text-text-0"
        onClick={remove}
      >
        <RiCloseLine className="size-4" />
      </button>
    </div>
  );
}

export function ControlledForm({ assetBase = '' }: { assetBase?: string } = {}) {
  const id = useId();
  const choiceField = useRef<HTMLDivElement>(null);
  const ageInput = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState(() => initialValues(assetBase));
  const [touched, setTouched] = useState<Key[]>([]);
  const [result, setResult] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [revision, setRevision] = useState(0);
  const size = values['Form size'];
  const input =
    control +
    ' block px-3 ' +
    { mini: 'text-step-12', small: 'text-step-12', default: 'text-step-13', large: 'text-step-14' }[size];
  const chipInset = (sizes[size] - 20) / 2 - 1;
  const choices = values['Multiple Choice'];
  function touch(key: Key) {
    setTouched((old) => (old.includes(key) ? old : [...old, key]));
  }
  function change<K extends Key>(key: K, value: Values[K]) {
    setValues((old) => ({ ...old, [key]: value }));
    touch(key);
    setResult('');
  }
  const errors: Partial<Record<Key, string>> = {
    Username: values.Username.trim() ? '' : '请输入用户名',
    Age:
      values.Age && Number.isInteger(Number(values.Age)) && Number(values.Age) > 0 ? '' : '请输入正整数年龄',
    Province: values.Province ? '' : '请选择省份',
    'Auto-complete': values['Auto-complete'].trim() ? '' : '请输入或选择城市',
    Post: values.Post ? '' : '请选择岗位',
    'Multiple Choice': choices.length ? '' : '请至少选择一项',
    TreeSelect: values.TreeSelect ? '' : '请选择团队',
    Score: values.Score ? '' : '请选择评分',
    Date: values.Date ? '' : '请选择日期',
    Slide: values.Slide > 50 ? '' : 'must be greater than 50!',
  };
  function invalid(name: Key) {
    return (submitted || touched.includes(name) || name === 'Slide') && !!errors[name];
  }
  function row(name: Key, children: ReactNode) {
    const error = invalid(name) && errors[name];
    const labelId = id + name.replaceAll(' ', '-');
    return (
      <div
        role="group"
        aria-labelledby={labelId}
        aria-describedby={error ? labelId + '-error' : undefined}
        className="grid min-w-0 gap-x-4 gap-y-1 sm:grid-cols-[144px_minmax(0,1fr)]"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) touch(name);
        }}
      >
        <span
          id={labelId}
          className="flex min-h-5 items-center gap-1 text-text-1 sm:min-h-(--field-height) sm:justify-end sm:self-start"
        >
          {name in errors && name !== 'Slide' && (
            <span aria-hidden="true" className="text-(color:--Error)">
              *
            </span>
          )}
          {name}
        </span>
        <div className="flex min-h-(--field-height) min-w-0 flex-col justify-center">
          {children}
          {/* Use the row gap for the first line of feedback. Wrapped lines still take up space. */}
          {error && (
            <span id={labelId + '-error'} className="-mb-4 text-step-13 leading-4 font-medium text-(color:--Error)">
              {error}
            </span>
          )}
        </div>
      </div>
    );
  }
  function picker(name: 'Province' | 'Post' | 'TreeSelect', items?: string[]) {
    return (
      <Dropdown>
        <DropdownTrigger aria-label={name} aria-invalid={invalid(name)} className={trigger}>
          {values[name] || <span className="text-text-muted">please select</span>}
          <RiArrowDownSLine />
        </DropdownTrigger>
        <DropdownContent className="min-w-(--anchor-width)">
          {items ? (
            <DropdownRadioGroup value={values[name]} onValueChange={(v) => change(name, String(v))}>
              {items.map((v) => (
                <DropdownRadioItem key={v} value={v} className="rounded-(--r3)">
                  {v}
                </DropdownRadioItem>
              ))}
            </DropdownRadioGroup>
          ) : (
            Object.entries(departments).map(([parent, leaves]) => (
              <DropdownSub key={parent}>
                <DropdownSubTrigger>{parent}</DropdownSubTrigger>
                <DropdownContent>
                  {leaves.map((leaf) => (
                    <DropdownItem key={leaf} onClick={() => change(name, parent + ' / ' + leaf)}>
                      {leaf}
                    </DropdownItem>
                  ))}
                </DropdownContent>
              </DropdownSub>
            ))
          )}
        </DropdownContent>
      </Dropdown>
    );
  }
  return (
    <form
      aria-label="受控表单"
      noValidate
      autoComplete="off"
      style={
        {
          '--field-height': sizes[size] + 'px',
          '--field-radius': {
            mini: 'var(--r2)',
            small: 'var(--r3)',
            default: 'var(--r3)',
            large: 'var(--r4)',
          }[size],
        } as React.CSSProperties
      }
      className={
        'grid w-full max-w-[500px] min-w-0 font-sans text-text-0 ' +
        {
          mini: 'gap-4 text-step-12',
          small: 'gap-4 text-step-13',
          default: 'gap-[18px] text-step-14',
          large: 'gap-5 text-step-14',
        }[size]
      }
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
        const invalid = Object.values(errors).filter(Boolean).length;
        setResult(invalid ? '请检查 ' + invalid + ' 个字段' : '表单校验通过');
        if (invalid) {
          const form = e.currentTarget;
          requestAnimationFrame(() => {
            const first = form.querySelector('[role="group"][aria-describedby]');
            first
              ?.querySelector<HTMLElement>('input, button, [tabindex="0"]')
              ?.focus({ preventScroll: true });
            first?.scrollIntoView({ block: 'center' });
          });
        }
      }}
      onReset={(e) => {
        e.preventDefault();
        setValues(initialValues(assetBase));
        setTouched([]);
        setSubmitted(false);
        setResult('');
        setRevision((v) => v + 1);
      }}
    >
      {row(
        'Form size',
        <div className="flex w-fit max-w-full rounded-full bg-hover p-0.5">
          {(Object.keys(sizes) as (keyof typeof sizes)[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={size === s}
              className="min-h-[calc(var(--field-height)-4px)] cursor-pointer rounded-full px-2 text-text-1 aria-pressed:bg-bg-0 aria-pressed:text-text-0 sm:px-3"
              onClick={() => change('Form size', s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      {row(
        'Username',
        <input
          aria-label="Username"
          aria-invalid={invalid('Username')}
          className={input}
          required
          placeholder="please enter..."
          value={values.Username}
          onChange={(e) => change('Username', e.target.value)}
        />
      )}
      {row(
        'Age',
        <div className="relative">
          <input
            ref={ageInput}
            aria-label="Age"
            aria-invalid={invalid('Age')}
            className={input + ' [appearance:textfield] pr-9 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'}
            required
            type="number"
            min={1}
            placeholder="please enter"
            value={values.Age}
            onChange={(e) => change('Age', e.target.value)}
          />
          <div className="absolute inset-y-0 right-2 grid w-6 grid-rows-2 text-text-1">
            {/* Remix Icon v4.9.1 · expand-up-down-fill · Copyright RemixIcon.com · Remix Icon License 1.0 */}
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto size-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18 9 12 3 6 9H18ZM18 15 12 21 6 15H18Z" />
            </svg>
            {['增加年龄', '减少年龄'].map((label, index) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                tabIndex={-1}
                className="cursor-pointer"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  const field = ageInput.current;
                  if (!field) return;
                  field.focus();
                  if (index === 0) field.stepUp();
                  else field.stepDown();
                  change('Age', field.value);
                }}
              />
            ))}
          </div>
        </div>
      )}
      {row('Province', picker('Province', provinces))}
      {row(
        'Auto-complete',
        <Autocomplete.Root
          items={['Beijing', 'Chengdu', 'Guangzhou', 'Hangzhou', 'Nanjing', 'Shanghai', 'Shenzhen']}
          value={values['Auto-complete']}
          onValueChange={(v) => change('Auto-complete', v)}
        >
          <Autocomplete.Input
            aria-label="Auto-complete"
            aria-invalid={invalid('Auto-complete')}
            className={input}
            placeholder="please enter"
            required
          />
          <Autocomplete.Portal>
            <Autocomplete.Positioner sideOffset={4} className="z-50 w-(--anchor-width)">
              <Autocomplete.Popup className={popup}>
                <Autocomplete.List>
                  {(city: string) => (
                    <Autocomplete.Item key={city} value={city} className={option}>
                      {city}
                    </Autocomplete.Item>
                  )}
                </Autocomplete.List>
              </Autocomplete.Popup>
            </Autocomplete.Positioner>
          </Autocomplete.Portal>
        </Autocomplete.Root>
      )}
      {row('Post', picker('Post', ['Designer', 'Engineer', 'Product manager', 'Researcher']))}
      {row(
        'Multiple Choice',
        <Select.Root multiple value={choices} onValueChange={(v) => change('Multiple Choice', v)}>
          <div
            ref={choiceField}
            aria-invalid={invalid('Multiple Choice')}
            className={control + ' flex flex-wrap items-center gap-1 pr-2 focus-within:ring-1'}
            style={{
              // Center the 20px chips inside the 1px border, including at the leading edge.
              paddingBlock: chipInset,
              paddingLeft: choices.length ? chipInset : 8,
            }}
          >
            {choices.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={'移除 ' + c}
                className="flex h-5 cursor-pointer items-center gap-1 rounded-md bg-hover px-2"
                onClick={() =>
                  change(
                    'Multiple Choice',
                    choices.filter((x) => x !== c)
                  )
                }
              >
                {c}
                <RiCloseLine className="size-3" />
              </button>
            ))}
            <Select.Trigger
              aria-label="Multiple Choice"
              className="flex min-h-5 flex-1 cursor-pointer items-center text-text-muted outline-none"
            >
              {!choices.length && 'please select'}
              <RiArrowDownSLine className="ml-auto size-4 text-text-0" />
            </Select.Trigger>
          </div>
          <Select.Portal>
            <Select.Positioner
              anchor={choiceField}
              align="end"
              alignItemWithTrigger={false}
              sideOffset={1}
              className="z-50 min-w-28"
            >
              <Select.Popup className={popup}>
                {['a', 'b', 'c', 'd'].map((c) => (
                  <Select.Item key={c} value={c} className={option}>
                    <Select.ItemText>{c}</Select.ItemText>
                    <Select.ItemIndicator>
                      <RiCheckLine className="size-4" />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </Select.Root>
      )}
      {row('TreeSelect', picker('TreeSelect'))}
      {row(
        'Score',
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              key={n}
              aria-label={n + ' 星'}
              aria-pressed={values.Score === n}
              className={
                'cursor-pointer rounded-md hover:text-text-0 ' +
                (n <= values.Score ? 'text-text-0' : 'text-(--od-border)')
              }
              onClick={() => change('Score', n)}
            >
              <RiStarFill className="size-[calc(var(--field-height)*0.7)]" />
            </button>
          ))}
        </div>
      )}
      {row(
        'Date',
        <div className="w-full max-w-[252px] [&_output]:hidden [&_.odui-date-field_button]:h-[calc(var(--field-height)-2px)] [&_.odui-date-field_button]:min-h-0 [&_.odui-date-field_button]:py-0">
          <DatePicker key={revision} onValueChange={(date) => change('Date', date ?? '')} />
        </div>
      )}
      {row(
        'Switch',
        <button
          type="button"
          role="switch"
          aria-label="Switch"
          aria-checked={values.Switch}
          onClick={() => change('Switch', !values.Switch)}
          className="flex h-6 w-10 cursor-pointer items-center rounded-full bg-hover p-0.5 aria-checked:bg-(--od-brand-b5)"
        >
          <span
            className={
              'size-5 rounded-full bg-text-0 transition-transform ' + (values.Switch ? 'translate-x-4' : '')
            }
          />
        </button>
      )}
      {row(
        'Radio',
        <div className="flex flex-wrap gap-5">
          {['A', 'B', 'C', 'D'].map((r) => (
            <label key={r} className="flex items-center gap-2 has-disabled:opacity-40">
              <input
                type="radio"
                name="radio"
                value={r}
                disabled={r === 'C'}
                checked={values.Radio === r}
                onChange={() => change('Radio', r)}
                className="size-4 appearance-none rounded-full border border-outline-border bg-clip-content p-[3px] checked:border-current checked:bg-(--od-neutral-n11) checked:inset-ring-[3px] checked:inset-ring-(--od-neutral-n0) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:appearance-auto"
              />
              {r}
            </label>
          ))}
        </div>
      )}
      {row(
        'Slide',
        <Slider
          className="min-h-(--field-height)"
          label="Slide"
          min={0}
          max={100}
          value={values.Slide}
          onCommit={(v) => change('Slide', v)}
        />
      )}
      {row(
        'Upload',
        <div className="flex flex-wrap gap-2">
          {values.Upload.map((file, i) => (
            <Thumbnail
              key={i}
              source={file}
              remove={() =>
                change(
                  'Upload',
                  values.Upload.filter((_, j) => i !== j)
                )
              }
            />
          ))}
          <label className="relative grid size-20 cursor-pointer place-items-center rounded-lg border border-dashed border-outline-border hover:bg-hover focus-within:ring-1 focus-within:ring-outline-border">
            <RiAddLine className="size-6" />
            <input
              type="file"
              multiple
              accept="image/*"
              aria-label="Upload"
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith('image/'));
                change('Upload', [...values.Upload, ...files]);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      )}
      <div className="grid gap-4 sm:ml-40">
        <Checkbox
          checked={values['Employee manual']}
          onChange={(e) => change('Employee manual', e.target.checked)}
        >
          I have read the employee manual
        </Checkbox>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="submit"
            variant="plain"
            className="min-h-(--field-height) cursor-pointer rounded-full bg-text-0 px-4 text-bg-0"
          >
            Submit
          </Button>
          <Button type="reset" variant="secondary" className="min-h-(--field-height) py-0">
            Reset
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="min-h-(--field-height) py-0"
            onClick={() =>
              setResult(touched.length ? '已操作字段：' + touched.join('、') : '尚未操作任何字段')
            }
          >
            Get touched fields
          </Button>
        </div>
        {result && (
          <output role="status" className="text-step-13">
            {result}
          </output>
        )}
      </div>
    </form>
  );
}
