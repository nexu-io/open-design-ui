import { Layout } from 'open-design-ui/layout';

export function LayoutBuiltinTriggerDemo() {
  return (
    <div className="grid w-full gap-3">
      <Layout>
        <Layout.Header className="grid place-items-center rounded-lg bg-(--N2) p-4">
          Header 页头
        </Layout.Header>
        <Layout hasSider className="gap-2">
          <Layout.Sider width={168} collapsible className="grid place-items-center bg-(--N2)">
            Sider 侧栏
          </Layout.Sider>
          <Layout.Content as="div" className="grid min-h-44 rounded-lg place-items-center bg-(--N1)">
            Content 内容
          </Layout.Content>
        </Layout>
      </Layout>
    </div>
  );
}
