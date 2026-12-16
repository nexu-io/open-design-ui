import { useState } from 'react';
import { Layout } from 'open-design-ui/layout';
import { Flex } from 'open-design-ui/flex';
import { RiHome5Line, RiLayoutGridLine, RiApps2Line, RiSettings3Line } from 'open-design-ui/icons';
import { Text } from 'open-design-ui/typography';

const SIDER_NAV_ITEMS = [
  { id: 'overview', label: '工作台', Icon: RiHome5Line },
  { id: 'assets', label: '素材库', Icon: RiLayoutGridLine },
  { id: 'components', label: '组件规范', Icon: RiApps2Line },
  { id: 'settings', label: '系统设置', Icon: RiSettings3Line },
] as const;

export function LayoutBuiltinTriggerDemo() {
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
