import { useState } from 'react';
import { Menu, MenuGroup } from 'open-design-ui/menu';
import { Button } from 'open-design-ui/button';
import {
  RiSearchLine,
  RiArrowLeftSLine,
  RiAddCircleLine,
  RiFolderOpenLine,
  RiGamepadLine,
  RiMovieAiLine,
  RiFilmAiLine,
  RiPencilRuler2Line,
  RiFileLine,
} from 'open-design-ui/icons';

const studios = [
  ['Game Studio', RiGamepadLine],
  ['Ads Studio', RiMovieAiLine],
  ['Motion Studio', RiFilmAiLine],
  ['Design Studio', RiPencilRuler2Line],
] as const;

export function WorkspaceRail() {
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState(false);
  const [active, setActive] = useState('Game Studio');
  const matches = studios.filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="h-[26rem] w-full max-w-64 overflow-auto rounded-xl bg-(--od-shell) p-3">
      <div className="mb-3 flex items-center gap-2">
        <Button
          type="button"
          size="xs"
          variant="ghost"
          aria-label="返回 Game Studio"
          icon={<RiArrowLeftSLine />}
          onClick={() => {
            setActive('Game Studio');
            setSearch(false);
            setQuery('');
          }}
        />
        <strong className="flex-1">Super Agent</strong>
        <Button
          type="button"
          size="xs"
          variant="ghost"
          aria-expanded={search}
          aria-label="搜索工作室"
          icon={<RiSearchLine />}
          onClick={() => {
            setSearch(!search);
            setQuery('');
          }}
        />
      </div>
      {search && (
        <input
          type="search"
          aria-label="筛选工作室"
          placeholder="搜索工作室"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mb-2 w-full rounded-lg bg-(--od-bg) p-2 text-step-13"
        />
      )}
      <Menu aria-label="工作区导航" mode="vertical" value={active} onValueChange={setActive}>
        <Menu.Item value="New task" icon={<RiAddCircleLine />}>
          New task
        </Menu.Item>
        <Menu.Item value="Library" icon={<RiFolderOpenLine />}>
          Library
        </Menu.Item>
        <MenuGroup label="Studios">
          {matches.map(([name, Glyph]) => (
            <Menu.Item key={name} value={name} icon={<Glyph />}>
              {name}
            </Menu.Item>
          ))}
          {!matches.length && (
            <Menu.Item disabled value="empty">
              未找到工作室
            </Menu.Item>
          )}
        </MenuGroup>
        <MenuGroup label="Tasks">
          <Menu.Item value="Untitled prototype" icon={<RiFileLine />}>
            Untitled prototype
          </Menu.Item>
        </MenuGroup>
      </Menu>
    </div>
  );
}
