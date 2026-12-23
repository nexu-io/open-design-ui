'use client';

import {
  Children,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ComponentType,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { LayoutGroup, motion, MotionConfig, useReducedMotion } from 'framer-motion';
import {
  RiArrowDownSLine,
  RiArrowRightSLine,
  RiFolderLine,
  RiFolderOpenLine,
  type IconComponent,
} from 'open-design-ui/icons';
import { cn } from '@/lib/utils';

export type TreeVariant = 'line' | 'pill';

export interface TreeItemData {
  id: string;
  label: string;
  icon?: IconComponent | ComponentType<{ className?: string }>;
  badge?: string;
  disabled?: boolean;
}

interface TreeContextValue {
  selectedId: string | null;
  hoveredId: string | null;
  tabStop: string | null;
  variant: TreeVariant;
  activeColor: string;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

const TreeContext = createContext<TreeContextValue | null>(null);

function useTreeContext() {
  const context = useContext(TreeContext);
  if (!context) throw new Error('Tree components must be rendered within a TreeView.');
  return context;
}

function isChildActive(child: ReactNode, selectedId: string): boolean {
  if (!isValidElement<{ id?: string; children?: ReactNode }>(child)) return false;
  return child.props.id === selectedId ||
    Children.toArray(child.props.children).some(nested => isChildActive(nested, selectedId));
}

interface TreeSvgLinesProps {
  offsets: number[];
  selectedOffset: number | null;
  variant: TreeVariant;
  activeColor: string;
  className?: string;
}

export function TreeSvgLines({ offsets, selectedOffset, variant, activeColor, className }: TreeSvgLinesProps) {
  const reduceMotion = useReducedMotion();
  if (!offsets.length) return null;
  const last = offsets[offsets.length - 1];
  const curve = (y: number) => `Q0.5 ${y} 5.5 ${y} H11.5`;
  const activePath = selectedOffset === null ? null : `M0.5 0 V${selectedOffset - 5} ${curve(selectedOffset)}`;

  return (
    <svg
      aria-hidden="true"
      width="12"
      height={last + 1}
      viewBox={`0 0 12 ${last + 1}`}
      fill="none"
      className={cn('pointer-events-none absolute top-0 left-[12.5px] z-10 select-none text-border', className)}
    >
      <path d={`M0.5 0 V${last - 5}`} stroke="currentColor" />
      {offsets.map((y, index) => (
        <path key={index} d={`M0.5 ${y - 5} ${curve(y)}`} stroke="currentColor" />
      ))}
      {variant === 'line' && activePath && (
        <motion.path
          data-slot="tree-active-line"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          className={activeColor}
          initial={false}
          animate={{ d: activePath }}
          transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 450, damping: 35 }}
        />
      )}
    </svg>
  );
}

export interface TreeListProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function TreeList({ children, className, ...props }: TreeListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [offsets, setOffsets] = useState<number[]>([]);
  const { selectedId, variant, activeColor } = useTreeContext();
  const activeIndex = useMemo(() => selectedId === null ? -1 :
    Children.toArray(children).filter(isValidElement).findIndex(child => isChildActive(child, selectedId)),
  [children, selectedId]);

  useLayoutEffect(() => {
    const list = containerRef.current;
    if (!list) return;
    // Measure the header, not the entire folder. Its height changes while descendants open.
    const rows = Array.from(list.children).filter((child): child is HTMLElement => child instanceof HTMLElement);
    const update = () => {
      const next = rows.map(row => {
        const header = row.querySelector<HTMLElement>(':scope > [role="treeitem"]') ?? row;
        return row.offsetTop + header.offsetHeight / 2;
      });
      setOffsets(previous => previous.length === next.length && next.every((y, i) => previous[i] === y)
        ? previous : next);
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(list);
    rows.forEach(row => observer.observe(row));
    return () => observer.disconnect();
  }, [children]);

  return (
    <div ref={containerRef} role="group" className={cn('relative flex flex-col gap-0.5', className)} {...props}>
      <TreeSvgLines
        offsets={offsets}
        selectedOffset={offsets[activeIndex] ?? null}
        variant={variant}
        activeColor={activeColor}
      />
      {children}
    </div>
  );
}

const rowClass = cn(
  'group relative flex h-8 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md pr-2.5 pl-8 text-left text-step-13 text-text-2 outline-none transition-colors select-none',
  'hover:text-text-0 focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
  'disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none',
);

function RowBackground({ id, selected = false }: { id: string; selected?: boolean }) {
  const { variant, hoveredId } = useTreeContext();
  const pill = selected && variant === 'pill';
  if (!pill && hoveredId !== id) return null;
  return (
    <motion.span
      aria-hidden="true"
      layoutId={pill ? 'tree-selected-pill' : 'tree-hover-pill'}
      className={cn('pointer-events-none absolute inset-0 rounded-md', pill ? 'bg-(--od-tree-selected-bg)' : 'bg-hover/60')}
      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
    />
  );
}

function TreeBadge({ badge }: { badge?: string }) {
  return badge ? (
    <span className="relative shrink-0 rounded bg-blue-500/10 px-1.5 py-0.5 text-step-10 font-bold tracking-tight text-blue-600 uppercase dark:bg-blue-400/15 dark:text-blue-400">
      {badge}
    </span>
  ) : null;
}

export type TreeItemProps = TreeItemData & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof TreeItemData>;

export const TreeItem = forwardRef<HTMLButtonElement, TreeItemProps>(function TreeItem(
  { id, label, icon: Icon, badge, disabled, className, onClick, onMouseEnter, onMouseLeave, ...props }, ref,
) {
  const { selectedId, variant, activeColor, onSelect, onHover, tabStop } = useTreeContext();
  const selected = selectedId === id;
  return (
    <button
      {...props}
      ref={ref}
      data-tree-id={id}
      type="button"
      role="treeitem"
      aria-selected={selected}
      aria-disabled={disabled}
      disabled={disabled}
      tabIndex={tabStop === id ? 0 : -1}
      onClick={event => {
        onClick?.(event);
        if (disabled || event.defaultPrevented) return;
        event.currentTarget.focus({ preventScroll: true });
        onSelect(id);
      }}
      onMouseEnter={event => {
        onMouseEnter?.(event);
        if (!disabled) onHover(id);
      }}
      onMouseLeave={event => {
        onHover(null);
        onMouseLeave?.(event);
      }}
      className={cn(
        rowClass,
        selected ? 'font-medium text-text-0' : 'font-normal',
        selected && variant === 'line' && 'bg-(--od-tree-selected-bg)',
        className,
      )}
    >
      <RowBackground id={id} selected={selected} />
      {Icon && <Icon className={cn('relative size-4 shrink-0', selected && variant === 'line' && activeColor)} />}
      <span className="relative min-w-0 flex-1 truncate leading-none">{label}</span>
      <TreeBadge badge={badge} />
    </button>
  );
});

export type TreeFolderProps = TreeItemData & Omit<HTMLAttributes<HTMLDivElement>, keyof TreeItemData> & {
  defaultExpanded?: boolean;
  children: ReactNode;
};

export interface TreeSectionProps {
  title: string;
  defaultExpanded?: boolean;
  children: ReactNode;
  className?: string;
}

function TreeBranch({
  id, label, icon: CustomIcon, badge, defaultExpanded = false, children, disabled, className, section, ...props
}: TreeFolderProps & { section?: boolean }) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const { onHover, tabStop } = useTreeContext();
  const contentId = useId();
  const Icon = CustomIcon ?? (expanded ? RiFolderOpenLine : RiFolderLine);

  return (
    <div role="none" className={cn('flex min-w-0 flex-col gap-0.5', className)} {...props}>
      <button
        type="button"
        role="treeitem"
        data-tree-id={id}
        aria-label={label}
        aria-expanded={expanded}
        aria-controls={contentId}
        aria-owns={expanded ? contentId : undefined}
        tabIndex={tabStop === id ? 0 : -1}
        disabled={disabled}
        onClick={event => {
          event.currentTarget.focus({ preventScroll: true });
          setExpanded(open => !open);
        }}
        onMouseEnter={() => onHover(section || disabled ? null : id)}
        onMouseLeave={() => onHover(null)}
        className={cn(rowClass, 'font-normal', section && 'px-2 tracking-wider uppercase')}
      >
        {!section && (
          <>
            <RowBackground id={id} />
            <Icon className="relative size-4 shrink-0" />
          </>
        )}
        <span className="relative min-w-0 flex-1 truncate leading-none">{label}</span>
        <TreeBadge badge={badge} />
        {section ? (
          <RiArrowDownSLine aria-hidden="true" className={cn('size-3.5 shrink-0 motion-safe:transition-transform duration-200', !expanded && '-rotate-90')} />
        ) : (
          <RiArrowRightSLine aria-hidden="true" className={cn('relative size-3.5 shrink-0 motion-safe:transition-transform duration-200', expanded && 'rotate-90')} />
        )}
      </button>
      <div
        id={contentId}
        role="group"
        aria-label={label}
        aria-hidden={!expanded}
        inert={!expanded}
        className={cn(
          'grid ease-in-out motion-safe:transition-[grid-template-rows,opacity] duration-300',
          !section && 'pl-4',
          expanded ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <TreeList role="none">{children}</TreeList>
        </div>
      </div>
    </div>
  );
}

export function TreeFolder(props: TreeFolderProps) {
  return <TreeBranch {...props} />;
}

export function TreeSection({ title, defaultExpanded = true, ...props }: TreeSectionProps) {
  const id = useId();
  return <TreeBranch {...props} id={id} label={title} defaultExpanded={defaultExpanded} section />;
}

function visibleRows(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLButtonElement>('button[role="treeitem"]:not(:disabled)'))
    .filter(row => !row.closest('[inert]'));
}

function navigate(event: KeyboardEvent<HTMLElement>) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const current = event.target;
  if (!(current instanceof HTMLButtonElement)) return;
  const rows = visibleRows(event.currentTarget);
  const index = rows.indexOf(current);
  if (index < 0) return;
  const expanded = current.getAttribute('aria-expanded');
  let next: HTMLButtonElement | undefined;
  switch (event.key) {
    case 'ArrowDown': next = rows[index + 1]; break;
    case 'ArrowUp': next = rows[index - 1]; break;
    case 'Home': next = rows[0]; break;
    case 'End': next = rows.at(-1); break;
    case 'ArrowRight':
      if (expanded === 'false') current.click();
      else if (expanded === 'true' && current.nextElementSibling?.contains(rows[index + 1])) next = rows[index + 1];
      break;
    case 'ArrowLeft':
      if (expanded === 'true') current.click();
      else {
        const parent = current.closest('[role="group"]')?.previousElementSibling;
        if (parent instanceof HTMLButtonElement) next = parent;
      }
      break;
    default: return; // Native button activation handles Enter and Space.
  }
  event.preventDefault();
  next?.focus();
}

export interface TreeViewProps extends Omit<HTMLAttributes<HTMLElement>, 'onSelect'> {
  selectedId?: string;
  defaultSelectedId?: string;
  variant?: TreeVariant;
  activeColor?: string;
  onSelect?: (id: string) => void;
  children: ReactNode;
}

export function TreeView({
  selectedId: controlled, defaultSelectedId, variant = 'line', activeColor = 'text-blue-600 dark:text-blue-500',
  onSelect, children, className, onFocus, onKeyDown, ...props
}: TreeViewProps) {
  const root = useRef<HTMLElement>(null);
  const layoutId = useId();
  const [internal, setInternal] = useState<string | null>(defaultSelectedId ?? null);
  const [hoveredId, onHover] = useState<string | null>(null);
  const [tabStop, setTabStop] = useState<string | null>(null);
  const selectedId = controlled ?? internal;

  useLayoutEffect(() => {
    if (!root.current) return;
    const rows = visibleRows(root.current);
    if (rows.some(row => row.dataset.treeId === tabStop)) return;
    const entry = rows.find(row => row.dataset.treeId === selectedId) ?? rows[0];
    setTabStop(entry?.dataset.treeId ?? null);
  }, [children, selectedId, tabStop]);

  const select = useCallback((id: string) => {
    if (controlled === undefined) setInternal(id);
    onSelect?.(id);
  }, [controlled, onSelect]);
  const context = useMemo(() => ({
    selectedId, hoveredId, tabStop, variant, activeColor, onSelect: select, onHover,
  }), [selectedId, hoveredId, tabStop, variant, activeColor, select]);

  return (
    <TreeContext.Provider value={context}>
      <MotionConfig reducedMotion="user">
        <LayoutGroup id={layoutId}>
          <nav
            {...props}
            ref={root}
            data-slot="animated-file-tree"
            role="tree"
            aria-orientation="vertical"
            onFocus={event => {
              if (event.target.dataset.treeId) setTabStop(event.target.dataset.treeId);
              onFocus?.(event);
            }}
            onKeyDown={event => {
              onKeyDown?.(event);
              navigate(event);
            }}
            className={cn('flex w-full flex-col gap-0.5 px-1 font-sans select-none', className)}
          >
            {children}
          </nav>
        </LayoutGroup>
      </MotionConfig>
    </TreeContext.Provider>
  );
}
