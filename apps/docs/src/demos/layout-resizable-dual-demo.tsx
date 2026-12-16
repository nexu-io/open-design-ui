import { Layout } from 'open-design-ui/layout';

export function LayoutResizableDualDemo() {
  return (
    <div className="grid w-full gap-3">
      <Layout>
        <Layout hasSider>
          <Layout.Sider width={68}>侧栏</Layout.Sider>
          <Layout.Sider
            width={168}
            collapsible
            resizable
            minWidth={96}
            maxWidth={320}
            className="grid place-items-center bg-(--od-shell)"
          >
            Sider 侧栏
          </Layout.Sider>
          <Layout.Content className="grid min-h-44 place-items-center bg-(--od-raised)">
            Content 内容
          </Layout.Content>
        </Layout>
      </Layout>
    </div>
  );
}
