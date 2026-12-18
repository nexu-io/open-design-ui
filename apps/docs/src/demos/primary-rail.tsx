import { useState } from 'react';
import { Menu } from 'open-design-ui/menu';
import {
  RiHome5Line, RiHome5Fill,
  RiPlanetLine, RiPlanetFill,
  RiPaletteLine, RiPaletteFill,
  RiPuzzleLine, RiPuzzleFill,
  RiSettings3Line,
} from 'open-design-ui/icons';

const entries = [
  ['首页', RiHome5Line, RiHome5Fill],
  ['社区', RiPlanetLine, RiPlanetFill],
  ['设计体系', RiPaletteLine, RiPaletteFill],
  ['插件', RiPuzzleLine, RiPuzzleFill],
  ['设置', RiSettings3Line, RiSettings3Line],
] as const;

export function PrimaryRail() {
  const [active, setActive] = useState('首页');
  const [status, setStatus] = useState('');
  return (
    <Menu
      mode="vertical"
      collapsed
      value={active}
      onValueChange={setActive}
      aria-label="常驻主导航"
      className="min-h-96 px-2 pt-12 pb-4"
      trailing={
        <button
          type="button"
          aria-label="Open Design"
          title="Open Design"
          className="size-10 rounded-full bg-hover text-text-0"
          onClick={() => setStatus('Open Design 账户')}
        >
          O
          <span role="status" className="sr-only">{status}</span>
        </button>
      }
    >
      {entries.map(([name, Outline, Filled]) => {
        const Glyph = active === name ? Filled : Outline;
        return (
          <Menu.Item
            key={name}
            value={name}
            title={name}
            icon={<Glyph />}
            className="flex size-10 rounded-[12px] [&_[data-slot=menu-item-icon]>svg]:size-[18px] data-[active]:bg-text-0/10"
          >
            {name}
          </Menu.Item>
        );
      })}
    </Menu>
  );
}
