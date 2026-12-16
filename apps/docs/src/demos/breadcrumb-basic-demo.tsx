import { Fragment, useState } from 'react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbSeparator,
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbLink,
} from 'open-design-ui/breadcrumb';

const trail = ['Home', 'Products', 'Electronics', 'Laptop'];

export function BreadcrumbBasicDemo() {
  const [current, setCurrent] = useState(trail.length - 1);

  return (
    <Breadcrumb aria-label="面包屑">
      <BreadcrumbList>
        {trail.map((label, index) => (
          <Fragment key={label}>
            {index > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              {current === index ? (
                <BreadcrumbPage>{label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink
                  href={`#${label}`}
                  onClick={(event) => {
                    event.preventDefault();
                    setCurrent(index);
                  }}
                >
                  {label}
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
