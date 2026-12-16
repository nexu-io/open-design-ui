import { useState } from 'react';
import { Layout } from 'open-design-ui/layout';

export function ResponsiveLayout() {
  const [width, setWidth] = useState(100);
  return (
    <div className="grid w-full gap-3">
      <label>
        预览宽度{' '}
        <input
          type="range"
          min={35}
          max={100}
          value={width}
          onChange={(e) => setWidth(e.target.valueAsNumber)}
        />{' '}
        {width}%
      </label>
      <Layout style={{ width: width + '%' }}>
        <Layout.Header className="grid place-items-center bg-(--od-shell) p-4">Header 页头</Layout.Header>
        <Layout hasSider>
          <Layout.Sider
            width={168}
            collapsible
            collapseAt={640}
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
