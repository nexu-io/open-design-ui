import { AvatarGroup, Avatar } from 'open-design-ui/avatar';

export function AvatarGroupDemo({ assetBase = '' }: { assetBase?: string } = {}) {
  const max = 3;
  const base = assetBase + '/assets/avatars/';
  const members = [
    { src: base + 'avatar-05.svg', alt: '林亦', fallback: 'LY' },
    { src: base + 'avatar-06.svg', alt: '陆遥', fallback: 'LY' },
    { src: base + 'avatar-07.svg', alt: 'Alex Lee', fallback: 'AL' },
    { src: base + 'avatar-08.svg', alt: '陈晓', fallback: 'CX' },
    { src: base + 'avatar-09.svg', alt: '方宁', fallback: 'FN' },
  ];

  return (
    <div className="flex flex-col items-center gap-3">
      <AvatarGroup
        max={max}
        aria-label="项目协作成员"
        renderOverflowLabel={(count) => `查看其余 ${count} 位成员`}
        overflowItems={members.slice(max).map((member) => (
          <span key={member.alt} className="flex items-center gap-2">
            <Avatar {...member} size="xs" alt="" />
            {member.alt}
          </span>
        ))}
      >
        {members.map((member) => <Avatar key={member.alt} {...member} />)}
      </AvatarGroup>
      <p className="m-0 text-step-12 text-text-muted">点击 +{members.length - max} 展开剩余成员列表</p>
    </div>
  );
}
