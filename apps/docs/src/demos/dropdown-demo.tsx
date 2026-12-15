import { useState } from 'react';
import {
  Dropdown,
  DropdownContent,
  DropdownGroup,
  DropdownGroupLabel,
  DropdownItem,
  DropdownSeparator,
  DropdownSub,
  DropdownSubTrigger,
  DropdownTrigger,
} from 'open-design-ui/dropdown';
import {
  RiArrowDownSLine,
  RiDeleteBinLine,
  RiDownload2Line,
  RiEditLine,
  RiFileCopyLine,
} from 'open-design-ui/icons';

export function DropdownDemo() {
  const [lastAction, setLastAction] = useState('None');

  return (
    <div className="flex flex-col items-center gap-3">
      <Dropdown>
        <DropdownTrigger>
          <span>Project actions</span>
          <RiArrowDownSLine />
        </DropdownTrigger>
        <DropdownContent placement="bottom-start">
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
      <output className="text-step-12 text-text-2" aria-label="Last selected action">
        Last action: {lastAction}
      </output>
    </div>
  );
}
