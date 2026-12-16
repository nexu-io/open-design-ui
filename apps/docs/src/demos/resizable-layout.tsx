import { Layout } from 'open-design-ui/layout';

export function ResizableLayout() {
  return (
    <div className="grid w-full gap-3">
      <Layout>
        <Layout.Header className="grid place-items-center bg-(--od-shell) p-4">Header 页头</Layout.Header>
        <Layout hasSider>
          <Layout.Sider
            width={168}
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
        <Layout.Footer>Footer 页脚</Layout.Footer>
      </Layout>
    </div>
  );
}
