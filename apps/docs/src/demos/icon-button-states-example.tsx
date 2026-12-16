import { IconButton } from 'open-design-ui/icon-button';
import { RiMusic2Line } from 'open-design-ui/icons';

export function IconButtonStatesExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <div className="flex flex-col items-center gap-2">
        <IconButton
          type="button"
          variant="outline"
          data-preview-state="hover"
          aria-label="悬停态"
          icon={<RiMusic2Line />}
        />
        <span className="text-step-11 text-text-muted">悬停</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton
          type="button"
          variant="outline"
          data-preview-state="active"
          aria-label="按下态"
          icon={<RiMusic2Line />}
        />
        <span className="text-step-11 text-text-muted">按下</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton
          type="button"
          variant="outline"
          data-preview-state="focus"
          aria-label="聚焦态"
          icon={<RiMusic2Line />}
        />
        <span className="text-step-11 text-text-muted">聚焦</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton
          type="button"
          variant="outline"
          disabled
          aria-label="禁用态"
          icon={<RiMusic2Line />}
        />
        <span className="text-step-11 text-text-muted">禁用</span>
      </div>
    </div>
  );
}
