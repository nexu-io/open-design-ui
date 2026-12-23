import { useState } from 'react';
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from 'open-design-ui/context-menu';
import {
  RiDeleteBinLine,
  RiDownload2Line,
  RiEditLine,
  RiEyeLine,
  RiFileCopyLine,
  RiLockLine,
} from 'open-design-ui/icons';

export function ContextMenuDemo() {
  const [showGrid, setShowGrid] = useState(true);
  const [locked, setLocked] = useState(false);
  const [blendMode, setBlendMode] = useState('normal');
  const [lastAction, setLastAction] = useState('右键点击下方画布区域打开菜单');

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-3">
      <ContextMenu>
        <ContextMenuTrigger className="flex h-36 w-full select-none flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-outline-border bg-card text-step-13 text-text-2">
          <span className="font-medium text-text-0">画布区域</span>
          <span className="text-step-12">在此处右键点击</span>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem icon={<RiEditLine />} shortcut="⌘R" onClick={() => setLastAction('重命名图层')}>
            重命名图层
          </ContextMenuItem>
          <ContextMenuItem icon={<RiFileCopyLine />} shortcut="⌘D" onClick={() => setLastAction('复制图层')}>
            复制图层
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuCheckboxItem
            icon={<RiEyeLine />}
            checked={showGrid}
            onCheckedChange={setShowGrid}
          >
            显示参考网格
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem
            icon={<RiLockLine />}
            checked={locked}
            onCheckedChange={setLocked}
          >
            锁定位置
          </ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuSub>
            <ContextMenuSubTrigger icon={<RiDownload2Line />}>混合模式</ContextMenuSubTrigger>
            <ContextMenuContent>
              <ContextMenuRadioGroup
                value={blendMode}
                onValueChange={(next) => {
                  const value = String(next);
                  setBlendMode(value);
                  setLastAction(`混合模式：${value}`);
                }}
              >
                <ContextMenuRadioItem value="normal">正常</ContextMenuRadioItem>
                <ContextMenuRadioItem value="multiply">正片叠底</ContextMenuRadioItem>
                <ContextMenuRadioItem value="screen">滤色</ContextMenuRadioItem>
              </ContextMenuRadioGroup>
            </ContextMenuContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem
            tone="danger"
            icon={<RiDeleteBinLine />}
            shortcut="⌫"
            onClick={() => setLastAction('删除图层')}
          >
            删除图层
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <output className="text-step-12 text-text-muted">{lastAction}</output>
    </div>
  );
}
