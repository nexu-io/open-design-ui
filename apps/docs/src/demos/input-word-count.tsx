import { useId, useState, type ChangeEvent } from 'react';
import { cn } from 'open-design-ui/cn';

type CountedFieldProps = {
  limit: number;
  placeholder: string;
  multiline?: boolean;
  resizable?: boolean;
  errorOnly?: boolean;
  initialValue?: string;
};

function CountedField({ limit, placeholder, multiline, resizable = true, errorOnly, initialValue = '' }: CountedFieldProps) {
  const [value, setValue] = useState(initialValue);
  const countId = useId();
  const invalid = value.length > limit;
  const field = {
    value,
    placeholder,
    maxLength: errorOnly ? undefined : limit,
    'aria-label': placeholder,
    'aria-invalid': invalid,
    'aria-describedby': countId,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValue(event.target.value),
    className: 'min-w-0 border-0 bg-transparent text-text-0 outline-none placeholder:text-(color:--od-placeholder)',
  };

  return (
    <label
      data-invalid={invalid}
      className="relative flex min-w-0 items-center gap-2 rounded-(--r4) border border-outline-border bg-(--od-bg) ring-outline-border focus-within:ring-1 data-[invalid=true]:border-(color:--Error) data-[invalid=true]:ring-(color:--Error)"
    >
      {multiline ? (
        <textarea {...field} rows={1} className={cn(field.className, 'min-h-[58px] w-full px-3 pt-[10px] pb-7 leading-5', resizable ? 'resize-y' : 'resize-none')} />
      ) : (
        <input {...field} className={cn(field.className, 'h-9 flex-1 py-0 pl-3 pr-0')} />
      )}
      <span
        id={countId}
        className={cn(
          'pointer-events-none shrink-0 text-step-12 tabular-nums',
          multiline ? 'absolute right-3 bottom-1' : 'mr-3',
          invalid ? 'text-(color:--Error)' : 'text-(color:--od-placeholder)'
        )}
      >
        {value.length}/{limit}
      </span>
    </label>
  );
}

export function InputWordCount() {
  return (
    <div className="mx-auto grid w-full max-w-[708px] grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] items-start gap-x-6 gap-y-2 font-sans text-step-14">
      <CountedField limit={10} placeholder="Enter no more than 10 letters" />
      <CountedField limit={50} multiline placeholder="Enter no more than 50 letters" />
      <CountedField limit={10} errorOnly placeholder="More than 10 letters will be error" initialValue="More than 10 letters will be error" />
      <CountedField limit={50} multiline errorOnly placeholder="More than 50 letters will be error" />
      <CountedField limit={50} multiline resizable={false} placeholder="Word count below the textarea" />
    </div>
  );
}
