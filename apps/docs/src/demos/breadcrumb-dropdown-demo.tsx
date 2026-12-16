import { useState } from 'react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbDropdown,
  BreadcrumbPage,
} from 'open-design-ui/breadcrumb';

const BREADCRUMB_SIBLINGS = ['News', 'Events', 'Stories'].map((label) => ({ value: label, label }));

export function BreadcrumbDropdownDemo() {
  const [selected, setSelected] = useState('News');

  return (
    <div className="flex flex-col items-center gap-3">
      <Breadcrumb aria-label="带下拉菜单的面包屑">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home" onClick={(event) => event.preventDefault()}>
              Home
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbDropdown
              label="Channel"
              items={BREADCRUMB_SIBLINGS}
              onSelect={(_value, item) => setSelected(String(item.label))}
            />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage aria-live="polite">{selected}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <p className="m-0 text-step-12 text-text-muted" role="status">
        已切换至同级页面：<strong className="font-medium text-text-0">{selected}</strong>
      </p>
    </div>
  );
}
