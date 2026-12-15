import type { ComponentType } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from 'open-design-ui/button';
import { IconButton } from 'open-design-ui/icon-button';
import { RiMusic2Line } from 'open-design-ui/icons';
import { Slider } from 'open-design-ui/slider';
import { Alert, type AlertVariant } from 'open-design-ui/alert';
import { Avatar, type AvatarSize } from 'open-design-ui/avatar';
import { Badge, type BadgeVariant } from 'open-design-ui/badge';
import { Divider, type DividerHairline } from 'open-design-ui/divider';
import { Space, type SpaceSize } from 'open-design-ui/space';
import { Link, Paragraph, Text, Title } from 'open-design-ui/typography';
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTrigger,
} from 'open-design-ui/tabs';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'open-design-ui/breadcrumb';
import { Pagination } from 'open-design-ui/pagination';
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
  type DropdownPlacement,
} from 'open-design-ui/dropdown';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  type PopoverPlacement,
} from 'open-design-ui/popover';
import type { IconName } from './icons';
import { ButtonDemo } from './demos/button-demo';
import buttonCode from './demos/button-demo.tsx?raw';
import { IconButtonDemo } from './demos/icon-button-demo';
import iconButtonCode from './demos/icon-button-demo.tsx?raw';
import { SliderDemo } from './demos/slider-demo';
import sliderCode from './demos/slider-demo.tsx?raw';
import { AlertDemo } from './demos/alert-demo';
import alertCode from './demos/alert-demo.tsx?raw';
import { AvatarDemo } from './demos/avatar-demo';
import avatarCode from './demos/avatar-demo.tsx?raw';
import { BadgeDemo } from './demos/badge-demo';
import badgeCode from './demos/badge-demo.tsx?raw';
import { DividerDemo } from './demos/divider-demo';
import dividerCode from './demos/divider-demo.tsx?raw';
import { SpaceDemo } from './demos/space-demo';
import spaceCode from './demos/space-demo.tsx?raw';
import { TypographyDemo } from './demos/typography-demo';
import typographyCode from './demos/typography-demo.tsx?raw';
import { TabsDemo } from './demos/tabs-demo';
import tabsCode from './demos/tabs-demo.tsx?raw';
import { BreadcrumbDemo } from './demos/breadcrumb-demo';
import breadcrumbCode from './demos/breadcrumb-demo.tsx?raw';
import { PaginationDemo } from './demos/pagination-demo';
import paginationCode from './demos/pagination-demo.tsx?raw';
import { DropdownDemo } from './demos/dropdown-demo';
import dropdownCode from './demos/dropdown-demo.tsx?raw';
import { PopoverDemo } from './demos/popover-demo';
import popoverCode from './demos/popover-demo.tsx?raw';

const buttonVariants: { variant: ButtonVariant; label: string }[] = [
  { variant: 'primary', label: 'Save' },
  { variant: 'secondary', label: 'Cancel' },
  { variant: 'ghost', label: 'Details' },
  { variant: 'danger', label: 'Delete' },
  { variant: 'plain', label: 'Plain' },
];
const buttonSizes: ButtonSize[] = ['sm', 'md', 'lg'];

function ButtonVariants() {
  return (
    <div className="demo-row">
      {buttonVariants.map(({ variant, label }) => (
        <Button key={variant} type="button" variant={variant}>{label}</Button>
      ))}
    </div>
  );
}

function ButtonStates() {
  return (
    <div className="demo-row">
      <Button type="button" variant="primary" data-preview-state="hover">Hover</Button>
      <Button type="button" variant="primary" data-preview-state="active">Pressed</Button>
      <Button type="button" variant="primary" data-preview-state="focus">Focus</Button>
      <Button type="button" loading>Saving</Button>
      <Button type="button" disabled>Disabled</Button>
    </div>
  );
}

function ButtonSizes() {
  return (
    <div className="demo-row">
      {buttonSizes.map((size) => (
        <Button key={size} type="button" size={size}>{size.toUpperCase()}</Button>
      ))}
    </div>
  );
}

function DisabledSlider() {
  return (
    <div className="range-demo">
      <div className="range-label"><span>Opacity</span><span>60%</span></div>
      <Slider label="Disabled opacity" min={0} max={100} value={60} disabled onCommit={() => {}} />
    </div>
  );
}

const alertVariantList: { variant: AlertVariant; title: string; description: string }[] = [
  { variant: 'info', title: 'Workspace update', description: 'Activity updates are visible in the project log.' },
  { variant: 'success', title: 'Upload complete', description: 'Your file was uploaded successfully.' },
  { variant: 'warning', title: 'Unsaved changes', description: 'Save your edits before leaving this page.' },
  { variant: 'error', title: 'Upload failed', description: 'Check your connection and try again.' },
  { variant: 'neutral', title: 'Read-only view', description: 'Request edit access from a workspace owner.' },
];

const avatarSizeList: AvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];
const badgeVariantList: BadgeVariant[] = ['danger', 'brand', 'success', 'warning', 'info', 'neutral'];
const dividerHairlineSteps: DividerHairline[] = ['faint', 'subtle', 'default', 'strong'];
const spaceScaleSteps: SpaceSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

function AlertVariants() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2.5">
      {alertVariantList.map(({ variant, title, description }) => (
        <Alert key={variant} variant={variant} title={title} description={description} className="w-full" />
      ))}
    </div>
  );
}

function AlertCompact() {
  return (
    <div className="flex flex-wrap gap-2.5">
      <Alert variant="info" description="Project settings apply immediately." />
      <Alert variant="success" showIcon={false} description="Saved without icon." />
    </div>
  );
}

function AvatarSizesDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="demo-row">
        {avatarSizeList.map((size) => (
          <Avatar key={`circle-${size}`} size={size} fallback={size.toUpperCase()} alt={`Circle ${size}`} />
        ))}
      </div>
      <div className="demo-row">
        {avatarSizeList.map((size) => (
          <Avatar key={`square-${size}`} size={size} shape="square" fallback={size.toUpperCase()} alt={`Square ${size}`} />
        ))}
      </div>
    </div>
  );
}

function BadgeVariantsDemo() {
  return (
    <div className="demo-row">
      {badgeVariantList.map((variant, index) => (
        <Badge key={variant} variant={variant} count={index === 0 ? 120 : (index + 1) * 4} />
      ))}
      <Badge dot variant="danger" label="Unread status" />
      <Badge count={0} showZero variant="neutral" />
    </div>
  );
}

function DividerPlacements() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Divider titlePlacement="start">Start</Divider>
      <Divider titlePlacement="center">Center</Divider>
      <Divider titlePlacement="end">End</Divider>
    </div>
  );
}

function DividerHairlines() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {dividerHairlineSteps.map((hairline) => (
        <Divider key={hairline} hairline={hairline}>
          {hairline}
        </Divider>
      ))}
    </div>
  );
}

function SpaceScale() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {spaceScaleSteps.map((size) => (
        <Space key={size} size={size}>
          <Text tone="secondary" size="xs" className="w-6 uppercase">{size}</Text>
          <Button type="button" size="sm">One</Button>
          <Button type="button" size="sm">Two</Button>
          <Button type="button" size="sm">Three</Button>
        </Space>
      ))}
    </div>
  );
}

function SpaceSplitExample() {
  return (
    <Space size="md" split={<Divider orientation="vertical" />}>
      <Link href="#design">Design</Link>
      <Link href="#develop">Develop</Link>
      <Link href="#ship">Ship</Link>
    </Space>
  );
}

function TypographyHeadings() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <Title level={1}>Heading 1 · T7</Title>
      <Title level={2}>Heading 2 · T6</Title>
      <Title level={3}>Heading 3 · T5</Title>
      <Title level={4}>Heading 4 · T3</Title>
      <Title level={5}>Heading 5 · T2</Title>
    </div>
  );
}

function TypographyTextAndLinks() {
  return (
    <Space direction="vertical" size="sm">
      <Space size="md" wrap>
        <Text>Default</Text>
        <Text tone="secondary">Secondary</Text>
        <Text tone="muted">Muted</Text>
        <Text tone="accent">Accent</Text>
        <Text tone="success">Success</Text>
        <Text tone="warning">Warning</Text>
        <Text tone="danger">Danger</Text>
      </Space>
      <Space size="md" wrap>
        <Text strong>Strong</Text>
        <Text italic>Italic</Text>
        <Text underline>Underline</Text>
        <Text delete>Deleted</Text>
        <Text code>npm install</Text>
        <Text kbd>⌘K</Text>
        <Text disabled>Disabled</Text>
      </Space>
      <Space size="md" wrap>
        <Link href="#hover" data-preview-state="hover">Hover link</Link>
        <Link href="#focus" data-preview-state="focus">Focus link</Link>
        <Link href="#disabled" disabled>Disabled link</Link>
      </Space>
    </Space>
  );
}

function TypographyParagraphSpacing() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <Paragraph spacing="tight" tone="secondary">
        Tight rhythm (1.25) keeps compact metadata or multi-line captions crisp inside narrow panels.
      </Paragraph>
      <Paragraph spacing="body">
        Body rhythm (1.5) is the default reading cadence for product descriptions and UI copy.
      </Paragraph>
      <Paragraph spacing="prose">
        Prose rhythm (1.7) opens up long-form documentation and release notes for sustained reading.
      </Paragraph>
    </div>
  );
}

const dropdownPlacements: { placement: DropdownPlacement; label: string }[] = [
  { placement: 'top-start', label: 'Top start' },
  { placement: 'bottom-start', label: 'Bottom start' },
  { placement: 'bottom-end', label: 'Bottom end' },
];

function DropdownPlacements() {
  return (
    <div className="demo-row">
      {dropdownPlacements.map(({ placement, label }) => (
        <Dropdown key={placement}>
          <DropdownTrigger>{label}</DropdownTrigger>
          <DropdownContent placement={placement}>
            <DropdownItem>Rename</DropdownItem>
            <DropdownItem>Duplicate</DropdownItem>
            <DropdownItem tone="danger">Delete</DropdownItem>
          </DropdownContent>
        </Dropdown>
      ))}
    </div>
  );
}

const popoverPlacements: PopoverPlacement[] = [
  'top-start',
  'top',
  'top-end',
  'left',
  'right',
  'bottom-start',
  'bottom',
  'bottom-end',
];

function PopoverPlacements() {
  return (
    <div className="demo-row">
      {popoverPlacements.map((placement) => (
        <Popover key={placement}>
          <PopoverTrigger>{placement}</PopoverTrigger>
          <PopoverContent placement={placement} className="w-52">
            <PopoverTitle>{placement}</PopoverTitle>
            <PopoverDescription>Anchored with automatic collision handling.</PopoverDescription>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}

function PopoverWithoutArrow() {
  return (
    <Popover>
      <PopoverTrigger>Open without arrow</PopoverTrigger>
      <PopoverContent arrow={false} placement="bottom-start" className="w-60">
        <PopoverTitle>Flat anchor</PopoverTitle>
        <PopoverDescription>Disable the arrow when aligning flush with a toolbar edge.</PopoverDescription>
        <div className="mt-2 flex justify-end">
          <PopoverClose>Close</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}

type Example = { title: string; Demo: ComponentType; description?: string };
type Prop = [name: string, type: string, defaultValue: string, description: string];
type ComponentDocs = {
  icon: IconName;
  Preview: ComponentType;
  code: string;
  examples: Example[];
  props: Prop[];
  guidance: string[];
  migration: string;
};

export const componentDocs: Partial<Record<string, ComponentDocs>> = {
  button: {
    icon: 'cursor-line',
    Preview: ButtonDemo,
    code: buttonCode.trim(),
    migration: 'Map the existing action to a Button variant and size. Preserve native type (especially submit), handlers, disabled and loading behavior, and visible or accessible labels.',
    examples: [
      { title: 'Variants', Demo: ButtonVariants, description: 'Use primary for the main action, secondary for alternatives, ghost for low-emphasis actions and danger for destructive actions. Plain keeps the layout and surface supplied by the caller.' },
      { title: 'Sizes', Demo: ButtonSizes, description: 'Match neighboring controls to the same size.' },
      { title: 'Interaction states', Demo: ButtonStates, description: 'Hover, pressed and focus are shown side by side for visual review.' },
    ],
    props: [
      ['variant', '"primary" | "secondary" | "danger" | "ghost" | "plain"', '"secondary"', 'Sets emphasis. Use plain to keep the surrounding layout and styles with keyboard focus.'],
      ['size', '"sm" | "md" | "lg"', '"md"', 'Sets the control height, padding and label size.'],
      ['type', '"button" | "submit" | "reset"', 'Browser default', 'Use button for regular actions and submit for form submission.'],
      ['icon', 'ReactNode', '—', 'Renders a leading icon.'],
      ['loading', 'boolean', 'false', 'Shows a spinner and disables activation.'],
      ['disabled', 'boolean', 'false', 'Disables activation using native button semantics.'],
    ],
    guidance: [
      'Use an action label that describes the outcome, such as Save changes.',
      'Tab moves focus to the button. Enter or Space activates it.',
      'Use the shared IconButton for icon-only actions and provide an accessible name.',
    ],
  },
  'icon-button': {
    icon: 'music-2-line',
    Preview: IconButtonDemo,
    code: iconButtonCode.trim(),
    migration: 'Preserve the icon, accessible name, tooltip, disabled state and native button behavior.',
    examples: [
      {
        title: 'Sizes',
        Demo: () => (
          <div className="demo-row">
            {buttonSizes.map((size) => (
              <IconButton key={size} type="button" size={size} aria-label="Add music" icon={<RiMusic2Line />} />
            ))}
          </div>
        ),
      },
      {
        title: 'Disabled',
        Demo: () => <IconButton type="button" disabled aria-label="Add music" icon={<RiMusic2Line />} />,
      },
    ],
    props: [
      ['icon', 'ReactNode', 'Required', 'The icon displayed in the square button.'],
      ['aria-label', 'string', 'Required', 'Names the action for assistive technology.'],
      ['variant', '"primary" | "secondary" | "danger" | "ghost" | "plain"', '"ghost"', 'Sets emphasis. Use plain to keep the surrounding layout and styles with keyboard focus.'],
      ['size', '"sm" | "md" | "lg"', '"md"', 'Sets both width and height to 24, 28 or 32 pixels.'],
      ['disabled', 'boolean', 'false', 'Disables native button activation.'],
    ],
    guidance: [
      'Name the action, for example Add music. Use aria-pressed for a two-state toggle with a stable label.',
      'Use type="button" for toolbar actions. Enter and Space activate the focused control.',
    ],
  },
  slider: {
    icon: 'equalizer-line',
    Preview: SliderDemo,
    code: sliderCode.trim(),
    migration: 'Keep the range, step, accessible label and committed value. Use onPreview for transient feedback and onCommit for persistence.',
    examples: [
      { title: 'Disabled', Demo: DisabledSlider, description: 'Disable the slider when the value cannot be edited in the current state.' },
    ],
    props: [
      ['label', 'string', 'Required', 'Provides the accessible name.'],
      ['value', 'number', 'Required', 'The committed value controlled by the caller.'],
      ['min / max', 'number', 'Required', 'Set the lower and upper bounds.'],
      ['step', 'number', '1', 'Sets the increment for pointer and keyboard changes.'],
      ['onPreview', '(next: number) => void', '—', 'Receives temporary values while editing.'],
      ['onCommit', '(next: number) => void', 'Required', 'Receives the changed value when the edit commits.'],
      ['onTrack', '() => void', '—', 'Records the interaction at a commit boundary.'],
      ['disabled', 'boolean', 'false', 'Prevents editing by pointer and keyboard.'],
    ],
    guidance: [
      'Give the thumb an accessible name and keep the current value visible beside the track.',
      'Arrow keys adjust the value by one step. Escape or right-click cancels an active drag.',
      'Keep provisional feedback in onPreview and persist changes from onCommit.',
    ],
  },
  alert: {
    icon: 'eye-line',
    Preview: AlertDemo,
    code: alertCode.trim(),
    migration: 'Replace ad-hoc notice banners with Alert. Map tone to variant, keep warning/error as role="alert" and info/success as role="status", and provide an accessible closeLabel when closable.',
    examples: [
      { title: 'Variants', Demo: AlertVariants, description: 'Use info, success, warning, error, or neutral tones to communicate message urgency.' },
      { title: 'Compact & iconless', Demo: AlertCompact, description: 'Omit title for a compact pill banner, or pass showIcon={false} when the message itself communicates status.' },
    ],
    props: [
      ['variant', '"info" | "success" | "warning" | "error" | "neutral"', '"info"', 'Sets the semantic background and foreground tokens as well as the default live-region role.'],
      ['title', 'ReactNode', '—', 'Optional heading; switches the container from pill geometry to a rounded card.'],
      ['description', 'ReactNode', '—', 'Primary message body.'],
      ['icon', 'ReactNode', 'Geometric SVG', 'Custom leading icon slot when showIcon is true.'],
      ['showIcon', 'boolean', 'true', 'Controls whether the leading icon is rendered.'],
      ['closable', 'boolean', 'false', 'Renders an accessible dismiss button.'],
      ['onClose', '() => void', '—', 'Called when the dismiss button is clicked.'],
      ['closeLabel', 'string', '"Close alert"', 'Accessible label for the dismiss button.'],
      ['action', 'ReactNode', '—', 'Optional trailing action control.'],
    ],
    guidance: [
      'Use role="alert" (default on warning and error) only for time-sensitive issues; keep routine updates on role="status".',
      'Provide a descriptive closeLabel when multiple closable alerts appear in the same view.',
      'Prefer concise single-sentence copy so alerts remain scannable on narrow viewports.',
    ],
  },
  avatar: {
    icon: 'robot-line',
    Preview: AvatarDemo,
    code: avatarCode.trim(),
    migration: 'Replace custom circular/square user thumbnails with Avatar and AvatarGroup. Pass alt for accessibility and fallback initials or an icon for broken or missing image URLs.',
    examples: [
      { title: 'Sizes and shapes', Demo: AvatarSizesDemo, description: 'Compare xs through xl presets across circular and rounded-square shapes.' },
    ],
    props: [
      ['src', 'string', '—', 'Image URL; falls back automatically if loading fails.'],
      ['alt', 'string', '—', 'Accessible label for the image or fallback representation.'],
      ['fallback', 'ReactNode', '—', 'Custom fallback content (typically initials) when no image is displayed.'],
      ['icon', 'ReactNode', 'Default user SVG', 'Fallback icon rendered when no image, fallback, or children are present.'],
      ['size', '"xs" | "sm" | "md" | "lg" | "xl" | number', '"md"', 'Sets dimensions from 24 to 56 px or a custom pixel number.'],
      ['shape', '"circle" | "square"', '"circle"', 'Controls circular vs rounded-square corner radius.'],
      ['variant', '"neutral" | "accent" | "inverted"', '"neutral"', 'Sets surface and text tokens for initials/icon fallbacks.'],
      ['interactive', 'boolean', 'false', 'Renders a focusable native button with hover, active, and focus states.'],
      ['AvatarGroup max', 'number', '—', 'Caps visible avatars and renders a +N overflow counter with ring cutouts.'],
    ],
    guidance: [
      'Always provide alt so both loaded images and fallback initials remain meaningful to screen readers.',
      'Use AvatarGroup with max to prevent long collaborator lists from wrapping awkwardly.',
      'Enable interactive only when activating the avatar triggers a profile menu or upload action.',
    ],
  },
  badge: {
    icon: 'shapes-line',
    Preview: BadgeDemo,
    code: badgeCode.trim(),
    migration: 'Wrap target controls with Badge to position unread counts or status dots in the top-right corner, or omit children for standalone counters.',
    examples: [
      { title: 'Variants & standalone', Demo: BadgeVariantsDemo, description: 'Render standalone count pills, overflow caps (99+), zero counts with showZero, or compact status dots.' },
    ],
    props: [
      ['count', 'number', '—', 'Numeric count displayed in the badge. Hidden when <= 0 unless showZero is true.'],
      ['overflowCount', 'number', '99', 'Maximum count shown before formatting as `${overflowCount}+`.'],
      ['showZero', 'boolean', 'false', 'Keeps the badge visible when count is 0.'],
      ['dot', 'boolean', 'false', 'Displays a compact status dot instead of a count pill.'],
      ['variant', '"danger" | "brand" | "success" | "warning" | "info" | "neutral"', '"danger"', 'Sets the semantic indicator color tokens.'],
      ['size', '"sm" | "md"', '"md"', 'Sets pill or dot dimensions.'],
      ['label', 'string', '—', 'Accessible status text announced via role="status" and aria-label.'],
      ['children', 'ReactNode', '—', 'Optional target element wrapped by the badge container.'],
    ],
    guidance: [
      'Pass label whenever a badge conveys unread counts or status changes that are not repeated in adjacent text.',
      'Keep dot mode for binary presence indicators where exact counts are unnecessary.',
      'Use neutral or danger for unread counters, reserving brand/success/warning/info for semantic statuses.',
    ],
  },
  divider: {
    icon: 'layout-2-line',
    Preview: DividerDemo,
    code: dividerCode.trim(),
    migration: 'Replace ad-hoc <hr> tags and bordered separator spans with Divider. Map dashed hairlines to dashed or variant="dashed" and inline toolbar rules to orientation="vertical".',
    examples: [
      { title: 'Label placements', Demo: DividerPlacements, description: 'Align optional horizontal labels to the start, center, or end of the hairline.' },
      { title: 'Hairline strengths', Demo: DividerHairlines, description: 'Pick faint, subtle, default, or strong to match surrounding surface contrast.' },
    ],
    props: [
      ['orientation', '"horizontal" | "vertical"', '"horizontal"', 'Sets the separator axis and aria-orientation.'],
      ['variant', '"solid" | "dashed"', '"solid"', 'Chooses solid or dashed border style.'],
      ['dashed', 'boolean', 'false', 'Convenience shorthand for variant="dashed".'],
      ['hairline', '"faint" | "subtle" | "default" | "strong"', '"default"', 'Selects the semantic border token strength.'],
      ['titlePlacement', '"start" | "center" | "end"', '"center"', 'Positions optional children on horizontal dividers.'],
      ['children', 'ReactNode', '—', 'Optional inline label rendered inside a horizontal divider.'],
    ],
    guidance: [
      'Divider emits role="separator" and aria-orientation automatically; add aria-label only when an unlabeled separator needs an explicit screen-reader name.',
      'Use parent layout gap (such as Space) rather than stacking fixed margins on Divider.',
    ],
  },
  space: {
    icon: 'space',
    Preview: SpaceDemo,
    code: spaceCode.trim(),
    migration: 'Replace repetitive flex gap wrappers around sibling controls with Space. Map pixel gaps to xs/sm/md/lg/xl tokens or pass exact numbers when needed.',
    examples: [
      { title: 'Spacing scale', Demo: SpaceScale, description: 'Named steps map directly to Open Design spacing tokens (4, 8, 12, 18, and 32 px).' },
      { title: 'Split separators', Demo: SpaceSplitExample, description: 'Pass split to insert a divider automatically between non-empty children.' },
    ],
    props: [
      ['size', '"xs" | "sm" | "md" | "lg" | "xl" | number | [SpaceSize | number, SpaceSize | number]', '"md"', 'Controls uniform or [column, row] gap spacing.'],
      ['direction', '"horizontal" | "vertical"', '"horizontal"', 'Arranges children in a row or column.'],
      ['align', '"start" | "center" | "end" | "baseline" | "stretch"', '"center" / "start"', 'Sets cross-axis alignment (defaults to center horizontally and start vertically).'],
      ['justify', '"start" | "center" | "end" | "between"', '—', 'Distributes children along the main axis.'],
      ['wrap', 'boolean', 'false', 'Allows children to wrap onto multiple lines.'],
      ['split', 'ReactNode', '—', 'Renders a separator element between non-empty children.'],
    ],
    guidance: [
      'Prefer named token sizes (xs through xl) so spacing stays consistent across surfaces.',
      'Empty children (null, false, undefined, empty string) are ignored when rendering split separators.',
    ],
  },
  typography: {
    icon: 'font-size',
    Preview: TypographyDemo,
    code: typographyCode.trim(),
    migration: 'Replace raw headings, body paragraphs, inline code pills, and links with Typography.Title, Paragraph, Text, and Link to inherit Open Design type scale, leading, and WCAG-verified ink tokens.',
    examples: [
      { title: 'Heading scale', Demo: TypographyHeadings, description: 'Title levels 1–5 map to semantic h1–h5 elements on the Open Design type scale.' },
      { title: 'Text styles and link states', Demo: TypographyTextAndLinks, description: 'Combine semantic tones, inline formatting tags, and previewable link focus/hover states.' },
      { title: 'Paragraph rhythm', Demo: TypographyParagraphSpacing, description: 'Choose tight, body, or prose line height to match reading density.' },
    ],
    props: [
      ['Title.level', '1 | 2 | 3 | 4 | 5', '1', 'Renders h1–h5 mapped to --T7, --T6, --T5, --T3, and --T2.'],
      ['Text.tone / Paragraph.tone', '"default" | "secondary" | "muted" | "accent" | "success" | "warning" | "danger"', '"default"', 'Applies semantic ink tokens with light and dark contrast parity.'],
      ['Text.size', '"xs" | "sm" | "md" | "lg"', '"md"', 'Sets inline type size (12 / 13 / 14 / 16 px).'],
      ['Text formatting', 'strong | italic | underline | delete | code | kbd | disabled | ellipsis', 'false', 'Renders semantic HTML formatting and truncation.'],
      ['Paragraph.spacing', '"tight" | "body" | "prose"', '"body"', 'Applies --od-leading-tight (1.25), body (1.5), or prose (1.7).'],
      ['Paragraph.ellipsis', 'boolean | { rows?: number }', 'false', 'Truncates to a single line or clamps to N lines.'],
      ['Link.disabled / data-preview-state', 'boolean / "hover" | "active" | "focus"', 'false / —', 'Disables navigation safely or forces preview states for review.'],
    ],
    guidance: [
      'Keep one logical heading outline (h1 through h5) without skipping levels solely for size; override visual size via className if needed.',
      'Link pairs every hover, active, and focus-visible style with data-preview-state and defaults rel="noopener noreferrer" when target="_blank".',
    ],
  },
  tabs: {
    icon: 'stack-line',
    Preview: TabsDemo,
    code: tabsCode.trim(),
    migration: 'Replace custom tablists with Tabs, TabsList, TabsTrigger, and TabsPanel. Keep controlled value/onValueChange handlers, disabled triggers, and accessible tablist labels.',
    examples: [
      {
        title: 'Variants',
        description: 'Choose line for section headers, pill for segmented controls, and card for framed content panels.',
        Demo: () => (
          <div className="flex flex-col gap-5 w-full max-w-md">
            {(['line', 'pill', 'card'] as const).map((variant) => (
              <Tabs key={variant} defaultValue="a" variant={variant}>
                <TabsList aria-label={`${variant} tabs`}>
                  <TabsTrigger value="a">Overview</TabsTrigger>
                  <TabsTrigger value="b">Tokens</TabsTrigger>
                  <TabsTrigger value="c">Usage</TabsTrigger>
                  <TabsIndicator />
                </TabsList>
                <TabsPanel value="a">{variant} variant — Overview</TabsPanel>
                <TabsPanel value="b">{variant} variant — Tokens</TabsPanel>
                <TabsPanel value="c">{variant} variant — Usage</TabsPanel>
              </Tabs>
            ))}
          </div>
        ),
      },
      {
        title: 'Vertical orientation',
        description: 'Set orientation="vertical" for side-by-side navigation and content panels.',
        Demo: () => (
          <Tabs defaultValue="general" orientation="vertical" className="w-full max-w-md">
            <TabsList aria-label="Settings sections">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="appearance">Appearance</TabsTrigger>
              <TabsTrigger value="shortcuts">Shortcuts</TabsTrigger>
              <TabsIndicator />
            </TabsList>
            <TabsPanel value="general">General workspace preferences.</TabsPanel>
            <TabsPanel value="appearance">Theme and surface appearance settings.</TabsPanel>
            <TabsPanel value="shortcuts">Keyboard shortcut mappings.</TabsPanel>
          </Tabs>
        ),
      },
    ],
    props: [
      ['variant', '"line" | "pill" | "card"', '"line"', 'Sets the visual style propagated to TabsList, TabsTrigger, and TabsIndicator.'],
      ['size', '"sm" | "md"', '"md"', 'Sets trigger height, padding, and text size.'],
      ['orientation', '"horizontal" | "vertical"', '"horizontal"', 'Controls tablist layout direction and arrow-key axis.'],
      ['value / defaultValue', 'string | number | null', '0', 'Controls or initializes the active tab value.'],
      ['onValueChange', '(value, eventDetails) => void', '—', 'Fired when the active tab changes.'],
      ['icon (TabsTrigger)', 'ReactNode', '—', 'Renders a decorative leading icon inside a trigger.'],
    ],
    guidance: [
      'Provide an aria-label on TabsList when no visible heading names the tab group.',
      'Arrow keys move between tabs; Home and End jump to the first and last enabled tabs.',
      'Add TabsIndicator inside TabsList for an animated active indicator synced to tab size.',
    ],
  },
  breadcrumb: {
    icon: 'arrow-right-s-line',
    Preview: BreadcrumbDemo,
    code: breadcrumbCode.trim(),
    migration: 'Replace custom nav/ol trails with Breadcrumb primitives. Keep ancestor links as BreadcrumbLink and render the current location with BreadcrumbPage.',
    examples: [
      {
        title: 'Custom separator',
        description: 'Pass separator on Breadcrumb to replace the default slash across all BreadcrumbSeparator items.',
        Demo: () => (
          <Breadcrumb separator="›">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#workspace" onClick={(e) => e.preventDefault()}>Workspace</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#tokens" onClick={(e) => e.preventDefault()}>Tokens</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Colors</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        ),
      },
    ],
    props: [
      ['separator', 'ReactNode', '"/"', 'Default separator content propagated to BreadcrumbSeparator items.'],
      ['aria-label', 'string', '"Breadcrumb"', 'Accessible landmark label on the root nav element.'],
      ['href (BreadcrumbLink)', 'string', '—', 'Destination URL for ancestor breadcrumb items.'],
    ],
    guidance: [
      'Use BreadcrumbPage for the current page so aria-current="page" and aria-disabled="true" are set consistently.',
      'Keep BreadcrumbSeparator decorative; it automatically applies role="presentation" and aria-hidden="true".',
      'Use BreadcrumbEllipsis to collapse intermediate levels in deep hierarchies.',
    ],
  },
  pagination: {
    icon: 'menu-line',
    Preview: PaginationDemo,
    code: paginationCode.trim(),
    migration: 'Map existing page index, total item count, and page-size handlers to Pagination. Use onChange(page, pageSize) to synchronize server or client queries.',
    examples: [
      {
        title: 'Compact & simple modes',
        description: 'Use size="sm" for dense panels and simple for compact prev/next navigation.',
        Demo: () => (
          <div className="flex flex-col items-start gap-4">
            <Pagination total={120} defaultPage={3} size="sm" />
            <Pagination total={120} defaultPage={3} simple />
          </div>
        ),
      },
      {
        title: 'Disabled',
        description: 'Disable all page buttons and the size selector while data is loading.',
        Demo: () => <Pagination total={80} defaultPage={2} disabled showSizeChanger />,
      },
    ],
    props: [
      ['total', 'number', 'Required', 'Total item count across all pages.'],
      ['page / defaultPage', 'number', '1', 'Controlled or initial 1-based current page.'],
      ['pageSize / defaultPageSize', 'number', '10', 'Controlled or initial items per page.'],
      ['onChange', '(page: number, pageSize: number) => void', '—', 'Fired when the active page or page size changes.'],
      ['siblingCount', 'number', '1', 'Number of sibling pages rendered on each side of the current page.'],
      ['showSizeChanger', 'boolean', 'false', 'Renders an items-per-page select beside the page buttons.'],
      ['pageSizeOptions', 'number[]', '[10, 20, 50]', 'Options shown in the page-size selector.'],
      ['simple', 'boolean', 'false', 'Shows a compact current / total indicator instead of page buttons.'],
      ['size', '"sm" | "md"', '"md"', 'Sets control height and text size (24px or 32px).'],
      ['disabled', 'boolean', 'false', 'Disables navigation buttons and the size selector.'],
    ],
    guidance: [
      'Changing page size recalculates the page so the first visible record stays in view.',
      'Keep total and pageSize accurate so Previous and Next disable automatically at boundaries.',
      'Provide custom prevIcon or nextIcon when integrating product-specific chevron glyphs.',
    ],
  },
  dropdown: {
    icon: 'arrow-down-s-line',
    Preview: DropdownDemo,
    code: dropdownCode.trim(),
    migration: 'Replace ad-hoc menu popups with Dropdown, DropdownTrigger, DropdownContent, and DropdownItem. Pass custom triggers via render={<Button />} and map destructive actions to tone="danger".',
    examples: [
      {
        title: 'Placements',
        Demo: DropdownPlacements,
        description: 'Use placement shorthand (top, bottom, left, right with optional -start or -end) or explicit side and align props.',
      },
    ],
    props: [
      ['open / defaultOpen', 'boolean', 'false', 'Controls or initializes the open state on Dropdown.'],
      ['onOpenChange', '(open: boolean, details) => void', '—', 'Called when the menu opens or closes.'],
      ['placement', 'DropdownPlacement', '"bottom-start"', 'Maps 12-way shorthand placement to Base UI side and align on DropdownContent.'],
      ['side / align / sideOffset', 'Side / Align / number', '"bottom" / "start" / 4', 'Fine-tunes popup anchor positioning on DropdownContent.'],
      ['tone', '"default" | "danger"', '"default"', 'Sets visual emphasis on DropdownItem; use danger for destructive actions.'],
      ['icon / shortcut', 'ReactNode', '—', 'Renders a leading icon or trailing monospace shortcut inside DropdownItem.'],
      ['disabled', 'boolean', 'false', 'Prevents interaction and marks DropdownItem with aria-disabled.'],
    ],
    guidance: [
      'Use Dropdown for contextual action lists rather than form value selection.',
      'Arrow keys move focus between items, Enter or Space activates the highlighted item, and Escape closes the menu.',
      'Group destructive actions after a DropdownSeparator using tone="danger".',
    ],
  },
  popover: {
    icon: 'book-open-line',
    Preview: PopoverDemo,
    code: popoverCode.trim(),
    migration: 'Replace custom anchored cards with Popover, PopoverTrigger, and PopoverContent. Pair PopoverTitle and PopoverDescription so dialog labeling is wired automatically.',
    examples: [
      {
        title: 'Placements',
        Demo: PopoverPlacements,
        description: 'Supports all 12 placements across top, bottom, left, and right edges with automatic flip and arrow tracking.',
      },
      {
        title: 'Without arrow',
        Demo: PopoverWithoutArrow,
        description: 'Pass arrow={false} for flush panels without a directional pointer.',
      },
    ],
    props: [
      ['open / defaultOpen', 'boolean', 'false', 'Controls or initializes the open state on Popover.'],
      ['onOpenChange', '(open: boolean, details) => void', '—', 'Called when the popover opens or closes.'],
      ['placement', 'PopoverPlacement', '"bottom"', 'Maps any of the 12 placements to Base UI side and align on PopoverContent.'],
      ['arrow', 'boolean', 'true', 'Renders the directional PopoverArrow matching bg-raised and border-border.'],
      ['side / align / sideOffset', 'Side / Align / number', '"bottom" / "center" / 8', 'Fine-tunes anchor positioning; sideOffset defaults to 4 when arrow={false}.'],
      ['modal', 'boolean | "trap-focus"', 'false', 'Controls outside interaction and focus trapping on Popover.'],
    ],
    guidance: [
      'Include PopoverTitle and PopoverDescription so assistive tech announces the dialog label and summary.',
      'Include a visible PopoverClose control whenever the popover contains forms or interactive actions.',
      'Escape or clicking outside dismisses the popover and restores focus to the trigger.',
    ],
  },
};
