import { Layout } from 'open-design-ui/layout';

export function LayoutBasicDemo() {
  return (
    <div className="grid w-full gap-3">
      <div className="grid gap-[26px]">
        {['页头与内容', '左侧栏', '右侧栏', '左侧双栏'].map((label, i) => (
          <figure key={label}>
            <figcaption>{label}</figcaption>
            <Layout>
              <Layout.Header className="grid place-items-center rounded-lg bg-(--N2) p-4">
                Header 页头
              </Layout.Header>
              <Layout hasSider className="gap-2">
                {i === 3 && (
                  <Layout.Sider className="grid place-items-center bg-(--N2)" width={48}>
                    侧栏
                  </Layout.Sider>
                )}
                {(i === 1 || i === 3) && (
                  <Layout.Sider className="grid place-items-center bg-(--N2)" width={68}>
                    侧栏
                  </Layout.Sider>
                )}
                <Layout.Content as="div" className="grid min-h-[clamp(104px,18cqi,176px)] rounded-lg place-items-center bg-(--N1)">
                  Content 内容
                </Layout.Content>
                {i === 2 && (
                  <Layout.Sider className="grid place-items-center bg-(--N2)" width={68} position="end">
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
