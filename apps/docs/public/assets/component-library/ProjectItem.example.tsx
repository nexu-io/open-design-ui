import { ProjectItem, type RailConversationModel } from '../components/ProjectItem';
import type { ComponentProps } from 'react';

// 用原项目的数据、会话加载和路由回调。model 的选中项由业务层更新。
export function ProjectItemExample(props: ComponentProps<typeof ProjectItem>) {
  return <nav className="entry-nav-rail is-open">
    <div className="entry-nav-rail__panel">
      <div className="entry-nav-rail__team-section">
        <ul className="entry-nav-rail__recent-list">
          <li><ProjectItem {...props} /></li>
        </ul>
      </div>
    </div>
  </nav>;
}

export type ProjectItemConversationModel = RailConversationModel;
