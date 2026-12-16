import { useState } from 'react';
import { Menu } from 'open-design-ui/menu';
import {
  RiHome5Line,
  RiPlanetLine,
  RiLayoutGridLine,
  RiApps2Line,
  RiPaletteLine,
  RiPuzzle2Line,
  RiSettings3Line,
} from 'open-design-ui/icons';

export function PrimaryRail() {
  const [active, setActive] = useState('首页');
  const entries = [
    ['首页', RiHome5Line],
    ['社区', RiPlanetLine],
    ['草稿', RiLayoutGridLine],
    ['全部项目', RiApps2Line],
    ['设计系统', RiPaletteLine],
    ['插件', RiPuzzle2Line],
    ['设置', RiSettings3Line],
  ] as const;
  return (
    <Menu
      mode="vertical"
      collapsed
      value={active}
      onValueChange={setActive}
      aria-label="常驻主导航"
      className="w-fit rounded-full border border-(--od-border-subtle) p-1"
    >
      {entries.map(([name, Glyph]) => (
        <Menu.Item key={name} value={name} title={name} icon={<Glyph />}>
          {name}
        </Menu.Item>
      ))}
    </Menu>
  );
}
