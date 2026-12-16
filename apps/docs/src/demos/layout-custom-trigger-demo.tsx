import { useState } from 'react';
import { Layout } from 'open-design-ui/layout';
import { Flex } from 'open-design-ui/flex';
import {
  RiHome5Line,
  RiLayoutGridLine,
  RiApps2Line,
  RiSettings3Line,
  RiSidebarUnfoldLine,
  RiSidebarFoldLine,
} from 'open-design-ui/icons';
import { IconButton } from 'open-design-ui/icon-button';
import { Text } from 'open-design-ui/typography';
import { Button } from 'open-design-ui/button';

const SIDER_NAV_ITEMS = [
  { id: 'overview', label: '工作台', Icon: RiHome5Line },
  { id: 'assets', label: '素材库', Icon: RiLayoutGridLine },
  { id: 'components', label: '组件规范', Icon: RiApps2Line },
  { id: 'settings', label: '系统设置', Icon: RiSettings3Line },
] as const;

export function LayoutCustomTriggerDemo() {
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
