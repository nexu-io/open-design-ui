import { Avatar } from 'open-design-ui/avatar';
import { Mentions } from 'open-design-ui/mentions';

const names = ['Bytedance', 'OpenDesign', 'DesignTeam', 'Alex', 'Mia'];
export const memberAvatars: Readonly<Record<string, string>> = {
  Alex: '/assets/avatars/avatar-07.svg',
  Mia: '/assets/avatars/avatar-01.svg',
  Leo: '/assets/avatars/avatar-06.svg',
  Nina: '/assets/avatars/avatar-05.svg',
};
const members = Object.keys(memberAvatars);

export function BasicMentions({ assetBase = '' }: { assetBase?: string } = {}) {
  function avatar(name?: string) {
    return (
      <Avatar
        size="xs"
        src={assetBase + (name ? memberAvatars[name] : '/assets/avatars/avatar-12.svg')}
        fallback={name?.[0] ?? '?'}
        alt=""
        aria-hidden="true"
      />
    );
  }

  return (
    <div className="grid w-full grid-cols-1 items-center justify-items-center gap-4 sm:grid-cols-2">
      <Mentions
        aria-label="提及"
        options={names}
        defaultValue="@Bytedance"
        placeholder="输入 @ 提及某人或团队"
        size="large"
        className="max-w-[200px] rounded-full px-4 sm:justify-self-end"
      />
      <Mentions
        aria-label="提及成员"
        mode="single"
        options={members}
        defaultValue="@Alex"
        placeholder="输入昵称"
        renderPrefix={avatar}
        renderOption={(name) => <>{avatar(name)}@{name}</>}
        className="rounded-full pl-[7px] text-step-14 sm:justify-self-start"
      />
    </div>
  );
}
