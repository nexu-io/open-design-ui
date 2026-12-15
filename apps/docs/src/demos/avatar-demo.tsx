import { Avatar, AvatarGroup } from 'open-design-ui/avatar';
import { RiUserLine } from 'open-design-ui/icons';

export function AvatarDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar variant="accent" fallback="LY" alt="Lin Yi" />
      <Avatar variant="inverted" fallback="AL" alt="Alex Lee" />
      <Avatar shape="square" icon={<RiUserLine />} alt="Guest user" />
      <AvatarGroup max={3} aria-label="Project members">
        <Avatar variant="accent" fallback="LY" alt="Lin Yi" />
        <Avatar variant="inverted" fallback="AL" alt="Alex Lee" />
        <Avatar fallback="CX" alt="Chen Xiao" />
        <Avatar fallback="FN" alt="Fang Ning" />
        <Avatar fallback="SW" alt="Sam Wu" />
      </AvatarGroup>
    </div>
  );
}
