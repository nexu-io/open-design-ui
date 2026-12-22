import { useState } from 'react';
import { cn } from 'open-design-ui/cn';

function AutoSizeTextarea({
  placeholder,
  textareaClassName,
}: {
  placeholder: string;
  textareaClassName?: string;
}) {
  const [value, setValue] = useState('');

  return (
    <div className="flex min-w-0 flex-col rounded-(--r4) border border-outline-border bg-(--od-bg) px-3 pt-[10px] pb-3 ring-outline-border focus-within:ring-1">
      <textarea
        rows={1}
        value={value}
        onChange={(event) => setValue(event.currentTarget.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(
          'min-h-6 w-full overflow-x-hidden overflow-y-auto field-sizing-content resize-y bg-transparent leading-5 text-text-0 outline-none placeholder:text-(color:--od-placeholder)',
          '[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-corner]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-(--od-border-strong) [&::-webkit-scrollbar-thumb:hover]:bg-(--od-muted)',
          textareaClassName,
        )}
      />
    </div>
  );
}

export function InputAutoSizeTextarea() {
  return (
    <div className="mx-auto grid w-full max-w-[400px] gap-4 font-sans text-step-14">
      <AutoSizeTextarea placeholder="Enter something" />
      <AutoSizeTextarea
        placeholder="Min 2 lines, max 6 lines"
        textareaClassName="min-h-10 max-h-[120px]"
      />
    </div>
  );
}
