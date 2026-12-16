import {
  type DropdownPlacement,
  Dropdown,
  DropdownTrigger,
  DropdownContent,
  DropdownItem,
} from 'open-design-ui/dropdown';

const DROPDOWN_SIX_PLACEMENTS: ReadonlyArray<{
  placement: DropdownPlacement;
  label: string;
}> = [
  { placement: 'bottom-start', label: 'bottom-start' },
  { placement: 'bottom', label: 'bottom' },
  { placement: 'bottom-end', label: 'bottom-end' },
  { placement: 'top-start', label: 'top-start' },
  { placement: 'top', label: 'top' },
  { placement: 'top-end', label: 'top-end' },
];

export function DropdownPlacementsDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-3 sm:grid-cols-3">
      {DROPDOWN_SIX_PLACEMENTS.map(({ placement, label }) => (
        <Dropdown key={placement}>
          <DropdownTrigger className="w-full">{label}</DropdownTrigger>
          <DropdownContent placement={placement}>
            <DropdownItem>编辑内容</DropdownItem>
            <DropdownItem>复制项目</DropdownItem>
            <DropdownItem tone="danger">删除项目</DropdownItem>
          </DropdownContent>
        </Dropdown>
      ))}
    </div>
  );
}
