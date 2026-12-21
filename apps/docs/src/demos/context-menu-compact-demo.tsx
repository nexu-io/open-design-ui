import { useState } from 'react';
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from 'open-design-ui/context-menu';
import { RiDeleteBinLine, RiFileCopyLine, RiScissorsCutLine } from 'open-design-ui/icons';

export function ContextMenuCompactDemo() {
  const [snap, setSnap] = useState(true);
  const [status, setStatus] = useState('右键轨道片段体验紧凑菜单（24px 行高）');

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-3">
      <ContextMenu>
        <ContextMenuTrigger className="flex h-12 w-full select-none items-center justify-between rounded-lg border border-outline-border bg-card px-3 text-step-12 text-text-0">
          <span className="font-medium">Clip_01_Intro.mp4</span>
          <span className="font-mono text-text-muted">00:00 — 00:08</span>
        </ContextMenuTrigger>
        <ContextMenuContent density="compact">
          <ContextMenuItem icon={<RiScissorsCutLine />} shortcut="S" onClick={() => setStatus('已分割片段')}>
            在播放头分割
          </ContextMenuItem>
          <ContextMenuItem icon={<RiFileCopyLine />} shortcut="⌘C" onClick={() => setStatus('已复制片段')}>
            复制片段
          </ContextMenuItem>
          <ContextMenuCheckboxItem checked={snap} onCheckedChange={setSnap}>
            吸附时间刻度
          </ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuItem tone="danger" icon={<RiDeleteBinLine />} shortcut="⌫" onClick={() => setStatus('已删除片段')}>
            删除片段
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <output className="text-step-12 text-text-muted">{status}</output>
    </div>
  );
}
