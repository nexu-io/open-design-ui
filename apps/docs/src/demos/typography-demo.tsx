import { Typography } from 'open-design-ui/typography';

export function TypographyDemo() {
  return (
    <Typography className="grid gap-4">
      <Typography.Title level={1}>Design system</Typography.Title>
      <Typography.Paragraph>
        A design is a plan or specification for the construction of an object or system or for the
        implementation of an activity or process, or the result of that plan or specification in the form of a
        prototype, product or process. The verb to design expresses the process of developing a design.
      </Typography.Paragraph>
      <Typography.Paragraph>
        In some cases, the direct construction of an object without an explicit prior plan (such as in craft
        work, some engineering, coding, and graphic design) may also be considered to be a design activity.
      </Typography.Paragraph>
    </Typography>
  );
}
