import { useState } from 'react';
import {
  Dropdown,
  DropdownContent,
  DropdownGroup,
  DropdownGroupLabel,
  DropdownItem,
  DropdownRadioGroup,
  DropdownRadioItem,
  DropdownSeparator,
  DropdownSplit,
  DropdownSub,
  DropdownSubTrigger,
  DropdownTrigger,
  type DropdownPlacement,
} from 'open-design-ui/dropdown';
import {
  RiArrowDownSLine,
  RiDeleteBinLine,
  RiDownload2Line,
  RiEditLine,
  RiFileCopyLine,
  RiMoreLine,
} from 'open-design-ui/icons';

const PLACEMENT_OPTIONS: Array<{ value: DropdownPlacement; label: string }> = [
  { value: 'top-start', label: 'Top start' },
  { value: 'top', label: 'Top center' },
  { value: 'top-end', label: 'Top end' },
  { value: 'bottom-start', label: 'Bottom start' },
  { value: 'bottom', label: 'Bottom center' },
  { value: 'bottom-end', label: 'Bottom end' },
];

export function DropdownDemo() {
  const [lastAction, setLastAction] = useState('None');
  const [placement, setPlacement] = useState<DropdownPlacement>('bottom-start');
  const placementLabel =
    PLACEMENT_OPTIONS.find((item) => item.value === placement)?.label ?? 'Bottom start';

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Dropdown>
          <DropdownTrigger>
            <span>Project actions</span>
            <RiArrowDownSLine />
          </DropdownTrigger>
          <DropdownContent placement={placement}>
            <DropdownGroup>
              <DropdownGroupLabel>Project</DropdownGroupLabel>
              <DropdownItem
                icon={<RiEditLine />}
                shortcut="⌘R"
                onClick={() => setLastAction('Rename project')}
              >
                Rename project
              </DropdownItem>
              <DropdownItem
                icon={<RiFileCopyLine />}
                shortcut="⌘C"
                onClick={() => setLastAction('Copy link')}
              >
                Copy link
              </DropdownItem>
            </DropdownGroup>
            <DropdownSub>
              <DropdownSubTrigger icon={<RiDownload2Line />}>Export</DropdownSubTrigger>
              <DropdownContent>
                <DropdownItem onClick={() => setLastAction('Export PNG')}>PNG image</DropdownItem>
                <DropdownItem onClick={() => setLastAction('Export SVG')}>SVG vector</DropdownItem>
              </DropdownContent>
            </DropdownSub>
            <DropdownItem disabled>Archive project</DropdownItem>
            <DropdownSeparator />
            <DropdownItem
              tone="danger"
              icon={<RiDeleteBinLine />}
              shortcut="⌫"
              onClick={() => setLastAction('Delete project')}
            >
              Delete project
            </DropdownItem>
          </DropdownContent>
        </Dropdown>

        <Dropdown>
          <DropdownSplit
            primary="Open project"
            onPrimaryClick={() => setLastAction('Open project')}
            triggerLabel="More project actions"
            triggerIcon={<RiMoreLine />}
          />
          <DropdownContent placement="bottom-end">
            <DropdownItem icon={<RiEditLine />} onClick={() => setLastAction('Rename project')}>
              Rename project
            </DropdownItem>
            <DropdownItem icon={<RiFileCopyLine />} onClick={() => setLastAction('Copy link')}>
              Copy link
            </DropdownItem>
            <DropdownItem icon={<RiDownload2Line />} onClick={() => setLastAction('Download copy')}>
              Download copy
            </DropdownItem>
          </DropdownContent>
        </Dropdown>

        <Dropdown>
          <DropdownTrigger>
            <span>{placementLabel}</span>
            <RiArrowDownSLine />
          </DropdownTrigger>
          <DropdownContent placement="bottom-end">
            <DropdownRadioGroup
              value={placement}
              onValueChange={(next) => {
                setPlacement(next as DropdownPlacement);
                setLastAction(`Placement: ${String(next)}`);
              }}
            >
              {PLACEMENT_OPTIONS.map((option) => (
                <DropdownRadioItem key={option.value} value={option.value}>
                  {option.label}
                </DropdownRadioItem>
              ))}
            </DropdownRadioGroup>
          </DropdownContent>
        </Dropdown>
      </div>

      <output className="text-step-12 text-text-2" aria-label="Last selected action">
        Last action: {lastAction}
      </output>
    </div>
  );
}
