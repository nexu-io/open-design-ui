import { Avatar } from 'open-design-ui/avatar';
import { RiUserLine } from 'open-design-ui/icons';

export function AvatarBasicDemo({ assetBase = '' }: { assetBase?: string } = {}) {
  const photoSrc = assetBase + '/assets/avatar-default.png';

  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <Avatar icon={<RiUserLine />} alt="默认头像" />
      <Avatar variant="inverted" fallback="林" alt="林亦" />
      <Avatar variant="inverted" fallback="AL" alt="Alex Lee" />
      <Avatar src={photoSrc} alt="图片头像" fallback="OD" />
    </div>
  );
}
