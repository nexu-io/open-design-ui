import { Layout } from 'open-design-ui/layout';

export function LayoutBasicDemo() {
  return (
    <div className="grid w-full gap-3">
      <div className="grid gap-4 sm:grid-cols-2">
        {['页头与内容', '左侧栏', '右侧栏', '左侧双栏'].map((label, i) => (
          <figure key={label}>
            <figcaption>{label}</figcaption>
            <Layout>
              <Layout.Header className="grid place-items-center bg-(--od-shell) p-4">
                Header 页头
              </Layout.Header>
              <Layout hasSider>
                {i === 3 && <Layout.Sider width={48}>侧栏</Layout.Sider>}
                {(i === 1 || i === 3) && <Layout.Sider width={68}>侧栏</Layout.Sider>}
                <Layout.Content className="grid min-h-44 place-items-center bg-(--od-raised)">
                  Content 内容
                </Layout.Content>
                {i === 2 && (
                  <Layout.Sider width={68} position="end">
                    侧栏
                  </Layout.Sider>
                )}
              </Layout>
            </Layout>
          </figure>
        ))}
      </div>
    </div>
  );
}
