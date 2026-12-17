import { cn } from 'open-design-ui/cn';

const field = 'h-[38px] w-full min-w-0 rounded-(--r3) border px-3 text-text-0 outline-none placeholder:text-(color:--od-placeholder) focus:ring-1';

export function InputStatus() {
  return (
    <div className="mx-auto grid w-full max-w-[400px] gap-4 font-sans text-step-13">
      <input
        aria-label="错误状态"
        aria-invalid="true"
        placeholder="error status"
        className={cn(field, 'border-(color:--Error) bg-(--od-bg) ring-(color:--Error)')}
      />
      <input
        aria-label="禁用状态"
        disabled
        placeholder="disabled input"
        className={cn(field, 'cursor-not-allowed border-outline-border bg-hover')}
      />
      <input
        aria-label="警告状态"
        placeholder="warning status"
        className={cn(field, 'border-(color:--Warning) bg-(--od-bg) ring-(color:--Warning)')}
      />
    </div>
  );
}
