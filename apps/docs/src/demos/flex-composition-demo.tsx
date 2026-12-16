import { Flex } from 'open-design-ui/flex';
import { RiFolderLine } from 'open-design-ui/icons';

export function FlexCompositionDemo() {
  return (
    <Flex align="center" className="w-full rounded-xl bg-(--od-shell) p-4">
      <RiFolderLine />
      <Flex vertical flex={1} gap={2}>
        <strong>项目资料</strong>
        <span>文档与设计资源</span>
      </Flex>
      <span>6 个文件</span>
      <span>协作中</span>
    </Flex>
  );
}
