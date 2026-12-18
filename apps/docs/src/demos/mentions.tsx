import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Autocomplete } from '@base-ui/react/autocomplete';
import { Avatar } from 'open-design-ui/avatar';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const names = ['Bytedance', 'OpenDesign', 'DesignTeam', 'Alex', 'Mia'];

const members = ['Alex', 'Mia', 'Leo', 'Nina'];

function MemberAvatar({ name, src }: { name: string; src: string }) {
  return (
    <Avatar
      size="xs"
      src={name === 'Alex' ? src : undefined}
      fallback={name[0] || '?'}
      alt=""
      aria-hidden="true"
    />
  );
}

function MentionField({ avatarSrc }: { avatarSrc?: string }) {
  const withAvatar = avatarSrc !== undefined;
  const input = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  const [text, setText] = useState(withAvatar ? '@Alex' : '@Bytedance');
  const [caret, setCaret] = useState(0);
  const [open, setOpen] = useState(false);
  const nickname = text.replace(/^@/, '');
  const member = members.find((name) => name.toLowerCase() === nickname.toLowerCase());
  const query = withAvatar
    ? member
      ? ''
      : nickname
    : text.slice(0, caret).match(/(?:^|[^\w@])@([\w-]*)$/)?.[1];
  const matches =
    query === undefined
      ? []
      : (withAvatar ? members : names).filter((name) => name.toLowerCase().includes(query.toLowerCase()));

  useClientLayoutEffect(() => {
    const position = pendingCaret.current;
    if (position === null) return;
    input.current?.setSelectionRange(position, position);
    pendingCaret.current = null;
  });

  return (
    <Autocomplete.Root
      items={matches}
      filter={null}
      autoHighlight
      openOnInputClick={withAvatar}
      open={open && query !== undefined}
      onOpenChange={setOpen}
      value={text}
      onValueChange={(value, details) => {
        if (details.reason !== 'item-press' || query === undefined) {
          setText(value);
          setCaret(input.current?.selectionStart ?? value.length);
          return;
        }
        if (withAvatar) {
          setText('@' + value);
          setOpen(false);
          return;
        }
        const before = text.slice(0, caret - query.length);
        const after = text.slice(caret).replace(/^[\w-]* ?/, '');
        const next = before + value + ' ';
        setText(next + after);
        setOpen(false);
        pendingCaret.current = next.length;
      }}
    >
      <div
        className={withAvatar
          ? 'relative w-fit min-w-0 max-w-full sm:justify-self-start'
          : 'w-full max-w-[200px] sm:justify-self-end'}
      >
        {withAvatar && (
          <span className="pointer-events-none absolute left-[7px] top-1/2 -translate-y-1/2">
            <MemberAvatar name={member ?? ''} src={avatarSrc} />
          </span>
        )}
        <Autocomplete.Input
          ref={input}
          aria-label={withAvatar ? '提及成员' : '提及'}
          placeholder={withAvatar ? '输入昵称' : '输入 @ 提及某人或团队'}
          onSelect={(event) => setCaret(event.currentTarget.selectionStart ?? 0)}
          className={
            (withAvatar ? 'h-8 max-w-full field-sizing-content pl-[34px] pr-2 ' : 'h-[38px] w-full px-4 ') +
            'block rounded-full border border-outline-border bg-(--od-bg) font-sans text-step-14 text-text-0 outline-none ring-outline-border placeholder:text-(color:--od-placeholder) focus:ring-1'
          }
        />
      </div>
      <Autocomplete.Portal>
        <Autocomplete.Positioner
          sideOffset={4}
          align="start"
          className={withAvatar ? 'z-50 w-max min-w-(--anchor-width) max-w-(--available-width)' : 'z-50 w-(--anchor-width)'}
        >
          <Autocomplete.Popup className="rounded-(--r4) border border-outline-border bg-raised p-1 font-sans text-step-14 text-text-0 outline-none">
            <Autocomplete.Empty className="px-2 text-text-muted not-empty:py-2">无匹配项</Autocomplete.Empty>
            <Autocomplete.List>
              {(name: string) => (
                <Autocomplete.Item
                  key={name}
                  value={name}
                  className="flex min-h-8 cursor-pointer items-center gap-1 rounded-(--r3) px-2 outline-none data-highlighted:bg-hover"
                >
                  {withAvatar && <MemberAvatar name={name} src={avatarSrc} />}@{name}
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}

export function BasicMentions({ assetBase = '' }: { assetBase?: string } = {}) {
  return (
    <div className="grid w-full grid-cols-1 items-center justify-items-center gap-4 sm:grid-cols-2">
      <MentionField />
      <MentionField avatarSrc={assetBase + '/assets/avatar-default.png'} />
    </div>
  );
}
