import { useId, useState, type ComponentProps } from 'react';
import { RailDisclosure } from '../source/apps/web/src/components/entry-nav-rail/RailDisclosure';
import { ProjectItem } from './ProjectItem';

type ProjectGroupProps = {
  label?: string;
  defaultOpen?: boolean;
  items: Array<{ id: string; props: ComponentProps<typeof ProjectItem> }>;
};

// 在原项目的 entry-nav-rail__team-section 中使用，沿用原有样式与 Provider。
export function ProjectGroup({ label = '项目', defaultOpen = true, items }: ProjectGroupProps) {
  const [open, setOpen] = useState(defaultOpen);
  const controlsId = useId();
  return <RailDisclosure label={label} open={open} onToggle={() => setOpen(value => !value)}
    controlsId={controlsId} testId="project-group">
    <ul className="entry-nav-rail__recent-list" id={controlsId}>
      {items.map(item => <li key={item.id}><ProjectItem {...item.props} /></li>)}
    </ul>
  </RailDisclosure>;
}
