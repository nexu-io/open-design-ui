import { useId, useState } from 'react';
import { Input } from 'open-design-ui/input';
import { cn } from 'open-design-ui/cn';

// Multiline text uses a native textarea with the same two counting modes.
function CountedTextarea({ placeholder, allowOverflow, fixed }: {
  placeholder: string;
  allowOverflow?: boolean;
  fixed?: boolean;
}) {
  const [value, setValue] = useState('');
  const countId = useId();
  const invalid = value.length > 50;
  return (
    <div className={cn(
      'relative flex min-w-0 rounded-(--r4) border border-outline-border bg-(--od-bg) ring-outline-border focus-within:ring-1',
      invalid && 'border-(color:--od-error) ring-(color:--od-error)',
    )}>
      <textarea
        rows={1}
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        aria-invalid={invalid}
        aria-describedby={countId}
        maxLength={allowOverflow ? undefined : 50}
        onChange={(event) => setValue(event.target.value)}
        className={cn(
          'min-h-[58px] w-full min-w-0 bg-transparent px-3 pt-[10px] pb-7 leading-5 text-text-0 outline-none placeholder:text-(color:--od-placeholder)',
          fixed ? 'resize-none' : 'resize-y',
        )}
      />
      <span id={countId} className={cn('pointer-events-none absolute right-3 bottom-1 text-step-12 tabular-nums', invalid ? 'text-danger-ink' : 'text-text-muted')}>
        {value.length}/50
      </span>
    </div>
  );
}

export function InputWordCount() {
  const [text, setText] = useState('More than 10 letters will be error');
  return (
    <div className="mx-auto grid w-full max-w-[708px] grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] items-start gap-x-6 gap-y-2 font-sans text-step-14">
      <Input size="large" showCount maxLength={10} aria-label="最多 10 个字符" placeholder="Enter no more than 10 letters" />
      <CountedTextarea placeholder="Enter no more than 50 letters" />
      <Input
        size="large"
        showCount
        maxLength={10}
        allowOverflow
        value={text}
        onValueChange={setText}
        aria-label="超过 10 个字符时提示错误"
        placeholder="More than 10 letters will be error"
      />
      <CountedTextarea allowOverflow placeholder="More than 50 letters will be error" />
      <CountedTextarea fixed placeholder="Word count below the textarea" />
    </div>
  );
}
