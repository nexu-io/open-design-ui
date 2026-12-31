import { useState } from 'react';
import { Avatar } from 'open-design-ui/avatar';

export function AvatarTriggerDemo({ assetBase = '' }: { assetBase?: string } = {}) {
  const [showBadgeImage, setShowBadgeImage] = useState(true);
  const [showMaskImage, setShowMaskImage] = useState(true);
  const [status, setStatus] = useState('点击右下角徽标或头像遮罩，切换图片和文字头像');

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-8">
        <div className="flex flex-col items-center gap-2">
          <Avatar
            size="xl"
            src={showBadgeImage ? assetBase + '/assets/avatars/avatar-10.svg' : undefined}
            variant="accent"
            fallback="LY"
            triggerMode="badge"
            alt="点击徽标更换头像"
            onClick={() => {
              setShowBadgeImage(!showBadgeImage);
              setStatus(`徽标按钮已切换为${showBadgeImage ? '首字母头像' : '图片头像'}`);
            }}
          />
          <span className="text-step-11 text-text-muted">triggerMode="badge"</span>
        </div>

        <div className="flex flex-col items-center gap-2">
          <Avatar
            size="xl"
            src={showMaskImage ? assetBase + '/assets/avatars/avatar-12.svg' : undefined}
            variant="inverted"
            fallback="AL"
            triggerMode="mask"
            alt="点击遮罩更换头像"
            onClick={() => {
              setShowMaskImage(!showMaskImage);
              setStatus(`遮罩按钮已切换为${showMaskImage ? '首字母头像' : '图片头像'}`);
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
