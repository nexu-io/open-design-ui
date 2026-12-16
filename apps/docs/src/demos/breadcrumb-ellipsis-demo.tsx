import { useState } from 'react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
  BreadcrumbPage,
} from 'open-design-ui/breadcrumb';

export function BreadcrumbEllipsisDemo() {
  const [picked, setPicked] = useState('点击省略号可展开查看被折叠的中间层级');

  const omittedItems = ['Explore', 'Topics'].map((level) => (
    <button
      key={level}
      type="button"
      onClick={() => setPicked(`已选择折叠层级：${level}`)}
      className="flex w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-1 py-0.5 text-left font-sans text-step-14 font-medium text-text-0 hover:bg-hover"
    >
      {level}
    </button>
  ));

  return (
    <div className="flex flex-col items-center gap-3">
      <Breadcrumb aria-label="折叠中间层级的面包屑">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink
              href="#home"
              onClick={(event) => {
                event.preventDefault();
                setPicked('已返回：Home');
              }}
            >
              Home
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis label="展开折叠层级" items={omittedItems} />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink
              href="#navigation"
              onClick={(event) => {
                event.preventDefault();
                setPicked('已返回：Channel');
              }}
            >
              Channel
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>面包屑</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <p className="m-0 text-step-12 text-text-muted" role="status">
        {picked}
      </p>
    </div>
  );
}
