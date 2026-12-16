import { Layout } from 'open-design-ui/layout';

export function ResponsiveLayout() {
  return (
    <Layout className="min-h-48 overflow-hidden rounded-xl border border-(--od-border-subtle)">
      <Layout.Sider width={168} collapsible collapseAt={640}>
        <div className="p-3">导航</div>
      </Layout.Sider>
      <Layout.Content className="p-4">内容区</Layout.Content>
    </Layout>
  );
}
