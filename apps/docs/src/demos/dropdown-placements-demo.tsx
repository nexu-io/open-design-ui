import { useState } from 'react';
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
  DropdownRadioGroup,
  DropdownRadioItem,
} from 'open-design-ui/dropdown';
import { RiEditLine, RiFileCopyLine, RiDownload2Line, RiArrowDownSLine } from 'open-design-ui/icons';

const placementOptions = [
  ['bottom', '下方居中'],
  ['top-start', '上方左对齐'],
  ['top', '上方居中'],
  ['top-end', '上方右对齐'],
  ['bottom-start', '下方左对齐'],
  ['bottom-end', '下方右对齐'],
] as const;

export function DropdownPlacementsDemo() {
  const [placement, setPlacement] = useState<
    'bottom' | 'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom-end'
  >('bottom');
  const [action, setAction] = useState('');
  const menu = (
    <DropdownContent placement={placement}>
      <DropdownItem icon={<RiEditLine />} onClick={() => setAction('编辑名称')}>
        编辑名称
      </DropdownItem>
      <DropdownItem icon={<RiFileCopyLine />} onClick={() => setAction('复制链接')}>
        复制链接
      </DropdownItem>
      <DropdownItem icon={<RiDownload2Line />} onClick={() => setAction('下载副本')}>
        下载副本
      </DropdownItem>
      <DropdownItem disabled>归档项目</DropdownItem>
    </DropdownContent>
  );
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <div className="flex items-center gap-2">
        弹出位置
        <Dropdown>
          <DropdownTrigger aria-label="弹出位置">
            {placementOptions.find(([value]) => value === placement)?.[1]}
            <RiArrowDownSLine />
          </DropdownTrigger>
          <DropdownContent>
            <DropdownRadioGroup
              className="gap-0"
              value={placement}
              onValueChange={(v) => setPlacement(v as typeof placement)}
            >
              {placementOptions.map(([value, text]) => (
                <DropdownRadioItem key={value} value={value}>
                  {text}
                </DropdownRadioItem>
              ))}
            </DropdownRadioGroup>
          </DropdownContent>
        </Dropdown>
      </div>
      <Dropdown>
        <DropdownTrigger>
          打开菜单
          <RiArrowDownSLine />
        </DropdownTrigger>
        {menu}
      </Dropdown>
      <output className="sr-only">{action}</output>
    </div>
  );
}
