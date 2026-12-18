import { Avatar } from 'open-design-ui/avatar';
import { Mentions } from 'open-design-ui/mentions';

const names = ['Bytedance', 'OpenDesign', 'DesignTeam', 'Alex', 'Mia'];
const members = ['Alex', 'Mia', 'Leo', 'Nina'];

export function BasicMentions({ assetBase = '' }: { assetBase?: string } = {}) {
  function avatar(name?: string) {
    return (
      <Avatar
        size="xs"
        src={name === 'Alex' ? assetBase + '/assets/avatar-default.png' : undefined}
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
