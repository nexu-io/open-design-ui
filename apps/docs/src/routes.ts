import { references } from './catalog';
import registry from 'open-design-ui/registry.json';
import { radiusEntries, spacingEntries, textEntries } from './token-data';

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
}

const STATIC_ROUTES: RouteMeta[] = [
  {
    path: '/',
    title: 'Open Design UI · 开放设计组件库',
    description: 'Open Design UI 开放设计组件库与设计变量。',
  },
  {
    path: '/colors',
    title: '颜色 · Open Design UI',
    description: '背景层级、边框层级、中性色、功能色与品牌色变量。',
  },
  {
    path: '/radius',
    title: '圆角 · Open Design UI',
    description: `${radiusEntries.length} 档圆角设计变量。`,
  },
  {
    path: '/text',
    title: '文本 · Open Design UI',
    description: `字体家族与 ${textEntries.length} 档字号设计变量。`,
  },
  {
    path: '/spacing',
    title: '间距 · Open Design UI',
    description: `${spacingEntries.length} 档间距设计变量。`,
  },
  {
    path: '/icons',
    title: '图标 · Open Design UI',
    description: '3,229 个矢量图标组件。',
  },
  {
    path: '/components',
    title: '组件库 · Open Design UI',
    description: 'Open Design UI 共享 React 组件库。',
  },
  ...registry.items.map((item) => ({
    path: `/components/${item.name}`,
    title: `${item.title} · Open Design UI`,
    description: `${item.title} 组件预览与 API。`,
  })),
  ...references.map((entry) => ({
    path: `/components/${entry.id}`,
    title: `${entry.name} ${entry.label} · Open Design UI`,
    description: `${entry.name} ${entry.label} 正在建设中（Coming Soon）。`,
  })),
  {
    path: '/components/icons',
    title: 'Icon · Open Design UI',
    description: 'Icon 图标组件与图标库。',
  },
  {
    path: '/showcase',
    title: '场景示例 · Open Design UI',
    description: '交互体验 AI 设计工作室、票面设计工作台、创意素材库与 Agent 评审发布。',
  },
  {
    path: '/guide',
    title: '使用指南 · Open Design UI',
    description: 'Open Design UI 安装、样式与主题使用指南。',
  },
];

export const PRERENDER_ROUTES: readonly RouteMeta[] = STATIC_ROUTES;

const ROUTE_BY_PATH = new Map<string, RouteMeta>(
  STATIC_ROUTES.map((route) => [route.path, route]),
);

const EN_TITLES: Record<string, string> = {
  '/': 'Open Design UI · Open Design Component Library',
  '/colors': 'Colors · Open Design UI',
  '/radius': 'Radius · Open Design UI',
  '/text': 'Typography · Open Design UI',
  '/spacing': 'Spacing · Open Design UI',
  '/icons': 'Icons · Open Design UI',
  '/components': 'Components · Open Design UI',
  '/components/icons': 'Icons · Open Design UI',
  '/showcase': 'Showcases · Open Design UI',
  '/guide': 'Usage Guide · Open Design UI',
};

export function getRouteMeta(path: string): RouteMeta {
  return ROUTE_BY_PATH.get(path) ?? STATIC_ROUTES[0];
}

export function getLocalizedRouteTitle(path: string, locale: 'zh-CN' | 'en'): string {
  if (locale !== 'en') return getRouteMeta(path).title;
  if (EN_TITLES[path]) return EN_TITLES[path];
  if (path.startsWith('/components/')) {
    const slug = path.slice('/components/'.length);
    const item = registry.items.find((entry) => entry.name === slug);
    if (item) return `${item.title} · Open Design UI`;
    const ref = references.find((entry) => entry.id === slug);
    if (ref) return `${ref.name} · Open Design UI`;
  }
  return EN_TITLES['/'];
}
