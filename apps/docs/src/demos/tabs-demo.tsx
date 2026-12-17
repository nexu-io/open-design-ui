import { useState } from 'react';
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTrigger,
  type TabsPosition,
  type TabsSize,
  type TabsVariant,
} from 'open-design-ui/tabs';

const VARIANTS: TabsVariant[] = ['line', 'text', 'rounded', 'capsule', 'sliding'];
const SIZES: TabsSize[] = ['mini', 'small', 'large'];
const POSITIONS: TabsPosition[] = ['top', 'bottom', 'left', 'right'];

export function TabsDemo() {
  const [variant, setVariant] = useState<TabsVariant>('sliding');
  const [size, setSize] = useState<TabsSize>('small');
  const [position, setPosition] = useState<TabsPosition>('top');

  const [editableTabs, setEditableTabs] = useState([
    { value: 'tab-1', label: 'Tab 1' },
    { value: 'tab-2', label: 'Tab 2' },
    { value: 'tab-3', label: 'Tab 3' },
  ]);
  const [nextIndex, setNextIndex] = useState(4);
  const [activeEditable, setActiveEditable] = useState<string>('tab-1');

  const handleAdd = () => {
    const id = `tab-${nextIndex}`;
    setEditableTabs((prev) => [...prev, { value: id, label: `Tab ${nextIndex}` }]);
    setActiveEditable(id);
    setNextIndex((n) => n + 1);
  };

  const handleRemove = (removedValue: string) => {
    setEditableTabs((prev) => {
      const idx = prev.findIndex((t) => t.value === removedValue);
      const next = prev.filter((t) => t.value !== removedValue);
      if (activeEditable === removedValue && next.length > 0) {
        setActiveEditable(next[Math.min(idx, next.length - 1)].value);
      }
      return next;
    });
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3 text-step-12 text-text-2">
        <label className="inline-flex items-center gap-1.5">
          <span>Variant</span>
          <select
            value={variant}
            onChange={(event) => setVariant(event.target.value as TabsVariant)}
            className="rounded-sm border border-outline-border bg-bg-0 px-2 py-1 text-text-0"
          >
            {VARIANTS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="inline-flex items-center gap-1.5">
          <span>Size</span>
          <select
            value={size}
            onChange={(event) => setSize(event.target.value as TabsSize)}
            className="rounded-sm border border-outline-border bg-bg-0 px-2 py-1 text-text-0"
          >
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="inline-flex items-center gap-1.5">
          <span>Position</span>
          <select
            value={position}
            onChange={(event) => setPosition(event.target.value as TabsPosition)}
            className="rounded-sm border border-outline-border bg-bg-0 px-2 py-1 text-text-0"
          >
            {POSITIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Tabs defaultValue="overview" variant={variant} size={size} position={position}>
        <TabsList aria-label="Workspace views">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tokens">Tokens</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="archive" disabled>
            Archive
          </TabsTrigger>
          {variant === 'line' ? <TabsIndicator /> : null}
        </TabsList>
        <TabsPanel value="overview">
          Review project components, status, and recent changes.
        </TabsPanel>
        <TabsPanel value="tokens">
          Inspect semantic color, spacing, and typography tokens.
        </TabsPanel>
        <TabsPanel value="usage">
          Follow keyboard navigation and composition guidelines.
        </TabsPanel>
        <TabsPanel value="archive">Archived items are unavailable.</TabsPanel>
      </Tabs>

      <Tabs defaultValue="s-1" variant="line">
        <TabsList scrollable aria-label="Scrollable tabs">
          {Array.from({ length: 12 }, (_, idx) => (
            <TabsTrigger key={idx} value={`s-${idx + 1}`}>
              Tab {idx + 1}
            </TabsTrigger>
          ))}
        </TabsList>
        {Array.from({ length: 12 }, (_, idx) => (
          <TabsPanel key={idx} value={`s-${idx + 1}`}>
            Scrollable panel {idx + 1}
          </TabsPanel>
        ))}
      </Tabs>

      <Tabs
        value={activeEditable}
        onValueChange={(value) => setActiveEditable(String(value))}
        variant="rounded"
        editable
        onAdd={handleAdd}
        onRemove={handleRemove}
      >
        <TabsList aria-label="Editable tabs">
          {editableTabs.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {editableTabs.map((item) => (
          <TabsPanel key={item.value} value={item.value}>
            Content for {item.label}
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  );
}
