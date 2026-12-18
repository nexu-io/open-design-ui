import { useState } from 'react';
import { Input } from 'open-design-ui/input';
import { RiInformationLine, RiSearchLine, RiUserLine } from 'open-design-ui/icons';

export function InputAffixes() {
  const [message, setMessage] = useState('');
  const user = <RiUserLine size="md" aria-hidden="true" />;
  const info = <RiInformationLine size="md" aria-hidden="true" />;

  return (
    <div className="mx-auto grid w-full max-w-[708px] grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-x-2 gap-y-4 font-sans text-step-14">
      <Input size="large" aria-label="带前缀的输入框" placeholder="Enter something" prefix={user} />
      <Input size="large" aria-label="带后缀的输入框" placeholder="Enter something" suffix={info} />
      <Input size="large" aria-label="带前后缀的输入框" placeholder="Enter something" prefix={user} suffix={info} />
      <form
        className="min-w-0"
        onChange={() => setMessage('')}
        onSubmit={(event) => {
          event.preventDefault();
          const number = String(new FormData(event.currentTarget).get('phone')).trim();
          setMessage(number ? '模拟搜索 +86 ' + number : '请输入手机号');
        }}
      >
        <Input
          size="large"
          type="tel"
          name="phone"
          aria-label="手机号（+86）"
          placeholder="Enter something"
          prefix={user}
          suffix={info}
          addonBefore={<span className="px-3">+86</span>}
          addonAfter={
            <button
              type="submit"
              aria-label="搜索手机号"
              className="grid h-full w-10 cursor-pointer place-items-center hover:bg-hover focus-visible:bg-hover"
            >
              <RiSearchLine size="md" />
            </button>
          }
        />
        {message && <output className="mt-1 block break-all text-text-1">{message}</output>}
      </form>
    </div>
  );
}
