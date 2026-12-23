import { Layout } from 'open-design-ui/layout';

export function ResizableLayout() {
  return (
    <div className="grid w-full gap-3">
      <Layout className="gap-2 bg-transparent">
        <Layout.Header className="grid place-items-center rounded-lg border-0 bg-(--N2) p-4">
          Header 页头
        </Layout.Header>
        <Layout hasSider className="gap-2 bg-transparent">
          <Layout.Sider
            width={168}
            resizable
            minWidth={96}
            maxWidth={320}
            className="grid place-items-center rounded-lg border-0 bg-(--N2)"
          >
            Sider 侧栏
          </Layout.Sider>
          <Layout.Content as="div" className="grid min-h-44 place-items-center rounded-lg bg-(--N1)">
            Content 内容
          </Layout.Content>
        </Layout>
        <Layout.Footer className="grid place-items-center rounded-lg border-0 bg-(--N2) p-4 text-text-0">
          Footer 页脚
        </Layout.Footer>
      </Layout>
    </div>
  );
}
