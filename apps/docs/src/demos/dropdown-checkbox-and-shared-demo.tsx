import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import {
  createDropdownHandle,
  Dropdown,
  DropdownCheckboxItem,
  DropdownContent,
  DropdownGroupLabel,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from 'open-design-ui/dropdown';
import { RiMore2Line } from 'open-design-ui/icons';

interface LayerRow {
  id: string;
  name: string;
}

const LAYERS: readonly LayerRow[] = [
  { id: 'hero', name: 'Hero Banner' },
  { id: 'title', name: 'Main Title' },
  { id: 'cta', name: 'CTA Button' },
];

const layerMenuHandle = createDropdownHandle<LayerRow>();

export function DropdownCheckboxAndSharedDemo() {
  const [pinned, setPinned] = useState<Record<string, boolean>>({ hero: true });
  const [log, setLog] = useState('点击任意图层右侧按钮复用同一份弹层菜单');

  return (
    <div className="flex w-full max-w-[320px] flex-col gap-2">
      {LAYERS.map((layer) => (
        <div
          key={layer.id}
          className="flex items-center justify-between rounded-lg border border-outline-border bg-card px-3 py-1.5 text-step-13 text-text-0"
        >
          <span>
            {layer.name}
            {pinned[layer.id] ? ' · 已固定' : ''}
          </span>
          <DropdownTrigger
            handle={layerMenuHandle}
            payload={layer}
            render={
              <Button
                type="button"
                variant="ghost"
                size="xxs"
                aria-label={`${layer.name} 操作`}
                icon={<RiMore2Line />}
              />
            }
          />
        </div>
      ))}

      <Dropdown handle={layerMenuHandle}>
        {({ payload }) => (
          <DropdownContent density="compact" placement="bottom-end">
            <DropdownGroupLabel>{payload?.name ?? '图层'}</DropdownGroupLabel>
            <DropdownCheckboxItem
              checked={payload ? Boolean(pinned[payload.id]) : false}
              onCheckedChange={(checked) => {
                if (!payload) return;
                setPinned((prev) => ({ ...prev, [payload.id]: checked }));
                setLog(`${checked ? '固定' : '取消固定'} ${payload.name}`);
              }}
            >
              固定在顶部
            </DropdownCheckboxItem>
            <DropdownSeparator />
            <DropdownItem onClick={() => payload && setLog(`复制 ${payload.name}`)}>
              复制图层
            </DropdownItem>
            <DropdownItem
              tone="danger"
              onClick={() => payload && setLog(`删除 ${payload.name}`)}
            >
              删除图层
            </DropdownItem>
          </DropdownContent>
        )}
      </Dropdown>
      <output className="text-step-12 text-text-muted">{log}</output>
    </div>
  );
}
