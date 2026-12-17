import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Layout } from 'open-design-ui/layout';

export function LayoutDemo() {
  const [secondaryCollapsed, setSecondaryCollapsed] = useState(false);
  const [primaryWidth, setPrimaryWidth] = useState(64);
  const [secondaryWidth, setSecondaryWidth] = useState(168);
  const [responsiveWidthPct, setResponsiveWidthPct] = useState(100);
  const [responsiveCollapsed, setResponsiveCollapsed] = useState(false);

  const reset = () => {
    setSecondaryCollapsed(false);
    setPrimaryWidth(64);
    setSecondaryWidth(168);
    setResponsiveWidthPct(100);
  };

  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      {/* Double-left resizable + drag-to-collapse composition */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-step-12 text-text-2">
            Double-left siders · Primary {primaryWidth}px · Secondary{' '}
            {secondaryCollapsed ? 'collapsed (drag left past edge or ArrowLeft at min)' : `${secondaryWidth}px`}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setSecondaryCollapsed((prev) => !prev)}
            >
              {secondaryCollapsed ? 'Unfold secondary' : 'Collapse secondary'}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={reset}>
              Reset
            </Button>
          </div>
        </div>

        <Layout className="min-h-48 overflow-hidden rounded-md border border-outline-border">
          <Layout.Sider
            resizable
            width={primaryWidth}
            minWidth={48}
            maxWidth={140}
            onWidthChange={setPrimaryWidth}
            className="bg-(--od-shell)"
          >
            <div className="flex h-full flex-col items-center justify-between gap-2 text-step-12 text-text-0">
              {secondaryCollapsed ? (
                <button
                  type="button"
                  aria-label="Expand secondary sidebar"
                  onClick={() => setSecondaryCollapsed(false)}
                  className="grid size-8 place-items-center rounded-full border border-outline-border bg-bg-0 text-text-0 hover:bg-hover cursor-pointer"
                >
                  »
                </button>
              ) : (
                <span className="font-medium">Rail</span>
              )}
              <span className="text-step-11 text-text-muted">{primaryWidth}px</span>
            </div>
          </Layout.Sider>

          <Layout.Sider
            collapsible
            resizable
            collapsed={secondaryCollapsed}
            onCollapse={setSecondaryCollapsed}
            collapsedWidth={0}
            trigger={null}
            width={secondaryWidth}
            minWidth={110}
            maxWidth={240}
            onWidthChange={setSecondaryWidth}
          >
            <div className="flex flex-col gap-1 text-step-12 text-text-2">
              <span className="font-medium text-text-0">Explorer</span>
              <span>Drag the invisible edge divider left past min to collapse.</span>
            </div>
          </Layout.Sider>

          <Layout.Content as="div" className="flex items-center justify-center">
            <span className="text-step-13 text-text-2">Main workspace canvas</span>
          </Layout.Content>
        </Layout>
      </div>

      {/* Container-width responsive auto-collapse demo */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-3 text-step-12">
          <label htmlFor="layout-responsive-slider" className="font-medium text-text-0">
            Responsive width (collapses ≤ 380px to 60px)
          </label>
          <input
            id="layout-responsive-slider"
            type="range"
            min={40}
            max={100}
            value={responsiveWidthPct}
            onChange={(e) => setResponsiveWidthPct(Number(e.target.value))}
            className="min-w-28 flex-1 accent-(--od-action)"
          />
          <output
            htmlFor="layout-responsive-slider"
            className="font-mono text-step-11 text-text-muted tabular-nums"
          >
            {responsiveWidthPct}% ({responsiveCollapsed ? '60px' : '148px'})
          </output>
        </div>

        <div style={{ width: `${responsiveWidthPct}%` }} className="min-w-44">
          <Layout className="min-h-32 overflow-hidden rounded-md border border-outline-border">
            <Layout.Header className="min-h-10 px-3 text-step-12 font-medium">
              Header
            </Layout.Header>
            <Layout>
              <Layout.Sider
                width={148}
                collapseAt={380}
                onCollapse={setResponsiveCollapsed}
              >
                <span className="text-step-12 text-text-1">
                  {responsiveCollapsed ? 'Nav' : 'Responsive Sider'}
                </span>
              </Layout.Sider>
              <Layout.Content as="div" className="flex items-center justify-center p-3">
                <span className="text-step-12 text-text-2">Content</span>
              </Layout.Content>
            </Layout>
          </Layout>
        </div>
      </div>
    </div>
  );
}
