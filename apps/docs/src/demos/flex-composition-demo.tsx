import { useState } from 'react';
import { Flex } from 'open-design-ui/flex';
import { Text, Title, Paragraph } from 'open-design-ui/typography';
import { Button } from 'open-design-ui/button';

export function FlexCompositionDemo({ assetBase = '' }: { assetBase?: string } = {}) {
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <Flex
      wrap
      gap="lg"
      align="stretch"
      className="w-full overflow-hidden rounded-xl border border-(--od-border-subtle) bg-card p-3"
    >
      <img
        src={assetBase + '/assets/example-images/0586-4d31c24798ef-thumb.webp'}
        alt="Open Design 视觉规范示例图"
        width={640}
        height={427}
        className="h-44 w-full shrink-0 rounded-lg object-cover sm:w-56"
      />
      <Flex vertical justify="between" gap="md" flex={1} className="min-w-52 py-1">
        <Flex vertical gap="xs">
          <Text size="xs" tone="muted" className="font-mono">
            OPEN DESIGN SYSTEM · V33
          </Text>
          <Title level={4}>用统一的布局语法组织图文界面</Title>
          <Paragraph spacing="body" tone="secondary">
            外层横向 Flex 负责图文并排，内层纵向 Flex 搭配 justify=&quot;between&quot;
            将标题摘要与底部操作稳定锚定在卡片两端。
          </Paragraph>
        </Flex>

        <Flex justify="between" align="center" wrap gap="sm">
          <Text size="xs" tone="muted">
            间距 Token：gap=&quot;lg&quot; · 18px
          </Text>
          <Flex gap="xs">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setBookmarked((prev) => !prev)}
            >
              {bookmarked ? '已收藏' : '收藏'}
            </Button>
            <Button type="button" size="sm" variant="primary">
              开始使用
            </Button>
          </Flex>
        </Flex>
      </Flex>
    </Flex>
  );
}
