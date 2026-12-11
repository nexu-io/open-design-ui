import { useState } from 'react';
import { IconButton } from 'open-design-ui/icon-button';
import { RiVolumeMuteLine, RiVolumeUpLine } from 'open-design-ui/icons';

export function IconButtonDemo() {
  const [muted, setMuted] = useState(false);

  return (
    <IconButton
      type="button"
      aria-label="Mute audio"
      aria-pressed={muted}
      icon={muted ? <RiVolumeMuteLine /> : <RiVolumeUpLine />}
      onClick={() => setMuted((value) => !value)}
    />
  );
}
