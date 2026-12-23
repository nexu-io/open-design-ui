import { Anchor, type AnchorItem } from 'open-design-ui/anchor';

const items: AnchorItem[] = [
  { href: '#basic-demo', title: 'Basic demo' },
  { href: '#static-demo', title: 'Static demo' },
  {
    href: '#api',
    title: 'API',
    children: [
      { href: '#anchor-props', title: 'Anchor Props' },
      { href: '#link-props', title: 'Link Props' },
    ],
  },
];

export function AnchorClickDemo() {
  return (
    <Anchor
      aria-label="示例目录"
      items={items}
      defaultActiveHref="#static-demo"
      onClick={(event) => event.preventDefault()}
    />
  );
}
