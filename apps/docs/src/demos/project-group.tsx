import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { RailRecentMenu } from 'open-design-ui/rail-recent-menu';

export function ProjectGroup() {
  const [selected, setSelected] = useState('');
  const [action, setAction] = useState('');
  return (
    <details open>
      <summary>项目</summary>
      <details open>
        <summary>开放设计 · 设计系统</summary>
        <RailRecentMenu onAction={setAction} />
        {['组件库', '设计基础'].map((name) => (
          <Button
            key={name}
            type="button"
            variant={selected === name ? 'secondary' : 'ghost'}
            onClick={() => setSelected(name)}
          >
            {name}
          </Button>
        ))}
        <output>{action}</output>
      </details>
    </details>
  );
}
