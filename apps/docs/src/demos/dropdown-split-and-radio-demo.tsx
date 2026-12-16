import { useState } from 'react';
import {
  Dropdown,
  DropdownSplit,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
  DropdownRadioGroup,
  DropdownRadioItem,
} from 'open-design-ui/dropdown';
import {
  RiMoreLine,
  RiEditLine,
  RiFileCopyLine,
  RiDownload2Line,
  RiArrowDownSLine,
} from 'open-design-ui/icons';

const SORT_OPTIONS = [
  { value: 'updated', label: '按更新时间' },
  { value: 'name', label: '按名称排序' },
  { value: 'popular', label: '按访问热度' },
] as const;

export function DropdownSplitAndRadioDemo() {
  const [sort, setSort] = useState<string>('updated');
  const [status, setStatus] = useState('点击主按钮执行默认操作，或展开右侧下拉选项');
  const activeSortLabel = SORT_OPTIONS.find((item) => item.value === sort)?.label ?? '按更新时间';

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Dropdown>
          <DropdownSplit
            primary="发布版本"
            onPrimaryClick={() => setStatus('已执行主操作：发布版本')}
            triggerLabel="更多发布操作"
            triggerIcon={<RiMoreLine />}
          />
          <DropdownContent placement="bottom-end">
            <DropdownItem icon={<RiEditLine />} onClick={() => setStatus('已选择：保存为草稿')}>
              保存为草稿
            </DropdownItem>
            <DropdownItem icon={<RiFileCopyLine />} onClick={() => setStatus('已选择：复制预览地址')}>
              复制预览地址
            </DropdownItem>
            <DropdownItem icon={<RiDownload2Line />} onClick={() => setStatus('已选择：导出离线包')}>
              导出离线包
            </DropdownItem>
          </DropdownContent>
        </Dropdown>

        <Dropdown>
          <DropdownTrigger>
            <span>排序：{activeSortLabel}</span>
            <RiArrowDownSLine />
          </DropdownTrigger>
          <DropdownContent placement="bottom-end">
            <DropdownRadioGroup
              value={sort}
              onValueChange={(next) => {
                const nextValue = String(next);
                setSort(nextValue);
                const label = SORT_OPTIONS.find((item) => item.value === nextValue)?.label ?? nextValue;
                setStatus(`排序方式已切换为：${label}`);
              }}
            >
              {SORT_OPTIONS.map((option) => (
                <DropdownRadioItem key={option.value} value={option.value}>
                  {option.label}
                </DropdownRadioItem>
              ))}
            </DropdownRadioGroup>
          </DropdownContent>
        </Dropdown>
      </div>

      <output className="text-step-12 text-text-muted">{status}</output>
    </div>
  );
}
