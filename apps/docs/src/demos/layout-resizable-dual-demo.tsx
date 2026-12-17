import { Layout } from 'open-design-ui/layout';

export function LayoutResizableDualDemo() {
  return (
    <div className="grid w-full gap-3 overflow-x-auto">
      <Layout>
        <Layout hasSider className="gap-2">
          <Layout.Sider className="grid place-items-center bg-(--N2)" width={56}>
            侧栏
          </Layout.Sider>
          <Layout.Sider
            width={136}
            collapsible
            resizable
            minWidth={72}
            maxWidth={320}
            className="grid place-items-center bg-(--N2)"
          >
            Sider 侧栏
          </Layout.Sider>
          <Layout.Content as="div" className="grid min-h-[240px] rounded-lg place-items-center bg-(--N1)">
            Content 内容
          </Layout.Content>
        </Layout>
      </Layout>
    </div>
  );
}
