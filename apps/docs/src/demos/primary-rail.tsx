import { useState } from 'react';
import { Menu } from 'open-design-ui/menu';
import {
  RiHome5Line,
  RiPlanetLine,
  RiPaletteLine,
  RiPuzzle2Line,
  RiSettings3Line,
} from 'open-design-ui/icons';

export function PrimaryRail() {
  const [active, setActive] = useState('首页');
  const entries = [
    ['首页', RiHome5Line],
    ['社区', RiPlanetLine],
    ['设计体系', RiPaletteLine],
    ['插件', RiPuzzle2Line],
    ['设置', RiSettings3Line],
  ] as const;
  return (
    <Menu
      mode="vertical"
      brand={<span aria-label="Open Design">O</span>}
      collapsed
      value={active}
      onValueChange={setActive}
      aria-label="常驻主导航"
      className="w-fit min-h-96 rounded-2xl bg-(--od-panel) p-2 [&_button]:size-10"
    >
      {entries.map(([name, Glyph]) => (
        <Menu.Item key={name} value={name} title={name} icon={<Glyph />}>
          {name}
        </Menu.Item>
      ))}
    </Menu>
  );
}
