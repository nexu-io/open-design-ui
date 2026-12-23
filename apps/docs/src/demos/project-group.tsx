import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Dropdown, DropdownContent, DropdownTrigger, DropdownItem } from 'open-design-ui/dropdown';
import {
  RiMore2Fill,
  RiFolderLine,
  RiEditLine,
  RiFileCopyLine,
  RiShareForwardLine,
  RiDownload2Line,
  RiDeleteBinLine,
} from 'open-design-ui/icons';

export function ProjectGroup() {
  const [selected, setSelected] = useState(0);
  const [action, setAction] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const conversations = Array.from({ length: 15 }, (_, i) =>
    i === 0 ? 'Design World 玻璃首屏' : i === 3 ? 'VHS 电影作品架' : '未命名对话'
  );
  return (
    <details open className="group/project w-52 max-w-full text-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between py-2 ps-4 [&::-webkit-details-marker]:hidden">
        项目
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="shrink-0 -rotate-90 group-open/project:rotate-0"
        >
          <path d="m3 6 5 5 5-5" />
        </svg>
      </summary>
      <div className="group flex items-center rounded-xl hover:bg-hover">
        <Button
          variant="ghost"
          className="flex-1 justify-start enabled:hover:bg-transparent"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <RiFolderLine />
          空项目验证
        </Button>
        <Dropdown onOpenChange={() => setConfirm(false)}>
          <DropdownTrigger
            className="bg-transparent border-transparent enabled:hover:bg-transparent data-[popup-open]:bg-transparent opacity-0 group-hover:opacity-100 focus:opacity-100 aria-expanded:opacity-100"
            aria-label="更多操作"
          >
            <RiMore2Fill />
          </DropdownTrigger>
          <DropdownContent placement="right-start">
            <DropdownItem icon={<RiEditLine />} onClick={() => setAction('重命名')}>
              重命名
            </DropdownItem>
            <DropdownItem icon={<RiFileCopyLine />} onClick={() => setAction('复制')}>
              复制
            </DropdownItem>
            <DropdownItem icon={<RiShareForwardLine />} disabled>
              分享给团队
            </DropdownItem>
            <DropdownItem icon={<RiDownload2Line />} onClick={() => setAction('导出')}>
              导出
            </DropdownItem>
            <DropdownItem
              icon={<RiDeleteBinLine />}
              closeOnClick={confirm}
              onClick={() => (confirm ? setAction('删除') : setConfirm(true))}
            >
              {confirm ? '确认删除' : '删除'}
            </DropdownItem>
          </DropdownContent>
        </Dropdown>
      </div>
      {expanded && (
        <div className="mt-px flex flex-col gap-px pl-7 [--conversation-bg:light-dark(var(--od-hover),var(--od-nav-hover))]">
          {conversations.map((name, index) => (
            <Button
              type="button"
              key={index}
              variant="ghost"
              aria-pressed={selected === index}
              className="flex w-full justify-start rounded-lg font-normal enabled:hover:bg-(--conversation-bg) aria-pressed:bg-(--conversation-bg)"
              onClick={() => setSelected(index)}
            >
              {name}
            </Button>
          ))}
        </div>
      )}
      <output className="sr-only">{action}</output>
    </details>
  );
}
