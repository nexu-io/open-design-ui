import { Paragraph } from 'open-design-ui/typography';

export function TypographyParagraphExample() {
  const text =
    'A design is a plan or specification for the construction of an object or system or for the implementation of an activity or process, or the result of that plan or specification in the form of a prototype, product or process. The verb to design expresses the process of developing a design. In some cases, the direct construction of an object without an explicit prior plan (such as in craft work, some engineering, coding, and graphic design) may also be considered to be a design activity.';
  return (
    <div className="grid gap-6">
      <section className="grid gap-2">
        <strong>Default</strong>
        <Paragraph>{text}</Paragraph>
      </section>
      <section className="grid gap-2">
        <strong>Secondary</strong>
        <Paragraph tone="secondary">{text}</Paragraph>
      </section>
      <section className="grid gap-2">
        <strong>Spacing default</strong>
        <Paragraph spacing="body">{text}</Paragraph>
      </section>
      <section className="grid gap-2">
        <strong>Spacing close</strong>
        <Paragraph spacing="tight">{text}</Paragraph>
      </section>
    </div>
  );
}
