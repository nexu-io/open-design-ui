import {
  type PopoverPlacement,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverTitle,
  PopoverDescription,
} from 'open-design-ui/popover';

const POPOVER_GRID_PLACEMENTS: ReadonlyArray<{
  placement: PopoverPlacement;
  label: string;
  row: number;
  col: number;
}> = [
  { placement: 'top-start', label: 'TL', row: 1, col: 2 },
  { placement: 'top', label: 'Top', row: 1, col: 3 },
  { placement: 'top-end', label: 'TR', row: 1, col: 4 },
  { placement: 'left-start', label: 'LT', row: 2, col: 1 },
  { placement: 'left', label: 'Left', row: 3, col: 1 },
  { placement: 'left-end', label: 'LB', row: 4, col: 1 },
  { placement: 'right-start', label: 'RT', row: 2, col: 5 },
  { placement: 'right', label: 'Right', row: 3, col: 5 },
  { placement: 'right-end', label: 'RB', row: 4, col: 5 },
  { placement: 'bottom-start', label: 'BL', row: 5, col: 2 },
  { placement: 'bottom', label: 'Bottom', row: 5, col: 3 },
  { placement: 'bottom-end', label: 'BR', row: 5, col: 4 },
];

export function PopoverPlacementsDemo({ arrow = true }: { arrow?: boolean } = {}) {
  return (
    <div className="grid w-full max-w-[420px] grid-cols-5 gap-2" aria-label="气泡卡片 12 方向定位演示">
      {POPOVER_GRID_PLACEMENTS.map(({ placement, label, row, col }) => (
        <div key={placement} style={{ gridRow: row, gridColumn: col }}>
          <Popover>
            <PopoverTrigger className="w-full">{label}</PopoverTrigger>
            <PopoverContent arrow={arrow} placement={placement} className="w-52">
              <PopoverTitle>气泡卡片 · {label}</PopoverTitle>
              <PopoverDescription>
                当前方位为 {placement}，无描边柔和阴影会在靠近视口边缘时自动避让。
              </PopoverDescription>
            </PopoverContent>
          </Popover>
        </div>
      ))}
    </div>
  );
}
