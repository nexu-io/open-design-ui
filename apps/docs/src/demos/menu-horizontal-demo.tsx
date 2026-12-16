import { useState } from 'react';
import { Menu } from 'open-design-ui/menu';

const TOP_MENU_ITEMS = [
  { value: 'home', label: 'Home' },
  { value: 'solution', label: 'Solution' },
  { value: 'cloud', label: 'Cloud Service' },
  { value: 'cooperation', label: 'Cooperation' },
] as const;

function MenuBrandMark() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="32"
      height="32"
      viewBox="0 0 534 534"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M266.75 0C414.072 0 533.5 119.428 533.5 266.75C533.5 414.072 414.072 533.5 266.75 533.5H35.4899C15.8471 533.5 0.0012503 517.656 0.00113014 498.014C0.000766221 438.52 2.76149e-09 319.959 0 266.75C0 119.428 119.428 9.54599e-06 266.75 0ZM266.751 53.3507C148.894 53.3507 53.3507 148.894 53.3507 266.751C53.3509 384.609 148.894 480.15 266.751 480.15C384.608 480.15 480.15 384.608 480.15 266.751C480.15 148.894 384.609 53.3508 266.751 53.3507Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
      />
      <path
        d="M252.878 394.241L172.905 183.786C170.317 176.975 176.969 170.297 183.735 172.915L394.289 254.374C402.954 257.727 400.566 270.661 391.282 270.661H269.076V391.233C269.076 400.581 256.197 402.973 252.878 394.241Z"
        fill="currentColor"
      />
    </svg>
  );
}
export function MenuHorizontalDemo() {
  const [active, setActive] = useState('home');
  const activeLabel = TOP_MENU_ITEMS.find((item) => item.value === active)?.label ?? active;

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-center">
        <Menu
          mode="horizontal"
          className="min-w-0 max-w-full"
          variant="minimal"
          value={active}
          onValueChange={setActive}
          brand={<MenuBrandMark />}
          aria-label="顶部导航菜单"
        >
          {TOP_MENU_ITEMS.map((item) => (
            <Menu.Item key={item.value} value={item.value}>
              {item.label}
            </Menu.Item>
          ))}
        </Menu>
      </div>

      <p className="sr-only" role="status">
        当前页面：<strong className="font-medium text-text-0">{activeLabel}</strong>
      </p>
    </div>
  );
}
