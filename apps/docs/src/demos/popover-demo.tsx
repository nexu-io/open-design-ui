import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { RiInformationLine } from 'open-design-ui/icons';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  type PopoverPlacement,
  type PopoverSize,
} from 'open-design-ui/popover';

const GRID_PLACEMENTS: Array<{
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

export function PopoverDemo() {
  const [hintSize, setHintSize] = useState<PopoverSize>('default');

  return (
    <div className="flex flex-col items-center gap-6">
      <div
        className="grid w-full max-w-[420px] grid-cols-5 gap-2"
        aria-label="12-way popover placements"
      >
        {GRID_PLACEMENTS.map(({ placement, label, row, col }) => (
          <div key={placement} style={{ gridRow: row, gridColumn: col }}>
            <Popover triggerMode="hover">
              <PopoverTrigger className="w-full">{label}</PopoverTrigger>
              <PopoverContent placement={placement} className="w-48">
                <PopoverTitle>Popover card</PopoverTitle>
                <PopoverDescription>
                  Soft-shadow card anchored at {placement}. Hover to preview or click to pin.
                </PopoverDescription>
              </PopoverContent>
            </Popover>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center gap-3">
        <div className="flex items-center gap-3 text-step-12 text-text-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="popover-hint-size"
              checked={hintSize === 'default'}
              onChange={() => setHintSize('default')}
            />
            Default 38 px
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="popover-hint-size"
              checked={hintSize === 'mini'}
              onChange={() => setHintSize('mini')}
            />
            Mini 30 px
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Popover triggerMode="hover">
            <PopoverTrigger render={<Button variant="danger" size="sm" />}>Delete</PopoverTrigger>
            <PopoverContent variant="hint" size={hintSize} placement="top">
              Deleting clears all cached data
            </PopoverContent>
          </Popover>

          <Popover triggerMode="hover">
            <PopoverTrigger className="bg-transparent underline decoration-dotted underline-offset-4">
              Version
            </PopoverTrigger>
            <PopoverContent variant="hint" size={hintSize} placement="top">
              v33
            </PopoverContent>
          </Popover>

          <Popover triggerMode="hover">
            <PopoverTrigger
              aria-label="Feature details"
              className="size-9 rounded-full bg-transparent p-0"
            >
              <RiInformationLine className="size-4" />
            </PopoverTrigger>
            <PopoverContent variant="hint" size={hintSize} placement="top">
              View feature documentation
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  );
}
