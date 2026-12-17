import { useState, type ReactNode } from 'react';
import { RiInformationLine, RiSearchLine, RiUserLine } from 'open-design-ui/icons';

type AffixInputProps = {
  label: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  phone?: boolean;
};

function AffixInput({ label, prefix, suffix, phone }: AffixInputProps) {
  return (
    <div className="flex h-[38px] min-w-0 items-center overflow-hidden rounded-(--r4) border border-outline-border bg-(--od-bg) text-text-0 has-[:placeholder-shown]:text-(color:--od-placeholder) ring-outline-border focus-within:ring-1">
      {phone && <span className="inline-flex h-4 items-center border-r border-outline-border px-3">+86</span>}
      <label className="flex h-full min-w-0 flex-1 items-center gap-2 px-3 text-inherit">
        {prefix}
        <input
          type={phone ? 'tel' : 'text'}
          name={phone ? 'phone' : undefined}
          aria-label={label}
          placeholder="Enter something"
          className="min-w-0 flex-1 border-0 bg-transparent p-0 text-inherit outline-none placeholder:text-current placeholder:opacity-100"
        />
        {suffix}
      </label>
      {phone && (
        <>
          <span aria-hidden="true" className="h-4 w-px shrink-0 bg-outline-border" />
          <button
            type="submit"
            aria-label="搜索手机号"
            className="grid h-full w-10 shrink-0 cursor-pointer place-items-center text-inherit hover:bg-hover focus-visible:bg-hover"
          >
            <RiSearchLine size="md" />
          </button>
        </>
      )}
    </div>
  );
}

export function InputAffixes() {
  const [message, setMessage] = useState('');
  const user = <RiUserLine size="md" aria-hidden="true" className="shrink-0" />;
  const info = <RiInformationLine size="md" aria-hidden="true" className="shrink-0" />;

  return (
    <div className="mx-auto grid w-full max-w-[708px] grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-x-2 gap-y-4 font-sans text-step-14">
      <AffixInput label="带前缀的输入框" prefix={user} />
      <AffixInput label="带后缀的输入框" suffix={info} />
      <AffixInput label="带前后缀的输入框" prefix={user} suffix={info} />
      <form
        className="min-w-0"
        onChange={() => setMessage('')}
        onSubmit={(event) => {
          event.preventDefault();
          const number = String(new FormData(event.currentTarget).get('phone')).trim();
          setMessage(number ? '模拟搜索 +86 ' + number : '请输入手机号');
        }}
      >
        <AffixInput label="手机号（+86）" prefix={user} suffix={info} phone />
        {message && <output className="mt-1 block break-all text-text-1">{message}</output>}
      </form>
    </div>
  );
}
