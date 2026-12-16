import { useState } from 'react';
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from 'open-design-ui/dropdown';
import { RiEditLine, RiFileCopyLine, RiDownload2Line, RiArrowDownSLine } from 'open-design-ui/icons';

export function DropdownTriggerModeDemo() {
  const [action, setAction] = useState('');
  const [contextOpen, setContextOpen] = useState(false);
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
        <DropdownTrigger>
          点击
          <RiArrowDownSLine />
        </DropdownTrigger>
        {menu}
      </Dropdown>
      <Dropdown triggerMode="hover">
        <DropdownTrigger>
          悬停
          <RiArrowDownSLine />
        </DropdownTrigger>
        {menu}
      </Dropdown>
      <Dropdown open={contextOpen} onOpenChange={setContextOpen}>
        <DropdownTrigger
          onContextMenu={(e) => {
            e.preventDefault();
            setContextOpen(true);
          }}
        >
          右键
          <RiArrowDownSLine />
        </DropdownTrigger>
        {menu}
      </Dropdown>
      <output className="sr-only">{action}</output>
    </div>
  );
}
