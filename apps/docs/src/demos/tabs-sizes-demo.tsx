import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';

export function TabsSizesDemo() {
  const [size, setSize] = useState<'md' | 'mini' | 'small' | 'large'>('md');
  const [variant, setVariant] = useState<'text' | 'rounded' | 'capsule'>('text');
  const ids = Array.from({ length: 3 }, (_, i) => String(i + 1));
  return (
    <div className="grid gap-7 w-full min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        尺寸{' '}
        {(
          [
            ['md', '默认'],
            ['mini', '迷你'],
            ['small', '小'],
            ['large', '大'],
          ] as const
        ).map(([value, text]) => (
          <button
            type="button"
            key={value}
            aria-pressed={size === value}
            className="rounded-full px-2 py-1 aria-pressed:bg-(--od-action) aria-pressed:text-(--od-on-action)"
            onClick={() => setSize(value)}
          >
            {text}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        类型{' '}
        {(
          [
            ['text', '文本'],
            ['rounded', '圆角'],
            ['capsule', '胶囊'],
          ] as const
        ).map(([value, text]) => (
          <button
            type="button"
            key={value}
            aria-pressed={variant === value}
            className="rounded-full px-2 py-1 aria-pressed:bg-(--od-action) aria-pressed:text-(--od-on-action)"
            onClick={() => setVariant(value)}
          >
            {text}
          </button>
        ))}
      </div>
      <Tabs variant={variant} size={size} defaultValue="1" className="w-full min-w-0 gap-y-8">
        <TabsList aria-label="标签页">
          {ids.map((id) => (
            <TabsTrigger value={id} key={id}>
              Tab {id}
            </TabsTrigger>
          ))}
        </TabsList>
        {ids.map((id) => (
          <TabsPanel value={id} key={id} className="text-center leading-relaxed">
            标签 {id} 的内容
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  );
}
