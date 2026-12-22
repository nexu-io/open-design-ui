import { useState } from 'react';
import { Layout } from 'open-design-ui/layout';

export function LayoutCustomTriggerDemo() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="grid w-full gap-3">
      <button
        className="justify-self-start rounded-full border border-outline-border px-3 py-1.5 text-step-13"
        type="button"
        onClick={() => setCollapsed(!collapsed)}
      >
        {collapsed ? '展开侧栏' : '折叠侧栏'}
      </button>
      <Layout className="gap-2 bg-transparent">
        <Layout.Header className="grid place-items-center rounded-lg border-0 bg-(--N2) p-4">
          Header 页头
        </Layout.Header>
        <Layout hasSider className="gap-2 bg-transparent">
          <Layout.Sider
            width={168}
            collapsible
            collapsed={collapsed}
            trigger={null}
            className="grid place-items-center rounded-lg border-0 bg-(--N2)"
          >
            Sider 侧栏
          </Layout.Sider>
          <Layout.Content as="div" className="grid min-h-44 place-items-center rounded-lg bg-(--N1)">
            Content 内容
          </Layout.Content>
        </Layout>
      </Layout>
    </div>
  );
}
