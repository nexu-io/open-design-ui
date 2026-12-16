import { Layout } from 'open-design-ui/layout';
import { Text } from 'open-design-ui/typography';
import { Flex } from 'open-design-ui/flex';
import { RiHome5Line, RiLayoutGridLine, RiSettings3Line } from 'open-design-ui/icons';

export function LayoutBasicDemo() {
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
            <Flex
              align="center"
              gap="xs"
              className="rounded-sm bg-hover px-2 py-1.5 text-step-12 text-text-0"
            >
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
