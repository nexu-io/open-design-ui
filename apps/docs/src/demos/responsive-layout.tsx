import { useState } from 'react';
import { Layout } from 'open-design-ui/layout';

export function ResponsiveLayout() {
  const [width, setWidth] = useState(100);
  return (
    <div className="grid w-full gap-3">
      <label className="inline-flex items-center gap-3 text-step-13 text-text-2">
        <span>预览宽度</span>
        <input
          type="range"
          min={35}
          max={100}
          value={width}
          onChange={(e) => setWidth(e.target.valueAsNumber)}
        />
        <span className="tabular-nums">{width}%</span>
      </label>
      <Layout className="gap-2 bg-transparent" style={{ width: width + '%' }}>
        <Layout.Header className="grid place-items-center rounded-lg border-0 bg-(--N2) p-4">
          Header 页头
        </Layout.Header>
        <Layout hasSider className="gap-2 bg-transparent">
          <Layout.Sider
            width={168}
            collapsible
            collapseAt={640}
            className="rounded-lg border-0 bg-(--N2) [&>[data-slot=layout-sider-body]]:grid [&>[data-slot=layout-sider-body]]:place-items-center"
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
