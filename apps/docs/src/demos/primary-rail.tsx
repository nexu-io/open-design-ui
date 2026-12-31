import { useState } from 'react';
import { Avatar } from 'open-design-ui/avatar';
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

export function PrimaryRail({ assetBase = '' }: { assetBase?: string } = {}) {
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
        <>
          <Avatar
            interactive
            size="md"
            src={assetBase + '/assets/avatars/avatar-11.svg'}
            alt="Open Design"
            title="Open Design"
            fallback="O"
            onClick={() => setStatus('Open Design 账户')}
          />
          <span role="status" className="sr-only">{status}</span>
        </>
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
