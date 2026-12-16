import { useState } from 'react';
import { RailRecentMenu } from 'open-design-ui/rail-recent-menu';

export function ProjectActions() {
  const [action, setAction] = useState('');
  const labels = {
    rename: '重命名',
    duplicate: '创建副本',
    share: '分享',
    export: '导出 ZIP',
    delete: '确认删除',
  };
  return (
    <div className="flex items-center gap-3">
      <RailRecentMenu onAction={(key) => setAction(labels[key])} />
      <output>{action}</output>
    </div>
  );
}
