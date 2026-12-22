import { Layout } from 'open-design-ui/layout';

export function LayoutResizableDualDemo() {
  return (
    <div className="grid w-full gap-3 overflow-x-auto">
      <Layout className="gap-2 bg-transparent">
        <Layout hasSider className="gap-2 bg-transparent">
          <Layout.Sider className="grid place-items-center rounded-lg border-0 bg-(--N2)" width={56}>
            侧栏
          </Layout.Sider>
          <Layout.Sider
            width={136}
            collapsible
            resizable
            minWidth={72}
            maxWidth={320}
            className="rounded-lg border-0 bg-(--N2) [&>[data-slot=layout-sider-body]]:grid [&>[data-slot=layout-sider-body]]:place-items-center"
          >
            Sider 侧栏
          </Layout.Sider>
          <Layout.Content as="div" className="grid min-h-[240px] place-items-center rounded-lg bg-(--N1)">
            Content 内容
          </Layout.Content>
        </Layout>
      </Layout>
    </div>
  );
}
