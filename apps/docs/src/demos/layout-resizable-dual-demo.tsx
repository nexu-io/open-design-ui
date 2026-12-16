import { useState } from 'react';
import { Flex } from 'open-design-ui/flex';
import { Text } from 'open-design-ui/typography';
import { Button } from 'open-design-ui/button';
import { Layout } from 'open-design-ui/layout';
import { IconButton } from 'open-design-ui/icon-button';
import {
  RiSidebarUnfoldLine,
  RiCompass3Line,
  RiFolder3Line,
  RiPaletteLine,
  RiFileTextLine,
} from 'open-design-ui/icons';

export function LayoutResizableDualDemo() {
  const [primaryWidth, setPrimaryWidth] = useState(68);
  const [secondaryWidth, setSecondaryWidth] = useState(172);
  const [secondaryCollapsed, setSecondaryCollapsed] = useState(false);

  return (
    <Flex vertical gap="sm" className="w-full">
      <Flex justify="between" align="center" wrap gap="sm">
        <Text size="xs" tone="secondary" className="font-mono tabular-nums">
          主侧栏 {primaryWidth}px · 二级侧栏{' '}
          {secondaryCollapsed ? `已折叠（记忆宽度 ${secondaryWidth}px）` : `${secondaryWidth}px`}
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
            <Flex
              align="center"
              gap="xs"
              className="rounded-sm bg-hover px-2 py-1 text-step-12 text-text-0"
            >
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

        <Layout.Content
          as="div"
          className="flex flex-col items-center justify-center gap-1.5 text-center"
        >
          <Text strong>主画布区域</Text>
          <Text size="xs" tone="muted">
            焦点停在分隔条时支持 ← / → 键 16px 微调（按住 Shift 为 32px）
          </Text>
        </Layout.Content>
      </Layout>
    </Flex>
  );
}
