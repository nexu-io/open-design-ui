import { useId, useState } from 'react';
import { Input } from 'open-design-ui/input';

export function InputWordCount() {
  const [text, setText] = useState('More than 10 letters will be error');
  const [note, setNote] = useState('');
  const countId = useId();
  const limit = 50;

  return (
    <div className="mx-auto grid w-full max-w-[400px] gap-4 font-sans text-step-14">
      <Input size="large" showCount maxLength={10} aria-label="最多 10 个字符" placeholder="Enter no more than 10 letters" />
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
      <div className="flex min-w-0 flex-col rounded-(--r4) border border-outline-border bg-(--od-bg) px-3 pt-[10px] pb-1 ring-outline-border focus-within:ring-1">
        <textarea
          rows={1}
          value={note}
          maxLength={limit}
          onChange={(event) => setNote(event.currentTarget.value.slice(0, limit))}
          placeholder="Word count below the textarea"
          aria-label="Word count below the textarea"
          aria-describedby={countId}
          className="h-6 w-full overflow-x-hidden overflow-y-auto resize-none bg-transparent leading-5 text-text-0 outline-none placeholder:text-(color:--od-placeholder) [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-corner]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-(--od-border-strong) [&::-webkit-scrollbar-thumb:hover]:bg-(--od-muted)"
        />
        <span id={countId} className="text-right text-step-12 leading-5 text-text-muted tabular-nums">
          {note.length}/{limit}
        </span>
      </div>
    </div>
  );
}
