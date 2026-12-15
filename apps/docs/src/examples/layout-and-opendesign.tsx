import { useEffect, useState } from 'react';
import { BendSlider } from 'open-design-ui/bend-slider';
import { Button } from 'open-design-ui/button';
import {
  DarkMode,
  resolveThemeMode,
  type ResolvedTheme,
  type ThemeMode,
} from 'open-design-ui/dark-mode';
import { Divider } from 'open-design-ui/divider';
import {
  FLEX_SPACING_STEPS,
  Flex,
  type FlexAlign,
  type FlexJustify,
  type FlexNamedGap,
  type FlexSpacingStep,
} from 'open-design-ui/flex';
import {
  Col,
  Grid,
  Row,
  V33_GRID_BREAKPOINTS,
  V33_GRID_SPEC,
  resolveResponsiveGridMetrics,
} from 'open-design-ui/grid';
import { IconButton } from 'open-design-ui/icon-button';
import {
  RiApps2Line,
  RiCompass3Line,
  RiFileTextLine,
  RiFolder3Line,
  RiHome5Line,
  RiLayoutGridLine,
  RiPaletteLine,
  RiSettings3Line,
  RiSidebarFoldLine,
  RiSidebarUnfoldLine,
} from 'open-design-ui/icons';
import { Layout } from 'open-design-ui/layout';
import { Masonry } from 'open-design-ui/masonry';
import { Slider } from 'open-design-ui/slider';
import { Space, type SpaceDirection, type SpaceStep } from 'open-design-ui/space';
import { Splitter } from 'open-design-ui/splitter';
import { Paragraph, Text, Title } from 'open-design-ui/typography';
import { withBase } from '../navigation';
import type { ComponentDocs } from './types';

/* -------------------------------------------------------------------------- */
/*                                  Divider                                   */
/* -------------------------------------------------------------------------- */

function DividerDashedToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-step-13 text-text-1 select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 cursor-pointer accent-accent"
      />
      <span>虚线</span>
    </label>
  );
}

function DividerHorizontalDemo() {
  const [dashed, setDashed] = useState(false);

  return (
    <div className="flex w-full flex-col gap-5">
      <div>
        <DividerDashedToggle checked={dashed} onChange={setDashed} />
      </div>
      <div className="flex w-full flex-col gap-4">
        <p className="m-0 text-step-14 text-text-0">内容区块一</p>
        <Divider dashed={dashed} />
        <p className="m-0 text-step-14 text-text-0">内容区块二</p>
      </div>
    </div>
  );
}

function DividerLabeledDemo() {
  const [dashed, setDashed] = useState(false);

  return (
    <div className="flex w-full flex-col gap-5">
      <div>
        <DividerDashedToggle checked={dashed} onChange={setDashed} />
      </div>
      <Divider dashed={dashed}>文字分割线</Divider>
    </div>
  );
}

function DividerVerticalDemo() {
  const [dashed, setDashed] = useState(false);

  return (
    <div className="flex flex-col items-center gap-5">
      <DividerDashedToggle checked={dashed} onChange={setDashed} />
      <div className="flex items-center justify-center gap-3 text-step-14 text-text-0">
        <span>设计</span>
        <Divider orientation="vertical" dashed={dashed} />
        <span>开发</span>
        <Divider orientation="vertical" dashed={dashed} />
        <span>交付</span>
      </div>
    </div>
  );
}

const DIVIDER_HORIZONTAL_CODE = `import { Divider } from 'open-design-ui/divider';

export function HorizontalDivider() {
  return (
    <div className="flex flex-col gap-4">
      <p>内容区块一</p>
      <Divider />
      <p>内容区块二</p>
    </div>
  );
}`;

const DIVIDER_LABELED_CODE = `import { Divider } from 'open-design-ui/divider';

export function LabeledDivider() {
  return <Divider>文字分割线</Divider>;
}`;

const DIVIDER_VERTICAL_CODE = `import { Divider } from 'open-design-ui/divider';

export function VerticalDivider() {
  return (
    <div className="flex items-center gap-3">
      <span>设计</span>
      <Divider orientation="vertical" />
      <span>开发</span>
      <Divider orientation="vertical" />
      <span>交付</span>
    </div>
  );
}`;

/* -------------------------------------------------------------------------- */
/*                                    Flex                                    */
/* -------------------------------------------------------------------------- */

const FLEX_JUSTIFY_OPTIONS: readonly { value: FlexJustify; label: string }[] = [
  { value: 'start', label: 'start' },
  { value: 'center', label: 'center' },
  { value: 'end', label: 'end' },
  { value: 'between', label: 'between' },
  { value: 'around', label: 'around' },
  { value: 'evenly', label: 'evenly' },
];

const FLEX_ALIGN_OPTIONS: readonly { value: FlexAlign; label: string }[] = [
  { value: 'start', label: 'start' },
  { value: 'center', label: 'center' },
  { value: 'end', label: 'end' },
  { value: 'baseline', label: 'baseline' },
  { value: 'stretch', label: 'stretch' },
];

const FLEX_NAMED_GAP_PRESETS: readonly {
  alias: FlexNamedGap;
  step: FlexSpacingStep;
  label: string;
}[] = [
  { alias: 'xs', step: '2', label: 'xs · 4px' },
  { alias: 'sm', step: '4', label: 'sm · 8px' },
  { alias: 'md', step: '6', label: 'md · 12px' },
  { alias: 'lg', step: '7', label: 'lg · 18px' },
  { alias: 'xl', step: '10', label: 'xl · 32px' },
];

const DEFAULT_FLEX_STEP_INDEX = FLEX_SPACING_STEPS.findIndex((item) => item.step === '6');

function FlexBasicDemo() {
  const [vertical, setVertical] = useState(false);

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex align="center" gap="xs">
        <Button
          type="button"
          size="xs"
          variant={!vertical ? 'primary' : 'secondary'}
          onClick={() => setVertical(false)}
        >
          水平 horizontal
        </Button>
        <Button
          type="button"
          size="xs"
          variant={vertical ? 'primary' : 'secondary'}
          onClick={() => setVertical(true)}
        >
          垂直 vertical
        </Button>
      </Flex>

      <Flex
        vertical={vertical}
        gap="sm"
        className="w-full rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-3"
      >
        {[1, 2, 3, 4].map((index) => (
          <div
            key={index}
            className={`grid min-h-12 flex-1 place-items-center rounded-md border border-(--od-border-subtle) text-step-13 font-medium text-text-0 ${
              index % 2 === 1 ? 'bg-surface' : 'bg-hover'
            }`}
          >
            区块 {index}
          </div>
        ))}
      </Flex>
    </Flex>
  );
}

function FlexAlignDemo() {
  const [justify, setJustify] = useState<FlexJustify>('start');
  const [align, setAlign] = useState<FlexAlign>('center');

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex vertical gap="xs">
        <Flex align="center" wrap gap="xs">
          <Text size="xs" tone="secondary" className="w-14 shrink-0 font-mono">
            justify
          </Text>
          {FLEX_JUSTIFY_OPTIONS.map((option) => (
            <Button
              key={option.value}
              type="button"
              size="xs"
              variant={justify === option.value ? 'primary' : 'secondary'}
              onClick={() => setJustify(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </Flex>

        <Flex align="center" wrap gap="xs">
          <Text size="xs" tone="secondary" className="w-14 shrink-0 font-mono">
            align
          </Text>
          {FLEX_ALIGN_OPTIONS.map((option) => (
            <Button
              key={option.value}
              type="button"
              size="xs"
              variant={align === option.value ? 'primary' : 'secondary'}
              onClick={() => setAlign(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </Flex>
      </Flex>

      <Flex
        justify={justify}
        align={align}
        gap="sm"
        className="min-h-36 w-full rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-3"
      >
        <div className="grid min-h-9 min-w-16 place-items-center rounded-md border border-(--od-border-subtle) bg-surface px-3 text-step-12 font-medium text-text-0">
          卡片 1
        </div>
        <div className="grid min-h-16 min-w-16 place-items-center rounded-md border border-(--od-border-subtle) bg-hover px-3 text-step-14 font-medium text-text-0">
          卡片 2
        </div>
        <div className="grid min-h-11 min-w-16 place-items-center rounded-md border border-(--od-border-subtle) bg-surface px-3 text-step-12 font-medium text-text-0">
          卡片 3
        </div>
        <div className="grid min-h-14 min-w-16 place-items-center rounded-md border border-(--od-border-subtle) bg-hover px-3 text-step-13 font-medium text-text-0">
          卡片 4
        </div>
      </Flex>
    </Flex>
  );
}

function FlexGapDemo() {
  const [stepIndex, setStepIndex] = useState<number>(DEFAULT_FLEX_STEP_INDEX);
  const activeStep = FLEX_SPACING_STEPS[stepIndex] ?? FLEX_SPACING_STEPS[DEFAULT_FLEX_STEP_INDEX];

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex wrap align="center" gap="xs">
        {FLEX_NAMED_GAP_PRESETS.map((preset) => {
          const targetIndex = FLEX_SPACING_STEPS.findIndex((item) => item.step === preset.step);
          const isActive = stepIndex === targetIndex;
          return (
            <Button
              key={preset.alias}
              type="button"
              size="xs"
              variant={isActive ? 'primary' : 'secondary'}
              onClick={() => setStepIndex(targetIndex)}
            >
              {preset.label}
            </Button>
          );
        })}
      </Flex>

      <Flex align="center" gap="md" className="w-full">
        <Text size="xs" tone="secondary" className="shrink-0 font-mono">
          {activeStep.token}
        </Text>
        <div className="min-w-0 flex-1">
          <Slider
            label="弹性布局间距阶梯"
            min={0}
            max={FLEX_SPACING_STEPS.length - 1}
            step={1}
            value={stepIndex}
            onPreview={setStepIndex}
            onCommit={setStepIndex}
          />
        </div>
        <Text size="xs" strong className="w-16 shrink-0 text-right font-mono tabular-nums">
          档位 {activeStep.step} · {activeStep.px}px
        </Text>
      </Flex>

      <Flex
        wrap
        gap={activeStep.step}
        className="w-full rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-4"
      >
        <Button type="button" size="sm" variant="primary">
          主要操作
        </Button>
        <Button type="button" size="sm" variant="secondary">
          次要操作
        </Button>
        <Button type="button" size="sm" variant="outline">
          描边按钮
        </Button>
        <Button type="button" size="sm" variant="ghost">
          幽灵按钮
        </Button>
      </Flex>
    </Flex>
  );
}

const WRAP_ITEMS = [
  '按钮 Button',
  '分割线 Divider',
  '弹性布局 Flex',
  '栅格 Grid',
  '布局 Layout',
  '瀑布流 Masonry',
  '间距 Space',
  '分隔面板 Splitter',
  '深色模式 DarkMode',
  '弹性滑块 BendSlider',
] as const;

function FlexWrapDemo() {
  const [wrap, setWrap] = useState(true);

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex align="center" justify="between" wrap gap="sm">
        <Flex gap="xs">
          <Button
            type="button"
            size="xs"
            variant={wrap ? 'primary' : 'secondary'}
            onClick={() => setWrap(true)}
          >
            自动换行 wrap
          </Button>
          <Button
            type="button"
            size="xs"
            variant={!wrap ? 'primary' : 'secondary'}
            onClick={() => setWrap(false)}
          >
            单行 nowrap
          </Button>
        </Flex>
        <Text size="xs" tone="muted">
          {wrap ? '超出宽度自动折行' : '超出宽度保持单行滚动'}
        </Text>
      </Flex>

      <div className="w-full overflow-x-auto rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-4">
        <Flex wrap={wrap} gap={['sm', 'sm']}>
          {WRAP_ITEMS.map((label) => (
            <Button key={label} type="button" size="sm" variant="secondary" className="shrink-0">
              {label}
            </Button>
          ))}
        </Flex>
      </div>
    </Flex>
  );
}

function FlexCompositionDemo() {
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <Flex
      wrap
      gap="lg"
      align="stretch"
      className="w-full overflow-hidden rounded-xl border border-(--od-border-subtle) bg-card p-3"
    >
      <img
        src={withBase('/assets/example-images/0586-4d31c24798ef-thumb.webp')}
        alt="Open Design 视觉规范示例图"
        width={640}
        height={427}
        className="h-44 w-full shrink-0 rounded-lg object-cover sm:w-56"
      />
      <Flex vertical justify="between" gap="md" flex={1} className="min-w-52 py-1">
        <Flex vertical gap="xs">
          <Text size="xs" tone="muted" className="font-mono">
            OPEN DESIGN SYSTEM · V33
          </Text>
          <Title level={4}>用统一的布局语法组织图文界面</Title>
          <Paragraph spacing="body" tone="secondary">
            外层横向 Flex 负责图文并排，内层纵向 Flex 搭配 justify=&quot;between&quot;
            将标题摘要与底部操作稳定锚定在卡片两端。
          </Paragraph>
        </Flex>

        <Flex justify="between" align="center" wrap gap="sm">
          <Text size="xs" tone="muted">
            间距 Token：gap=&quot;lg&quot; · 18px
          </Text>
          <Flex gap="xs">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setBookmarked((prev) => !prev)}
            >
              {bookmarked ? '已收藏' : '收藏'}
            </Button>
            <Button type="button" size="sm" variant="primary">
              开始使用
            </Button>
          </Flex>
        </Flex>
      </Flex>
    </Flex>
  );
}

const FLEX_BASIC_CODE = `import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Flex } from 'open-design-ui/flex';

export function BasicFlex() {
  const [vertical, setVertical] = useState(false);

  return (
    <Flex vertical gap="md">
      <Flex gap="xs">
        <Button size="xs" variant={!vertical ? 'primary' : 'secondary'} onClick={() => setVertical(false)}>
          水平
        </Button>
        <Button size="xs" variant={vertical ? 'primary' : 'secondary'} onClick={() => setVertical(true)}>
          垂直
        </Button>
      </Flex>
      <Flex vertical={vertical} gap="sm">
        <div className="flex-1 rounded-md bg-surface p-3 text-center">区块 1</div>
        <div className="flex-1 rounded-md bg-hover p-3 text-center">区块 2</div>
        <div className="flex-1 rounded-md bg-surface p-3 text-center">区块 3</div>
        <div className="flex-1 rounded-md bg-hover p-3 text-center">区块 4</div>
      </Flex>
    </Flex>
  );
}`;

const FLEX_ALIGN_CODE = `import { Flex } from 'open-design-ui/flex';

export function AlignedFlex() {
  return (
    <Flex justify="between" align="center" gap="sm" className="min-h-32 rounded-lg border p-3">
      <div className="rounded-md bg-surface px-3 py-2">卡片 1</div>
      <div className="rounded-md bg-hover px-3 py-5">卡片 2</div>
      <div className="rounded-md bg-surface px-3 py-3">卡片 3</div>
    </Flex>
  );
}`;

const FLEX_GAP_CODE = `import { Button } from 'open-design-ui/button';
import { Flex } from 'open-design-ui/flex';

export function GapScaleFlex() {
  return (
    <Flex vertical gap="md">
      {/* 语义间距别名：xs / sm / md / lg / xl */}
      <Flex gap="sm">
        <Button size="sm" variant="primary">主要操作</Button>
        <Button size="sm" variant="secondary">次要操作</Button>
      </Flex>
      {/* OpenDesign 11 档间距刻度："1" (2px) 至 "11" (40px) */}
      <Flex gap="7">
        <Button size="sm" variant="outline">18px 间距</Button>
        <Button size="sm" variant="ghost">幽灵按钮</Button>
      </Flex>
    </Flex>
  );
}`;

const FLEX_WRAP_CODE = `import { Button } from 'open-design-ui/button';
import { Flex } from 'open-design-ui/flex';

export function WrapFlex() {
  return (
    <Flex wrap gap={['sm', 'sm']}>
      <Button size="sm" variant="secondary">按钮 Button</Button>
      <Button size="sm" variant="secondary">分割线 Divider</Button>
      <Button size="sm" variant="secondary">弹性布局 Flex</Button>
      <Button size="sm" variant="secondary">栅格 Grid</Button>
      <Button size="sm" variant="secondary">布局 Layout</Button>
    </Flex>
  );
}`;

const FLEX_COMPOSITION_CODE = `import { Button } from 'open-design-ui/button';
import { Flex } from 'open-design-ui/flex';
import { Paragraph, Text, Title } from 'open-design-ui/typography';

export function MediaCardFlex() {
  return (
    <Flex wrap gap="lg" align="stretch" className="rounded-xl border bg-card p-3">
      <img
        src="/assets/example-images/0586-4d31c24798ef-thumb.webp"
        alt="示例图"
        className="h-44 w-56 rounded-lg object-cover"
      />
      <Flex vertical justify="between" gap="md" flex={1}>
        <Flex vertical gap="xs">
          <Title level={4}>用统一的布局语法组织图文界面</Title>
          <Paragraph tone="secondary">
            外层横向排布图文，内层纵向撑满高度并将操作按钮固定在底部。
          </Paragraph>
        </Flex>
        <Flex justify="between" align="center">
          <Text size="xs" tone="muted">gap="lg" · 18px</Text>
          <Button size="sm" variant="primary">开始使用</Button>
        </Flex>
      </Flex>
    </Flex>
  );
}`;

/* -------------------------------------------------------------------------- */
/*                                    Grid                                    */
/* -------------------------------------------------------------------------- */

function spanWidthPx(span: number): number {
  return span * V33_GRID_SPEC.columnWidth + (span - 1) * V33_GRID_SPEC.gutter;
}

function Grid24ColumnsDemo() {
  return (
    <Flex vertical gap="md" className="w-full">
      <Flex
        justify="between"
        align="center"
        wrap
        gap="xs"
        className="rounded-md border border-(--od-border-subtle) bg-(--od-shell) px-3 py-2"
      >
        <Text size="xs" strong>
          1920px 基准 · {V33_GRID_SPEC.columns} 列栅格
        </Text>
        <Text size="xs" tone="muted" className="font-mono tabular-nums">
          列宽 {V33_GRID_SPEC.columnWidth}px · 槽宽 {V33_GRID_SPEC.gutter}px · 左右边距{' '}
          {V33_GRID_SPEC.margin}px
        </Text>
      </Flex>

      <Grid gutter="sm">
        <Grid.Col span={12}>
          <div className="rounded-sm bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 text-text-0 tabular-nums">
            12 列 · {spanWidthPx(12)}px
          </div>
        </Grid.Col>
        <Grid.Col span={12}>
          <div className="rounded-sm bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 text-text-0 tabular-nums">
            12 列 · {spanWidthPx(12)}px
          </div>
        </Grid.Col>
      </Grid>

      <Grid gutter="sm">
        {[1, 2, 3].map((i) => (
          <Grid.Col key={i} span={8}>
            <div className="rounded-sm bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 text-text-0 tabular-nums">
              8 列 · {spanWidthPx(8)}px
            </div>
          </Grid.Col>
        ))}
      </Grid>

      <Grid gutter="sm">
        {[1, 2, 3, 4].map((i) => (
          <Grid.Col key={i} span={6}>
            <div className="rounded-sm bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 text-text-0 tabular-nums">
              6 列 · {spanWidthPx(6)}px
            </div>
          </Grid.Col>
        ))}
      </Grid>
    </Flex>
  );
}

function GridSpanWrapDemo() {
  const [lastSpan, setLastSpan] = useState<number>(10);
  const wraps = 8 + 8 + lastSpan > V33_GRID_SPEC.columns;

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex align="center" wrap gap="md" className="w-full">
        <Text size="xs" strong className="shrink-0">
          最后一项跨列
        </Text>
        <div className="min-w-36 flex-1">
          <Slider
            label="最后一项跨列数"
            min={1}
            max={24}
            step={1}
            value={lastSpan}
            onPreview={setLastSpan}
            onCommit={setLastSpan}
          />
        </div>
        <Text size="xs" className="shrink-0 font-mono text-text-0 tabular-nums">
          {lastSpan} 列 · {spanWidthPx(lastSpan)}px · {wraps ? '超出 24 列已换行' : '同排容纳'}
        </Text>
      </Flex>

      <Row gutter="sm">
        <Col span={8}>
          <div className="rounded-sm bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 text-text-0 tabular-nums">
            8 列 · {spanWidthPx(8)}px
          </div>
        </Col>
        <Col span={8}>
          <div className="rounded-sm bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 text-text-0 tabular-nums">
            8 列 · {spanWidthPx(8)}px
          </div>
        </Col>
        <Col span={lastSpan}>
          <div className="rounded-sm border border-(--od-grid-annotation) bg-(--od-grid-column-fill) px-2 py-2.5 text-center font-mono text-step-12 font-medium text-text-0 tabular-nums">
            {lastSpan} 列 · {spanWidthPx(lastSpan)}px
          </div>
        </Col>
      </Row>
    </Flex>
  );
}

function GridBreakpointsDemo() {
  const [viewportWidth, setViewportWidth] = useState<number>(1024);
  const metrics = resolveResponsiveGridMetrics(viewportWidth);

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex align="center" wrap gap="md" className="w-full">
        <Text size="xs" strong className="shrink-0">
          模拟视口宽度
        </Text>
        <div className="min-w-36 flex-1">
          <Slider
            label="模拟视口宽度"
            min={320}
            max={1920}
            step={1}
            value={viewportWidth}
            onPreview={setViewportWidth}
            onCommit={setViewportWidth}
          />
        </div>
        <Text size="xs" strong className="shrink-0 font-mono tabular-nums">
          {viewportWidth}px（{metrics.breakpoint.label}）
        </Text>
      </Flex>

      <Flex wrap gap="xs">
        {V33_GRID_BREAKPOINTS.map((bp) => {
          const active = bp.id === metrics.breakpoint.id;
          return (
            <Button
              key={bp.id}
              type="button"
              size="xs"
              variant={active ? 'primary' : 'outline'}
              onClick={() => setViewportWidth(bp.minWidth)}
            >
              {bp.label} ≥{bp.minWidth}
            </Button>
          );
        })}
      </Flex>

      <div className="overflow-hidden rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-3">
        <div
          className="mx-auto grid h-16 transition-[width] duration-hover ease-standard"
          style={{
            width: `${Math.max(18, (viewportWidth / V33_GRID_SPEC.width) * 100)}%`,
            gridTemplateColumns: `minmax(0,${metrics.margin}fr) minmax(0,${metrics.columnWidth}fr) ${
              metrics.gaps > 0
                ? `repeat(${metrics.gaps}, minmax(0,${metrics.gutter}fr) minmax(0,${metrics.columnWidth}fr)) `
                : ''
            }minmax(0,${metrics.margin}fr)`,
          }}
        >
          <span className="rounded-l-xs bg-(--od-grid-annotation)" style={{ gridColumn: 1 }} />
          {Array.from({ length: metrics.columns }, (_, i) => (
            <span
              key={i}
              className="bg-(--od-grid-column-fill)"
              style={{ gridColumn: 2 * i + 2 }}
            />
          ))}
          <span className="rounded-r-xs bg-(--od-grid-annotation)" style={{ gridColumn: -2 }} />
        </div>
      </div>

      <dl className="m-0 grid grid-cols-2 gap-3 rounded-md border border-(--od-border-subtle) bg-surface px-3 py-2.5 text-step-12 sm:grid-cols-4">
        <div className="flex flex-col gap-0.5">
          <dt className="text-step-11 text-text-muted">当前列数</dt>
          <dd className="m-0 font-mono font-medium text-text-0 tabular-nums">
            {metrics.columns} 列
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-step-11 text-text-muted">固定列宽</dt>
          <dd className="m-0 font-mono font-medium text-text-0 tabular-nums">
            {metrics.columnWidth}px
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-step-11 text-text-muted">列间槽宽</dt>
          <dd className="m-0 font-mono font-medium text-text-0 tabular-nums">
            {metrics.gaps} × {metrics.gutter}px
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-step-11 text-text-muted">流式左右边距</dt>
          <dd className="m-0 font-mono font-medium text-text-0 tabular-nums">
            {metrics.margin} / {metrics.margin}px
          </dd>
        </div>
      </dl>
    </Flex>
  );
}

const GRID_24_CODE = `import { Grid } from 'open-design-ui/grid';

export function TwentyFourColumnGrid() {
  return (
    <div className="flex flex-col gap-3">
      <Grid gutter="sm">
        <Grid.Col span={12}>12 列 · 920px</Grid.Col>
        <Grid.Col span={12}>12 列 · 920px</Grid.Col>
      </Grid>
      <Grid gutter="sm">
        <Grid.Col span={8}>8 列 · 608px</Grid.Col>
        <Grid.Col span={8}>8 列 · 608px</Grid.Col>
        <Grid.Col span={8}>8 列 · 608px</Grid.Col>
      </Grid>
      <Grid gutter="sm">
        <Grid.Col span={6}>6 列 · 452px</Grid.Col>
        <Grid.Col span={6}>6 列 · 452px</Grid.Col>
        <Grid.Col span={6}>6 列 · 452px</Grid.Col>
        <Grid.Col span={6}>6 列 · 452px</Grid.Col>
      </Grid>
    </div>
  );
}`;

const GRID_SPAN_WRAP_CODE = `import { useState } from 'react';
import { Col, Row } from 'open-design-ui/grid';
import { Slider } from 'open-design-ui/slider';

export function SpanWrapGrid() {
  const [lastSpan, setLastSpan] = useState(10);

  return (
    <div className="flex flex-col gap-4">
      <Slider label="最后一项跨列" min={1} max={24} value={lastSpan} onPreview={setLastSpan} onCommit={setLastSpan} />
      <Row gutter="sm">
        <Col span={8}>8 列</Col>
        <Col span={8}>8 列</Col>
        <Col span={lastSpan}>{lastSpan} 列</Col>
      </Row>
    </div>
  );
}`;

const GRID_BREAKPOINTS_CODE = `import { Col, Grid, resolveResponsiveGridMetrics } from 'open-design-ui/grid';

export function FluidBreakpointGrid() {
  // 按 62px 固定列宽、16px 槽宽与 ≥32px 流式左右边距计算当前断点指标
  const metrics = resolveResponsiveGridMetrics(1024);

  return (
    <Grid fluidMargin gutter={16}>
      <Col span={metrics.columns}>
        {metrics.breakpoint.label} · {metrics.columns} 列 · 边距 {metrics.margin}px
      </Col>
    </Grid>
  );
}`;

/* -------------------------------------------------------------------------- */
/*                                   Layout                                   */
/* -------------------------------------------------------------------------- */

function LayoutBasicDemo() {
  return (
    <Layout className="min-h-60 w-full overflow-hidden rounded-lg border border-border">
      <Layout.Header className="justify-between">
        <Text strong>页头 Header</Text>
        <Text size="xs" tone="muted">
          Open Design 工作台
        </Text>
      </Layout.Header>
      <Layout>
        <Layout.Sider width={156}>
          <Flex vertical gap="xs">
            <Text size="xs" tone="muted">
              侧边栏 Sider
            </Text>
            <Flex align="center" gap="xs" className="rounded-sm bg-hover px-2 py-1.5 text-step-12 text-text-0">
              <RiHome5Line size={14} />
              <span>概览</span>
            </Flex>
            <Flex align="center" gap="xs" className="rounded-sm px-2 py-1.5 text-step-12 text-text-2">
              <RiLayoutGridLine size={14} />
              <span>画布项目</span>
            </Flex>
            <Flex align="center" gap="xs" className="rounded-sm px-2 py-1.5 text-step-12 text-text-2">
              <RiSettings3Line size={14} />
              <span>工作区设置</span>
            </Flex>
          </Flex>
        </Layout.Sider>
        <Layout.Content as="div" className="flex flex-col items-center justify-center gap-1">
          <Text strong>主内容区 Content</Text>
          <Text size="xs" tone="muted">
            嵌套在独立展示区时建议设置 as=&quot;div&quot; 避免重复 main 地标
          </Text>
        </Layout.Content>
      </Layout>
      <Layout.Footer className="justify-between">
        <span>页脚 Footer</span>
        <span className="font-mono text-step-11 text-text-muted">Open Design UI</span>
      </Layout.Footer>
    </Layout>
  );
}

const SIDER_NAV_ITEMS = [
  { id: 'overview', label: '工作台', Icon: RiHome5Line },
  { id: 'assets', label: '素材库', Icon: RiLayoutGridLine },
  { id: 'components', label: '组件规范', Icon: RiApps2Line },
  { id: 'settings', label: '系统设置', Icon: RiSettings3Line },
] as const;

function LayoutBuiltinTriggerDemo() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout className="min-h-60 w-full overflow-hidden rounded-lg border border-border">
      <Layout.Sider
        width={176}
        collapsedWidth={60}
        collapsible
        onCollapse={setCollapsed}
        collapseLabel="收起侧边栏"
        expandLabel="展开侧边栏"
      >
        <Flex vertical gap="xs" className="w-full">
          {SIDER_NAV_ITEMS.map(({ id, label, Icon }, index) => (
            <Flex
              key={id}
              align="center"
              justify={collapsed ? 'center' : 'start'}
              gap="xs"
              className={`rounded-sm px-2 py-1.5 text-step-12 ${
                index === 0 ? 'bg-hover font-medium text-text-0' : 'text-text-2'
              }`}
            >
              <Icon size={16} className="shrink-0" />
              {!collapsed ? <span className="truncate">{label}</span> : null}
            </Flex>
          ))}
        </Flex>
      </Layout.Sider>
      <Layout>
        <Layout.Header className="justify-between">
          <Text strong>内置折叠按钮</Text>
          <Text size="xs" tone="muted" className="font-mono tabular-nums">
            {collapsed ? '已收起 · 60px' : '已展开 · 176px'}
          </Text>
        </Layout.Header>
        <Layout.Content as="div" className="flex flex-col items-center justify-center gap-1">
          <Text size="sm" tone="secondary">
            点击左下角圆形折叠按钮切换侧栏宽度
          </Text>
        </Layout.Content>
      </Layout>
    </Layout>
  );
}

function LayoutCustomTriggerDemo() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout className="min-h-56 w-full overflow-hidden rounded-lg border border-border">
      <Layout.Sider
        width={176}
        collapsedWidth={56}
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        trigger={null}
      >
        <Flex vertical gap="xs" className="w-full">
          {SIDER_NAV_ITEMS.map(({ id, label, Icon }, index) => (
            <Flex
              key={id}
              align="center"
              justify={collapsed ? 'center' : 'start'}
              gap="xs"
              className={`rounded-sm px-2 py-1.5 text-step-12 ${
                index === 1 ? 'bg-hover font-medium text-text-0' : 'text-text-2'
              }`}
            >
              <Icon size={16} className="shrink-0" />
              {!collapsed ? <span className="truncate">{label}</span> : null}
            </Flex>
          ))}
        </Flex>
      </Layout.Sider>
      <Layout>
        <Layout.Header className="justify-between gap-2">
          <Flex align="center" gap="xs">
            <IconButton
              type="button"
              size="sm"
              variant="ghost"
              aria-label={collapsed ? '展开侧边栏' : '收起侧边栏'}
              aria-expanded={!collapsed}
              icon={collapsed ? <RiSidebarUnfoldLine /> : <RiSidebarFoldLine />}
              onClick={() => setCollapsed((prev) => !prev)}
            />
            <Text strong>自定义折叠触发器</Text>
          </Flex>
          <Button
            type="button"
            size="xs"
            variant="secondary"
            onClick={() => setCollapsed((prev) => !prev)}
          >
            {collapsed ? '展开侧栏' : '收起侧栏'}
          </Button>
        </Layout.Header>
        <Layout.Content as="div" className="flex flex-col items-center justify-center gap-1">
          <Text size="sm" tone="secondary">
            通过 {'trigger={null}'} 隐藏底部内置图标，改由页头按钮受控切换
          </Text>
        </Layout.Content>
      </Layout>
    </Layout>
  );
}

function LayoutResizableDualDemo() {
  const [primaryWidth, setPrimaryWidth] = useState(68);
  const [secondaryWidth, setSecondaryWidth] = useState(172);
  const [secondaryCollapsed, setSecondaryCollapsed] = useState(false);

  return (
    <Flex vertical gap="sm" className="w-full">
      <Flex justify="between" align="center" wrap gap="sm">
        <Text size="xs" tone="secondary" className="font-mono tabular-nums">
          主侧栏 {primaryWidth}px · 二级侧栏{' '}
          {secondaryCollapsed
            ? `已折叠（记忆宽度 ${secondaryWidth}px）`
            : `${secondaryWidth}px`}
        </Text>
        <Button
          type="button"
          size="xs"
          variant="secondary"
          onClick={() => setSecondaryCollapsed((prev) => !prev)}
        >
          {secondaryCollapsed ? `恢复二级侧栏 (${secondaryWidth}px)` : '折叠二级侧栏'}
        </Button>
      </Flex>

      <Layout className="min-h-56 w-full overflow-hidden rounded-lg border border-border">
        <Layout.Sider
          resizable
          width={primaryWidth}
          minWidth={56}
          maxWidth={136}
          onWidthChange={setPrimaryWidth}
          resizeLabel="调节主侧栏宽度"
          className="bg-(--od-shell)"
        >
          <Flex vertical align="center" justify="between" className="h-full gap-3">
            <Flex vertical align="center" gap="xs">
              {secondaryCollapsed ? (
                <IconButton
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label="展开二级侧栏"
                  icon={<RiSidebarUnfoldLine />}
                  onClick={() => setSecondaryCollapsed(false)}
                />
              ) : (
                <IconButton
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label="探索"
                  icon={<RiCompass3Line />}
                />
              )}
              <IconButton
                type="button"
                size="sm"
                variant="ghost"
                aria-label="项目目录"
                icon={<RiFolder3Line />}
              />
              <IconButton
                type="button"
                size="sm"
                variant="ghost"
                aria-label="设计变量"
                icon={<RiPaletteLine />}
              />
            </Flex>
            <Text size="xs" tone="muted" className="font-mono tabular-nums">
              {primaryWidth}px
            </Text>
          </Flex>
        </Layout.Sider>

        <Layout.Sider
          collapsible
          resizable
          collapsed={secondaryCollapsed}
          onCollapse={setSecondaryCollapsed}
          collapsedWidth={0}
          trigger={null}
          width={secondaryWidth}
          minWidth={112}
          maxWidth={240}
          onWidthChange={setSecondaryWidth}
          resizeLabel="调节二级侧栏宽度"
        >
          <Flex vertical gap="xs">
            <Text size="xs" strong>
              资源浏览器
            </Text>
            <Flex align="center" gap="xs" className="rounded-sm bg-hover px-2 py-1 text-step-12 text-text-0">
              <RiFileTextLine size={14} className="shrink-0" />
              <span className="truncate">tokens.json</span>
            </Flex>
            <Flex align="center" gap="xs" className="rounded-sm px-2 py-1 text-step-12 text-text-2">
              <RiFileTextLine size={14} className="shrink-0" />
              <span className="truncate">layout.tsx</span>
            </Flex>
            <Text size="xs" tone="muted" className="pt-1 leading-normal">
              悬停右侧边缘显露双细线，向左拖过最小阈值自动折叠，展开后恢复上次宽度。
            </Text>
          </Flex>
        </Layout.Sider>

        <Layout.Content as="div" className="flex flex-col items-center justify-center gap-1.5 text-center">
          <Text strong>主画布区域</Text>
          <Text size="xs" tone="muted">
            焦点停在分隔条时支持 ← / → 键 16px 微调（按住 Shift 为 32px）
          </Text>
        </Layout.Content>
      </Layout>
    </Flex>
  );
}

const LAYOUT_BASIC_CODE = `import { Layout } from 'open-design-ui/layout';

export function BasicShell() {
  return (
    <Layout className="min-h-60 overflow-hidden rounded-lg border border-border">
      <Layout.Header>页头 Header</Layout.Header>
      <Layout>
        <Layout.Sider width={160}>侧边栏 Sider</Layout.Sider>
        <Layout.Content as="div">主内容区 Content</Layout.Content>
      </Layout>
      <Layout.Footer>页脚 Footer</Layout.Footer>
    </Layout>
  );
}`;

const LAYOUT_BUILTIN_TRIGGER_CODE = `import { Layout } from 'open-design-ui/layout';

export function CollapsibleSiderLayout() {
  return (
    <Layout className="min-h-60 overflow-hidden rounded-lg border border-border">
      <Layout.Sider width={176} collapsedWidth={60} collapsible>
        侧栏导航
      </Layout.Sider>
      <Layout>
        <Layout.Header>内置折叠按钮</Layout.Header>
        <Layout.Content as="div">主内容区</Layout.Content>
      </Layout>
    </Layout>
  );
}`;

const LAYOUT_CUSTOM_TRIGGER_CODE = `import { useState } from 'react';
import { IconButton } from 'open-design-ui/icon-button';
import { RiSidebarFoldLine, RiSidebarUnfoldLine } from 'open-design-ui/icons';
import { Layout } from 'open-design-ui/layout';

export function CustomTriggerLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout className="min-h-56 overflow-hidden rounded-lg border border-border">
      <Layout.Sider
        width={176}
        collapsedWidth={56}
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        trigger={null}
      >
        侧栏导航
      </Layout.Sider>
      <Layout>
        <Layout.Header>
          <IconButton
            size="sm"
            variant="ghost"
            aria-label={collapsed ? '展开侧栏' : '收起侧栏'}
            icon={collapsed ? <RiSidebarUnfoldLine /> : <RiSidebarFoldLine />}
            onClick={() => setCollapsed((v) => !v)}
          />
        </Layout.Header>
        <Layout.Content as="div">主内容区</Layout.Content>
      </Layout>
    </Layout>
  );
}`;

const LAYOUT_RESIZABLE_DUAL_CODE = `import { useState } from 'react';
import { Layout } from 'open-design-ui/layout';

export function DualResizableLayout() {
  const [primaryWidth, setPrimaryWidth] = useState(68);
  const [secondaryWidth, setSecondaryWidth] = useState(172);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout className="min-h-56 overflow-hidden rounded-lg border border-border">
      <Layout.Sider
        resizable
        width={primaryWidth}
        minWidth={56}
        maxWidth={136}
        onWidthChange={setPrimaryWidth}
      >
        主导航栏
      </Layout.Sider>
      <Layout.Sider
        collapsible
        resizable
        collapsed={collapsed}
        onCollapse={setCollapsed}
        collapsedWidth={0}
        trigger={null}
        width={secondaryWidth}
        minWidth={112}
        maxWidth={240}
        onWidthChange={setSecondaryWidth}
      >
        资源浏览器
      </Layout.Sider>
      <Layout.Content as="div">主画布区域</Layout.Content>
    </Layout>
  );
}`;

/* -------------------------------------------------------------------------- */
/*                                  Masonry                                   */
/* -------------------------------------------------------------------------- */

interface MasonryPhotoItem {
  id: string;
  src: string;
  title: string;
  ratio: string;
  width: number;
  height: number;
  estimatedHeight: number;
}

const MASONRY_PHOTOS: readonly MasonryPhotoItem[] = [
  {
    id: '0576',
    src: '/assets/example-images/0576-f5d7dcf656e8-thumb.webp',
    title: '晨光建筑轮廓',
    ratio: '16:9',
    width: 640,
    height: 359,
    estimatedHeight: 150,
  },
  {
    id: '0484',
    src: '/assets/example-images/0484-b161b1c71b71-thumb.webp',
    title: '几何光影立面',
    ratio: '2:3',
    width: 427,
    height: 640,
    estimatedHeight: 310,
  },
  {
    id: '0586',
    src: '/assets/example-images/0586-4d31c24798ef-thumb.webp',
    title: '自然肌理特写',
    ratio: '3:2',
    width: 640,
    height: 427,
    estimatedHeight: 175,
  },
  {
    id: '0185',
    src: '/assets/example-images/0185-4848c9dd58b2-thumb.webp',
    title: '空间材质构图',
    ratio: '4:5',
    width: 529,
    height: 640,
    estimatedHeight: 260,
  },
  {
    id: '0487',
    src: '/assets/example-images/0487-4c88de36aa14-thumb.webp',
    title: '超宽幅地平线',
    ratio: '21:9',
    width: 640,
    height: 274,
    estimatedHeight: 120,
  },
  {
    id: '0418',
    src: '/assets/example-images/0418-5bb6c1a21a87-thumb.webp',
    title: '静物色彩实验',
    ratio: '6:5',
    width: 640,
    height: 538,
    estimatedHeight: 210,
  },
  {
    id: '0578',
    src: '/assets/example-images/0578-cbbd1cd91ef2-thumb.webp',
    title: '极简室内留白',
    ratio: '16:9',
    width: 640,
    height: 359,
    estimatedHeight: 150,
  },
  {
    id: '0581',
    src: '/assets/example-images/0581-df64a14e597c-thumb.webp',
    title: '竖幅层次研究',
    ratio: '2:3',
    width: 427,
    height: 640,
    estimatedHeight: 310,
  },
];

function MasonryPhotosDemo() {
  const [columns, setColumns] = useState<number>(3);
  const [items, setItems] = useState(MASONRY_PHOTOS);

  const addCard = () => {
    setItems((prev) => {
      const template = MASONRY_PHOTOS[prev.length % MASONRY_PHOTOS.length];
      return [
        ...prev,
        {
          ...template,
          id: `${template.id}-${prev.length + 1}`,
          title: `设计灵感 ${prev.length + 1}`,
        },
      ];
    });
  };

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex align="center" wrap gap="md">
        <div className="flex items-center gap-3 text-step-13 text-text-1">
          <span>列数</span>
          <Slider
            label="瀑布流列数"
            min={2}
            max={6}
            step={1}
            value={columns}
            onPreview={setColumns}
            onCommit={setColumns}
            className="w-32"
          />
          <output className="min-w-5 font-mono text-step-12 text-text-0 tabular-nums">
            {columns}
          </output>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={addCard}>
          添加卡片
        </Button>
      </Flex>

      <Masonry columns={columns} gap="sm">
        {items.map((photo) => (
          <Masonry.Item
            key={photo.id}
            estimatedHeight={photo.estimatedHeight}
            className="overflow-hidden rounded-lg border border-(--od-border-subtle) bg-card"
          >
            <img
              src={withBase(photo.src)}
              alt={photo.title}
              width={photo.width}
              height={photo.height}
              loading="lazy"
              className="block h-auto w-full object-cover"
            />
            <Flex justify="between" align="center" gap="xs" className="px-2.5 py-2">
              <Text size="xs" strong className="truncate">
                {photo.title}
              </Text>
              <Text size="xs" tone="muted" className="shrink-0 font-mono tabular-nums">
                {photo.ratio}
              </Text>
            </Flex>
          </Masonry.Item>
        ))}
      </Masonry>
    </Flex>
  );
}

const MASONRY_PHOTOS_CODE = `import { useState } from 'react';
import { Masonry } from 'open-design-ui/masonry';

const PHOTOS = [
  { id: '1', src: '/assets/example-images/0576-f5d7dcf656e8-thumb.webp', title: '晨光建筑轮廓', height: 150 },
  { id: '2', src: '/assets/example-images/0484-b161b1c71b71-thumb.webp', title: '几何光影立面', height: 310 },
  { id: '3', src: '/assets/example-images/0586-4d31c24798ef-thumb.webp', title: '自然肌理特写', height: 175 },
  { id: '4', src: '/assets/example-images/0185-4848c9dd58b2-thumb.webp', title: '空间材质构图', height: 260 },
];

export function PhotoMasonry() {
  const [columns] = useState(3);

  return (
    <Masonry columns={columns} gap="sm">
      {PHOTOS.map((item) => (
        <Masonry.Item
          key={item.id}
          estimatedHeight={item.height}
          className="overflow-hidden rounded-lg border border-(--od-border-subtle) bg-card"
        >
          <img src={item.src} alt={item.title} className="block h-auto w-full" />
          <div className="px-2.5 py-2 text-step-12 font-medium">{item.title}</div>
        </Masonry.Item>
      ))}
    </Masonry>
  );
}`;

/* -------------------------------------------------------------------------- */
/*                                   Space                                    */
/* -------------------------------------------------------------------------- */

const SPACE_STEPS_META: readonly { step: SpaceStep; token: string; px: number }[] = [
  { step: 1, token: '--Spacing', px: 2 },
  { step: 2, token: '--Spacing-2', px: 4 },
  { step: 3, token: '--Spacing-3', px: 6 },
  { step: 4, token: '--Spacing-4', px: 8 },
  { step: 5, token: '--Spacing-5', px: 10 },
  { step: 6, token: '--Spacing-6', px: 12 },
  { step: 7, token: '--Spacing-7', px: 18 },
  { step: 8, token: '--Spacing-8', px: 22 },
  { step: 9, token: '--Spacing-9', px: 26 },
  { step: 10, token: '--Spacing-10', px: 32 },
  { step: 11, token: '--Spacing-11', px: 40 },
];

function SpaceDirectionGapDemo() {
  const [direction, setDirection] = useState<SpaceDirection>('horizontal');
  const [step, setStep] = useState<SpaceStep>(6);

  const meta = SPACE_STEPS_META[step - 1] ?? SPACE_STEPS_META[5];

  return (
    <Flex vertical gap="md" className="w-full max-w-xl">
      <Flex justify="between" align="center" wrap gap="sm">
        <Flex gap="xs">
          <Button
            type="button"
            size="xs"
            variant={direction === 'horizontal' ? 'primary' : 'secondary'}
            onClick={() => setDirection('horizontal')}
          >
            水平 horizontal
          </Button>
          <Button
            type="button"
            size="xs"
            variant={direction === 'vertical' ? 'primary' : 'secondary'}
            onClick={() => setDirection('vertical')}
          >
            垂直 vertical
          </Button>
        </Flex>
        <Text size="xs" strong className="font-mono tabular-nums">
          step={meta.step} · {meta.token} ({meta.px}px)
        </Text>
      </Flex>

      <Flex align="center" gap="md" className="w-full">
        <Text size="xs" tone="secondary" className="shrink-0">
          间距刻度 1–11
        </Text>
        <div className="min-w-0 flex-1">
          <Slider
            label="间距档位"
            min={1}
            max={11}
            step={1}
            value={step}
            onPreview={(v) => setStep(v as SpaceStep)}
            onCommit={(v) => setStep(v as SpaceStep)}
          />
        </div>
      </Flex>

      <div className="w-full rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-4">
        <Space direction={direction} step={step} wrap>
          <Button type="button" size="sm" variant="primary">
            确认提交
          </Button>
          <Button type="button" size="sm" variant="secondary">
            保存草稿
          </Button>
          <Button type="button" size="sm" variant="outline">
            取消
          </Button>
        </Space>
      </div>
    </Flex>
  );
}

const SPACE_DIRECTION_GAP_CODE = `import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Space, type SpaceStep } from 'open-design-ui/space';

export function SpaceDirectionGap() {
  const [step] = useState<SpaceStep>(6); // --Spacing-6 = 12px

  return (
    <Space direction="horizontal" step={step} wrap>
      <Button size="sm" variant="primary">确认</Button>
      <Button size="sm" variant="secondary">取消</Button>
      <Button size="sm" variant="outline">更多</Button>
    </Space>
  );
}`;

/* -------------------------------------------------------------------------- */
/*                                  Splitter                                  */
/* -------------------------------------------------------------------------- */

function SplitterHorizontalDemo() {
  const [sizes, setSizes] = useState<number[]>([50, 50]);

  return (
    <Flex vertical gap="sm" className="w-full">
      <Splitter
        orientation="horizontal"
        sizes={sizes}
        defaultSizes={[50, 50]}
        onResize={setSizes}
        className="h-56 overflow-hidden rounded-lg border border-border bg-bg-0"
      >
        <Splitter.Panel min={20} max={80} className="bg-(--od-shell) p-5">
          <Flex vertical gap="xs">
            <Flex justify="between" align="baseline" gap="sm">
              <Text strong>左侧面板</Text>
              <Text size="xs" tone="muted" className="font-mono tabular-nums">
                {Math.round(sizes[0])}%
              </Text>
            </Flex>
            <Paragraph spacing="body" tone="secondary" className="text-step-12">
              目录与工具
            </Paragraph>
          </Flex>
        </Splitter.Panel>
        <Splitter.Panel min={20} max={80} className="bg-surface p-5">
          <Flex vertical gap="xs">
            <Flex justify="between" align="baseline" gap="sm">
              <Text strong>右侧面板</Text>
              <Text size="xs" tone="muted" className="font-mono tabular-nums">
                {Math.round(sizes[1])}%
              </Text>
            </Flex>
            <Paragraph spacing="body" tone="secondary" className="text-step-12">
              预览与内容
            </Paragraph>
          </Flex>
        </Splitter.Panel>
      </Splitter>

      <output className="font-mono text-step-12 text-text-muted tabular-nums">
        左侧面板：{Math.round(sizes[0])}%
      </output>
    </Flex>
  );
}

const SPLITTER_HORIZONTAL_CODE = `import { useState } from 'react';
import { Splitter } from 'open-design-ui/splitter';

export function HorizontalSplitter() {
  const [sizes, setSizes] = useState([50, 50]);

  return (
    <Splitter
      orientation="horizontal"
      sizes={sizes}
      defaultSizes={[50, 50]}
      onResize={setSizes}
      className="h-56 overflow-hidden rounded-lg border border-border"
    >
      <Splitter.Panel min={20} max={80} className="p-4">
        左侧面板 ({Math.round(sizes[0])}%)
      </Splitter.Panel>
      <Splitter.Panel min={20} max={80} className="p-4">
        右侧面板 ({Math.round(sizes[1])}%)
      </Splitter.Panel>
    </Splitter>
  );
}`;

/* -------------------------------------------------------------------------- */
/*                                  DarkMode                                  */
/* -------------------------------------------------------------------------- */

const DARK_MODE_LABELS: Record<ThemeMode, string> = {
  system: '跟随系统',
  light: '浅色',
  dark: '深色',
};

function DarkModeSwitchDemo() {
  const [mode, setMode] = useState<ThemeMode>('system');
  const [resolved, setResolved] = useState<ResolvedTheme>(() => resolveThemeMode('system', false));

  useEffect(() => {
    setResolved(resolveThemeMode(mode));
  }, [mode]);

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex justify="between" align="center" wrap gap="sm">
        <DarkMode
          value={mode}
          labels={DARK_MODE_LABELS}
          onValueChange={(nextMode, nextResolved) => {
            setMode(nextMode);
            setResolved(nextResolved);
          }}
          aria-label="切换局部预览外观"
        />
        <Text size="xs" tone="secondary" className="font-mono">
          模式：{DARK_MODE_LABELS[mode]} · 生效：{resolved === 'dark' ? '深色 dark' : '浅色 light'}
        </Text>
      </Flex>

      <div
        data-theme={resolved}
        className="w-full rounded-xl border border-border bg-bg-0 p-5 text-text-0 transition-colors duration-hover ease-standard"
      >
        <Flex
          justify="between"
          align="center"
          wrap
          gap="md"
          className="rounded-lg border border-border bg-card p-4"
        >
          <Flex vertical gap="xs">
            <Text strong>项目视觉概览</Text>
            <Text size="xs" tone="secondary">
              局部设置 data-theme 即可让容器内所有语义 Token 同步切换明暗外观。
            </Text>
          </Flex>
          <Flex gap="xs">
            <Button type="button" size="xs" variant="secondary">
              预览
            </Button>
            <Button type="button" size="xs" variant="primary">
              发布
            </Button>
          </Flex>
        </Flex>

        <dl className="m-0 mt-4 grid grid-cols-1 gap-3 text-step-11 sm:grid-cols-3">
          <div className="flex flex-col gap-1 rounded-md border border-(--od-border-subtle) bg-surface p-2.5">
            <dt className="flex items-center gap-2 text-text-1">
              <span className="size-4 shrink-0 rounded-sm border border-border bg-bg-0" aria-hidden="true" />
              页面底色
            </dt>
            <dd className="m-0 font-mono text-text-muted">--od-bg</dd>
          </div>
          <div className="flex flex-col gap-1 rounded-md border border-(--od-border-subtle) bg-surface p-2.5">
            <dt className="flex items-center gap-2 text-text-1">
              <span className="size-4 shrink-0 rounded-sm border border-border bg-card" aria-hidden="true" />
              卡片底色
            </dt>
            <dd className="m-0 font-mono text-text-muted">--od-card</dd>
          </div>
          <div className="flex flex-col gap-1 rounded-md border border-(--od-border-subtle) bg-surface p-2.5">
            <dt className="flex items-center gap-2 text-text-1">
              <span
                className="size-4 shrink-0 rounded-sm border border-border bg-(--od-strong)"
                aria-hidden="true"
              />
              主文字色
            </dt>
            <dd className="m-0 font-mono text-text-muted">--od-strong</dd>
          </div>
        </dl>

        <p role="status" className="m-0 mt-3 text-step-12 text-text-muted">
          当前生效外观：<strong className="font-medium text-text-0">{resolved}</strong>
          {mode === 'system' ? '（跟随系统偏好）' : ''}
        </p>
      </div>
    </Flex>
  );
}

const DARK_MODE_SWITCH_CODE = `import { useState } from 'react';
import { DarkMode, resolveThemeMode, type ResolvedTheme, type ThemeMode } from 'open-design-ui/dark-mode';

export function ScopedThemePreview() {
  const [mode, setMode] = useState<ThemeMode>('system');
  const [resolved, setResolved] = useState<ResolvedTheme>(() => resolveThemeMode('system', false));

  return (
    <div className="flex flex-col gap-4">
      <DarkMode
        value={mode}
        labels={{ system: '跟随系统', light: '浅色', dark: '深色' }}
        onValueChange={(nextMode, nextResolved) => {
          setMode(nextMode);
          setResolved(nextResolved);
        }}
      />
      <div data-theme={resolved} className="rounded-xl border border-border bg-bg-0 p-5 text-text-0">
        <div className="rounded-lg border border-border bg-card p-4">
          当前生效外观：{resolved}
        </div>
      </div>
    </div>
  );
}`;

/* -------------------------------------------------------------------------- */
/*                                 BendSlider                                 */
/* -------------------------------------------------------------------------- */

function BendSliderInteractiveDemo() {
  const [seats, setSeats] = useState<number>(44);

  return (
    <div className="w-full rounded-xl border border-(--od-border-subtle) bg-(--od-shell) px-4 py-6">
      <BendSlider
        label="席位数量"
        value={seats}
        min={0}
        max={60}
        step={1}
        unit="seats"
        onValueChange={setSeats}
        onValueCommit={setSeats}
      />
    </div>
  );
}

const BEND_SLIDER_INTERACTIVE_CODE = `import { useState } from 'react';
import { BendSlider } from 'open-design-ui/bend-slider';

export function SeatsBendSlider() {
  const [seats, setSeats] = useState(44);

  return (
    <BendSlider
      label="席位数量"
      value={seats}
      min={0}
      max={60}
      step={1}
      unit="seats"
      onValueChange={setSeats}
    />
  );
}`;

/* -------------------------------------------------------------------------- */
/*                               Exported Docs                                */
/* -------------------------------------------------------------------------- */

export const layoutAndOpenDesignDocs: Record<
  | 'divider'
  | 'flex'
  | 'grid'
  | 'layout'
  | 'masonry'
  | 'space'
  | 'splitter'
  | 'dark-mode'
  | 'bend-slider',
  ComponentDocs
> = {
  divider: {
    icon: 'layout-2-line',
    label: '分割线',
    tag: '基础组件',
    summary: '使用水平、垂直或带文字的分割线组织内容，支持实线与虚线切换。',
    usage: [
      '对不同章节的文本段落进行分割。',
      '对行内文字/链接进行分割，例如表格的操作列。',
    ],
    Preview: DividerHorizontalDemo,
    code: DIVIDER_HORIZONTAL_CODE,
    migration:
      '将手写 <hr> 或自定义边框分隔符替换为 Divider；虚线使用 dashed，行内操作列分隔使用 orientation="vertical"。',
    examples: [
      {
        id: 'divider-horizontal',
        title: '水平分割线',
        stage: 'block',
        Demo: DividerHorizontalDemo,
        code: DIVIDER_HORIZONTAL_CODE,
      },
      {
        id: 'divider-labeled',
        title: '带文字的分割线',
        stage: 'block',
        Demo: DividerLabeledDemo,
        code: DIVIDER_LABELED_CODE,
      },
      {
        id: 'divider-vertical',
        title: '垂直分割线',
        Demo: DividerVerticalDemo,
        code: DIVIDER_VERTICAL_CODE,
      },
    ],
    props: [
      ['orientation', '"horizontal" | "vertical"', '"horizontal"', '分割线方向，并自动同步 aria-orientation。'],
      ['dashed', 'boolean', 'false', '切换为虚线样式（等价于 variant="dashed"）。'],
      ['children', 'ReactNode', '—', '水平分割线中间展示的可选文字标签。'],
      ['hairline', '"faint" | "subtle" | "default" | "strong"', '"subtle"', '扩展兼容属性：调节语义线色强度，默认 --od-border-subtle。'],
      ['titlePlacement', '"start" | "center" | "end"', '"center"', '扩展兼容属性：控制水平分割线内嵌文字的对齐位置。'],
    ],
    guidance: [
      '组件默认输出 role="separator" 与对应的 aria-orientation，无需额外添加无障碍角色。',
      '上下留白建议由父级 Flex 或 Space 的 gap 统一控制，避免在 Divider 上叠加固定外边距。',
    ],
  },

  flex: {
    icon: 'layout-2-line',
    label: '弹性布局',
    tag: '基础组件',
    summary: '基于 Flexbox 的一维布局容器，内置 OpenDesign 11 档间距刻度与语义别名，统一管理主轴分布、交叉轴对齐与自动换行。',
    usage: [
      '适合设置元素之间的间距。',
      '适合设置各种水平、垂直对齐方式。',
    ],
    Preview: FlexBasicDemo,
    code: FLEX_BASIC_CODE,
    migration:
      '将零散的 flex 容器替换为 Flex，使用语义 gap（xs–xl）或 11 档刻度（"1"–"11"）替代硬编码间距。',
    examples: [
      {
        id: 'flex-basic',
        title: '基本布局',
        description: '通过 vertical 或 direction 切换水平排布与垂直堆叠，快速搭建一维结构。',
        stage: 'block',
        Demo: FlexBasicDemo,
        code: FLEX_BASIC_CODE,
      },
      {
        id: 'flex-align',
        title: '对齐方式',
        description: '交互式组合 justify 与 align 属性，实时预览主轴分布与交叉轴对齐效果。',
        stage: 'block',
        Demo: FlexAlignDemo,
        code: FLEX_ALIGN_CODE,
      },
      {
        id: 'flex-gap',
        title: '设置间隙',
        description:
          '可在 xs / sm / md / lg / xl 语义别名与 OpenDesign 1–11 档间距阶梯（2px–40px）之间自由切换。',
        stage: 'block',
        Demo: FlexGapDemo,
        code: FLEX_GAP_CODE,
      },
      {
        id: 'flex-wrap',
        title: '自动换行',
        description: '开启 wrap 后，子元素超出容器宽度会自动折行，并支持以元组分别配置列间距和行间距。',
        stage: 'block',
        Demo: FlexWrapDemo,
        code: FLEX_WRAP_CODE,
      },
      {
        id: 'flex-composition',
        title: '组合使用',
        description: '嵌套横向与纵向 Flex，将左侧视觉图、右侧文案与底部操作区整齐对齐。',
        stage: 'block',
        Demo: FlexCompositionDemo,
        code: FLEX_COMPOSITION_CODE,
      },
    ],
    props: [
      ['vertical', 'boolean', 'false', '纵向排布简写，显式传入时优先级高于 direction。'],
      ['direction', '"horizontal" | "vertical"', '"horizontal"', '主轴排列方向。'],
      ['gap', '"none" | "xs".."xl" | "1".."11" | number | [FlexGapValue, FlexGapValue]', '"md"', '元素间距，支持语义别名、11 档刻度、像素值或 [列, 行] 元组。'],
      ['justify', '"start" | "center" | "end" | "between" | "around" | "evenly"', '—', '主轴对齐与分布方式（justify-content）。'],
      ['align', '"start" | "center" | "end" | "baseline" | "stretch"', '—', '交叉轴对齐方式（align-items）。'],
      ['wrap', 'boolean | "wrap" | "nowrap" | "wrap-reverse"', '—', '是否允许自动换行及换行方向。'],
      ['inline', 'boolean', 'false', '是否渲染为行内弹性容器（inline-flex）。'],
      ['flex', 'string | number', '—', '设置容器自身的 CSS flex 简写值。'],
      ['as', '"div" | "section" | "nav" | "ul" | "ol" | "span"', '"div"', '渲染的语义化 HTML 标签。'],
    ],
    guidance: [
      '需要完整主轴/交叉轴控制或语义容器标签时优先使用 Flex；需要在相邻项之间自动插入分隔线时使用 Space。',
      '优先使用语义间距别名或 1–11 档刻度，保证全站视觉节奏一致。',
    ],
  },

  grid: {
    icon: 'apps-2-line',
    label: '栅格',
    tag: '基础组件',
    summary: '基于 24 列基准的 CSS Grid 栅格系统，采用 62px 固定列宽、16px 槽宽与 6 档流式边距断点，在不同视口下保持稳定比例。',
    usage: [
      '用统一的列数、槽宽和边距组织页面内容。',
      '在移动端到超宽屏之间保持稳定的版面比例。',
    ],
    Preview: Grid24ColumnsDemo,
    code: GRID_24_CODE,
    migration:
      '将自定义多列 CSS Grid 替换为 Grid（或 Row）与 Col，利用 24 列 span、offset、响应式断点及 fluidMargin 统一页面版心。',
    examples: [
      {
        id: 'grid-24-columns',
        title: '24 列栅格',
        description:
          '基于 1920px 画布划分为 24 列（列宽 62px、槽宽 16px、边距 32px），展示 12+12、8+8+8 与 6+6+6+6 等分组合及对应像素宽度。',
        stage: 'block',
        Demo: Grid24ColumnsDemo,
        code: GRID_24_CODE,
      },
      {
        id: 'grid-span-wrap',
        title: '跨列与换行',
        description:
          '拖动滑块调整最后一项跨列数（1–24），实时查看像素宽与总跨度超过 24 列时的自动换行效果。',
        stage: 'block',
        Demo: GridSpanWrapDemo,
        code: GRID_SPAN_WRAP_CODE,
      },
      {
        id: 'grid-breakpoints',
        title: '断点与流式边距',
        description:
          '拖动 320–1920px 视口滑块或点击 6 档断点预设，通过 resolveResponsiveGridMetrics 实时计算列数、62px 列宽、16px 槽宽与对称流式左右边距。',
        stage: 'block',
        Demo: GridBreakpointsDemo,
        code: GRID_BREAKPOINTS_CODE,
      },
    ],
    props: [
      ['gutter (Grid / Row)', '"none" | "xs".."xl" | number | [GridGutterValue, GridGutterValue]', '"md"', '列与行之间的槽宽，fluidMargin 模式下默认 16px。'],
      ['columns (Grid / Row)', 'number', '24', '栅格总列数。'],
      ['fluidMargin (Grid / Row)', 'boolean', 'false', '开启 v33 整列响应式模式：保持列宽和槽宽固定，动态增减整列并计算对称左右边距。'],
      ['columnWidth / minMargin', 'number / number', '62 / 32', 'fluidMargin 模式下的固定列宽与最小左右边距（单位 px）。'],
      ['align / justify / wrap', 'GridAlign / GridJustify / boolean', '"stretch" / — / true', '控制网格项交叉轴对齐、轨道主轴分布与换行流向。'],
      ['span (Col)', 'number', '整行', '当前列占据的栅格轨道数（1–columns）。'],
      ['offset / order (Col)', 'number / number', '0 / —', '前置偏移列数与视觉排序顺序。'],
      ['sm / md / lg / xl (Col)', 'number | { span?, offset?, order? }', '—', '各响应式断点下的列宽、偏移与排序覆盖。'],
    ],
    guidance: [
      '统一使用设计 Token 槽宽，确保嵌套栅格中的卡片与表单边界对齐。',
      '优先使用响应式断点属性或 fluidMargin，而非硬编码容器像素宽度。',
    ],
  },

  layout: {
    icon: 'sidebar-fold-line',
    label: '布局',
    tag: '基础组件',
    summary: '页面级整体布局骨架，提供 Header、Sider、Content、Footer 语义组件，并支持侧栏折叠、自适应收起与无感双细线拖拽调宽。',
    usage: ['为页面划分页头、主内容、侧栏和页脚区域。'],
    Preview: LayoutBasicDemo,
    code: LAYOUT_BASIC_CODE,
    migration:
      '使用 Layout 及其子组件替代手写应用骨架与拖拽侧栏逻辑；在局部预览场景中为 Layout.Content 传入 as="div" 避免重复 <main> 地标。',
    examples: [
      {
        id: 'layout-basic',
        title: '基础用法',
        description:
          '典型的页头、侧边栏、主内容区与页脚四段式骨架；当 Layout 直接包含 Layout.Sider 时会自动切换为横向排布。',
        stage: 'block',
        Demo: LayoutBasicDemo,
        code: LAYOUT_BASIC_CODE,
      },
      {
        id: 'layout-builtin-trigger',
        title: '侧栏内的折叠图标',
        description:
          '在 Layout.Sider 上启用 collapsible，自动在侧栏底部渲染圆形折叠按钮并同步展开/收起宽度。',
        stage: 'block',
        Demo: LayoutBuiltinTriggerDemo,
        code: LAYOUT_BUILTIN_TRIGGER_CODE,
      },
      {
        id: 'layout-custom-trigger',
        title: '自定义折叠按钮',
        description:
          '传入 trigger={null} 隐藏内置底部触发器，通过受控 collapsed / onCollapse 由页头按钮自由控制侧栏状态。',
        stage: 'block',
        Demo: LayoutCustomTriggerDemo,
        code: LAYOUT_CUSTOM_TRIGGER_CODE,
      },
      {
        id: 'layout-resizable-dual',
        title: '可伸缩与双侧栏组合',
        description:
          '组合主侧栏与二级侧栏，悬停边缘显露无感双细线拖拽条；向左拖过阈值可折叠为 0px，重新展开后恢复上次记忆宽度。',
        stage: 'block',
        Demo: LayoutResizableDualDemo,
        code: LAYOUT_RESIZABLE_DUAL_CODE,
      },
    ],
    props: [
      ['hasSider (Layout)', 'boolean', '自动检测', '显式指定是否存在侧栏（true 为横向排布，false 为纵向排布）。'],
      ['width / collapsedWidth (Sider)', 'number / number', '220 / 60', '展开与收起状态的宽度（px）；支持设为 0 实现完全收起。'],
      ['collapsible / collapsed / defaultCollapsed', 'boolean', 'false', '启用折叠功能以及受控/非受控折叠状态。'],
      ['onCollapse (Sider)', '(collapsed: boolean) => void', '—', '侧栏折叠状态切换时触发。'],
      ['collapseAt (Sider)', 'number', '—', '父容器宽度低于该像素阈值时通过 ResizeObserver 自动折叠。'],
      ['resizable / minWidth / maxWidth', 'boolean / number / number', 'false / 160 / 420', '启用无感双细线拖拽和键盘调宽及其范围限制。'],
      ['onWidthChange (Sider)', '(width: number) => void', '—', '拖拽或键盘调节宽度后回传最新像素值。'],
      ['trigger / position (Sider)', 'ReactNode | null / "start" | "end"', '默认图标 / "start"', '自定义内置折叠按钮内容（传 null 隐藏）及侧栏停靠方向。'],
      ['as (Layout.Content)', '"main" | "div" | "section"', '"main"', '主内容区的语义化 HTML 元素标签。'],
    ],
    guidance: [
      '整页应只保留一个 <main> 地标；在卡片预览或嵌套布局中为 Layout.Content 指定 as="div" 或 as="section"。',
      '聚焦侧栏拖拽分隔条后，可使用 ArrowLeft / ArrowRight（按住 Shift 为双倍步进）、Home 与 End 键无鼠标调宽。',
    ],
  },

  masonry: {
    icon: 'stack-line',
    label: '瀑布流',
    tag: '基础组件',
    summary: '按真实卡片高度自动排布多列内容，适配窄容器自动减列。',
    usage: [
      '图库、作品集与灵感广场等卡片高度参差不齐的多列浏览场景。',
      '需要保持自然阅读顺序并完整展示卡片阴影，避免 CSS column-count 裁剪时。',
    ],
    Preview: MasonryPhotosDemo,
    code: MASONRY_PHOTOS_CODE,
    migration:
      '使用 Masonry 与 Masonry.Item 替代 CSS column-count 方案；卡片含图片或明显高差时建议同时补充图片宽高属性或 estimatedHeight。',
    examples: [
      {
        id: 'masonry-photos',
        title: '瀑布流排列',
        description:
          '自动监听子项真实高度与图片加载事件并将卡片排入当前最短列；支持切换 2 / 3 / 4 列与 sm / md 间距，容器变窄时自动减列。',
        stage: 'block',
        Demo: MasonryPhotosDemo,
        code: MASONRY_PHOTOS_CODE,
      },
    ],
    props: [
      ['columns', 'number | Partial<Record<"base"|"sm"|"md"|"lg"|"xl", number>>', '3', '目标列数或按容器宽度的断点列数映射。'],
      ['minColumnWidth', 'number', '—', '单列最小宽度（px），容器变窄时自动减少列数避免卡片被挤压。'],
      ['responsive', 'boolean', 'true', '数字列数模式下启用默认窄容器自动减列（≤500px 最多 2 列，≤300px 为 1 列）。'],
      ['gap', '"xs".."xl" | number | [MasonryGap, MasonryGap]', '"sm"', '列间距与垂直间距，默认 sm（8px / --Spacing-4）。'],
      ['sequential', 'boolean', 'false', '是否强制按行优先轮询分配列，而非最短列优先平衡。'],
      ['onColumnsChange', '(columns: number) => void', '—', '实际生效的响应式列数发生变化时回调。'],
      ['estimatedHeight (Masonry.Item)', 'number', '1', 'SSR 或首帧回退排布时的预估高度权重。'],
    ],
    guidance: [
      '为图片提供明确的 width / height 属性或给 Masonry.Item 传入 estimatedHeight，可显著减少首次渲染时的列重排跳动。',
      '动态增删列表项时请使用稳定的 key，避免列数变化导致子项被重新挂载。',
    ],
  },

  space: {
    icon: 'space',
    label: '间距',
    tag: '基础组件',
    summary: '避免组件紧贴在一起，按设计 Token 梯度拉开统一的空间。',
    usage: [
      '在按钮组、标签组、工具条或表单控件之间保持一致的间距梯度。',
      '需要在非空子元素之间自动插入视觉分隔符时。',
    ],
    Preview: SpaceDirectionGapDemo,
    code: SPACE_DIRECTION_GAP_CODE,
    migration:
      '用 Space 替代重复手写的 gap 包裹层；支持直接传 size（xs–xl）或 1–11 档 step 刻度，并可通过 split 自动渲染分隔线。',
    examples: [
      {
        id: 'space-direction-gap',
        title: '方向与间距',
        description:
          '切换水平/垂直方向并滑动调节 OpenDesign 1–11 档间距刻度（--Spacing 2px 至 --Spacing-11 40px）。',
        Demo: SpaceDirectionGapDemo,
        code: SPACE_DIRECTION_GAP_CODE,
      },
    ],
    props: [
      ['size', '"xs".."xl" | "1".."11" | number | [SpaceSizeValue, SpaceSizeValue]', '"md"', '子项间距，支持语义别名、11 档字符串刻度、像素值或 [列, 行] 元组。'],
      ['step', '1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11', '—', '未传 size 时直接按数字档位选择 --Spacing 至 --Spacing-11。'],
      ['direction', '"horizontal" | "vertical"', '"horizontal"', '排列方向。'],
      ['align', '"start" | "center" | "end" | "baseline" | "stretch"', '水平 "center" / 垂直 "start"', '交叉轴对齐方式。'],
      ['justify', '"start" | "center" | "end" | "between"', '—', '主轴对齐与分布方式。'],
      ['wrap', 'boolean', 'false', '是否允许子元素超出宽度后自动换行。'],
      ['split', 'ReactNode', '—', '自动插入在每两个非空子元素之间的分隔节点。'],
    ],
    guidance: [
      '空节点（null、undefined、false、空字符串）会被自动跳过，不会产生多余的 split 分隔符。',
      '建议优先使用命名尺寸或 1–11 档 step，避免在业务中散落零星像素值。',
    ],
  },

  splitter: {
    icon: 'sidebar-unfold-line',
    label: '分隔面板',
    tag: '基础组件',
    summary: '自由切分空间，支持无感双细线拖拽与方向键 2% 微调。',
    usage: [
      '在画布与属性面板、代码与预览区等双栏/多栏工作台中自由分配空间。',
      '需要兼顾鼠标拖拽、触摸操作以及完整 WAI-ARIA 键盘调宽体验时。',
    ],
    Preview: SplitterHorizontalDemo,
    code: SPLITTER_HORIZONTAL_CODE,
    migration:
      '将自定义拖拽分栏替换为 Splitter 与 Splitter.Panel，自动获得无感双细线交互、百分比约束与 WAI-ARIA Window Splitter 键盘语义。',
    examples: [
      {
        id: 'splitter-horizontal',
        title: '可拖动的分隔面板',
        description:
          '拖动左右接缝处的无感双细线调节宽度，实时反馈百分比比例；松手后双细线立即收起，双击分隔条复位。',
        stage: 'block',
        Demo: SplitterHorizontalDemo,
        code: SPLITTER_HORIZONTAL_CODE,
      },
    ],
    props: [
      ['orientation', '"horizontal" | "vertical"', '"horizontal"', '面板排列方向；分隔手柄的 aria-orientation 会自动取反以符合 WAI-ARIA 规范。'],
      ['sizes / defaultSizes', 'number[]', '均分', '受控或初始面板百分比数组（自动归一化为总和 100）。'],
      ['onResize / onResizeEnd', '(sizes: number[]) => void', '—', '拖拽或步进过程中持续触发，以及交互提交时触发一次。'],
      ['step', 'number', '2', '键盘方向键每次调节的百分比步进值（按住 Shift 双倍步进）。'],
      ['disabled', 'boolean', 'false', '禁用所有分隔手柄的指针与键盘拖拽。'],
      ['defaultSize / min / max / collapsible (Panel)', 'number / number / number / boolean', '— / 10 / 90 / false', '单个面板的初始占比、最小/最大百分比限制及是否允许折叠到 0%。'],
    ],
    guidance: [
      '按 Tab 聚焦任意分隔条后，可使用方向键按 2% 微调、Home / End 跳转边界、Enter 切换可折叠面板、双击恢复初始比例。',
      '建议为每个 Splitter.Panel 设置合理的 min 与 max，防止极端拖拽导致表单或工具栏被裁切。',
    ],
  },

  'dark-mode': {
    icon: 'moon-line',
    label: '深色模式',
    tag: 'OpenDesign',
    summary: '在浅色、深色与跟随系统三种外观间平滑切换。',
    usage: [
      '在应用导航栏或偏好设置中提供滑动胶囊式的三态或双态主题切换器。',
      '通过 target="document" 与 storageKey 一键同步整站 data-theme 并持久化用户偏好。',
    ],
    Preview: DarkModeSwitchDemo,
    code: DARK_MODE_SWITCH_CODE,
    migration:
      '将自定义主题切换按钮替换为 DarkMode；局部演示保留默认 target="none"，接入应用根节点时设置 target="document" 与 storageKey。',
    examples: [
      {
        id: 'dark-mode-switcher',
        title: '切换外观',
        description:
          '使用滑动胶囊 <DarkMode> 驱动局部主题预览卡片，实时对比浅色、深色与跟随系统外观。',
        stage: 'block',
        Demo: DarkModeSwitchDemo,
        code: DARK_MODE_SWITCH_CODE,
      },
    ],
    props: [
      ['value / defaultValue', '"system" | "light" | "dark"', '"system"', '受控或初始主题偏好模式。'],
      ['onValueChange', '(mode: ThemeMode, resolved: "light" | "dark") => void', '—', '切换模式时同时回传选中的模式与实际生效外观。'],
      ['options', 'readonly ThemeMode[]', '["system", "light", "dark"]', '自定义展示的选项集合与排列顺序。'],
      ['size', '"sm" | "md"', '"md"', '胶囊尺寸（sm 紧凑 / md 默认）。'],
      ['showLabels', 'boolean', 'false', '是否在图标旁显示可读文字标签。'],
      ['labels / icons', 'Partial<Record<ThemeMode, string | ReactNode>>', '默认英文 / 几何图标', '覆盖各模式的文案标签（兼作无障碍名称）或图标节点。'],
      ['disabled', 'boolean', 'false', '禁用全部选项交互。'],
      ['target', '"none" | "document"', '"none"', '设为 "document" 时自动同步 document.documentElement 的 data-theme 与 color-scheme。'],
      ['storageKey', 'string', '—', '配合 target="document" 使用的 localStorage 持久化键名。'],
    ],
    guidance: [
      '组件采用 WAI-ARIA radiogroup 与漫游 tabIndex，聚焦后可通过左右/上下方向键、Home 和 End 立即切换模式。',
      '在文档预览或局部演示卡片中保持 target="none"，避免影响宿主页面的全局主题。',
    ],
  },

  'bend-slider': {
    icon: 'equalizer-line',
    label: '弹性滑块',
    tag: 'Bend Slider',
    summary:
      '点击或拖动圆形手柄调整数值，刻度曲线同步弯曲，松手后弹簧平滑回落。支持点击定位、键盘调节与触屏拖动。',
    usage: [
      '席位购买、算力配额、导出画质等需要强视觉反馈与手感表现的数值选择器。',
      '高密度属性面板或窄侧栏表单调节请使用标准 Slider 组件。',
    ],
    Preview: BendSliderInteractiveDemo,
    code: BEND_SLIDER_INTERACTIVE_CODE,
    migration:
      '在强调互动表现力的数值调节区域引入 BendSlider，监听 onValueChange 更新即时视图、监听 onValueCommit 提交持久化结果。',
    examples: [
      {
        id: 'bend-slider-interactive',
        title: '弹性滑块 · 交互预览',
        description:
          '全宽 61 刻度标尺随圆形手柄拖动产生弹性弯曲，松手后阻尼弹簧平滑回落。',
        stage: 'block',
        Demo: BendSliderInteractiveDemo,
        code: BEND_SLIDER_INTERACTIVE_CODE,
      },
    ],
    props: [
      ['label', 'string', '必填', '滑块手柄的无障碍名称（aria-label）。'],
      ['value / defaultValue', 'number', '44', '受控或初始数值。'],
      ['min / max / step', 'number / number / number', '0 / 60 / 1', '数值上下限与步进增量。'],
      ['unit', 'string', '"seats"', '大号衬线读数旁展示的单位文本，同时用于 aria-valuetext。'],
      ['onValueChange', '(value: number) => void', '—', '拖动或按键微调时持续触发，返回最新数值。'],
      ['onValueCommit', '(value: number) => void', '—', '松开指针或键盘步进确认后触发，适合用于提交保存。'],
      ['disabled', 'boolean', 'false', '禁用指针拖拽与键盘操作。'],
    ],
    guidance: [
      '支持方向键按 1 个步进调整、PageUp / PageDown 按 10 个步进跳跃、Home / End 直达最小或最大值。',
      '当系统开启 prefers-reduced-motion: reduce 时，弹性抬升动画会自动降级为即时定位。',
    ],
  },
};
