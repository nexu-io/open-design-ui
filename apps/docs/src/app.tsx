import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import registry from 'open-design-ui/registry.json';
import { version as packageVersion } from '../../../packages/open-design-ui/package.json';
import { ComponentsPage } from './components-page';
import { CopyFeedback } from './copy-button';
import { ContributionGuide, guideSections } from './handbook';
import { HomePage } from './home-page';
import { DocIcon, type IconName } from './icons';
import { CatalogRouterProvider, DocLink, navigate, resolveComponentSlug, useCatalogPath } from './navigation';
import { getRouteMeta } from './routes';
import {
  formatColorDisplay,
  formatNumericRange,
  getColorEntries,
  radiusEntries,
  spacingEntries,
  textEntries,
  type ResolvedTheme,
  type ThemeMode,
} from './token-data';
import {
  ColorsPage,
  ExportTokensDialog,
  RadiusPage,
  SpacingPage,
  TextPage,
  useDialogBackdropClose,
} from './token-pages';
import './site.css';

const LazyIconsPage = lazy(() => import('./icons-page'));
const LazyComponentInspector = lazy(() => import('open-design-ui/inspector'));

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

type PageId = 'home' | 'colors' | 'radius' | 'text' | 'spacing' | 'icons' | 'components' | 'guide';
type Section = readonly [id: string, title: string];

interface NavPage {
  id: PageId;
  title: string;
  href: string;
  icon: IconName;
  group: 'overview' | 'foundation' | 'library' | 'guide';
  summary: string;
  keywords: string;
}

const NAV_PAGES: NavPage[] = [
  {
    id: 'home',
    title: '概览',
    href: '/',
    icon: 'home-5-line',
    group: 'overview',
    summary: '首页概览',
    keywords: '首页 概览 home overview open design ui install 安装 快速开始',
  },
  {
    id: 'colors',
    title: '颜色',
    href: '/colors',
    icon: 'palette-line',
    group: 'foundation',
    summary: '背景层级、边框层级、中性色、功能色与品牌色',
    keywords: '颜色 背景层级 边框层级 中性色 功能色 品牌色 灰阶 标签 状态 Border Error Link Warning Success Tags',
  },
  {
    id: 'radius',
    title: '圆角',
    href: '/radius',
    icon: 'rounded-corner',
    group: 'foundation',
    summary: `${radiusEntries.length} 档圆角 · ${formatNumericRange(radiusEntries, true)}`,
    keywords: '圆角 radius r1 r2 r3 r4 full',
  },
  {
    id: 'text',
    title: '文本',
    href: '/text',
    icon: 'font-size',
    group: 'foundation',
    summary: `${textEntries.length} 档字号 · ${formatNumericRange(textEntries)}`,
    keywords: '文本 字体 字号 字重 Typography Albert Sans IBM Plex Mono T0 T10',
  },
  {
    id: 'spacing',
    title: '间距',
    href: '/spacing',
    icon: 'space',
    group: 'foundation',
    summary: `${spacingEntries.length} 档间距 · ${formatNumericRange(spacingEntries)}`,
    keywords: '间距 spacing 2 4 6 8 10 12 18 22 26 32 40',
  },
  {
    id: 'icons',
    title: '图标',
    href: '/icons',
    icon: 'shapes-line',
    group: 'library',
    summary: '3,229 个图标',
    keywords: '图标 icon icons svg remix RiSearchLine RiAddLine',
  },
  {
    id: 'components',
    title: '组件库',
    href: '/components',
    icon: 'apps-2-line',
    group: 'library',
    summary: `${registry.items.length + 1} 个模块`,
    keywords: '组件 组件库 Button IconButton Slider Icon 按钮 图标按钮 滑块',
  },
  {
    id: 'guide',
    title: '使用指南',
    href: '/guide',
    icon: 'book-open-line',
    group: 'guide',
    summary: '安装、样式、主题与检查器',
    keywords: '使用 指南 安装 npm styles theme tokens inspector 检查器 debug ui',
  },
];

const NAV_GROUPS: { id: NavPage['group']; label: string }[] = [
  { id: 'overview', label: '' },
  { id: 'foundation', label: '设计基础' },
  { id: 'library', label: '组件与图标' },
  { id: 'guide', label: '使用' },
];

const PAGE_SECTIONS: Partial<Record<PageId, readonly Section[]>> = {
  colors: [
    ['colors-surfaces', '背景层级'],
    ['colors-borders', '边框层级'],
    ['colors-neutral', '中性色'],
    ['colors-functional', '功能色'],
    ['colors-brand', '品牌色'],
  ],
  radius: [
    ['scale', '圆角梯度'],
    ['values', '变量明细'],
  ],
  text: [
    ['font-types', '字体家族'],
    ['scale', '字号层级'],
    ['values', '变量明细'],
  ],
  spacing: [
    ['scale', '间距梯度'],
    ['values', '变量明细'],
  ],
  guide: guideSections,
};

function readSetting(key: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function ThemeControl({
  mode,
  onChange,
  label = '外观',
}: {
  mode: ThemeMode;
  onChange: (next: ThemeMode) => void;
  label?: string;
}) {
  const index = mode === 'system' ? 0 : mode === 'light' ? 1 : 2;
  return (
    <div className="theme-control" role="group" aria-label={label}>
      <span
        className="theme-indicator"
        aria-hidden="true"
        style={{ transform: `translateX(calc(${index} * (var(--theme-btn-w) + var(--Spacing))))` }}
      />
      <button
        type="button"
        aria-label="跟随系统"
        title="跟随系统"
        aria-pressed={mode === 'system'}
        onClick={() => onChange('system')}
      >
        <DocIcon name="computer-line" size={16} />
      </button>
      <button
        type="button"
        aria-label="浅色模式"
        title="浅色模式"
        aria-pressed={mode === 'light'}
        onClick={() => onChange('light')}
      >
        <DocIcon name="sun-line" size={16} />
      </button>
      <button
        type="button"
        aria-label="深色模式"
        title="深色模式"
        aria-pressed={mode === 'dark'}
        onClick={() => onChange('dark')}
      >
        <DocIcon name="moon-line" size={16} />
      </button>
    </div>
  );
}

interface SearchHit {
  key: string;
  title: string;
  meta: string;
  icon: IconName;
  href: string;
  colorDetail?: string;
}

function SearchDialog({
  open,
  theme,
  onClose,
  onJumpColor,
}: {
  open: boolean;
  theme: ResolvedTheme;
  onClose: () => void;
  onJumpColor: (name: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const backdropHandlers = useDialogBackdropClose(dialogRef, onClose);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      if (!el.open) el.showModal();
      window.setTimeout(() => inputRef.current?.focus(), 0);
    } else if (el.open) {
      el.close();
    }
  }, [open]);

  const hits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    const list: SearchHit[] = [];

    for (const page of NAV_PAGES) {
      if (!q || `${page.title} ${page.id} ${page.summary} ${page.keywords}`.toLowerCase().includes(q)) {
        list.push({
          key: `page:${page.id}`,
          title: page.title,
          meta: page.summary,
          icon: page.icon,
          href: page.href,
        });
      }
    }

    const componentEntries = [
      { id: 'button', title: 'Button 按钮', desc: 'open-design-ui/button', icon: 'cursor-line' as IconName },
      { id: 'icon-button', title: 'IconButton 图标按钮', desc: 'open-design-ui/icon-button', icon: 'music-2-line' as IconName },
      { id: 'slider', title: 'Slider 滑块', desc: 'open-design-ui/slider', icon: 'equalizer-line' as IconName },
      { id: 'icons', title: 'Icon 图标', desc: 'open-design-ui/icons', icon: 'shapes-line' as IconName },
    ];
    for (const comp of componentEntries) {
      if (q && `${comp.title} ${comp.id} ${comp.desc}`.toLowerCase().includes(q)) {
        list.push({
          key: `comp:${comp.id}`,
          title: comp.title,
          meta: `组件库 · ${comp.desc}`,
          icon: comp.icon,
          href: `/components/${comp.id}`,
        });
      }
    }

    if (q) {
      for (const color of getColorEntries(theme)) {
        if (`${color.name} ${color.label} ${color.hex ?? ''} ${color.cssValue} 颜色`.toLowerCase().includes(q)) {
          list.push({
            key: `color:${color.name}`,
            title: `${color.label} (--${color.name})`,
            meta: `颜色 · ${formatColorDisplay(color)}`,
            icon: 'palette-line',
            href: '/colors',
            colorDetail: color.name,
          });
        }
      }
      for (const r of radiusEntries) {
        if (`${r.name} ${r.value} 圆角 radius`.toLowerCase().includes(q)) {
          list.push({
            key: `radius:${r.cssVar}`,
            title: `${r.name} (${r.cssVar})`,
            meta: `圆角 · ${r.value} 像素`,
            icon: 'rounded-corner',
            href: '/radius',
          });
        }
      }
      for (const t of textEntries) {
        if (`${t.name} ${t.value} 文本 字号 text`.toLowerCase().includes(q)) {
          list.push({
            key: `text:${t.cssVar}`,
            title: `${t.name} (${t.cssVar})`,
            meta: `文本 · ${t.value} 像素`,
            icon: 'font-size',
            href: '/text',
          });
        }
      }
      for (const s of spacingEntries) {
        if (`${s.name} ${s.cssVar} ${s.value} 间距 spacing`.toLowerCase().includes(q)) {
          list.push({
            key: `spacing:${s.cssVar}`,
            title: `${s.name} (${s.cssVar})`,
            meta: `间距 · ${s.value} 像素`,
            icon: 'space',
            href: '/spacing',
          });
        }
      }
    }

    return list.slice(0, 30);
  }, [query, theme]);

  const safeIndex = hits.length > 0 ? Math.min(selectedIndex, hits.length - 1) : -1;

  useEffect(() => {
    if (!open || safeIndex < 0) return;
    resultsRef.current
      ?.querySelector<HTMLElement>('.search-result.selected')
      ?.scrollIntoView({ block: 'nearest' });
  }, [open, safeIndex, hits.length]);

  const activate = (hit: SearchHit) => {
    onClose();
    if (hit.colorDetail) onJumpColor(hit.colorDetail);
    navigate(hit.href);
  };

  return (
    <dialog
      ref={dialogRef}
      className="od-dialog search-dialog"
      aria-label="搜索文档"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      {...backdropHandlers}
    >
      <div className="search-top">
        <DocIcon name="search-line" size={16} />
        <input
          ref={inputRef}
          role="combobox"
          aria-label="搜索文档"
          aria-expanded={hits.length > 0}
          aria-controls="search-results-list"
          aria-autocomplete="list"
          aria-activedescendant={safeIndex >= 0 ? `search-hit-${safeIndex}` : undefined}
          placeholder="搜索组件、规范或设计变量..."
          value={query}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            setSelectedIndex(0);
          }}
          onKeyDown={(event) => {
            if (!hits.length) return;
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setSelectedIndex((i) => (i + 1) % hits.length);
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              setSelectedIndex((i) => (i - 1 + hits.length) % hits.length);
            } else if (event.key === 'Enter') {
              event.preventDefault();
              activate(hits[safeIndex]);
            }
          }}
        />
        <button type="button" className="key-btn" onClick={onClose}>
          关闭
        </button>
      </div>
      <div ref={resultsRef} id="search-results-list" className="search-results" role="listbox" aria-label="搜索结果">
        {hits.length === 0 ? (
          <div className="empty">
            未找到结果
            <p>试试「圆角」「错误」「N0」「Button」或「图标」。</p>
          </div>
        ) : (
          hits.map((hit, idx) => (
            <button
              key={hit.key}
              id={`search-hit-${idx}`}
              type="button"
              role="option"
              aria-selected={idx === safeIndex}
              className={idx === safeIndex ? 'search-result selected' : 'search-result'}
              onMouseEnter={() => setSelectedIndex(idx)}
              onClick={() => activate(hit)}
            >
              <DocIcon name={hit.icon} size={16} />
              <span>
                {hit.title}
                <small>{hit.meta}</small>
              </span>
              <DocIcon name="arrow-right-s-line" size={15} />
            </button>
          ))
        )}
      </div>
      <div className="search-bottom">
        <span>↑ ↓ 选择</span>
        <span>↵ 打开</span>
        <span>Esc 关闭</span>
      </div>
    </dialog>
  );
}

function useRoute() {
  const path = useCatalogPath();
  const parts = path.slice(1).split('/').filter(Boolean);
  const first = parts[0] as PageId | undefined;
  const validIds: PageId[] = ['home', 'colors', 'radius', 'text', 'spacing', 'icons', 'components', 'guide'];
  const pageId: PageId = !first ? 'home' : validIds.includes(first) ? first : 'home';
  const sub = pageId === 'components' ? resolveComponentSlug(parts[1]) : undefined;
  const canonicalPath =
    pageId === 'home'
      ? '/'
      : pageId === 'components' && sub && sub !== 'overview'
        ? `/components/${sub}`
        : `/${pageId}`;
  return { pageId, sub, canonicalPath };
}

function Library({ IconsView }: { IconsView?: ComponentType<{ embedded?: boolean }> }) {
  const { pageId, sub, canonicalPath } = useRoute();
  // Deterministic initial values matching SSG HTML; real client preferences hydrate before first paint below.
  const [mode, setMode] = useState<ThemeMode>('light');
  const [systemDark, setSystemDark] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [prefsHydrated, setPrefsHydrated] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [inspectorState, setInspectorState] = useState<{
    open: boolean;
    defaultOpen: boolean;
    localized: boolean;
  }>({ open: false, defaultOpen: false, localized: false });
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('');
  const sidebarExpandRef = useRef<HTMLButtonElement>(null);
  const sidebarToggleRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);

  const resolvedTheme: ResolvedTheme = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode;
  const currentIndex = NAV_PAGES.findIndex((p) => p.id === pageId);
  const sections = PAGE_SECTIONS[pageId] ?? [];
  const fullWidthPage = pageId === 'home' || pageId === 'icons' || pageId === 'components';
  const isSidebarHidden = isMobile ? !mobileMenuOpen : sidebarCollapsed;
  const ActiveIcons = IconsView ?? LazyIconsPage;

  useIsomorphicLayoutEffect(() => {
    const savedTheme = readSetting('od-theme', 'light');
    if (savedTheme === 'system' || savedTheme === 'light' || savedTheme === 'dark') {
      setMode(savedTheme);
    }
    setSidebarCollapsed(readSetting('od-sidebar-collapsed', 'false') === 'true');
    const darkMq = matchMedia('(prefers-color-scheme: dark)');
    const mobileMq = matchMedia('(max-width: 640px)');
    setSystemDark(darkMq.matches);
    setIsMobile(mobileMq.matches);
    setPrefsHydrated(true);

    const onDarkChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    const onMobileChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
      if (!event.matches) setMobileMenuOpen(false);
    };
    darkMq.addEventListener('change', onDarkChange);
    mobileMq.addEventListener('change', onMobileChange);
    return () => {
      darkMq.removeEventListener('change', onDarkChange);
      mobileMq.removeEventListener('change', onMobileChange);
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!prefsHydrated) return;
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.style.colorScheme = resolvedTheme;
    try {
      window.localStorage.setItem('od-theme', mode);
    } catch {
      // ignore storage errors
    }
  }, [mode, resolvedTheme, prefsHydrated]);

  useIsomorphicLayoutEffect(() => {
    document.title = getRouteMeta(canonicalPath).title;
    window.scrollTo(0, 0);
    setMobileMenuOpen(false);
    setExportOpen(false);
    setSearchOpen(false);
    if (pageId !== 'colors') setSelectedColor(null);
    setActiveSection(sections[0]?.[0] ?? '');
  }, [pageId, sub, canonicalPath]);

  useEffect(() => {
    const syncDebugQuery = () => {
      if (new URLSearchParams(window.location.search).get('debug') === 'ui') {
        setInspectorState((prev) =>
          prev.open ? prev : { open: true, defaultOpen: false, localized: false },
        );
      }
    };
    syncDebugQuery();
    window.addEventListener('popstate', syncDebugQuery);
    return () => window.removeEventListener('popstate', syncDebugQuery);
  }, []);

  const closeInspector = () => {
    setInspectorState((prev) => (prev.open ? { ...prev, open: false } : prev));
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.searchParams.get('debug') === 'ui') {
        url.searchParams.delete('debug');
        window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
      }
    }
  };

  const toggleGuideInspector = () => {
    if (inspectorState.open) {
      closeInspector();
    } else {
      setInspectorState({ open: true, defaultOpen: true, localized: true });
    }
  };

  useEffect(() => {
    if (!sections.length) return;
    const elements = sections
      .map(([id]) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!elements.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActiveSection(hit.target.id);
      },
      { rootMargin: '-15% 0px -65% 0px' },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pageId, sections]);

  const openSearch = () => {
    setExportOpen(false);
    setSelectedColor(null);
    setSearchOpen(true);
  };

  const openExport = () => {
    setSearchOpen(false);
    setSelectedColor(null);
    setExportOpen(true);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => {
          const next = !prev;
          if (next) {
            setExportOpen(false);
            setSelectedColor(null);
          }
          return next;
        });
      } else if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
        if (sidebarRef.current?.contains(document.activeElement)) {
          window.requestAnimationFrame(() => mobileMenuRef.current?.focus());
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const toggleSidebar = (collapsed: boolean) => {
    setSidebarCollapsed(collapsed);
    try {
      window.localStorage.setItem('od-sidebar-collapsed', String(collapsed));
    } catch {
      // ignore storage errors
    }
    window.requestAnimationFrame(() => {
      (collapsed ? sidebarExpandRef : sidebarToggleRef).current?.focus();
    });
  };

  const shellClasses = [
    'app-shell',
    sidebarCollapsed ? 'sidebar-collapsed' : '',
    mobileMenuOpen ? 'menu-open' : '',
    fullWidthPage ? 'full-width-page' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const prevPage = currentIndex > 0 ? NAV_PAGES[currentIndex - 1] : null;
  const nextPage = currentIndex < NAV_PAGES.length - 1 ? NAV_PAGES[currentIndex + 1] : null;

  return (
    <div className={shellClasses}>
      <a
        href="#main"
        className="skip"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        跳到内容
      </a>

      <button
        ref={sidebarExpandRef}
        type="button"
        className="icon-btn sidebar-expand"
        aria-label="展开侧边栏"
        title="展开侧边栏"
        aria-expanded={!sidebarCollapsed}
        onClick={() => toggleSidebar(false)}
      >
        <DocIcon name="sidebar-unfold-line" size={16} />
      </button>

      <aside
        ref={sidebarRef}
        className="sidebar"
        id="sidebar"
        aria-hidden={isSidebarHidden || undefined}
        inert={isSidebarHidden}
      >
        <div className="sidebar-brand">
          <DocLink href="/" className="sidebar-brand-link">
            <span className="brand-badge" aria-hidden="true">
              <span className="brand-badge-o">o</span>
              <span className="brand-badge-d">d</span>
            </span>
            <span>Open Design UI</span>
          </DocLink>
          <button
            ref={sidebarToggleRef}
            type="button"
            className="icon-btn sidebar-toggle"
            aria-label="收起侧边栏"
            title="收起侧边栏"
            onClick={() => toggleSidebar(true)}
          >
            <DocIcon name="sidebar-fold-line" size={16} />
          </button>
        </div>

        <div className="sidebar-search-row">
          <button type="button" className="search-trigger" onClick={openSearch}>
            <DocIcon name="search-line" size={15} />
            <span>搜索文档...</span>
            <kbd>⌘ K</kbd>
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="设计系统文档">
          {NAV_GROUPS.map((group) => (
            <div className="nav-group" key={group.id}>
              {group.label ? <div className="nav-label">{group.label}</div> : null}
              {NAV_PAGES.filter((p) => p.group === group.id).map((entry) => (
                <DocLink
                  key={entry.id}
                  href={entry.href}
                  className={pageId === entry.id ? 'nav-item active' : 'nav-item'}
                  aria-current={pageId === entry.id ? 'page' : undefined}
                >
                  <DocIcon name={entry.icon} size={16} />
                  <span>{entry.title}</span>
                </DocLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <ThemeControl mode={mode} onChange={setMode} />
          <span className="version" title={`open-design-ui@${packageVersion}`}>
            v{packageVersion} <span className="live-dot" />
          </span>
        </div>
      </aside>

      <div className="mobile-overlay" onClick={() => setMobileMenuOpen(false)} />
      <button
        ref={mobileMenuRef}
        type="button"
        className="icon-btn mobile-menu"
        aria-label={mobileMenuOpen ? '关闭导航' : '打开导航'}
        aria-expanded={mobileMenuOpen}
        onClick={() => setMobileMenuOpen((v) => !v)}
      >
        <DocIcon name={mobileMenuOpen ? 'close-line' : 'menu-line'} size={18} />
      </button>

      <div className="workspace">
        <div className="page-layout">
          <main id="main" tabIndex={-1}>
            {pageId === 'home' ? (
              <HomePage packageVersion={packageVersion} onOpenExport={openExport} />
            ) : pageId === 'colors' ? (
              <ColorsPage
                theme={resolvedTheme}
                onSelectTheme={(next) => setMode(next)}
                selectedColorName={selectedColor}
                onSelectColor={setSelectedColor}
              />
            ) : pageId === 'radius' ? (
              <RadiusPage />
            ) : pageId === 'text' ? (
              <TextPage />
            ) : pageId === 'spacing' ? (
              <SpacingPage />
            ) : pageId === 'icons' ? (
              IconsView ? (
                <ActiveIcons />
              ) : (
                <Suspense fallback={<p className="icon-result-count">正在加载图标库…</p>}>
                  <ActiveIcons />
                </Suspense>
              )
            ) : pageId === 'components' ? (
              <ComponentsPage
                activeId={sub ?? 'overview'}
                IconsView={IconsView}
                themeControl={<ThemeControl mode={mode} onChange={setMode} label="组件库外观" />}
              />
            ) : (
              <ContributionGuide
                inspectorOpen={inspectorState.open}
                onToggleInspector={toggleGuideInspector}
              />
            )}

            <nav className="page-nav" aria-label="相邻页面">
              {prevPage ? (
                <DocLink href={prevPage.href}>
                  <DocIcon name="arrow-left-s-line" size={16} />
                  <div>
                    <span>上一篇</span>
                    <strong>{prevPage.title}</strong>
                  </div>
                </DocLink>
              ) : null}
              {nextPage ? (
                <DocLink href={nextPage.href}>
                  <div>
                    <span>下一篇</span>
                    <strong>{nextPage.title}</strong>
                  </div>
                  <DocIcon name="arrow-right-s-line" size={16} />
                </DocLink>
              ) : null}
            </nav>
          </main>

          {!fullWidthPage ? (
            <aside className="toc" aria-label="本页目录">
              <div className="toc-title">本页目录</div>
              {sections.map(([id, label]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className={activeSection === id ? 'active' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
                    setActiveSection(id);
                  }}
                >
                  {label}
                </a>
              ))}
              <div className="toc-card">
                <button
                  type="button"
                  className="od-btn outline small"
                  onClick={openExport}
                >
                  导出变量 <DocIcon name="arrow-right-s-line" size={14} />
                </button>
              </div>
            </aside>
          ) : null}
        </div>
      </div>

      <SearchDialog
        open={searchOpen}
        theme={resolvedTheme}
        onClose={() => setSearchOpen(false)}
        onJumpColor={(name) => setSelectedColor(name)}
      />
      <ExportTokensDialog open={exportOpen} onClose={() => setExportOpen(false)} />
      {inspectorState.open ? (
        <Suspense fallback={null}>
          <LazyComponentInspector
            defaultOpen={inspectorState.defaultOpen}
            onClose={closeInspector}
            labels={
              inspectorState.localized
                ? {
                    title: 'UI 检查器',
                    hint: '点击切换高亮：实线为共享控件，虚线为原生控件。',
                    close: '关闭',
                    dragHint: '拖拽或按方向键移动',
                    nativeButtons: '原生按钮',
                    nativeSliders: '原生滑块',
                  }
                : undefined
            }
          />
        </Suspense>
      ) : null}
    </div>
  );
}

export function App({
  initialPath,
  IconsView,
}: {
  initialPath?: string;
  IconsView?: ComponentType<{ embedded?: boolean }>;
}) {
  return (
    <CatalogRouterProvider initialPath={initialPath}>
      <CopyFeedback>
        <Library IconsView={IconsView} />
      </CopyFeedback>
    </CatalogRouterProvider>
  );
}
