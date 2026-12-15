import { Typography } from 'open-design-ui/typography';

const SAMPLE_COPY =
  'A design is a plan or specification for the construction of an object or system or for the implementation of an activity or process, or the result of that plan or specification in the form of a prototype, product or process. The verb to design expresses the process of developing a design. In some cases, the direct construction of an object without an explicit prior plan (such as in craft work, some engineering, coding, and graphic design) may also be considered to be a design activity. A design system collects reusable styles and components so teams can apply these decisions consistently across products and revisit them as their needs change.';

export function TypographyDemo() {
  return (
    <Typography className="flex w-full max-w-2xl flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Typography.Title level={1}>Design system</Typography.Title>
        <div className="flex flex-wrap items-center gap-3">
          <Typography.Link href="#typography">Underline on hover</Typography.Link>
          <Typography.Text delete>Line through</Typography.Text>
          <Typography.Text code>Code snippet</Typography.Text>
        </div>
      </div>

      <div className="grid gap-4">
        <div>
          <Typography.Title level={3} className="mb-2">Spacing body (1.5)</Typography.Title>
          <Typography.Paragraph spacing="body" tone="secondary">
            A design system collects reusable tokens, typography, and accessible components so teams
            can apply consistent visual decisions across products.
          </Typography.Paragraph>
        </div>

        <div>
          <Typography.Title level={3} className="mb-2">Spacing tight (1.25)</Typography.Title>
          <Typography.Paragraph spacing="tight">
            Tight line rhythm keeps multi-line captions and dense metadata compact without sacrificing
            legibility across light and dark themes.
          </Typography.Paragraph>
        </div>

        <div>
          <Typography.Title level={3} className="mb-2">Expandable ellipsis (4 lines)</Typography.Title>
          <Typography.Paragraph
            ellipsis={{
              rows: 4,
              expandable: true,
              expandLabel: 'Expand paragraph',
              collapseLabel: 'Collapse paragraph',
            }}
          >
            {SAMPLE_COPY}
          </Typography.Paragraph>
        </div>
      </div>
    </Typography>
  );
}
