import { useState } from 'react';
import { Avatar } from 'open-design-ui/avatar';

export function AvatarTriggerDemo({ assetBase = '' }: { assetBase?: string } = {}) {
  const photoSrc = assetBase + '/assets/avatar-default.png';
  const [badgeMode, setBadgeMode] = useState<'photo' | 'initials'>('photo');
  const [maskMode, setMaskMode] = useState<'photo' | 'initials'>('initials');
  const [status, setStatus] = useState('点击右下角徽标或悬停遮罩头像以触发交互');

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-8">
        <div className="flex flex-col items-center gap-2">
          <Avatar
            size="xl"
            src={badgeMode === 'photo' ? photoSrc : undefined}
            variant="accent"
            fallback="LY"
            triggerMode="badge"
            alt="点击徽标更换头像"
            onClick={() => {
              setBadgeMode((prev) => {
                const next = prev === 'photo' ? 'initials' : 'photo';
                setStatus(`徽标按钮已触发：切换为${next === 'photo' ? '人像照片' : '首字母头像'}`);
                return next;
              });
            }}
          />
          <span className="text-step-11 text-text-muted">triggerMode="badge"</span>
        </div>

        <div className="flex flex-col items-center gap-2">
          <Avatar
            size="xl"
            src={maskMode === 'photo' ? photoSrc : undefined}
            variant="inverted"
            fallback="AL"
            triggerMode="mask"
            alt="悬停遮罩更换头像"
            onClick={() => {
              setMaskMode((prev) => {
                const next = prev === 'photo' ? 'initials' : 'photo';
                setStatus(`遮罩按钮已触发：切换为${next === 'photo' ? '人像照片' : '首字母头像'}`);
                return next;
              });
            }}
          />
          <span className="text-step-11 text-text-muted">triggerMode="mask"</span>
        </div>
      </div>

      <p className="m-0 text-step-12 text-text-2" role="status">
        {status}
      </p>
    </div>
  );
}
