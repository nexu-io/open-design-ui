import {
  type TooltipPlacement,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from 'open-design-ui/tooltip';

const TOOLTIP_GRID_PLACEMENTS: ReadonlyArray<{
  placement: TooltipPlacement;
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

export function TooltipPlacementsDemo() {
  return (
    <TooltipProvider delay={150}>
      <div className="grid w-full max-w-[420px] grid-cols-5 gap-2" aria-label="文字提示 12 方向定位演示">
        {TOOLTIP_GRID_PLACEMENTS.map(({ placement, label, row, col }) => (
          <div key={placement} style={{ gridRow: row, gridColumn: col }}>
            <Tooltip>
              <TooltipTrigger className="w-full">{label}</TooltipTrigger>
              <TooltipContent placement={placement}>提示文字 · {label}</TooltipContent>
            </Tooltip>
          </div>
        ))}
      </div>
    </TooltipProvider>
  );
}
