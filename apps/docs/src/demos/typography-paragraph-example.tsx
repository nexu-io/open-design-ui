import { Title, Paragraph } from 'open-design-ui/typography';

export function TypographyParagraphExample() {
  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-1.5">
        <Title level={4}>默认段落（body · 1.5）</Title>
        <Paragraph spacing="body">
          OpenDesign 段落组件默认将阅读宽度收敛在 76ch 以内，并以 1.5
          的行高承载正文说明与产品文案，确保桌面端与移动端都拥有稳定的视线换行节奏。
        </Paragraph>
      </section>

      <section className="flex flex-col gap-1.5">
        <Title level={4}>次要说明（tone=&quot;secondary&quot;）</Title>
        <Paragraph tone="secondary" spacing="body">
          辅助说明、注释与补充背景可使用 secondary
          语义色，在降低视觉权重的同时保留深浅色主题下的清晰可读性。
        </Paragraph>
      </section>

      <section className="flex flex-col gap-1.5">
        <Title level={4}>紧凑行高（tight · 1.25）</Title>
        <Paragraph spacing="tight">
          适用于空间紧凑的侧边面板、卡片摘要与多行元信息，在有限垂直高度中保持工整密排。
        </Paragraph>
      </section>

      <section className="flex flex-col gap-1.5">
        <Title level={4}>长文行高（prose · 1.7）</Title>
        <Paragraph spacing="prose">
          面向设计规范、发布日志与长篇技术说明，适度拉开行间留白，减少连续阅读时的视觉疲劳。
        </Paragraph>
      </section>
    </div>
  );
}
