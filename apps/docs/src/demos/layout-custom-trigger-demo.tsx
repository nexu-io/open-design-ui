import { useState } from 'react';
import { Layout } from 'open-design-ui/layout';

export function LayoutCustomTriggerDemo() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="grid w-full gap-3">
      <button type="button" onClick={() => setCollapsed(!collapsed)}>
        {collapsed ? '展开侧栏' : '折叠侧栏'}
      </button>
      <Layout>
        <Layout.Header className="grid place-items-center bg-(--od-shell) p-4">Header 页头</Layout.Header>
        <Layout hasSider>
          <Layout.Sider
            width={168}
            collapsible
            collapsed={collapsed}
            trigger={null}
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
