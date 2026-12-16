import { useState } from 'react';
import {
  Dropdown,
  DropdownTrigger,
  DropdownContent,
  DropdownGroup,
  DropdownGroupLabel,
  DropdownItem,
  DropdownSub,
  DropdownSubTrigger,
  DropdownSeparator,
} from 'open-design-ui/dropdown';
import {
  RiArrowDownSLine,
  RiEditLine,
  RiFileCopyLine,
  RiDownload2Line,
  RiArchiveLine,
  RiDeleteBinLine,
} from 'open-design-ui/icons';

export function DropdownBasicDemo() {
  const [lastAction, setLastAction] = useState('尚未选择操作');

  return (
    <div className="flex flex-col items-center gap-4">
      <Dropdown>
        <DropdownTrigger>
          <span>项目操作</span>
          <RiArrowDownSLine />
        </DropdownTrigger>
        <DropdownContent>
          <DropdownGroup>
            <DropdownGroupLabel>文档管理</DropdownGroupLabel>
            <DropdownItem
              icon={<RiEditLine />}
              shortcut="⌘R"
              onClick={() => setLastAction('重命名项目')}
            >
              重命名项目
            </DropdownItem>
            <DropdownItem
              icon={<RiFileCopyLine />}
              shortcut="⌘C"
              onClick={() => setLastAction('复制分享链接')}
            >
              复制分享链接
            </DropdownItem>
          </DropdownGroup>
          <DropdownSub>
            <DropdownSubTrigger icon={<RiDownload2Line />}>导出文件</DropdownSubTrigger>
            <DropdownContent>
              <DropdownItem onClick={() => setLastAction('导出 PNG 图片')}>PNG 图片</DropdownItem>
              <DropdownItem onClick={() => setLastAction('导出 SVG 矢量')}>SVG 矢量</DropdownItem>
            </DropdownContent>
          </DropdownSub>
          <DropdownItem icon={<RiArchiveLine />} disabled>
            归档项目（无权限）
          </DropdownItem>
          <DropdownSeparator />
          <DropdownItem
            tone="danger"
            icon={<RiDeleteBinLine />}
            shortcut="⌫"
            onClick={() => setLastAction('删除项目')}
          >
            删除项目
          </DropdownItem>
        </DropdownContent>
      </Dropdown>

      <output className="text-step-12 text-text-2" aria-label="最近选择的操作">
        最近操作：{lastAction}
      </output>
    </div>
  );
}
