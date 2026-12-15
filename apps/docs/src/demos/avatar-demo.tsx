import { useState } from 'react';
import { Avatar, AvatarGroup } from 'open-design-ui/avatar';
import { RiUserLine } from 'open-design-ui/icons';

export function AvatarDemo() {
  const [status, setStatus] = useState('Click a badge or mask avatar to trigger an action.');
  const [useAltBadge, setUseAltBadge] = useState(false);
  const [useAltMask, setUseAltMask] = useState(false);

  return (
    <div className="flex flex-col items-start gap-5">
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

      <div className="flex flex-wrap items-center gap-4">
        <Avatar
          size="xl"
          variant={useAltBadge ? 'neutral' : 'accent'}
          fallback={useAltBadge ? undefined : 'LY'}
          triggerMode="badge"
          alt="Update avatar (badge trigger)"
          onClick={() => {
            setUseAltBadge((prev) => {
              const next = !prev;
              setStatus(`Badge trigger switched to ${next ? 'default glyph' : 'initials'}.`);
              return next;
            });
          }}
        />
        <Avatar
          size="xl"
          variant={useAltMask ? 'neutral' : 'inverted'}
          fallback={useAltMask ? undefined : 'AL'}
          triggerMode="mask"
          alt="Update avatar (mask trigger)"
          onClick={() => {
            setUseAltMask((prev) => {
              const next = !prev;
              setStatus(`Mask trigger switched to ${next ? 'default glyph' : 'initials'}.`);
              return next;
            });
          }}
        />
        <p className="m-0 text-step-12 text-text-2" role="status">
          {status}
        </p>
      </div>
    </div>
  );
}
