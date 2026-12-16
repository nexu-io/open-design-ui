import { Paragraph } from 'open-design-ui/typography';

const TYPOGRAPHY_LONG_COPY =
  '设计系统将可复用的色彩、字阶、圆角、间距变量与无障碍组件沉淀为单一事实源，帮助设计与工程团队在不同产品界面中保持一致的视觉秩序与交互反馈。当段落信息较长且页面空间有限时，可以通过行数截断与右侧操控按钮按需展开阅读，既保持整体版面的呼吸感，又不丢失完整上下文说明，也便于团队随着业务演进持续回顾和更新设计规范。';

export function TypographyEllipsisExample() {
  return (
    <Paragraph
      ellipsis={{
        rows: 2,
        expandable: true,
        expandLabel: '展开文本',
        collapseLabel: '收起文本',
      }}
    >
      {TYPOGRAPHY_LONG_COPY}
    </Paragraph>
  );
}
