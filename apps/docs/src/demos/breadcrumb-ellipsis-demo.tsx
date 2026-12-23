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
      className="flex h-full w-full cursor-pointer items-center gap-2 rounded-md border-0 bg-transparent px-2 text-left font-sans text-step-14 font-medium text-text-0 select-none outline-hidden transition-[background-color,color] ease-out-quint duration-press hover:bg-hover active:bg-press focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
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
            <BreadcrumbPage>News</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <p className="sr-only" role="status">
        {picked}
      </p>
    </div>
  );
}
