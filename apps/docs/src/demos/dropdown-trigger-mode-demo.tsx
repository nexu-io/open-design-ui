import { useState } from 'react';
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from 'open-design-ui/dropdown';
import { RiArrowDownSLine } from 'open-design-ui/icons';

export function DropdownTriggerModeDemo() {
  const [status, setStatus] = useState('点击或悬停按钮打开菜单');

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Dropdown triggerMode="click">
          <DropdownTrigger>
            <span>点击触发</span>
            <RiArrowDownSLine />
          </DropdownTrigger>
          <DropdownContent>
            <DropdownItem onClick={() => setStatus('点击菜单：新建画板')}>新建画板</DropdownItem>
            <DropdownItem onClick={() => setStatus('点击菜单：导入资源')}>导入资源</DropdownItem>
            <DropdownItem onClick={() => setStatus('点击菜单：查看历史')}>查看历史</DropdownItem>
          </DropdownContent>
        </Dropdown>

        <Dropdown triggerMode="hover">
          <DropdownTrigger>
            <span>悬停触发</span>
            <RiArrowDownSLine />
          </DropdownTrigger>
          <DropdownContent>
            <DropdownItem onClick={() => setStatus('悬停菜单：新建画板')}>新建画板</DropdownItem>
            <DropdownItem onClick={() => setStatus('悬停菜单：导入资源')}>导入资源</DropdownItem>
            <DropdownItem onClick={() => setStatus('悬停菜单：查看历史')}>查看历史</DropdownItem>
          </DropdownContent>
        </Dropdown>
      </div>

      <output className="text-step-12 text-text-muted">{status}</output>
    </div>
  );
}
