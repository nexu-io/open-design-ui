import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import registry from 'open-design-ui/registry.json';
import { version as packageVersion } from '../../../packages/open-design-ui/package.json';
import { catalogEntries, references } from './catalog';
import { ComponentsPage } from './components-page';
import { componentDocs } from './examples';
import { CopyFeedback } from './copy-button';
import { ContributionGuide, guideSections } from './handbook';
import { HomePage } from './home-page';
import { DocIcon, type IconName } from './icons';
import { CatalogRouterProvider, DocLink, navigate, resolveComponentSlug, useCatalogPath, withBase } from './navigation';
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

const LazyComponentInspector = lazy(() => import('open-design-ui/inspector'));

export const GITHUB_REPO_URL = 'https://github.com/nexu-io/open-design-ui';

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
    keywords: '文本 字体 字号 字重 Typography Albert Sans JetBrains Mono DM Serif Text T0 T10',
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
    summary: `${catalogEntries.length} 个模块`,
    keywords: '组件 组件库 Button Slider BendSlider Icon Tabs Dropdown Popover Alert Badge Avatar Breadcrumb Pagination Menu Splitter Layout Grid Flex Space Masonry Blur DarkMode Typography Divider 按钮 图标按钮 滑块 弹性滑块',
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

const FOUNDATION_LINKS: { id: PageId; title: string; href: string }[] = [
  { id: 'colors', title: '颜色', href: '/colors' },
  { id: 'radius', title: '圆角', href: '/radius' },
  { id: 'text', title: '文本', href: '/text' },
  { id: 'spacing', title: '间距', href: '/spacing' },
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
        style={{ transform: `translateX(calc(${index} * (32px + var(--Spacing))))` }}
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
      ...registry.items
        .filter((item) => item.name !== 'icon-button')
        .map((item) => {
        const doc = componentDocs[item.name];
        return {
          id: item.name,
          title: doc?.label ? `${item.title} ${doc.label}` : item.title,
          desc: item.import,
          summary: doc?.summary ?? '',
          icon: (doc?.icon ?? 'apps-2-line') as IconName,
        };
      }),
      {
        id: 'icons',
        title: 'Icon 图标',
        desc: 'open-design-ui/icons',
        summary: '3,229 个矢量图标组件',
        icon: 'shapes-line' as IconName,
      },
      ...references.map((entry) => ({
        id: entry.id,
        title: `${entry.name} ${entry.label}`,
        desc: 'Coming Soon',
        summary: entry.label,
        icon: 'apps-2-line' as IconName,
      })),
    ];
    for (const comp of componentEntries) {
      if (q && `${comp.title} ${comp.id} ${comp.desc} ${comp.summary}`.toLowerCase().includes(q)) {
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
  const [prefsHydrated, setPrefsHydrated] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [inspectorState, setInspectorState] = useState<{
    open: boolean;
    defaultOpen: boolean;
    localized: boolean;
  }>({ open: false, defaultOpen: false, localized: false });
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('');

  const resolvedTheme: ResolvedTheme = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode;
  const sections = PAGE_SECTIONS[pageId] ?? [];
  const activeSectionId = activeSection || sections[0]?.[0] || '';
  const isComponentsSection = pageId === 'components' || pageId === 'icons';
  const isFoundationsSection =
    pageId === 'colors' || pageId === 'radius' || pageId === 'text' || pageId === 'spacing';
  const isGuideSection = pageId === 'guide';
  const showRightToc = sections.length > 0 && !isGuideSection;

  useIsomorphicLayoutEffect(() => {
    const savedTheme = readSetting('od-theme', 'light');
    if (savedTheme === 'system' || savedTheme === 'light' || savedTheme === 'dark') {
      setMode(savedTheme);
    }
    const darkMq = matchMedia('(prefers-color-scheme: dark)');
    setSystemDark(darkMq.matches);
    setPrefsHydrated(true);

    const onDarkChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    darkMq.addEventListener('change', onDarkChange);
    return () => {
      darkMq.removeEventListener('change', onDarkChange);
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!prefsHydrated) return;
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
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
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="component-site">
      <a
        href="#main"
        className="skip"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        跳到组件内容
      </a>

      <header className="library-header">
        <div className="library-header-inner">
          <DocLink href="/" className="library-home" aria-label="OpenDesign 首页">
            <img
              className="library-mark"
              src={withBase('/assets/library-mark.svg')}
              alt=""
              width={28}
              height={28}
            />
            <span className="library-brand">OpenDesign</span>
          </DocLink>

          <nav className="library-sections" aria-label="站点导航">
            <DocLink href="/components" aria-current={isComponentsSection ? 'page' : undefined}>
              组件库
            </DocLink>
            <DocLink
              href="/colors"
              aria-current={isFoundationsSection ? 'page' : undefined}
            >
              设计基础
            </DocLink>
            <DocLink href="/guide" aria-current={isGuideSection ? 'page' : undefined}>
              使用指南
            </DocLink>
          </nav>

          <div className="library-tools">
            <button
              type="button"
              className="search-trigger"
              aria-label="搜索组件和设计基础"
              aria-haspopup="dialog"
              aria-keyshortcuts="Meta+K Control+K"
              onClick={openSearch}
            >
              <DocIcon name="search-line" size={15} />
              <span>搜索组件和设计基础</span>
              <kbd aria-hidden="true">⌘ K</kbd>
            </button>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="library-repo-link"
              aria-label="GitHub 仓库"
              title="GitHub · nexu-io/open-design-ui"
            >
              <DocIcon name="github-fill" size={18} />
            </a>
            <ThemeControl mode={mode} onChange={setMode} label="外观" />
          </div>
        </div>
      </header>

      <main id="main" className="library-main" tabIndex={-1}>
        {isComponentsSection ? (
          <ComponentsPage
            activeId={pageId === 'icons' ? 'icons' : (sub ?? 'overview')}
            IconsView={IconsView}
          />
        ) : pageId === 'home' ? (
          <HomePage packageVersion={packageVersion} onOpenExport={openExport} />
        ) : (
          <div className="catalog-layout foundations">
            <div className="catalog-rail" id="catalog-rail">
              <nav className="catalog-tabs" aria-label={isGuideSection ? '使用指南' : '设计基础'}>
                {isGuideSection
                  ? guideSections.map(([id, label]) => (
                      <a
                        key={id}
                        href={`#${id}`}
                        className="catalog-nav-link"
                        aria-current={activeSectionId === id ? 'location' : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
                          setActiveSection(id);
                        }}
                      >
                        {label}
                      </a>
                    ))
                  : FOUNDATION_LINKS.map((link) => (
                      <DocLink
                        key={link.id}
                        href={link.href}
                        className="catalog-nav-link"
                        aria-current={pageId === link.id ? 'page' : undefined}
                      >
                        {link.title}
                      </DocLink>
                    ))}
                <div className="foundation-rail-footer">
                  {isFoundationsSection ? (
                    <button
                      type="button"
                      className="od-btn od-btn-outline foundation-export-btn"
                      onClick={openExport}
                    >
                      <span className="foundation-export-label">
                        <DocIcon name="download-2-line" size={14} />
                        导出变量
                      </span>
                      <DocIcon name="arrow-right-s-line" size={14} className="foundation-export-arrow" />
                    </button>
                  ) : null}
                  <div className="foundation-rail-meta">
                    <a
                      href={GITHUB_REPO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      open-design-ui
                    </a>
                    <span className="version" title={`open-design-ui@${packageVersion}`}>
                      <span className="live-dot" aria-hidden="true" />
                      v{packageVersion}
                    </span>
                  </div>
                </div>
              </nav>
            </div>

            <div id="catalog-panel" className="foundations-panel">
              <div className={showRightToc ? 'foundations-content-grid' : undefined}>
                <div className="foundations-content-body">
                  {pageId === 'colors' ? (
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
                  ) : (
                    <ContributionGuide
                      inspectorOpen={inspectorState.open}
                      onToggleInspector={toggleGuideInspector}
                    />
                  )}
                </div>

                {showRightToc ? (
                  <aside className="toc" aria-label="本页目录">
                    <div className="toc-title">本页目录</div>
                    {sections.map(([id, label]) => (
                      <a
                        key={id}
                        href={`#${id}`}
                        className={activeSectionId === id ? 'active' : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
                          setActiveSection(id);
                        }}
                      >
                        {label}
                      </a>
                    ))}
                  </aside>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </main>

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
