import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import registry from 'open-design-ui/registry.json';
import { version as packageVersion } from '../../../packages/open-design-ui/package.json';
import { catalogEntries, references } from './catalog';
import { ComponentsPage } from './components-page';
import { componentDocs } from './examples';
import { CopyFeedback } from './copy-button';
import { ContributionGuide, guideSections, guideSectionsEn } from './handbook';
import { HomePage } from './home-page';
import { DocIcon, type IconName } from './icons';
import { LocaleProvider, readClientLocale, useLocale, type Locale } from './locale';
import { CatalogRouterProvider, DocLink, navigate, resolveComponentSlug, useCatalogPath, withBase } from './navigation';
import { getLocalizedRouteTitle } from './routes';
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
import { scenes } from './agent-data';
import { ShowcasePage } from './showcase-page';
import './site.css';

const LazyComponentInspector = lazy(() => import('open-design-ui/inspector'));

export const GITHUB_REPO_URL = 'https://github.com/nexu-io/open-design-ui';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

type PageId = 'home' | 'colors' | 'radius' | 'text' | 'spacing' | 'icons' | 'components' | 'showcase' | 'guide';
type Section = readonly [id: string, title: string];

interface NavPage {
  id: PageId;
  title: string;
  enTitle: string;
  href: string;
  icon: IconName;
  group: 'overview' | 'foundation' | 'library' | 'guide';
  summary: string;
  enSummary: string;
  keywords: string;
}

const NAV_PAGES: NavPage[] = [
  {
    id: 'home',
    title: '概览',
    enTitle: 'Overview',
    href: '/',
    icon: 'home-5-line',
    group: 'overview',
    summary: '首页概览',
    enSummary: 'Homepage overview',
    keywords: '首页 概览 home overview open design ui install 安装 快速开始 agent skill',
  },
  {
    id: 'colors',
    title: '颜色',
    enTitle: 'Colors',
    href: '/colors',
    icon: 'palette-line',
    group: 'foundation',
    summary: '背景层级、边框层级、中性色、功能色与品牌色',
    enSummary: 'Surfaces, borders, neutrals, functional & brand tokens',
    keywords: '颜色 背景层级 边框层级 中性色 功能色 品牌色 灰阶 标签 状态 color colors surface Border Error Link Warning Success Tags',
  },
  {
    id: 'radius',
    title: '圆角',
    enTitle: 'Radius',
    href: '/radius',
    icon: 'rounded-corner',
    group: 'foundation',
    summary: `${radiusEntries.length} 档圆角 · ${formatNumericRange(radiusEntries, true)}`,
    enSummary: `${radiusEntries.length} radius steps · ${formatNumericRange(radiusEntries, true, 'px')}`,
    keywords: '圆角 radius r1 r2 r3 r4 full corner',
  },
  {
    id: 'text',
    title: '文本',
    enTitle: 'Typography',
    href: '/text',
    icon: 'font-size',
    group: 'foundation',
    summary: `${textEntries.length} 档字号 · ${formatNumericRange(textEntries)}`,
    enSummary: `${textEntries.length} type sizes · ${formatNumericRange(textEntries, false, 'px')}`,
    keywords: '文本 字体 字号 字重 Typography font text Albert Sans JetBrains Mono DM Serif Text T0 T10',
  },
  {
    id: 'spacing',
    title: '间距',
    enTitle: 'Spacing',
    href: '/spacing',
    icon: 'space',
    group: 'foundation',
    summary: `${spacingEntries.length} 档间距 · ${formatNumericRange(spacingEntries)}`,
    enSummary: `${spacingEntries.length} spacing steps · ${formatNumericRange(spacingEntries, false, 'px')}`,
    keywords: '间距 spacing gap padding 2 4 6 8 10 12 18 22 26 32 40',
  },
  {
    id: 'icons',
    title: '图标',
    enTitle: 'Icons',
    href: '/icons',
    icon: 'shapes-line',
    group: 'library',
    summary: '3,229 个图标',
    enSummary: '3,229 vector icons',
    keywords: '图标 icon icons svg remix RiSearchLine RiAddLine',
  },
  {
    id: 'components',
    title: '组件库',
    enTitle: 'Components',
    href: '/components',
    icon: 'apps-2-line',
    group: 'library',
    summary: `${catalogEntries.length} 个模块`,
    enSummary: `${catalogEntries.length} modules`,
    keywords: '组件 组件库 components Button Slider BendSlider Icon Tabs Dropdown Popover Alert Badge Avatar Breadcrumb Pagination Menu Splitter Layout Grid Flex Space Masonry Blur DarkMode Typography Divider 按钮 图标按钮 滑块 弹性滑块',
  },
  {
    id: 'showcase',
    title: '场景示例',
    enTitle: 'Showcases',
    href: '/showcase',
    icon: 'apps-2-line',
    group: 'library',
    summary: '四个可交互产品工作流',
    enSummary: 'Four interactive product workflows',
    keywords: 'showcase showcases 示例 工作流 workflow canvas studio gallery workbench release review',
  },
  {
    id: 'guide',
    title: '使用指南',
    enTitle: 'Guide',
    href: '/guide',
    icon: 'book-open-line',
    group: 'guide',
    summary: '安装、样式、主题与检查器',
    enSummary: 'Install, styles, theming & inspector',
    keywords: '使用 指南 guide Agent Skills AI 安装 install npm styles theme tokens inspector 检查器 debug ui',
  },
];

const FOUNDATION_LINKS: { id: PageId; title: string; enTitle: string; href: string }[] = [
  { id: 'colors', title: '颜色', enTitle: 'Colors', href: '/colors' },
  { id: 'radius', title: '圆角', enTitle: 'Radius', href: '/radius' },
  { id: 'text', title: '文本', enTitle: 'Typography', href: '/text' },
  { id: 'spacing', title: '间距', enTitle: 'Spacing', href: '/spacing' },
];

function getPageSections(pageId: PageId, isEn: boolean): readonly Section[] {
  switch (pageId) {
    case 'colors':
      return isEn
        ? [
            ['colors-surfaces', 'Surfaces'],
            ['colors-borders', 'Borders'],
            ['colors-neutral', 'Neutrals'],
            ['colors-functional', 'Functional'],
            ['colors-brand', 'Brand'],
          ]
        : [
            ['colors-surfaces', '背景层级'],
            ['colors-borders', '边框层级'],
            ['colors-neutral', '中性色'],
            ['colors-functional', '功能色'],
            ['colors-brand', '品牌色'],
          ];
    case 'radius':
      return isEn
        ? [
            ['scale', 'Radius scale'],
            ['values', 'Token values'],
          ]
        : [
            ['scale', '圆角梯度'],
            ['values', '变量明细'],
          ];
    case 'text':
      return isEn
        ? [
            ['font-types', 'Font families'],
            ['scale', 'Type scale'],
            ['values', 'Token values'],
          ]
        : [
            ['font-types', '字体家族'],
            ['scale', '字号层级'],
            ['values', '变量明细'],
          ];
    case 'spacing':
      return isEn
        ? [
            ['scale', 'Spacing scale'],
            ['values', 'Token values'],
          ]
        : [
            ['scale', '间距梯度'],
            ['values', '变量明细'],
          ];
    case 'showcase':
      return scenes.map(({ id, title, enTitle }) => [id, isEn ? enTitle : title] as const);
    case 'guide':
      return isEn ? guideSectionsEn : guideSections;
    default:
      return [];
  }
}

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
  label,
}: {
  mode: ThemeMode;
  onChange: (next: ThemeMode) => void;
  label?: string;
}) {
  const { t } = useLocale();
  const groupLabel = label ?? t('外观', 'Appearance');
  const systemLabel = t('跟随系统', 'Follow system');
  const lightLabel = t('浅色模式', 'Light theme');
  const darkLabel = t('深色模式', 'Dark theme');
  const index = mode === 'system' ? 0 : mode === 'light' ? 1 : 2;
  return (
    <div className="theme-control" role="group" aria-label={groupLabel}>
      <span
        className="theme-indicator"
        aria-hidden="true"
        style={{ transform: `translateX(calc(${index} * (32px + var(--Spacing))))` }}
      />
      <button
        type="button"
        aria-label={systemLabel}
        title={systemLabel}
        aria-pressed={mode === 'system'}
        onClick={() => onChange('system')}
      >
        <DocIcon name="computer-line" size={16} />
      </button>
      <button
        type="button"
        aria-label={lightLabel}
        title={lightLabel}
        aria-pressed={mode === 'light'}
        onClick={() => onChange('light')}
      >
        <DocIcon name="sun-line" size={16} />
      </button>
      <button
        type="button"
        aria-label={darkLabel}
        title={darkLabel}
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
  const { isEn, t } = useLocale();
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
      if (!q || `${page.title} ${page.enTitle} ${page.id} ${page.summary} ${page.enSummary} ${page.keywords}`.toLowerCase().includes(q)) {
        list.push({
          key: `page:${page.id}`,
          title: isEn ? page.enTitle : page.title,
          meta: isEn ? page.enSummary : page.summary,
          icon: page.icon,
          href: page.href,
        });
      }
    }

    for (const scene of scenes) {
      if (!q || `${scene.id} ${scene.title} ${scene.enTitle} ${scene.description} ${scene.enDescription}`.toLowerCase().includes(q)) {
        list.push({
          key: scene.id,
          title: isEn ? scene.enTitle : scene.title,
          meta: isEn ? 'Showcase' : '场景示例',
          icon: 'apps-2-line',
          href: '/showcase#' + scene.id,
        });
      }
    }

    const componentEntries = [
      ...registry.items
        .filter((item) => catalogEntries.some((entry) => entry.id === item.name && !entry.reference))
        .map((item) => {
          const doc = componentDocs[item.name];
          return {
            id: item.name,
            title: isEn ? item.title : doc?.label ? `${item.title} ${doc.label}` : item.title,
            searchText: `${item.title} ${doc?.label ?? ''} ${doc?.summary ?? ''}`,
            desc: item.import,
            icon: (doc?.icon ?? 'apps-2-line') as IconName,
          };
        }),
      {
        id: 'icons',
        title: isEn ? 'Icons' : 'Icon 图标',
        searchText: 'Icon 图标 3,229 vector icons 矢量图标组件',
        desc: 'open-design-ui/icons',
        icon: 'shapes-line' as IconName,
      },
      ...references.map((entry) => ({
        id: entry.id,
        title: isEn ? entry.name : `${entry.name} ${entry.label}`,
        searchText: `${entry.name} ${entry.label} Coming Soon`,
        desc: 'Coming Soon',
        icon: 'apps-2-line' as IconName,
      })),
    ];
    for (const comp of componentEntries) {
      if (q && `${comp.title} ${comp.id} ${comp.desc} ${comp.searchText}`.toLowerCase().includes(q)) {
        list.push({
          key: `comp:${comp.id}`,
          title: comp.title,
          meta: `${isEn ? 'Components' : '组件库'} · ${comp.desc}`,
          icon: comp.icon,
          href: `/components/${comp.id}`,
        });
      }
    }

    if (q) {
      for (const color of getColorEntries(theme)) {
        if (`${color.name} ${color.label} ${color.hex ?? ''} ${color.cssValue} 颜色 color`.toLowerCase().includes(q)) {
          list.push({
            key: `color:${color.name}`,
            title: isEn ? `--${color.name}` : `${color.label} (--${color.name})`,
            meta: `${isEn ? 'Color' : '颜色'} · ${formatColorDisplay(color)}`,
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
            meta: isEn ? `Radius · ${r.value} px` : `圆角 · ${r.value} 像素`,
            icon: 'rounded-corner',
            href: '/radius',
          });
        }
      }
      for (const tEntry of textEntries) {
        if (`${tEntry.name} ${tEntry.value} 文本 字号 text typography`.toLowerCase().includes(q)) {
          list.push({
            key: `text:${tEntry.cssVar}`,
            title: `${tEntry.name} (${tEntry.cssVar})`,
            meta: isEn ? `Typography · ${tEntry.value} px` : `文本 · ${tEntry.value} 像素`,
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
            meta: isEn ? `Spacing · ${s.value} px` : `间距 · ${s.value} 像素`,
            icon: 'space',
            href: '/spacing',
          });
        }
      }
    }

    return list.slice(0, 30);
  }, [query, theme, isEn]);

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
      aria-label={t('搜索文档', 'Search docs')}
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
          aria-label={t('搜索文档', 'Search docs')}
          aria-expanded={hits.length > 0}
          aria-controls="search-results-list"
          aria-autocomplete="list"
          aria-activedescendant={safeIndex >= 0 ? `search-hit-${safeIndex}` : undefined}
          placeholder={t('搜索组件、规范或设计变量...', 'Search components, guides, or tokens...')}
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
          {t('关闭', 'Close')}
        </button>
      </div>
      <div ref={resultsRef} id="search-results-list" className="search-results" role="listbox" aria-label={t('搜索结果', 'Search results')}>
        {hits.length === 0 ? (
          <div className="empty">
            {t('未找到结果', 'No results found')}
            <p>{t('试试「圆角」「错误」「N0」「Button」或「图标」。', 'Try "radius", "error", "N0", "Button", or "icons".')}</p>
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
        <span>{t('↑ ↓ 选择', '↑ ↓ Select')}</span>
        <span>{t('↵ 打开', '↵ Open')}</span>
        <span>{t('Esc 关闭', 'Esc Close')}</span>
      </div>
    </dialog>
  );
}

function useRoute() {
  const path = useCatalogPath();
  const parts = path.slice(1).split('/').filter(Boolean);
  const first = parts[0] as PageId | undefined;
  const validIds: PageId[] = ['home', 'colors', 'radius', 'text', 'spacing', 'icons', 'components', 'showcase', 'guide'];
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
  const { locale, isEn, setLocale, t } = useLocale();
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
  const sections = useMemo(() => getPageSections(pageId, isEn), [pageId, isEn]);
  const activeSectionId = activeSection || sections[0]?.[0] || '';
  const isComponentsSection = pageId === 'components' || pageId === 'icons';
  const isFoundationsSection =
    pageId === 'colors' || pageId === 'radius' || pageId === 'text' || pageId === 'spacing';
  const isGuideSection = pageId === 'guide';
  const showRightToc = sections.length > 0 && isFoundationsSection;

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
    document.title = getLocalizedRouteTitle(canonicalPath, locale);
  }, [canonicalPath, locale]);

  useIsomorphicLayoutEffect(() => {
    const hashId = window.location.hash.slice(1);
    const anchor = hashId ? document.getElementById(hashId) : null;
    if (anchor) anchor.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo(0, 0);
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
        {t('跳到组件内容', 'Skip to content')}
      </a>

      <header className="library-header">
        <div className="library-header-inner">
          <DocLink href="/" className="library-home" aria-label={t('OpenDesign 首页', 'OpenDesign Home')}>
            <img
              className="library-mark"
              src={withBase('/assets/library-mark.svg')}
              alt=""
              width={28}
              height={28}
            />
            <span className="library-brand">OpenDesign</span>
          </DocLink>

          <nav className="library-sections" aria-label={t('站点导航', 'Site navigation')}>
            <DocLink href="/components" aria-current={isComponentsSection ? 'page' : undefined}>
              {t('组件库', 'Components')}
            </DocLink>
            <DocLink
              href="/colors"
              aria-current={isFoundationsSection ? 'page' : undefined}
            >
              {t('设计基础', 'Foundations')}
            </DocLink>
            <DocLink href="/showcase" aria-current={pageId === 'showcase' ? 'page' : undefined}>
              {t('场景示例', 'Showcases')}
            </DocLink>
            <DocLink href="/guide" aria-current={isGuideSection ? 'page' : undefined}>
              {t('使用指南', 'Guide')}
            </DocLink>
          </nav>

          <div className="library-tools">
            <button
              type="button"
              className="search-trigger"
              aria-label={t('搜索组件和设计基础', 'Search components and tokens')}
              aria-haspopup="dialog"
              aria-keyshortcuts="Meta+K Control+K"
              onClick={openSearch}
            >
              <DocIcon name="search-line" size={15} />
              <span>{t('搜索组件和设计基础', 'Search components & tokens')}</span>
              <kbd aria-hidden="true">⌘ K</kbd>
            </button>
            <button
              type="button"
              className="library-locale-btn"
              aria-label={isEn ? '切换到简体中文' : 'Switch to English'}
              title={isEn ? '切换到简体中文' : 'Switch to English'}
              onClick={() => setLocale(isEn ? 'zh-CN' : 'en')}
            >
              <DocIcon name="global-line" size={14} />
              <span>{isEn ? '中文' : 'EN'}</span>
            </button>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="library-repo-link"
              aria-label={t('GitHub 仓库', 'GitHub repository')}
              title="GitHub · nexu-io/open-design-ui"
            >
              <DocIcon name="github-fill" size={18} />
            </a>
            <ThemeControl mode={mode} onChange={setMode} label={t('外观', 'Appearance')} />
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
              <nav
                className="catalog-tabs"
                aria-label={
                  isGuideSection
                    ? t('使用指南', 'Guide')
                    : pageId === 'showcase'
                      ? t('场景示例', 'Showcases')
                      : t('设计基础', 'Foundations')
                }
              >
                {!isFoundationsSection
                  ? sections.map(([id, label]) => (
                      <a
                        key={id}
                        href={`#${id}`}
                        className="catalog-nav-link"
                        aria-current={activeSectionId === id ? 'location' : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          navigate(canonicalPath + '#' + id);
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
                        {isEn ? link.enTitle : link.title}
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
                        {t('导出变量', 'Export tokens')}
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
                  ) : pageId === 'showcase' ? (
                    <ShowcasePage mode={mode} onTheme={setMode} />
                  ) : (
                    <ContributionGuide
                      inspectorOpen={inspectorState.open}
                      onToggleInspector={toggleGuideInspector}
                    />
                  )}
                </div>

                {showRightToc ? (
                  <aside className="toc" aria-label={t('本页目录', 'On this page')}>
                    <div className="toc-title">{t('本页目录', 'On this page')}</div>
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
              inspectorState.localized && !isEn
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
  initialLocale = 'zh-CN',
  IconsView,
}: {
  initialPath?: string;
  initialLocale?: Locale;
  IconsView?: ComponentType<{ embedded?: boolean }>;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [localeHydrated, setLocaleHydrated] = useState(false);

  useIsomorphicLayoutEffect(() => {
    setLocaleState(readClientLocale(initialLocale));
    setLocaleHydrated(true);

    const onPopState = () => {
      setLocaleState(readClientLocale(initialLocale));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [initialLocale]);

  useIsomorphicLayoutEffect(() => {
    if (!localeHydrated) return;
    document.documentElement.lang = locale;
  }, [locale, localeHydrated]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    if (typeof window === 'undefined') return;
    document.documentElement.lang = next;
    try {
      window.localStorage.setItem('od-locale', next);
    } catch {
      // ignore storage errors
    }
    const url = new URL(window.location.href);
    if (next === 'en') url.searchParams.set('lang', 'en');
    else url.searchParams.delete('lang');
    const target = `${url.pathname}${url.search}${url.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (target !== current) {
      window.history.replaceState(null, '', target);
    }
  };

  return (
    <LocaleProvider locale={locale} setLocale={setLocale}>
      <CatalogRouterProvider initialPath={initialPath}>
        <CopyFeedback>
          <Library IconsView={IconsView} />
        </CopyFeedback>
      </CatalogRouterProvider>
    </LocaleProvider>
  );
}
