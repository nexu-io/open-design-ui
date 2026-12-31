import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import tailwindcss from '@tailwindcss/vite';
import { parse } from 'postcss';
import { build as viteBuild } from 'vite';

const run = promisify(execFile);
const pkgRoot = fileURLToPath(new URL('../', import.meta.url));
const repoRoot = path.resolve(pkgRoot, '../..');

function parsePackResult(stdout) {
  const parsed = JSON.parse(stdout);
  if (Array.isArray(parsed)) return parsed[0];
  if (parsed && typeof parsed.filename === 'string' && Array.isArray(parsed.files)) return parsed;
  const entry = Object.values(parsed ?? {}).find(
    (item) => item && typeof item.filename === 'string' && Array.isArray(item.files),
  );
  if (!entry) throw new Error(`Unexpected npm pack --json output: ${stdout.slice(0, 300)}`);
  return entry;
}

function assertComponentStyles(css, entry) {
  const root = parse(css);
  for (const utility of ['.field-sizing-content', '.has-aria-invalid\\:', '.sm\\:grid-cols-subgrid', '.h-\\[38px\\]']) {
    assert.ok(css.includes(utility), `${entry}: missing field utility ${utility}`);
  }
  // The first declaration fixes cascade order, even when layer blocks appear later.
  const layers = new Set();
  for (const node of root.nodes) {
    if (node.type === 'atrule' && node.name === 'layer') {
      for (const name of node.params.split(',')) layers.add(name.trim());
    }
  }
  const expectedOrder = ['base', 'components', 'utilities'];
  assert.deepEqual(
    [...layers].filter((name) => expectedOrder.includes(name)),
    expectedOrder,
    `${entry}: expected base, components and utilities in cascade order`,
  );

  // Check the actual rules, including duplicates outside a layer and nested media queries.
  const selectors = new Set(['.odui-cp-trigger', '.odui-cp-panel', '.odui-date-field', '.odui-date-sheet']);
  let hasUtility = false;
  let hasPanelWidthLimit = false;
  root.walkRules((rule) => {
    let parent = rule.parent;
    while (parent && parent.name !== 'layer') parent = parent.parent;
    if (rule.selector === '.w-full' && parent?.params === 'utilities') hasUtility = true;
    if (rule.selectors.includes('.odui-cp-panel')) {
      rule.walkDecls('max-width', (decl) => {
        if (decl.value === 'var(--available-width)') hasPanelWidthLimit = true;
      });
    }
    for (const [selector] of rule.selector.matchAll(/\.odui-(?:cp-(?:trigger|panel)|date-(?:field|sheet))\b/g)) {
      assert.equal(parent?.params, 'components', `${entry}: ${selector} must be in @layer components`);
      selectors.delete(selector);
    }
  });
  assert.equal(selectors.size, 0, `${entry}: missing picker styles: ${[...selectors].join(', ')}`);
  assert.ok(hasPanelWidthLimit, `${entry}: ColorPicker panel must fit the available width`);
  assert.ok(hasUtility, `${entry}: expected .w-full in @layer utilities`);
}

const tempDir = await mkdtemp(path.join(tmpdir(), 'odui-smoke-'));
try {
  // Pack the library tarball without mutating the workspace
  const { stdout: packStdout } = await run('npm', ['pack', '--json', '--pack-destination', tempDir], {
    cwd: pkgRoot,
  });
  const { filename, files } = parsePackResult(packStdout);
  const tarball = path.join(tempDir, filename);

  // Verify tarball stays clean (no docs site, no tests, no private artifacts or generator scripts)
  const filePaths = files.map(f => f.path);
  for (const forbidden of ['site/', 'tests/', 'scripts/', 'icons/']) {
    assert.ok(
      !filePaths.some(p => p.startsWith(forbidden)),
      `Tarball should not ship ${forbidden}, found: ${filePaths.join(', ')}`,
    );
  }
  assert.ok(
    !filePaths.some(p => p.startsWith('tokens/') && p !== 'tokens/tokens.json'),
    `Tarball should only ship tokens/tokens.json under tokens/, found: ${filePaths.filter(p => p.startsWith('tokens/')).join(', ')}`,
  );
  for (const required of [
    'LICENSE',
    'remix-icon-LICENSE.txt',
    'remix-icon-NOTICE.txt',
    'README.md',
    'registry.json',
    'icons-manifest.json',
    'tokens/tokens.json',
    'dist/styles.css',
    'dist/tokens.css',
    'dist/theme.css',
    'dist/color-picker.css',
    'dist/date-picker.css',
    'dist/time-picker.css',
    'dist/skeleton.css',
    'dist/goo-slider.css',
    'dist/card.css',
    'dist/fonts.css',
    'dist/fonts/AlbertSans-VariableFont_wght.woff2',
    'dist/fonts/JetBrainsMono-Medium.ttf',
    'dist/fonts/DMSerifText-Regular.ttf',
    'dist/button.js',
    'dist/button.d.ts',
    'dist/prompt-input.js',
    'dist/prompt-input.d.ts',
    'dist/input.js',
    'dist/input.d.ts',
    'dist/input-shared.d.ts',
    'dist/input-number.js',
    'dist/input-number.d.ts',
    'dist/form.js',
    'dist/form.d.ts',
    'dist/mentions.js',
    'dist/mentions.d.ts',
    'dist/icon-button.js',
    'dist/slider.js',
    'dist/alert.js',
    'dist/alert.d.ts',
    'dist/modal.js',
    'dist/modal.d.ts',
    'dist/skeleton.js',
    'dist/skeleton.d.ts',
    'dist/avatar.js',
    'dist/badge.js',
    'dist/divider.js',
    'dist/space.js',
    'dist/typography.js',
    'dist/tabs.js',
    'dist/anchor.js',
    'dist/anchor.d.ts',
    'dist/breadcrumb.js',
    'dist/pagination.js',
    'dist/dropdown.js',
    'dist/context-menu.js',
    'dist/context-menu.d.ts',
    'dist/popover.js',
    'dist/tooltip.js',
    'dist/tooltip.d.ts',
    'dist/tree.js',
    'dist/tree.d.ts',
    'dist/flex.js',
    'dist/grid.js',
    'dist/layout.js',
    'dist/masonry.js',
    'dist/splitter.js',
    'dist/menu.js',
    'dist/blur.js',
    'dist/dark-mode.js',
    'dist/bend-slider.js',
    'dist/bend-slider.d.ts',
    'dist/inspector.js',
    'dist/inspector.d.ts',
    'dist/icons.js',
    'dist/icons.d.ts',
    'dist/icons/icon-base.js',
    'dist/icons/icon-entry.d.ts',
    'dist/icons/search-line.js',
    'dist/index.js',
  ]) {
    assert.ok(filePaths.includes(required), `Tarball is missing ${required}`);
  }

  // Verify dist/styles.css stays lean and does not leak global Tailwind preflight or OpenMotion business tokens
  const distCss = await readFile(path.join(pkgRoot, 'dist/styles.css'), 'utf8');
  assert.ok(!/\*,\s*:before,\s*:after\{box-sizing:border-box/.test(distCss), 'dist/styles.css must not emit global Tailwind preflight');
  assert.ok(!distCss.includes('--color-template-'), 'dist/styles.css must not include OpenMotion template tokens');
  assert.ok(!distCss.includes('--od-black-friday') && !distCss.includes('--motion-black-friday'), 'dist/styles.css must not include campaign tokens');
  assert.ok(!distCss.includes('--od-timeline-') && !distCss.includes('--motion-timeline-'), 'dist/styles.css must not include timeline tokens');
  assert.ok(!distCss.includes('--od-mcp-') && !distCss.includes('--motion-mcp-'), 'dist/styles.css must not include MCP landing tokens');
  assert.ok(distCss.includes('--od-panel'), 'dist/styles.css must expose canonical --od-* tokens');
  assert.ok(distCss.includes('--motion-panel'), 'dist/styles.css must retain transitional --motion-* aliases');
  assert.ok(distCss.includes('[data-odui-component]'), 'dist/styles.css must include scoped component reset');

  // Install the packed tarball into a clean consumer project and verify tsc + Vite bundle + SSR/render
  const consumerDir = path.join(tempDir, 'consumer');
  await run('mkdir', ['-p', path.join(consumerDir, 'src')]);
  await writeFile(
    path.join(consumerDir, 'package.json'),
    JSON.stringify({
      name: 'odui-smoke-consumer',
      private: true,
      type: 'module',
      dependencies: {
        'open-design-ui': `file:${tarball}`,
      },
    }, null, 2),
  );
  await writeFile(
    path.join(consumerDir, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        jsx: 'react-jsx',
        strict: true,
        skipLibCheck: true,
        noEmit: true,
        resolveJsonModule: true,
      },
      include: ['src'],
    }, null, 2),
  );
  await writeFile(
    path.join(consumerDir, 'src/App.tsx'),
    `import { lazy, Suspense, useState, type ComponentProps } from 'react';
import { Button, type ButtonProps } from 'open-design-ui/button';
import { ColorPicker } from 'open-design-ui/color-picker';
import { DatePicker } from 'open-design-ui/date-picker';
import { TimePicker } from 'open-design-ui/time-picker';
import { PromptInput, type PromptInputProps } from 'open-design-ui/prompt-input';
import { Input, type InputProps, type InputSize } from 'open-design-ui/input';
import { InputNumber, type InputNumberProps } from 'open-design-ui/input-number';
import { Form, FormItem, type FormProps, type FormItemProps } from 'open-design-ui/form';
import { Mentions, type MentionsProps } from 'open-design-ui/mentions';
import { IconButton } from 'open-design-ui/icon-button';
import { Slider, GooSlider, GooRange, GooSteps, GooLiquid } from 'open-design-ui/slider';
import { Alert } from 'open-design-ui/alert';
import { Modal, type ModalProps } from 'open-design-ui/modal';
import { Skeleton, SkeletonBlock } from 'open-design-ui/skeleton';
import { Avatar, AvatarGroup } from 'open-design-ui/avatar';
import { Badge } from 'open-design-ui/badge';
import { Divider } from 'open-design-ui/divider';
import { Space } from 'open-design-ui/space';
import { Typography } from 'open-design-ui/typography';
import { Tabs, TabsList, TabsPanel, TabsTrigger } from 'open-design-ui/tabs';
import { Anchor, type AnchorItem } from 'open-design-ui/anchor';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from 'open-design-ui/breadcrumb';
import { Pagination } from 'open-design-ui/pagination';
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from 'open-design-ui/dropdown';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from 'open-design-ui/context-menu';
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from 'open-design-ui/popover';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from 'open-design-ui/tooltip';
import { Tree, type TreeNode, type TreeProps } from 'open-design-ui/tree';
import { Flex } from 'open-design-ui/flex';
import { Col, Grid } from 'open-design-ui/grid';
import { Layout } from 'open-design-ui/layout';
import { Masonry } from 'open-design-ui/masonry';
import { Splitter } from 'open-design-ui/splitter';
import { Menu } from 'open-design-ui/menu';
import { Blur } from 'open-design-ui/blur';
import { DarkMode } from 'open-design-ui/dark-mode';
import { BendSlider } from 'open-design-ui/bend-slider';
import { ComponentInspector, type ComponentInspectorProps } from 'open-design-ui/inspector';
import { RiVolumeMuteLine, type IconProps } from 'open-design-ui/icons';
import RiSunLineDirect from 'open-design-ui/icons/sun-line';
import iconManifest from 'open-design-ui/icons/manifest.json';
import { cn } from 'open-design-ui/cn';
import registry from 'open-design-ui/registry.json';
import tokens from 'open-design-ui/tokens.json';
import 'open-design-ui/styles.css';

const LazyInspector = lazy(() => import('open-design-ui/inspector'));
type VerifiedLabels = ComponentProps<typeof ComponentInspector>['labels'] & ComponentProps<typeof LazyInspector>['labels'];

export function App(
  props: Pick<ButtonProps, 'size'> & {
    iconSize?: IconProps['size'];
    inspectorLabels?: ComponentInspectorProps['labels'] & VerifiedLabels;
    debugUi?: boolean;
  },
) {
  const [value, setValue] = useState(50);
  const size: InputSize = 'small';
  const form: FormProps<{ user: string; age: number | null; member: string }> = {
    size, layout: 'horizontal', onFormSubmit: ({ age }) => setValue(age ?? 0),
  };
  const user: FormItemProps = { name: 'user', label: 'Username', required: true };
  const input: InputProps = { showCount: true, maxLength: 20, prefix: <span>@</span> };
  const number: InputNumberProps = { mode: 'buttons', step: 1, min: 0, grouping: 'blur' };
  const mentions: MentionsProps = { options: ['Alex'], renderOption: (name) => <b>{name}</b> };
  const modal: ModalProps = { title: 'Title', trigger: <Button type="button">Open dialog</Button>, children: 'Content of the modal' };
  const folders: TreeNode[] = [{ value: 'root', label: 'Root', children: [{ value: 'child', label: 'Child' }] }];
  const tree: TreeProps = { 'aria-label': 'Folders', items: folders, defaultExpandedValues: ['root'], defaultValue: 'child', showLine: true };
  const lightPrimitiveCount = Object.keys(tokens.primitives.themes.light).length;
  const darkPrimitiveCount = Object.keys(tokens.primitives.themes.dark).length;
  const primitiveCount = Object.keys(tokens.primitives.shared).length + lightPrimitiveCount;
  return (
    <div
      className={cn(
        'p-4',
        registry.items.length > 0 &&
          iconManifest.count > 0 &&
          primitiveCount > 0 &&
          lightPrimitiveCount === darkPrimitiveCount &&
          'ready',
      )}
    >
      <Button type="button" variant="primary" size={props.size} onClick={() => setValue(50)}>
        Reset ({registry.items.length})
      </Button>
      <ColorPicker defaultValue="#123456" className="w-full" />
      <DatePicker defaultValue="2026-12-17" className="w-full" />
      <TimePicker defaultValue="16:05:17" />
      <PromptInput {...({ mode: 'compact' } satisfies PromptInputProps)} defaultValue="Design" onSend={() => setValue(0)} />
      <Form {...form}>
        <FormItem {...user}><Input {...input} /></FormItem>
        <FormItem name="age" label="Age"><InputNumber {...number} defaultValue={value} /></FormItem>
        <FormItem name="member" label="Member"><Mentions {...mentions} /></FormItem>
      </Form>
      <IconButton type="button" aria-label="Mute" icon={<RiVolumeMuteLine size={props.iconSize} />} />
      <RiSunLineDirect size="sm" />
      <Slider label="Opacity" min={0} max={100} value={value} onCommit={setValue} />
      <GooSlider defaultValue={64} />
      <GooRange defaultValue={[20, 80]} />
      <GooSteps steps={['240p', '480p', '1080p']} defaultValue={1} />
      <GooLiquid defaultValue={62} />
      <Alert variant="info" title="Synced" description="Ready" />
      <Modal {...modal} />
      <Skeleton />
      <SkeletonBlock width={120} height={16} />
      <AvatarGroup max={2}><Avatar alt="A" fallback="A" /><Avatar alt="B" fallback="B" /><Avatar alt="C" fallback="C" /></AvatarGroup>
      <Badge count={5} label="5 unread"><span /></Badge>
      <Divider>Section</Divider>
      <Space size="sm"><Typography.Title level={3}>Title</Typography.Title><Typography.Text>Body</Typography.Text></Space>
      <Tabs defaultValue="a"><TabsList><TabsTrigger value="a">A</TabsTrigger></TabsList><TabsPanel value="a">A</TabsPanel></Tabs>
      <Anchor items={[{ href: '#start', title: 'Start' } satisfies AnchorItem]} />
      <Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>UI</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>
      <Pagination total={40} defaultPage={1} />
      <Dropdown><DropdownTrigger>Menu</DropdownTrigger><DropdownContent><DropdownItem>Item</DropdownItem></DropdownContent></Dropdown>
      <ContextMenu><ContextMenuTrigger>Canvas</ContextMenuTrigger><ContextMenuContent><ContextMenuItem>Rename</ContextMenuItem></ContextMenuContent></ContextMenu>
      <Popover><PopoverTrigger>Info</PopoverTrigger><PopoverContent><PopoverTitle>Tip</PopoverTitle><PopoverDescription>Details</PopoverDescription></PopoverContent></Popover>
      <TooltipProvider><Tooltip><TooltipTrigger>Hint</TooltipTrigger><TooltipContent placement="top">Single line</TooltipContent></Tooltip></TooltipProvider>
      <Tree {...tree} />
      <Flex gap="sm"><span /><span /></Flex>
      <Grid gutter="sm"><Col span={12}>A</Col><Col span={12}>B</Col></Grid>
      <Layout><Layout.Header>H</Layout.Header><Layout.Content as="div">C</Layout.Content></Layout>
      <Masonry columns={2}><Masonry.Item>1</Masonry.Item><Masonry.Item>2</Masonry.Item></Masonry>
      <Splitter defaultSizes={[50, 50]}><Splitter.Panel>L</Splitter.Panel><Splitter.Panel>R</Splitter.Panel></Splitter>
      <Menu defaultValue="a"><Menu.Item value="a">Home</Menu.Item></Menu>
      <Blur variant="progressive" direction="bottom">Overlay</Blur>
      <DarkMode defaultValue="system" />
      <BendSlider label="Seats" min={0} max={60} defaultValue={44} unit="seats" />
      {props.debugUi ? (
        <Suspense fallback={null}>
          <LazyInspector labels={props.inspectorLabels} />
        </Suspense>
      ) : null}
      {false && <ComponentInspector labels={props.inspectorLabels} />}
    </div>
  );
}
`,
  );

  // Link workspace node_modules for peer deps (react, react-dom, @base-ui/react, cn, typescript, esbuild)
  await run('npm', ['install', '--no-audit', '--no-fund', '--offline', '--ignore-scripts'], {
    cwd: consumerDir,
  }).catch(async () => {
    // Fallback if npm offline cache does not have `cn` yet: copy tarball directly
    await run('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts'], { cwd: consumerDir });
  });

  // Test both supported CSS paths from the installed tarball. The Tailwind host never imports styles.css.
  const modules = path.join(consumerDir, 'node_modules');
  const standalone = await readFile(path.join(modules, 'open-design-ui/dist/styles.css'), 'utf8');
  assertComponentStyles(standalone, 'open-design-ui/styles.css');
  await symlink(path.join(repoRoot, 'node_modules/tailwindcss'), path.join(modules, 'tailwindcss'), 'junction');
  const hostCss = path.join(consumerDir, 'src/host.css');
  await writeFile(hostCss, `@import "tailwindcss" source(none);
@import "open-design-ui/theme.css";
@source "../node_modules/open-design-ui/dist/**/*.js";
`);
  const hostBuild = await viteBuild({
    root: consumerDir,
    configFile: false,
    logLevel: 'silent',
    plugins: [tailwindcss()],
    build: { write: false, rollupOptions: { input: hostCss } },
  });
  const asset = hostBuild.output.find((file) => file.type === 'asset' && file.fileName.endsWith('.css'));
  assert.ok(asset, 'The Tailwind v4 host did not emit CSS');
  assertComponentStyles(asset.source, 'Tailwind v4 + open-design-ui/theme.css');

  // Typecheck consumer against the packed .d.ts files (with workspace React 19 + @base-ui/react types)
  const tsc = path.join(repoRoot, 'node_modules/typescript/bin/tsc');
  await run(process.execPath, [tsc, '-p', path.join(consumerDir, 'tsconfig.json')], {
    cwd: consumerDir,
    env: { ...process.env, NODE_PATH: path.join(repoRoot, 'node_modules') },
  }).catch(async () => {
    // Symlink peer deps from workspace root so Bundler resolution finds react/@base-ui types
    for (const dep of ['react', 'react-dom', '@base-ui', '@types']) {
      await run('ln', ['-sfn', path.join(repoRoot, 'node_modules', dep), path.join(consumerDir, 'node_modules', dep)]);
    }
    await run(process.execPath, [tsc, '-p', path.join(consumerDir, 'tsconfig.json')], { cwd: consumerDir });
  });

  // Bundle consumer with esbuild to ensure every export and CSS asset resolves cleanly
  const esbuildBin = path.join(repoRoot, 'node_modules/.bin/esbuild');
  await run(esbuildBin, [
    path.join(consumerDir, 'src/App.tsx'),
    '--bundle',
    '--splitting',
    '--format=esm',
    '--jsx=automatic',
    `--outdir=${path.join(consumerDir, 'bundle')}`,
  ], { cwd: consumerDir });

  // Verify consumers using only core controls never pull optional inspector code
  await writeFile(
    path.join(consumerDir, 'src/core-only.tsx'),
    `import { Button } from 'open-design-ui';
export const CoreOnly = () => <Button type="button">Save</Button>;
`,
  );
  const coreOnlyBundlePath = path.join(consumerDir, 'core-only.bundle.js');
  await run(esbuildBin, [
    path.join(consumerDir, 'src/core-only.tsx'),
    '--bundle',
    '--format=esm',
    '--jsx=automatic',
    '--external:react',
    '--external:react-dom',
    '--external:react/jsx-runtime',
    '--external:@base-ui/react',
    '--external:@base-ui/react/*',
    '--external:cn',
    `--outfile=${coreOnlyBundlePath}`,
  ], { cwd: consumerDir });
  const coreOnlyBundle = await readFile(coreOnlyBundlePath, 'utf8');
  assert.ok(!coreOnlyBundle.includes('odui-inspector'), 'Main barrel must not pull optional inspector code');

  // Verify single-icon import tree-shakes cleanly (< 4 kB minified, no unused icons leaked)
  await writeFile(
    path.join(consumerDir, 'src/icon-only.tsx'),
    `import { RiSearchLine } from 'open-design-ui/icons';
export const Search = () => <RiSearchLine size="sm" />;
`,
  );
  const iconBundlePath = path.join(consumerDir, 'icon-only.bundle.js');
  await run(esbuildBin, [
    path.join(consumerDir, 'src/icon-only.tsx'),
    '--bundle',
    '--minify',
    '--format=esm',
    '--jsx=automatic',
    '--external:react',
    '--external:react/jsx-runtime',
    '--external:cn',
    `--outfile=${iconBundlePath}`,
  ], { cwd: consumerDir });
  const iconBundle = await readFile(iconBundlePath, 'utf8');
  const iconBundleBytes = Buffer.byteLength(iconBundle);
  assert.ok(
    iconBundleBytes < 4096,
    `Single icon bundle should tree-shake under 4 kB, got ${iconBundleBytes} bytes`,
  );
  assert.ok(iconBundle.includes('search-line'), 'Single icon bundle missing RiSearchLine payload');
  for (const unused of ['24-hours-fill', 'volume-mute-line', 'arrow-right-s-line']) {
    assert.ok(!iconBundle.includes(unused), `Tree-shaking leaked unused icon "${unused}"`);
  }

  // Verify Vite/Rollup sourcemap only embeds imported icon modules (never a monolithic 2 MB dist/icons.js)
  await writeFile(
    path.join(consumerDir, 'src/vite-icons.js'),
    `import { RiSearchLine, RiSunLine, RiMoonLine } from 'open-design-ui/icons';
export const used = [RiSearchLine, RiSunLine, RiMoonLine];
`,
  );
  const viteOutDir = path.join(consumerDir, 'vite-dist');
  await viteBuild({
    root: consumerDir,
    configFile: false,
    logLevel: 'silent',
    build: {
      outDir: viteOutDir,
      sourcemap: true,
      lib: { entry: path.join(consumerDir, 'src/vite-icons.js'), formats: ['es'], fileName: 'vite-icons' },
      rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime', 'cn', /^cn\//] },
    },
  });
  const viteMapFile = (await readdir(viteOutDir)).find((f) => f.endsWith('.map'));
  assert.ok(viteMapFile, 'Vite consumer build did not emit a sourcemap');
  const viteMap = JSON.parse(await readFile(path.join(viteOutDir, viteMapFile), 'utf8'));
  const iconSources = (viteMap.sources ?? []).filter((s) => s.includes('open-design-ui/dist/icons'));
  assert.ok(
    !iconSources.some((s) => s.endsWith('/dist/icons.js')),
    `Sourcemap must not embed monolithic dist/icons.js, got: ${iconSources.join(', ')}`,
  );
  const mapSourcesContentBytes = (viteMap.sourcesContent ?? []).reduce(
    (sum, text) => sum + Buffer.byteLength(text ?? ''),
    0,
  );
  assert.ok(
    mapSourcesContentBytes < 32 * 1024,
    `Icon sourcemap sourcesContent should stay under 32 kB, got ${mapSourcesContentBytes} bytes`,
  );

  // Also verify runtime SSR render from the packed ESM exports
  await writeFile(
    path.join(consumerDir, 'src/ssr.mjs'),
    `import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button } from 'open-design-ui/button';
import { ColorPicker } from 'open-design-ui/color-picker';
import { DatePicker } from 'open-design-ui/date-picker';
import { TimePicker } from 'open-design-ui/time-picker';
import { Input } from 'open-design-ui/input';
import { InputNumber } from 'open-design-ui/input-number';
import { Form, FormItem } from 'open-design-ui/form';
import { Mentions } from 'open-design-ui/mentions';
import { PromptInput } from 'open-design-ui/prompt-input';
import * as UI from 'open-design-ui';
import { IconButton } from 'open-design-ui/icon-button';
import { Slider, GooSlider, GooRange, GooSteps, GooLiquid } from 'open-design-ui/slider';
import { Alert } from 'open-design-ui/alert';
import { Modal } from 'open-design-ui/modal';
import { Skeleton, SkeletonBlock } from 'open-design-ui/skeleton';
import { Avatar } from 'open-design-ui/avatar';
import { Badge } from 'open-design-ui/badge';
import { Divider } from 'open-design-ui/divider';
import { Space } from 'open-design-ui/space';
import { Typography } from 'open-design-ui/typography';
import { Tabs, TabsList, TabsPanel, TabsTrigger } from 'open-design-ui/tabs';
import { Anchor } from 'open-design-ui/anchor';
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from 'open-design-ui/breadcrumb';
import { Pagination } from 'open-design-ui/pagination';
import { Dropdown, DropdownTrigger } from 'open-design-ui/dropdown';
import { ContextMenu, ContextMenuTrigger } from 'open-design-ui/context-menu';
import { Popover, PopoverTrigger } from 'open-design-ui/popover';
import { Tooltip, TooltipTrigger } from 'open-design-ui/tooltip';
import { Tree } from 'open-design-ui/tree';
import { Flex } from 'open-design-ui/flex';
import { Col, Grid } from 'open-design-ui/grid';
import { Layout } from 'open-design-ui/layout';
import { Masonry } from 'open-design-ui/masonry';
import { Splitter } from 'open-design-ui/splitter';
import { Menu } from 'open-design-ui/menu';
import { Blur } from 'open-design-ui/blur';
import { DarkMode } from 'open-design-ui/dark-mode';
import { BendSlider } from 'open-design-ui/bend-slider';
import ComponentInspector from 'open-design-ui/inspector';
import { RiVolumeMuteLine } from 'open-design-ui/icons';

for (const [name, control] of Object.entries({ PromptInput, Input, InputNumber, Form, FormItem, Mentions, Modal, Anchor, Tree })) {
  assert.equal(control, UI[name], 'Inconsistent subpath export for ' + name);
}
assert.notEqual(Input, PromptInput);
const fields = renderToStaticMarkup(
  React.createElement(Form, { size: 'mini' },
    React.createElement(FormItem, { label: 'Name', name: 'user', required: true }, React.createElement(Input)),
    React.createElement(FormItem, { label: 'Age', name: 'age' }, React.createElement(InputNumber)),
    React.createElement(FormItem, { label: 'Team', name: 'team' }, React.createElement(Mentions, { options: ['Alex'] })),
  ),
);
for (const slot of ['form', 'input', 'input-number', 'mentions']) {
  assert.ok(fields.includes('data-odui-component="' + slot + '"'));
  assert.ok(fields.includes('data-slot="' + slot + '"'));
}
assert.equal(fields.match(/data-size="mini"/g)?.length, 4, 'Form size must flow across package entry points');
assert.ok(!fields.includes('data-odui-component="prompt-input"'));
const html = renderToStaticMarkup(
  React.createElement(
    React.Fragment,
    null,
    React.createElement(Button, { type: 'button', variant: 'primary' }, 'Save'),
    React.createElement(ColorPicker, { defaultValue: '#123456' }),
    React.createElement(DatePicker, { defaultValue: '2026-12-17' }),
    React.createElement(TimePicker, { defaultValue: '16:05:17' }),
    React.createElement(PromptInput, { mode: 'compact', defaultValue: 'Design' }),
    React.createElement(IconButton, { type: 'button', 'aria-label': 'Mute', icon: React.createElement(RiVolumeMuteLine) }),
    React.createElement(Slider, { label: 'Opacity', min: 0, max: 100, value: 40, onCommit: () => {} }),
    React.createElement(GooSlider, { defaultValue: 64 }),
    React.createElement(GooRange, { defaultValue: [20, 80] }),
    React.createElement(GooSteps, { steps: ['240p', '480p', '1080p'], defaultValue: 1 }),
    React.createElement(GooLiquid, { defaultValue: 62 }),
    React.createElement(Alert, { variant: 'info', description: 'Ready' }),
    React.createElement(Modal, { title: 'Title', trigger: React.createElement('button', { type: 'button' }, 'Open dialog') }, 'Content of the modal'),
    React.createElement(Skeleton, null),
    React.createElement(Avatar, { alt: 'User', fallback: 'U' }),
    React.createElement(Badge, { count: 3 }),
    React.createElement(Divider, null),
    React.createElement(Space, { size: 'sm' }, React.createElement(Typography.Text, null, 'Hello')),
    React.createElement(
      Tabs,
      { defaultValue: 'a' },
      React.createElement(TabsList, null, React.createElement(TabsTrigger, { value: 'a' }, 'A')),
      React.createElement(TabsPanel, { value: 'a' }, 'Panel A'),
    ),
    React.createElement(Anchor, { items: [{ href: '#start', title: 'Start' }], defaultActiveHref: '#start' }),
    React.createElement(
      Breadcrumb,
      null,
      React.createElement(BreadcrumbList, null, React.createElement(BreadcrumbItem, null, React.createElement(BreadcrumbPage, null, 'Home'))),
    ),
    React.createElement(Pagination, { total: 30, defaultPage: 1 }),
    React.createElement(Dropdown, null, React.createElement(DropdownTrigger, null, 'Actions')),
    React.createElement(ContextMenu, null, React.createElement(ContextMenuTrigger, null, 'Canvas')),
    React.createElement(Popover, null, React.createElement(PopoverTrigger, null, 'Info')),
    React.createElement(Tooltip, null, React.createElement(TooltipTrigger, null, 'Hint')),
    React.createElement(Tree, {
      'aria-label': 'Folders',
      items: [{ value: 'root', label: 'Root', children: [{ value: 'child', label: 'Child' }] }],
      defaultExpandedValues: ['root'],
      defaultValue: 'child',
      showLine: true,
    }),
    React.createElement(Flex, { gap: 'sm' }, React.createElement('span', null, 'F')),
    React.createElement(Grid, { gutter: 'sm' }, React.createElement(Col, { span: 12 }, 'G')),
    React.createElement(Layout, null, React.createElement(Layout.Content, { as: 'div' }, 'L')),
    React.createElement(Masonry, { columns: 2 }, React.createElement(Masonry.Item, null, 'M')),
    React.createElement(
      Splitter,
      { defaultSizes: [50, 50] },
      React.createElement(Splitter.Panel, null, 'S1'),
      React.createElement(Splitter.Panel, null, 'S2'),
    ),
    React.createElement(Menu, { defaultValue: 'a' }, React.createElement(Menu.Item, { value: 'a' }, 'Nav')),
    React.createElement(Blur, { variant: 'backdrop' }, 'Glass'),
    React.createElement(DarkMode, { defaultValue: 'system' }),
    React.createElement(BendSlider, { label: 'Seats', min: 0, max: 60, defaultValue: 44, unit: 'seats' }),
    React.createElement(ComponentInspector),
  ),
);
assert.ok(!html.includes('odui-inspector'));
assert.ok(html.includes('data-odui-component="button"'));
assert.ok(html.includes('data-odui-component="color-picker"'));
assert.ok(html.includes('data-odui-component="date-picker"'));
assert.ok(html.includes('data-odui-component="time-picker"'));
assert.ok(html.includes('data-odui-component="prompt-input"'));
assert.ok(html.includes('data-odui-component="icon-button"'));
assert.ok(html.includes('data-odui-component="slider"'));
assert.ok(html.includes('data-odui-component="alert"'));
assert.ok(html.includes('data-odui-component="modal"'));
assert.ok(html.includes('Open dialog'));
assert.ok(!html.includes('Content of the modal'));
assert.ok(html.includes('data-odui-component="skeleton"'));
assert.ok(html.includes('data-odui-component="avatar"'));
assert.ok(html.includes('data-odui-component="badge"'));
assert.ok(html.includes('data-odui-component="divider"'));
assert.ok(html.includes('data-odui-component="space"'));
assert.ok(html.includes('data-odui-component="typography"'));
assert.ok(html.includes('data-odui-component="tabs"'));
assert.ok(html.includes('data-odui-component="anchor"'));
assert.ok(html.includes('aria-current="location"'));
assert.ok(html.includes('data-odui-component="breadcrumb"'));
assert.ok(html.includes('data-odui-component="pagination"'));
assert.ok(html.includes('data-odui-component="dropdown"'));
assert.ok(html.includes('data-odui-component="context-menu"'));
assert.ok(html.includes('data-odui-component="popover"'));
assert.ok(html.includes('data-odui-component="tooltip"'));
assert.ok(html.includes('data-odui-component="tree"'));
assert.ok(html.includes('role="tree"'));
assert.ok(html.includes('role="treeitem"'));
assert.ok(html.includes('Child'));
assert.ok(html.includes('data-odui-component="flex"'));
assert.ok(html.includes('data-odui-component="grid"'));
assert.ok(html.includes('data-odui-component="layout"'));
assert.ok(html.includes('data-odui-component="masonry"'));
assert.ok(html.includes('data-odui-component="splitter"'));
assert.ok(html.includes('data-odui-component="menu"'));
assert.ok(html.includes('data-odui-component="blur"'));
assert.ok(html.includes('data-odui-component="dark-mode"'));
assert.ok(html.includes('data-odui-component="bend-slider"'));
assert.ok(html.includes('data-odui-component="icon"'));
assert.ok(html.includes('data-odui-icon="volume-mute-line"'));
assert.ok(html.includes('width="16"'));
assert.ok(html.includes('aria-hidden="true"'));
assert.ok(html.includes('data-slot="button"'));
assert.ok(html.includes('Save'));
`,
  );
  for (const dep of ['react', 'react-dom', '@base-ui', '@types']) {
    await run('ln', ['-sfn', path.join(repoRoot, 'node_modules', dep), path.join(consumerDir, 'node_modules', dep)]);
  }
  await run(process.execPath, [path.join(consumerDir, 'src/ssr.mjs')], { cwd: consumerDir });

  // Also test peerDependencies declaration accepts React 18 & 19
  const packedManifest = JSON.parse(await readFile(path.join(consumerDir, 'node_modules/open-design-ui/package.json'), 'utf8'));
  assert.match(packedManifest.peerDependencies.react, /\^18\.0\.0.*\|\|.*\^19\.0\.0/);
  assert.equal(packedManifest.license, 'Apache-2.0');

  const cssKB = (Buffer.byteLength(distCss) / 1024).toFixed(1);
  console.log(
    `Smoke check passed: ${filename} (${filePaths.length} files, dist/styles.css ${cssKB} kB, single-icon bundle ${iconBundleBytes} B, standalone + Tailwind v4 picker and field styles, consumer tsc + bundle + SSR render OK).`,
  );
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
