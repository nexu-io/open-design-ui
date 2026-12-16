import { useState } from 'react';
import { Flex } from 'open-design-ui/flex';
import { Splitter } from 'open-design-ui/splitter';
import { Text, Paragraph } from 'open-design-ui/typography';

export function SplitterHorizontalDemo() {
  const [sizes, setSizes] = useState<number[]>([50, 50]);

  return (
    <Flex vertical gap="sm" className="w-full">
      <Splitter
        orientation="horizontal"
        sizes={sizes}
        defaultSizes={[50, 50]}
        onResize={setSizes}
        className="h-56 overflow-hidden rounded-lg border border-border bg-bg-0"
      >
        <Splitter.Panel min={20} max={80} className="bg-(--od-shell) p-5">
          <Flex vertical gap="xs">
            <Flex justify="between" align="baseline" gap="sm">
              <Text strong>左侧面板</Text>
              <Text size="xs" tone="muted" className="font-mono tabular-nums">
                {Math.round(sizes[0])}%
              </Text>
            </Flex>
            <Paragraph spacing="body" tone="secondary" className="text-step-12">
              目录与工具
            </Paragraph>
          </Flex>
        </Splitter.Panel>
        <Splitter.Panel min={20} max={80} className="bg-surface p-5">
          <Flex vertical gap="xs">
            <Flex justify="between" align="baseline" gap="sm">
              <Text strong>右侧面板</Text>
              <Text size="xs" tone="muted" className="font-mono tabular-nums">
                {Math.round(sizes[1])}%
              </Text>
            </Flex>
            <Paragraph spacing="body" tone="secondary" className="text-step-12">
              预览与内容
            </Paragraph>
          </Flex>
        </Splitter.Panel>
      </Splitter>

      <output className="font-mono text-step-12 text-text-muted tabular-nums">
        左侧面板：{Math.round(sizes[0])}%
      </output>
    </Flex>
  );
}
