import { AvatarGroup, Avatar } from 'open-design-ui/avatar';

export function AvatarGroupDemo({ assetBase = '' }: { assetBase?: string } = {}) {
  const photoSrc = assetBase + '/assets/avatar-default.png';

  return (
    <div className="flex flex-col items-center gap-3">
      <AvatarGroup
        max={3}
        aria-label="项目协作成员"
        renderOverflowLabel={(count) => `查看其余 ${count} 位成员`}
      >
        <Avatar src={photoSrc} alt="林亦" fallback="LY" />
        <Avatar variant="accent" fallback="LY" alt="陆遥" />
        <Avatar variant="inverted" fallback="AL" alt="Alex Lee" />
        <Avatar fallback="CX" alt="陈晓" />
        <Avatar fallback="FN" alt="方宁" />
      </AvatarGroup>
      <p className="m-0 text-step-12 text-text-muted">点击 +2 展开剩余成员列表</p>
    </div>
  );
}
