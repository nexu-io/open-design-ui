import { IconButton } from 'open-design-ui/icon-button';
import { RiAddLine, RiSearchLine, RiEditLine, RiHome5Line, RiDeleteBinLine } from 'open-design-ui/icons';

export function IconButtonVariantsExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <div className="flex flex-col items-center gap-2">
        <IconButton type="button" variant="primary" aria-label="添加" icon={<RiAddLine />} />
        <span className="font-mono text-step-11 text-text-muted">primary</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton type="button" variant="secondary" aria-label="搜索" icon={<RiSearchLine />} />
        <span className="font-mono text-step-11 text-text-muted">secondary</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton type="button" variant="outline" aria-label="编辑" icon={<RiEditLine />} />
        <span className="font-mono text-step-11 text-text-muted">outline</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton type="button" variant="ghost" aria-label="首页" icon={<RiHome5Line />} />
        <span className="font-mono text-step-11 text-text-muted">ghost</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton type="button" variant="danger" aria-label="删除" icon={<RiDeleteBinLine />} />
        <span className="font-mono text-step-11 text-text-muted">danger</span>
      </div>
    </div>
  );
}
