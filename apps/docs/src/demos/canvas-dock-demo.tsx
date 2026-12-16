import { useState } from 'react';
import { CanvasDock } from 'open-design-ui/canvas-dock';
import {
  RiCursorLine,
  RiHand,
  RiImageLine,
  RiShapesLine,
  RiText,
} from 'open-design-ui/icons';

const tools = [
  { id: 'select', label: '选择', icon: <RiCursorLine /> },
  { id: 'pan', label: '平移', icon: <RiHand /> },
  { id: 'shape', label: '形状', icon: <RiShapesLine />, divider: true },
  { id: 'text', label: '文本', icon: <RiText /> },
  { id: 'image', label: '图片', icon: <RiImageLine /> },
] as const;

export function CanvasDockDemo() {
  const [active, setActive] = useState<string | null>('select');

  return (
    <div className="flex flex-col items-center gap-3">
      <CanvasDock tools={tools} value={active} onValueChange={setActive} />
      <span className="text-step-12 text-text-muted">
        当前工具：{active ?? '未选择'}（Esc 清空）
      </span>
    </div>
  );
}
