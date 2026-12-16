import { CanvasDock } from 'open-design-ui/canvas-dock';
import {
  RiFullscreenLine,
  RiCameraLine,
  RiChatNewLine,
  RiMarkPenLine,
  RiMessage3Line,
  RiEdit2Line,
  RiSlideshow2Line,
  RiArrowDropDownLine,
} from 'open-design-ui/icons';

export function CanvasTools() {
  return (
    <CanvasDock
      tools={[
        { id: 'zoom', label: '缩放', icon: <RiFullscreenLine /> },
        { id: 'screenshot', label: '截图', icon: <RiCameraLine /> },
        { id: 'annotate', label: '注释', icon: <RiChatNewLine /> },
        { id: 'mark', label: '标记', icon: <RiMarkPenLine /> },
        { id: 'comments', label: '评论', icon: <RiMessage3Line /> },
        { id: 'edit', label: '编辑', icon: <RiEdit2Line />, divider: true },
        { id: 'present', label: '演示', icon: <RiSlideshow2Line />, divider: true },
        { id: 'options', label: '演示选项', icon: <RiArrowDropDownLine /> },
      ]}
    />
  );
}
