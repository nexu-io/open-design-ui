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
    <span
      role="img"
      aria-label="OpenDesign"
      className="inline-flex size-8 items-center justify-center rounded-md bg-(--od-action) text-step-12 font-semibold text-(--od-on-action)"
    >
      OD
    </span>
  );
}

export function MenuHorizontalDemo() {
  const [active, setActive] = useState('home');
  const activeLabel = TOP_MENU_ITEMS.find((item) => item.value === active)?.label ?? active;

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-4">
        <Menu
          mode="horizontal"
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

      <p className="m-0 text-step-12 text-text-muted" role="status">
        当前页面：<strong className="font-medium text-text-0">{activeLabel}</strong>
      </p>
    </div>
  );
}
