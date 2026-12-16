import { Paragraph } from 'open-design-ui/typography';

const TYPOGRAPHY_LONG_COPY =
  'A design is a plan or specification for the construction of an object or system or for the implementation of an activity or process, or the result of that plan or specification in the form of a prototype, product or process. The verb to design expresses the process of developing a design. In some cases, the direct construction of an object without an explicit prior plan (such as in craft work, some engineering, coding, and graphic design) may also be considered to be a design activity. A design system collects reusable styles and components so teams can apply these decisions consistently across products and revisit them as their needs change.';

export function TypographyEllipsisExample() {
  return (
    <Paragraph
      ellipsis={{
        rows: 4,
        expandable: true,
        expandLabel: '展开文本',
        collapseLabel: '收起文本',
      }}
    >
      {TYPOGRAPHY_LONG_COPY}
    </Paragraph>
  );
}
