import { useState } from 'react';
import { Flex } from 'open-design-ui/flex';
import { Button } from 'open-design-ui/button';
import { Text } from 'open-design-ui/typography';

const WRAP_ITEMS = [
  '按钮 Button',
  '分割线 Divider',
  '弹性布局 Flex',
  '栅格 Grid',
  '布局 Layout',
  '瀑布流 Masonry',
  '间距 Space',
  '分隔面板 Splitter',
  '深色模式 DarkMode',
  '弹性滑块 BendSlider',
] as const;

export function FlexWrapDemo() {
  const [wrap, setWrap] = useState(true);

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex align="center" justify="between" wrap gap="sm">
        <Flex gap="xs">
          <Button
            type="button"
            size="xs"
            variant={wrap ? 'primary' : 'secondary'}
            onClick={() => setWrap(true)}
          >
            自动换行 wrap
          </Button>
          <Button
            type="button"
            size="xs"
            variant={!wrap ? 'primary' : 'secondary'}
            onClick={() => setWrap(false)}
          >
            单行 nowrap
          </Button>
        </Flex>
        <Text size="xs" tone="muted">
          {wrap ? '超出宽度自动折行' : '超出宽度保持单行滚动'}
        </Text>
      </Flex>

      <div className="w-full overflow-x-auto rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-4">
        <Flex wrap={wrap} gap={['sm', 'sm']}>
          {WRAP_ITEMS.map((label) => (
            <Button key={label} type="button" size="sm" variant="secondary" className="shrink-0">
              {label}
            </Button>
          ))}
        </Flex>
      </div>
    </Flex>
  );
}
