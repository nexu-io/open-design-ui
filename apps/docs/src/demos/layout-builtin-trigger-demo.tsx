import { Layout } from 'open-design-ui/layout';

export function LayoutBuiltinTriggerDemo() {
  return (
    <div className="grid w-full gap-3">
      <Layout className="gap-2 bg-transparent">
        <Layout.Header className="grid place-items-center rounded-lg border-0 bg-(--N2) p-4">
          Header 页头
        </Layout.Header>
        <Layout hasSider className="gap-2 bg-transparent">
          <Layout.Sider
            width={168}
            collapsible
            className="rounded-lg border-0 bg-(--N2) [&>[data-slot=layout-sider-body]]:grid [&>[data-slot=layout-sider-body]]:place-items-center"
          >
            Sider 侧栏
          </Layout.Sider>
          <Layout.Content as="div" className="grid min-h-44 place-items-center rounded-lg bg-(--N1)">
            Content 内容
          </Layout.Content>
        </Layout>
      </Layout>
    </div>
  );
}
