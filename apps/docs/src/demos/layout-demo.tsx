import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Layout } from 'open-design-ui/layout';

export function LayoutDemo() {
  const [collapsed, setCollapsed] = useState(false);
  const [siderWidth, setSiderWidth] = useState(180);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-step-12 text-text-2">
          Sider: {collapsed ? '64px (collapsed)' : `${siderWidth}px`}
        </span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? 'Expand sider' : 'Collapse sider'}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setCollapsed(false);
              setSiderWidth(180);
            }}
          >
            Reset
          </Button>
        </div>
      </div>

      <Layout className="min-h-56 overflow-hidden rounded-md border border-border">
        <Layout.Header className="justify-between">
          <span className="font-medium">Header</span>
          <span className="text-step-12 text-text-2">Workspace</span>
        </Layout.Header>
        <Layout>
          <Layout.Sider
            collapsible
            resizable
            collapsed={collapsed}
            onCollapse={setCollapsed}
            width={siderWidth}
            minWidth={120}
            maxWidth={260}
            onWidthChange={setSiderWidth}
          >
            <div className="text-step-12 text-text-2">
              {collapsed ? 'Nav' : 'Navigation sider (drag border or press arrow keys)'}
            </div>
          </Layout.Sider>
          <Layout.Content as="div" className="flex items-center justify-center">
            <span className="text-step-13 text-text-2">Main content area</span>
          </Layout.Content>
        </Layout>
        <Layout.Footer className="justify-between">
          <span>Footer</span>
          <span>Open Design UI</span>
        </Layout.Footer>
      </Layout>
    </div>
  );
}
