import { Space } from 'open-design-ui/space';
import { Text, Link } from 'open-design-ui/typography';

export function TypographyTextExample() {
  return (
    <Space direction="vertical" size="md">
      <Space size="md" wrap>
        <Text>默认文本</Text>
        <Text tone="secondary">次要文本</Text>
        <Text tone="success">成功文本</Text>
        <Text tone="warning">警告文本</Text>
        <Text tone="danger">危险文本</Text>
        <Text disabled>禁用文本</Text>
      </Space>

      <Space size="md" wrap>
        <Text strong>加粗文本</Text>
        <Text italic>斜体文本</Text>
        <Text underline>下划线文本</Text>
        <Text delete>删除线文本</Text>
        <Text code>Code snippet</Text>
        <Text kbd>⌘K</Text>
      </Space>

      <Space size="md" wrap>
        <Link href="#typography-inherit" onClick={(event) => event.preventDefault()}>
          默认继承色链接（悬停显示下划线）
        </Link>
        <Link href="#typography-link" tone="link" onClick={(event) => event.preventDefault()}>
          链接色超链接（tone=&quot;link&quot;）
        </Link>
        <Link href="#typography-disabled" disabled>
          禁用链接
        </Link>
      </Space>
    </Space>
  );
}
