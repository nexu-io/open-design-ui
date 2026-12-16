import { useState } from 'react';
import { RailRecentMenu } from 'open-design-ui/rail-recent-menu';

export function RailRecentMenuDemo() {
  const [lastAction, setLastAction] = useState('点击菜单体验操作与删除二次确认');

  return (
    <div className="flex items-center gap-4">
      <RailRecentMenu onAction={(action) => setLastAction(`已触发：${action}`)} />
      <span className="text-step-13 text-text-muted">{lastAction}</span>
    </div>
  );
}
