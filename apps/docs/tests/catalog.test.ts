import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { agentAsset } from '../agent-assets';
import { agentClients, agentLaunchPrompt, agentLaunchPromptEn, commands, endpoints, scenes } from '../src/agent-data';
import { componentMarkdown } from '../src/components-page';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import registry from 'open-design-ui/registry.json';
import { App } from '../src/app';
import { catalogEntries, references } from '../src/catalog';
import { componentDocs } from '../src/examples';
import { parseLocaleParam } from '../src/locale';
import { normalizePath } from '../src/navigation';
import { getLocalizedRouteTitle, getRouteMeta, PRERENDER_ROUTES } from '../src/routes';
import { buildExportCss } from '../src/token-data';

const modules = import.meta.glob<Record<string, unknown>>('../src/demos/*.tsx', { eager: true });
const sources = import.meta.glob<string>('../src/demos/*.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
});
const sourceByDemo = new Map<unknown, string>();
for (const [file, exports] of Object.entries(modules)) {
  for (const demo of Object.values(exports)) sourceByDemo.set(demo, sources[file].trim());
}

describe('component catalogue', () => {
  it.each(registry.items)('uses the rendered demo source for every $name example', ({ name }) => {
    const { Preview, code, examples } = componentDocs[name];
    expect(examples.length).toBeGreaterThan(0);
    for (const { Demo, code: snippet, title } of [{ Demo: Preview, code, title: name }, ...examples]) {
      const source = sourceByDemo.get(Demo);
      if (name === 'input-number') {
        // Each card includes shared imports and just its own exported example.
        const start = source!.indexOf('export function ' + Demo.name + '(');
        const end = source!.indexOf('export function ', start + 1);
        expect(start).toBeGreaterThan(0);
        expect(snippet).toBe(source!.slice(0, source!.indexOf('export function ')) +
          source!.slice(start, end < 0 ? undefined : end).trim());
      } else {
        expect(source, title).toBe(snippet);
      }
    }
  });

  it('keeps each sidebar destination routable and references out of the package', () => {
    const ids = catalogEntries.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      const path = '/components/' + id;
      expect(normalizePath(path)).toBe(path);
      expect(getRouteMeta(path).path).toBe(path);
    }
    const registered = new Set(registry.items.map((item) => item.name));
    for (const { id } of references) expect(registered.has(id)).toBe(false);
    const inputs = ['input', 'prompt-input', 'form', 'input-number', 'mentions'];
    expect(ids.slice(ids.indexOf('input'), ids.indexOf('radio'))).toEqual(inputs);
    for (const id of inputs) {
      expect(references.some((entry) => entry.id === id)).toBe(false);
    }
    expect(componentDocs.input.examples).toHaveLength(6);
    expect(componentDocs.input.examples.slice(-2).map(({ title }) => title)).toEqual(['字数统计', '适应文本高度文本域']);
    expect(componentDocs['prompt-input'].examples).toHaveLength(4);
    expect(componentDocs['input-number'].examples).toHaveLength(7);
    expect(componentDocs.form.examples).toHaveLength(2);
    expect(componentDocs.mentions.examples).toHaveLength(1);
  });

  it.each([
    ['input', 'Input'],
    ['prompt-input', 'PromptInput'],
    ['form', 'Form'],
    ['input-number', 'InputNumber'],
    ['mentions', 'Mentions'],
    ['radio', 'Radio'],
    ['rate', 'Rate'],
    ['select', 'Select'],
    ['upload', 'Upload'],
    ['switch', 'Switch'],
    ['anchor', 'Anchor'],
    ['modal', 'Modal'],
    ['time-picker', 'TimePicker'],
  ])('documents and renders the exported %s control', (id, component) => {
    const path = `open-design-ui/${id}`;
    expect(registry.items.find((item) => item.name === id)).toMatchObject({ import: path, export: component });
    const docs = componentDocs[id];
    for (const example of docs.examples) {
      if (id === 'input' && example.id === 'auto-size-textarea') {
        const html = renderToStaticMarkup(createElement(example.Demo));
        expect(example.code).toContain('<textarea');
        expect(html.match(/<textarea\b/g)).toHaveLength(2);
        expect(html.match(/field-sizing-content/g)).toHaveLength(2);
        expect(html.match(/resize-y/g)).toHaveLength(2);
        expect(html).not.toContain('0/50');
        expect(html).not.toMatch(/maxLength=/i);
        continue;
      }
      expect(example.code).toContain(`from '${path}'`);
      expect(example.code).toContain(`<${component}`);
    }
    expect(docs.props.length).toBeGreaterThan(0);
    const html = renderToStaticMarkup(createElement(App, { initialPath: `/components/${id}` }));
    expect(html).toContain(`data-component="${id}"`);
    expect(html).toContain(`data-odui-component="${id}"`);
    expect(html).toContain('引入方式');
    expect(html).toContain('API 参考');
    expect(html).not.toContain('coming-soon-card');
    expect(html).not.toContain('ant.design');
  });

  it('keeps the default and focused text weights in the PromptInput demos', () => {
    for (const { Demo, code } of componentDocs['prompt-input'].examples) {
      const html = renderToStaticMarkup(createElement(Demo));
      expect(html).toContain('font-normal');
      expect(html).toContain('focus:font-medium');
      expect(code).not.toContain('textarea:focus]:font-normal');
    }
  });

  it('shows the animated directory with the component source beside its matching demo', () => {
    const { Preview, examples, exampleImport } = componentDocs.tree;
    const source = readFileSync(new URL('../src/components/ui/animated-file-tree.tsx', import.meta.url), 'utf8').trim();
    expect(examples[0].Demo).toBe(Preview);
    expect(examples[0].files).toEqual([{ name: 'animated-file-tree.tsx', code: source }]);
    expect(examples[0].code).toContain("from '@/components/ui/animated-file-tree'");
    expect(exampleImport?.path).toBe('@/components/ui/animated-file-tree');
    const html = renderToStaticMarkup(createElement(Preview));
    expect(html).toContain('aria-label="组件目录"');
    expect(html.match(/aria-expanded="true"/g)).toHaveLength(3);
    expect(html.match(/aria-expanded="false"/g)).toHaveLength(2);
    expect(html.match(/>NEW</g)).toHaveLength(4);
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(html).toMatch(/<button [^>]*data-tree-id="announcement"[^>]*aria-selected="true"/);
    const page = renderToStaticMarkup(createElement(App, { initialPath: '/components/tree' }));
    expect(page).toContain('data-component="tree"');
    expect(page).toContain('data-slot="animated-file-tree"');
    expect(page).toContain('<code>@/components/ui/animated-file-tree</code>');
    expect(page).toContain('demo.tsx');
    expect(page).toContain('animated-file-tree.tsx');
    expect(page).toContain('API 参考');
    expect(page).not.toContain('coming-soon-card');
    expect(page).not.toContain('parent 1-0');
    const entry = registry.items.find(item => item.name === 'tree')!;
    expect(entry).toMatchObject({ import: 'open-design-ui/tree', export: 'Tree' });
    expect(componentMarkdown(entry)).toContain("from '@/components/ui/animated-file-tree';");
    expect(componentMarkdown(entry)).toContain(source);
  });

  it('shows the halftone glass image generation loader with its source file under Image', () => {
    const { Preview, examples, exampleImport } = componentDocs.image;
    const source = readFileSync(
      new URL('../src/components/ui/image-generation-loader.tsx', import.meta.url),
      'utf8',
    ).trim();
    expect(examples[0].Demo).toBe(Preview);
    expect(examples[0].files).toEqual([{ name: 'image-generation-loader.tsx', code: source }]);
    expect(examples[0].code).toContain("from '@/components/ui/image-generation-loader'");
    expect(exampleImport?.path).toBe('@/components/ui/image-generation-loader');
    const page = renderToStaticMarkup(createElement(App, { initialPath: '/components/image' }));
    expect(page).toContain('data-component="image"');
    expect(page).toContain('data-slot="image-generation-loader"');
    expect(page).toContain('<code>@/components/ui/image-generation-loader</code>');
    expect(page).toContain('demo.tsx');
    expect(page).toContain('image-generation-loader.tsx');
    expect(page).toContain('API 参考');
    expect(page).not.toContain('coming-soon-card');
    const entry = registry.items.find(item => item.name === 'image')!;
    expect(entry).toMatchObject({ import: 'open-design-ui/image', export: 'Image' });
    expect(componentMarkdown(entry)).toContain("from '@/components/ui/image-generation-loader';");
    expect(componentMarkdown(entry)).toContain(source);
  });

  it('renders unimplemented components as Coming Soon without external Ant Design links', () => {
    for (const entry of references) {
      const meta = getRouteMeta('/components/' + entry.id);
      expect(meta.description).toContain('Coming Soon');
      expect(meta.description.toLowerCase()).not.toContain('ant design');
      expect(meta.description.toLowerCase()).not.toContain('ant.design');
    }

    const sampleRef = references[0];
    const detailHtml = renderToStaticMarkup(createElement(App, { initialPath: `/components/${sampleRef.id}` }));
    expect(detailHtml).toContain('Coming Soon');
    expect(detailHtml).toContain(sampleRef.name);
    expect(detailHtml.toLowerCase()).not.toContain('ant.design');
    expect(detailHtml.toLowerCase()).not.toContain('ant design');

    const overviewHtml = renderToStaticMarkup(createElement(App, { initialPath: '/components' }));
    expect(overviewHtml).toContain('Coming Soon');
    expect(overviewHtml.toLowerCase()).not.toContain('ant.design');
  });

  it('aligns top navigation active state, sidebar scope, and avoids Tailwind outline class collisions', () => {
    const extractHeaderNav = (html: string) =>
      html.match(/<nav class="library-sections"[\s\S]*?<\/nav>/)?.[0] ?? '';
    const extractLeftRail = (html: string) =>
      html.match(/<div class="catalog-rail"[\s\S]*?<\/nav><\/div>/)?.[0] ?? '';

    const homeHtml = renderToStaticMarkup(createElement(App, { initialPath: '/' }));
    const homeNav = extractHeaderNav(homeHtml);
    expect(homeNav).not.toContain('aria-current="page"');
    expect(homeHtml).not.toContain('od-btn outline');

    const colorsHtml = renderToStaticMarkup(createElement(App, { initialPath: '/colors' }));
    const colorsNav = extractHeaderNav(colorsHtml);
    expect(colorsNav).toMatch(/aria-current="page"[^>]*href="\/colors"|href="\/colors"[^>]*aria-current="page"/);
    const colorsRail = extractLeftRail(colorsHtml);
    expect(colorsRail).toContain('颜色');
    expect(colorsRail).toContain('导出变量');
    expect(colorsRail).not.toContain('>概览<');
    expect(colorsRail).not.toContain('>使用指南<');
    expect(colorsHtml).not.toContain('od-btn outline');

    const guideHtml = renderToStaticMarkup(createElement(App, { initialPath: '/guide' }));
    const guideNav = extractHeaderNav(guideHtml);
    expect(guideNav).toMatch(/aria-current="page"[^>]*href="\/guide"|href="\/guide"[^>]*aria-current="page"/);
    const guideRail = extractLeftRail(guideHtml);
    expect(guideRail).toContain('安装与样式');
    expect(guideRail).toContain('本地开发');
    expect(guideRail).not.toContain('导出变量');
    expect(guideRail).not.toContain('>颜色<');
    expect(guideHtml).not.toContain('od-btn outline');
  });

  it('links to the GitHub repository in the site header and homepage hero', () => {
    const repoUrl = 'https://github.com/nexu-io/open-design-ui';
    for (const path of ['/', '/components', '/colors', '/guide']) {
      const html = renderToStaticMarkup(createElement(App, { initialPath: path }));
      const header = html.match(/<header class="library-header"[\s\S]*?<\/header>/)?.[0] ?? '';
      expect(header, path).toContain(`href="${repoUrl}"`);
      expect(header, path).toContain('aria-label="GitHub 仓库"');
      expect(header, path).toContain('rel="noopener noreferrer"');
    }

    const homeHtml = renderToStaticMarkup(createElement(App, { initialPath: '/' }));
    expect(homeHtml).toContain('class="home-repo-pill"');
  });
});

describe('agent documentation and showcases', () => {
  const render = (initialPath: string) => renderToStaticMarkup(createElement(App, { initialPath }));

  it('prerenders all scenes with interactive controls, prompts and registered component links', () => {
    expect(PRERENDER_ROUTES.map(route => route.path)).toContain('/showcase');
    const html = render('/showcase');
    expect(html.match(/class="scene-frame"/g)).toHaveLength(4);
    for (const { id, components } of scenes) {
      expect(html).toContain('href="#' + id + '"');
      const section = html.split('id="' + id + '"')[1].split('</section>')[0];
      expect(section).toContain('复制 Agent 复刻提示词');
      expect(section).toContain('data-odui-component="' + components[0] + '"');
      for (const name of components) expect(section).toContain('href="/components/' + name + '"');
    }
    const gallerySection = html.split('id="gallery"')[1].split('</section>')[0];
    expect(gallerySection).not.toMatch(/role="tabpanel"[^>]*><\/div>/);
    expect(gallerySection).toMatch(/role="tabpanel"[^>]*>[\s\S]*data-odui-component="masonry"/);
  });

  it('exposes the skill, agent resources and launcher on onboarding pages', () => {
    const homeHtml = render('/');
    expect(homeHtml).toContain(commands.skill);
    expect(homeHtml).toContain('Agent 接入');
    expect(homeHtml).toContain('Design System');
    expect(homeHtml).toContain('agent-connect-btn');
    expect(homeHtml).toContain('aria-haspopup="menu"');
    expect(homeHtml).toContain('class="hero-vitrine"');
    expect(homeHtml).toContain('href="/showcase"');
    expect(homeHtml).not.toContain('id="home-scenes"');

    const guideHtml = render('/guide');
    expect(guideHtml).toContain(commands.skill);
    expect(guideHtml).toContain('Agent 接入');
    expect(guideHtml).toContain('#agent-skills');
    expect(guideHtml).toContain('odui-check');
    for (const file of Object.keys(endpoints)) expect(guideHtml).toContain('href="/' + file + '"');

    expect(agentClients.map((c) => c.id)).toEqual([
      'cursor',
      'codex',
      'claude-desktop',
      'claude-web',
      'chatgpt',
    ]);
    for (const client of agentClients) {
      const url = client.buildUrl(agentLaunchPrompt);
      expect(url).toContain(encodeURIComponent(commands.skill));
      expect(url).toContain(encodeURIComponent('https://ui.open-design.ai/llms.txt'));
    }
  });

  it.each(registry.items)('exports Markdown for $name', item => {
    const spec = componentMarkdown(item);
    expect(spec).toContain(item.import);
    expect(spec).toContain(item.export);
    expect(spec).toContain('| 属性 |');
    expect(spec).toContain(componentDocs[item.name].examples[0].code);
    expect(spec).toContain('--od-card');
  });

  it('derives endpoint contents from package and skill sources', () => {
    const root = fileURLToPath(new URL('../../../packages/open-design-ui/', import.meta.url));
    const asset = (name: string) => agentAsset(name, root, 'https://ui.open-design.ai');
    for (const file of ['registry.json', 'tokens.json', 'icons-manifest.json']) {
      const path = file === 'tokens.json' ? 'tokens/' + file : file;
      expect(asset(file)).toBe(readFileSync(root + path, 'utf8'));
    }
    const index = asset('llms.txt');
    expect(index).toContain(commands.skill);
    expect(index).toContain('# Install the consumer Skill for your coding agent');
    expect(index).toContain('# Library contributors only');
    for (const item of registry.items) {
      const exports = item.name === 'form' ? 'Form, FormItem' : item.export;
      expect(index).toContain('/components/' + item.name + ')');
      expect(index).toContain("import { " + exports + " } from '" + item.import + "'");
    }
    expect(index).toContain("import { IconButton } from 'open-design-ui/icon-button'; (deprecated");
    const full = asset('llms-full.txt');
    expect(full).toContain(index);
    expect(full).toContain('--od-card:');
    expect(full).not.toContain('undefined');
    for (const file of ['SKILL.md', 'rules/styling.md', 'rules/composition.md', 'rules/icons.md']) {
      expect(full).toContain(readFileSync(root + '../../skills/open-design-ui/' + file, 'utf8'));
    }
  });
});

describe('bilingual locale support', () => {
  const renderEn = (initialPath: string) =>
    renderToStaticMarkup(createElement(App, { initialPath, initialLocale: 'en' }));

  it('parses locale query values and localizes route titles', () => {
    expect(parseLocaleParam('en')).toBe('en');
    expect(parseLocaleParam('en-US')).toBe('en');
    expect(parseLocaleParam('zh-CN')).toBe('zh-CN');
    expect(parseLocaleParam('fr')).toBeNull();
    expect(getLocalizedRouteTitle('/', 'en')).toBe('Open Design UI · Open Design Component Library');
    expect(getLocalizedRouteTitle('/showcase', 'en')).toBe('Showcases · Open Design UI');
    expect(getLocalizedRouteTitle('/components/button', 'en')).toBe('Button · Open Design UI');
  });

  it('renders the language switcher and English homepage with localized vitrine assets', () => {
    const zhHome = renderToStaticMarkup(createElement(App, { initialPath: '/' }));
    expect(zhHome).toContain('class="library-locale-btn"');
    expect(zhHome).toContain('>EN<');

    const enHome = renderEn('/');
    expect(enHome).toContain('class="library-locale-btn"');
    expect(enHome).toContain('>中文<');
    expect(enHome).toContain('Open Design Component Library');
    expect(enHome).toContain('Connect Agent');
    expect(enHome).toContain('Design System');
    expect(enHome).toContain('Explore all 4 interactive showcases');
    expect(enHome).toContain('href="/showcase?lang=en"');
    expect(enHome).toContain('href="/components?lang=en"');
    expect(enHome).not.toContain('像素');
    expect(enHome).not.toContain('开放设计');
    expect(enHome).toContain('studio-en-light');
    expect(enHome).toContain('workbench-en-light');
    expect(enHome).toContain('gallery-en-light');
    expect(enHome).toContain('review-en-light');
  });

  it('renders all four interactive showcases in English without Chinese default leaks', () => {
    const html = renderEn('/showcase');
    expect(html).toContain('AI Design Studio');
    expect(html).toContain('Canvas toolbar');
    expect(html).toContain('Exhibition Pass');
    expect(html).toContain('Selected 2027-06-21');
    expect(html).toContain('Creative Asset Library');
    expect(html).toContain('Release Review');
    expect(html).toContain('aria-label="Send"');
    expect(html).toContain('Running · 1/4');
    expect(html).toContain('Copy Agent Prompt');
    expect(html).not.toContain('已完成 ·');
    expect(html).not.toContain('进行中 ·');
    expect(html).not.toContain('已选 2027-06-21');
    expect(html).not.toContain('>收起<');
    expect(html).not.toContain('画布工具栏');
  });

  it('renders English guide, token export, component markdown, and English agent launch URLs', () => {
    const guideHtml = renderEn('/guide');
    expect(guideHtml).toContain('Install &amp; Styles');
    expect(guideHtml).toContain('Agent Skills &amp; AI');
    expect(guideHtml).toContain('Connect Agent');
    expect(buildExportCss('en')).toContain('Open Design ·');
    expect(buildExportCss('en')).not.toContain('开放设计');

    const buttonItem = registry.items.find((item) => item.name === 'button')!;
    const spec = componentMarkdown(buttonItem, 'en');
    expect(spec).toContain('| Prop | Type | Default | Description |');
    expect(spec).toContain('Use semantic tokens (--od-bg, --od-card, --od-raised, --od-strong)');

    for (const client of agentClients) {
      const url = client.buildUrl(agentLaunchPromptEn);
      expect(url).toContain(encodeURIComponent(commands.skill));
      expect(url).toContain(encodeURIComponent('https://ui.open-design.ai/llms.txt'));
    }
  });
});
