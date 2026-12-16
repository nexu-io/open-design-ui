import { useState } from 'react';
import { Dropdown, DropdownContent, DropdownItem, DropdownSplit } from 'open-design-ui/dropdown';
import { RiEditLine, RiFileCopyLine, RiDownload2Line } from 'open-design-ui/icons';

export function DropdownSplitAndRadioDemo() {
  const [action, setAction] = useState('');
  const menu = (
    <DropdownContent>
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
      <Dropdown>
        <DropdownSplit primary="打开项目" onPrimaryClick={() => setAction('打开项目')} />
        {menu}
      </Dropdown>
      <output className="sr-only">{action}</output>
    </div>
  );
}
