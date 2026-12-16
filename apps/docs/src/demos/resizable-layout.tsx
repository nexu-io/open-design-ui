import { Layout } from 'open-design-ui/layout';

export function ResizableLayout() {
  return (
    <Layout className="min-h-48 overflow-hidden rounded-xl border border-(--od-border-subtle)">
      <Layout.Sider width={168} resizable minWidth={96} maxWidth={320}>
        <div className="p-3">导航</div>
      </Layout.Sider>
      <Layout.Content className="p-4">内容区</Layout.Content>
    </Layout>
  );
}
