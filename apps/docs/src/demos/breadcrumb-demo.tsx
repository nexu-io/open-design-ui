import { useState } from 'react';
import {
  Breadcrumb,
  BreadcrumbDropdown,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'open-design-ui/breadcrumb';

const CHANNELS = [
  { value: 'news', label: 'News' },
  { value: 'events', label: 'Events' },
  { value: 'stories', label: 'Stories' },
];

export function BreadcrumbDemo() {
  const [channel, setChannel] = useState('News');

  return (
    <div className="flex flex-col items-start gap-4">
      <Breadcrumb aria-label="Basic navigation">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home" onClick={(event) => event.preventDefault()}>
              Home
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#products" onClick={(event) => event.preventDefault()}>
              Products
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#electronics" onClick={(event) => event.preventDefault()}>
              Electronics
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Laptop</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <Breadcrumb aria-label="Breadcrumb with ellipsis and dropdown">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home" onClick={(event) => event.preventDefault()}>
              Home
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis label="View omitted levels" items={['Explore', 'Topics']} />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbDropdown
              label="Channel"
              items={CHANNELS}
              onSelect={(_value, item) => setChannel(String(item.label))}
            />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage aria-live="polite">{channel}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}
