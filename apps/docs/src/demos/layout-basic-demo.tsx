import { Layout } from 'open-design-ui/layout';

export function LayoutBasicDemo() {
  return (
    <div className="grid w-full gap-6">
      {['页头与内容', '左侧栏', '右侧栏', '左侧双栏'].map((label, i) => (
        <figure key={label} className="m-0 grid gap-2">
          <figcaption className="text-step-13 text-text-2">{label}</figcaption>
          <Layout className="gap-2 bg-transparent">
            <Layout.Header className="grid place-items-center rounded-lg border-0 bg-(--N2) p-4">
              Header 页头
            </Layout.Header>
            <Layout hasSider className="gap-2 bg-transparent">
              {i === 3 && (
                <Layout.Sider
                  className="grid place-items-center rounded-lg border-0 bg-(--N2)"
                  width={56}
                >
                  侧栏
                </Layout.Sider>
              )}
              {(i === 1 || i === 3) && (
                <Layout.Sider
                  className="grid place-items-center rounded-lg border-0 bg-(--N2)"
                  width={68}
                >
                  侧栏
                </Layout.Sider>
              )}
              <Layout.Content
                as="div"
                className="grid min-h-[clamp(104px,18cqi,176px)] place-items-center rounded-lg bg-(--N1)"
              >
                Content 内容
              </Layout.Content>
              {i === 2 && (
                <Layout.Sider
                  className="grid place-items-center rounded-lg border-0 bg-(--N2)"
                  width={68}
                  position="end"
                >
                  侧栏
                </Layout.Sider>
              )}
            </Layout>
          </Layout>
        </figure>
      ))}
    </div>
  );
}
