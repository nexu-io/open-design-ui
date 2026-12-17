import { useState } from 'react';
import { Menu, MenuGroup } from 'open-design-ui/menu';
import { Button } from 'open-design-ui/button';
import {
  RiSearchLine,
  RiArrowLeftSLine,
  RiAddCircleLine,
  RiAddCircleFill,
  RiFolderOpenLine,
  RiFolderOpenFill,
  RiGamepadLine,
  RiGamepadFill,
  RiMovieAiLine,
  RiMovieAiFill,
  RiFilmAiLine,
  RiFilmAiFill,
  RiPencilRuler2Line,
  RiPencilRuler2Fill,
  RiFileLine,
  RiFileFill,
} from 'open-design-ui/icons';

const studios = [
  ['Game Studio', RiGamepadLine, RiGamepadFill],
  ['Ads Studio', RiMovieAiLine, RiMovieAiFill],
  ['Motion Studio', RiFilmAiLine, RiFilmAiFill],
  ['Design Studio', RiPencilRuler2Line, RiPencilRuler2Fill],
] as const;

const groupProps = {
  className: 'mt-0 gap-1 [&>ul]:gap-1',
  labelClassName: 'px-2 pt-2.5 pb-1 text-step-12 leading-[18px] font-normal text-[color:light-dark(var(--od-muted),var(--od-neutral-n6))]',
};

export function WorkspaceRail() {
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState(false);
  const [active, setActive] = useState('Game Studio');
  const matches = studios.filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase()));
  function item(name: string, Outline: typeof RiGamepadLine, Filled: typeof RiGamepadLine) {
    const selected = active === name;
    return (
      <Menu.Item
        key={name}
        value={name}
        className={`group/row flex h-auto gap-2 rounded-[12px] px-2 py-2 text-step-13 leading-normal
          text-(--rail-text) not-data-[disabled]:hover:text-(--rail-strong)
          data-[active]:bg-(--rail-selected) data-[active]:text-(--rail-strong)
          [&_[data-slot=menu-item-icon]]:size-[18px] [&_[data-slot=menu-item-icon]>svg]:size-[18px]
          ${selected
            ? 'not-data-[disabled]:hover:bg-(--rail-selected) not-data-[disabled]:active:text-(--rail-strong)'
            : 'not-data-[disabled]:hover:bg-(--rail-text)/6'}
          ${name === 'New task' ? 'font-medium' : ''}`}
        icon={selected ? <Filled /> : (
          <>
            <Outline className="group-hover/row:hidden" />
            <Filled className="hidden group-hover/row:block" />
          </>
        )}
      >
        {name}
      </Menu.Item>
    );
  }

  return (
    <div className="h-[26rem] w-full max-w-[248px] overflow-auto px-2 bg-[light-dark(var(--od-panel),var(--od-shell))]
      [--rail-text:light-dark(var(--od-text),#e6e8e4)] [--rail-strong:light-dark(#202020,#f7f8f5)]
      [--rail-selected:light-dark(var(--N3),var(--N1))]">
      <div className="mb-1 flex h-11 items-center gap-2">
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
        <strong className="flex-1 text-step-13 font-semibold text-(--rail-strong)">Super Agent</strong>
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
      <Menu aria-label="工作区导航" mode="vertical" value={active} onValueChange={setActive} listClassName="gap-1">
        {item('New task', RiAddCircleLine, RiAddCircleFill)}
        {item('Library', RiFolderOpenLine, RiFolderOpenFill)}
        <MenuGroup label="Studios" {...groupProps}>
          {matches.map(([name, Outline, Filled]) => item(name, Outline, Filled))}
          {!matches.length && (
            <Menu.Item disabled value="empty">
              未找到工作室
            </Menu.Item>
          )}
        </MenuGroup>
        <MenuGroup label="Tasks" {...groupProps}>
          {item('Untitled prototype', RiFileLine, RiFileFill)}
        </MenuGroup>
      </Menu>
    </div>
  );
}
