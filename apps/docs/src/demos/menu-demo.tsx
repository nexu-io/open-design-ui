import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import {
  RiApps2Line,
  RiCompass3Line,
  RiHome5Line,
  RiPaletteLine,
  RiSettings3Line,
  RiTeamLine,
} from 'open-design-ui/icons';
import {
  Menu,
  MenuDivider,
  MenuGroup,
  MenuItem,
  MenuSub,
  type MenuMode,
  type MenuVariant,
} from 'open-design-ui/menu';

const VARIANTS: MenuVariant[] = ['pill', 'line', 'subtle'];

export function MenuDemo() {
  const [mode, setMode] = useState<MenuMode>('horizontal');
  const [variant, setVariant] = useState<MenuVariant>('pill');
  const [collapsed, setCollapsed] = useState(false);
  const [active, setActive] = useState('home');

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant={mode === 'horizontal' ? 'primary' : 'secondary'}
          onClick={() => setMode('horizontal')}
        >
          Horizontal
        </Button>
        <Button
          type="button"
          size="sm"
          variant={mode === 'vertical' ? 'primary' : 'secondary'}
          onClick={() => setMode('vertical')}
        >
          Vertical
        </Button>
        {VARIANTS.map((item) => (
          <Button
            key={item}
            type="button"
            size="sm"
            variant={variant === item ? 'primary' : 'ghost'}
            onClick={() => setVariant(item)}
          >
            {item}
          </Button>
        ))}
        {mode === 'vertical' ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setCollapsed((prev) => !prev)}
          >
            {collapsed ? 'Expand' : 'Collapse'}
          </Button>
        ) : null}
      </div>

      {mode === 'horizontal' ? (
        <Menu
          mode="horizontal"
          variant={variant}
          value={active}
          onValueChange={setActive}
          aria-label="Primary navigation"
        >
          <MenuItem value="home" icon={<RiHome5Line />}>
            Home
          </MenuItem>
          <MenuItem value="solutions" icon={<RiCompass3Line />}>
            Solutions
          </MenuItem>
          <MenuItem value="components" icon={<RiApps2Line />} badge="12">
            Components
          </MenuItem>
          <MenuItem value="tokens" icon={<RiPaletteLine />}>
            Tokens
          </MenuItem>
        </Menu>
      ) : (
        <div className="w-fit min-w-56 rounded-xl border border-border bg-surface p-2">
          <Menu
            mode="vertical"
            variant={variant}
            collapsed={collapsed}
            value={active}
            onValueChange={setActive}
            aria-label="Workspace navigation"
          >
            <MenuGroup label="Workspace">
              <MenuItem value="home" icon={<RiHome5Line />}>
                Home
              </MenuItem>
              <MenuItem value="components" icon={<RiApps2Line />} badge="12">
                Components
              </MenuItem>
              <MenuItem value="tokens" icon={<RiPaletteLine />}>
                Tokens
              </MenuItem>
            </MenuGroup>
            <MenuDivider />
            <MenuSub label="Settings" icon={<RiSettings3Line />} defaultOpen>
              <MenuItem value="team" icon={<RiTeamLine />}>
                Team
              </MenuItem>
              <MenuItem value="solutions" icon={<RiCompass3Line />}>
                Routing
              </MenuItem>
            </MenuSub>
          </Menu>
        </div>
      )}
    </div>
  );
}
