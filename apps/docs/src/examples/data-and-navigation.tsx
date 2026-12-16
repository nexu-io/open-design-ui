import { Fragment, useState } from 'react';
import { Avatar, AvatarGroup, type AvatarSize } from 'open-design-ui/avatar';
import { Badge } from 'open-design-ui/badge';
import {
  Breadcrumb,
  BreadcrumbDropdown,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'open-design-ui/breadcrumb';
import { Button } from 'open-design-ui/button';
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
  RiArchiveLine,
  RiArrowDownSLine,
  RiCodeSSlashLine,
  RiDeleteBinLine,
  RiDownload2Line,
  RiEditLine,
  RiFileCopyLine,
  RiHome5Line,
  RiInformationLine,
  RiMoreLine,
  RiPaletteLine,
  RiUserLine,
} from 'open-design-ui/icons';
import { Menu } from 'open-design-ui/menu';
import { Pagination } from 'open-design-ui/pagination';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  type PopoverPlacement,
  type PopoverSize,
  type PopoverTriggerMode,
} from 'open-design-ui/popover';
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTrigger,
  type TabsPosition,
  type TabsSize,
  type TabsVariant,
} from 'open-design-ui/tabs';
import { withBase } from '../navigation';
import type { ComponentDocs } from './types';

/* -------------------------------------------------------------------------- */
/* 1. Avatar 头像                                                             */
/* -------------------------------------------------------------------------- */

const AVATAR_SIZE_SPECS: ReadonlyArray<{ size: AvatarSize; px: number }> = [
  { size: 'xl', px: 56 },
  { size: 'md', px: 40 },
  { size: 'sm', px: 32 },
  { size: 'xs', px: 24 },
];

const AUTO_FIT_NAMES = ['U', 'Lucy', 'Tom', 'Edward', 'OpenDesign'] as const;

function AvatarBasicDemo() {
  const photoSrc = withBase('/assets/avatar-default.png');

  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <Avatar icon={<RiUserLine />} alt="默认头像" />
      <Avatar variant="inverted" fallback="林" alt="林亦" />
      <Avatar variant="inverted" fallback="AL" alt="Alex Lee" />
      <Avatar src={photoSrc} alt="图片头像" fallback="OD" />
    </div>
  );
}

const AVATAR_BASIC_CODE = `import { Avatar } from 'open-design-ui/avatar';
import { RiUserLine } from 'open-design-ui/icons';

export function AvatarBasic() {
  return (
    <div className="flex items-center gap-4">
      <Avatar icon={<RiUserLine />} alt="默认头像" />
      <Avatar variant="inverted" fallback="林" alt="林亦" />
      <Avatar variant="inverted" fallback="AL" alt="Alex Lee" />
      <Avatar src="/assets/avatar-default.png" alt="图片头像" fallback="OD" />
    </div>
  );
}`;

function AvatarSizesDemo() {
  const photoSrc = withBase('/assets/avatar-default.png');

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-end justify-center gap-5">
        {AVATAR_SIZE_SPECS.map(({ size, px }) => (
          <div key={`circle-${size}`} className="flex flex-col items-center gap-2">
            <Avatar src={photoSrc} size={size} shape="circle" fallback="LY" alt={`圆形 ${size}`} />
            <span className="text-step-11 tabular-nums text-text-muted">
              {size} · {px}px
            </span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-end justify-center gap-5">
        {AVATAR_SIZE_SPECS.map(({ size, px }) => (
          <div key={`square-${size}`} className="flex flex-col items-center gap-2">
            <Avatar
              size={size}
              shape="square"
              variant="accent"
              fallback="OD"
              alt={`圆角方形 ${size}`}
            />
            <span className="text-step-11 tabular-nums text-text-muted">
              {size} · {px}px
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const AVATAR_SIZES_CODE = `import { Avatar, type AvatarSize } from 'open-design-ui/avatar';

const sizes: AvatarSize[] = ['xl', 'lg', 'md', 'sm', 'xs']; // 56 / 48 / 40 / 32 / 24px

export function AvatarSizes() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end gap-4">
        {sizes.map((size) => (
          <Avatar key={size} size={size} shape="circle" src="/assets/avatar-default.png" alt={size} />
        ))}
      </div>
      <div className="flex items-end gap-4">
        {sizes.map((size) => (
          <Avatar key={size} size={size} shape="square" variant="accent" fallback="OD" alt={size} />
        ))}
      </div>
    </div>
  );
}`;

function AvatarGroupDemo() {
  const photoSrc = withBase('/assets/avatar-default.png');

  return (
    <div className="flex flex-col items-center gap-3">
      <AvatarGroup
        max={3}
        aria-label="项目协作成员"
        renderOverflowLabel={(count) => `查看其余 ${count} 位成员`}
      >
        <Avatar src={photoSrc} alt="林亦" fallback="LY" />
        <Avatar variant="accent" fallback="LY" alt="陆遥" />
        <Avatar variant="inverted" fallback="AL" alt="Alex Lee" />
        <Avatar fallback="CX" alt="陈晓" />
        <Avatar fallback="FN" alt="方宁" />
      </AvatarGroup>
      <p className="m-0 text-step-12 text-text-muted">点击 +2 展开剩余成员列表</p>
    </div>
  );
}

const AVATAR_GROUP_CODE = `import { Avatar, AvatarGroup } from 'open-design-ui/avatar';

export function ProjectMembers() {
  return (
    <AvatarGroup max={3} aria-label="项目协作成员">
      <Avatar src="/assets/avatar-default.png" alt="林亦" fallback="LY" />
      <Avatar variant="accent" fallback="LY" alt="陆遥" />
      <Avatar variant="inverted" fallback="AL" alt="Alex Lee" />
      <Avatar fallback="CX" alt="陈晓" />
      <Avatar fallback="FN" alt="方宁" />
    </AvatarGroup>
  );
}`;

function AvatarTriggerDemo() {
  const photoSrc = withBase('/assets/avatar-default.png');
  const [badgeMode, setBadgeMode] = useState<'photo' | 'initials'>('photo');
  const [maskMode, setMaskMode] = useState<'photo' | 'initials'>('initials');
  const [status, setStatus] = useState('点击右下角徽标或悬停遮罩头像以触发交互');

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-8">
        <div className="flex flex-col items-center gap-2">
          <Avatar
            size="xl"
            src={badgeMode === 'photo' ? photoSrc : undefined}
            variant="accent"
            fallback="LY"
            triggerMode="badge"
            alt="点击徽标更换头像"
            onClick={() => {
              setBadgeMode((prev) => {
                const next = prev === 'photo' ? 'initials' : 'photo';
                setStatus(`徽标按钮已触发：切换为${next === 'photo' ? '人像照片' : '首字母头像'}`);
                return next;
              });
            }}
          />
          <span className="text-step-11 text-text-muted">triggerMode="badge"</span>
        </div>

        <div className="flex flex-col items-center gap-2">
          <Avatar
            size="xl"
            src={maskMode === 'photo' ? photoSrc : undefined}
            variant="inverted"
            fallback="AL"
            triggerMode="mask"
            alt="悬停遮罩更换头像"
            onClick={() => {
              setMaskMode((prev) => {
                const next = prev === 'photo' ? 'initials' : 'photo';
                setStatus(`遮罩按钮已触发：切换为${next === 'photo' ? '人像照片' : '首字母头像'}`);
                return next;
              });
            }}
          />
          <span className="text-step-11 text-text-muted">triggerMode="mask"</span>
        </div>
      </div>

      <p className="m-0 text-step-12 text-text-2" role="status">
        {status}
      </p>
    </div>
  );
}

const AVATAR_TRIGGER_CODE = `import { useState } from 'react';
import { Avatar } from 'open-design-ui/avatar';

export function InteractiveAvatar() {
  const [status, setStatus] = useState('点击头像触发编辑');

  return (
    <div className="flex items-center gap-6">
      <Avatar
        size="xl"
        src="/assets/avatar-default.png"
        triggerMode="badge"
        alt="点击徽标更换头像"
        onClick={() => setStatus('已点击右下角相机徽标')}
      />
      <Avatar
        size="xl"
        variant="inverted"
        fallback="AL"
        triggerMode="mask"
        alt="悬停遮罩更换头像"
        onClick={() => setStatus('已点击悬停遮罩')}
      />
      <span role="status">{status}</span>
    </div>
  );
}`;

function AvatarAutoFitDemo() {
  const [index, setIndex] = useState(0);
  const current = AUTO_FIT_NAMES[index];

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-5">
        <Avatar size="xl" variant="accent" fallback={current} alt={current} />
        <Avatar size="md" variant="inverted" fallback={current} alt={current} />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setIndex((prev) => (prev + 1) % AUTO_FIT_NAMES.length)}
        >
          切换文字
        </Button>
      </div>
      <p className="m-0 text-step-12 text-text-muted" role="status">
        当前字符：<strong className="font-medium text-text-0">{current}</strong>（共{' '}
        {current.length} 个字符，超出 2 字自动缩放）
      </p>
    </div>
  );
}

const AVATAR_AUTOFIT_CODE = `import { useState } from 'react';
import { Avatar } from 'open-design-ui/avatar';
import { Button } from 'open-design-ui/button';

const NAMES = ['U', 'Lucy', 'Tom', 'Edward', 'OpenDesign'];

export function AutoFitAvatar() {
  const [index, setIndex] = useState(0);
  const name = NAMES[index];

  return (
    <div className="flex items-center gap-4">
      <Avatar size="xl" variant="accent" fallback={name} alt={name} />
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() => setIndex((i) => (i + 1) % NAMES.length)}
      >
        切换文字（{name}）
      </Button>
    </div>
  );
}`;

/* -------------------------------------------------------------------------- */
/* 2. Badge 徽标数                                                            */
/* -------------------------------------------------------------------------- */

function BadgeInteractiveDemo() {
  const [count, setCount] = useState(8);
  const [showDot, setShowDot] = useState(true);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-5 text-step-13 text-text-1">
        <label className="inline-flex items-center gap-2">
          <span>未读数</span>
          <input
            type="number"
            min={0}
            max={9999}
            step={1}
            value={count}
            onChange={(event) => {
              const next = Number(event.target.value);
              setCount(Number.isFinite(next) ? Math.max(0, Math.min(9999, Math.trunc(next))) : 0);
            }}
            className="w-20 rounded-md border border-border bg-bg-0 px-2 py-1 font-mono text-step-13 text-text-0 tabular-nums"
          />
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2 select-none">
          <input
            type="checkbox"
            checked={showDot}
            onChange={(event) => setShowDot(event.target.checked)}
            className="size-4 cursor-pointer accent-accent"
          />
          <span>显示提示圆点</span>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-8">
        <Badge count={count} label={`${count} 条未读消息`}>
          <span className="inline-flex min-w-16 items-center justify-center rounded-lg border border-border bg-surface px-4 py-3 text-step-14 text-text-0">
            消息
          </span>
        </Badge>

        <Badge dot={showDot} count={showDot ? undefined : 0} label="有新的系统通知">
          <span className="inline-flex min-w-16 items-center justify-center rounded-lg border border-border bg-surface px-4 py-3 text-step-14 text-text-0">
            通知
          </span>
        </Badge>
      </div>

      <p className="m-0 text-step-12 text-text-muted" role="status">
        当前未读消息 {count} 条{showDot ? '，提示圆点已开启。' : '，提示圆点已隐藏。'}
      </p>
    </div>
  );
}

const BADGE_INTERACTIVE_CODE = `import { useState } from 'react';
import { Badge } from 'open-design-ui/badge';

export function BadgeDemo() {
  const [count] = useState(8);

  return (
    <div className="flex items-center gap-6">
      <Badge count={count} label={\`\${count} 条未读消息\`}>
        <span className="inline-flex rounded-lg border border-border bg-surface px-4 py-3">消息</span>
      </Badge>
      <Badge dot label="有新的系统通知">
        <span className="inline-flex rounded-lg border border-border bg-surface px-4 py-3">通知</span>
      </Badge>
    </div>
  );
}`;

/* -------------------------------------------------------------------------- */
/* 3. Popover 气泡卡片                                                        */
/* -------------------------------------------------------------------------- */

const POPOVER_GRID_PLACEMENTS: ReadonlyArray<{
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

function PopoverPlacementsDemo() {
  return (
    <div
      className="grid w-full max-w-[420px] grid-cols-5 gap-2"
      aria-label="气泡卡片 12 方向定位演示"
    >
      {POPOVER_GRID_PLACEMENTS.map(({ placement, label, row, col }) => (
        <div key={placement} style={{ gridRow: row, gridColumn: col }}>
          <Popover>
            <PopoverTrigger className="w-full">{label}</PopoverTrigger>
            <PopoverContent placement={placement} className="w-52">
              <PopoverTitle>气泡卡片 · {label}</PopoverTitle>
              <PopoverDescription>
                当前方位为 {placement}，无描边柔和阴影会在靠近视口边缘时自动避让。
              </PopoverDescription>
            </PopoverContent>
          </Popover>
        </div>
      ))}
    </div>
  );
}

const POPOVER_PLACEMENTS_CODE = `import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  type PopoverPlacement,
} from 'open-design-ui/popover';

const PLACEMENTS: Array<{ placement: PopoverPlacement; label: string }> = [
  { placement: 'top-start', label: 'TL' },
  { placement: 'top', label: 'Top' },
  { placement: 'top-end', label: 'TR' },
  { placement: 'left-start', label: 'LT' },
  { placement: 'left', label: 'Left' },
  { placement: 'left-end', label: 'LB' },
  { placement: 'right-start', label: 'RT' },
  { placement: 'right', label: 'Right' },
  { placement: 'right-end', label: 'RB' },
  { placement: 'bottom-start', label: 'BL' },
  { placement: 'bottom', label: 'Bottom' },
  { placement: 'bottom-end', label: 'BR' },
];

export function PopoverPlacements() {
  return (
    <div className="flex flex-wrap gap-2">
      {PLACEMENTS.map(({ placement, label }) => (
        <Popover key={placement}>
          <PopoverTrigger>{label}</PopoverTrigger>
          <PopoverContent placement={placement} className="w-52">
            <PopoverTitle>气泡卡片 · {label}</PopoverTitle>
            <PopoverDescription>锚定方位：{placement}</PopoverDescription>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}`;

function PopoverTriggersAndSizeDemo() {
  const [hintSize, setHintSize] = useState<PopoverSize>('default');
  const [triggerMode, setTriggerMode] = useState<PopoverTriggerMode>('hover');

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-5 text-step-12 text-text-2">
        <div className="inline-flex items-center gap-3">
          <span className="text-text-muted">尺寸：</span>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="popover-hint-size"
              checked={hintSize === 'default'}
              onChange={() => setHintSize('default')}
            />
            <span>默认 38px</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="popover-hint-size"
              checked={hintSize === 'mini'}
              onChange={() => setHintSize('mini')}
            />
            <span>迷你 30px</span>
          </label>
        </div>

        <div className="inline-flex items-center gap-3">
          <span className="text-text-muted">触发：</span>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="popover-trigger-mode"
              checked={triggerMode === 'hover'}
              onChange={() => setTriggerMode('hover')}
            />
            <span>悬停触发</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name="popover-trigger-mode"
              checked={triggerMode === 'click'}
              onChange={() => setTriggerMode('click')}
            />
            <span>点击触发</span>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-5">
        <Popover triggerMode={triggerMode}>
          <PopoverTrigger render={<Button type="button" variant="outline" size="sm" />}>
            操作按钮
          </PopoverTrigger>
          <PopoverContent variant="hint" size={hintSize} placement="top">
            这里是针对操作按钮的简短说明
          </PopoverContent>
        </Popover>

        <Popover triggerMode={triggerMode}>
          <PopoverTrigger className="bg-transparent px-1 underline decoration-dashed underline-offset-4">
            规范版本
          </PopoverTrigger>
          <PopoverContent variant="hint" size={hintSize} placement="top">
            OpenDesign v33
          </PopoverContent>
        </Popover>

        <Popover triggerMode={triggerMode}>
          <PopoverTrigger
            aria-label="查看功能说明"
            className="size-9 rounded-full bg-transparent p-0"
          >
            <RiInformationLine className="size-4" />
          </PopoverTrigger>
          <PopoverContent variant="hint" size={hintSize} placement="top">
            支持键盘焦点预览与点击固定
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}

const POPOVER_TRIGGERS_CODE = `import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { RiInformationLine } from 'open-design-ui/icons';
import { Popover, PopoverContent, PopoverTrigger, type PopoverSize } from 'open-design-ui/popover';

export function PopoverHintTriggers() {
  const [size, setSize] = useState<PopoverSize>('default');

  return (
    <div className="flex items-center gap-4">
      <Popover triggerMode="hover">
        <PopoverTrigger render={<Button type="button" variant="outline" size="sm" />}>
          操作按钮
        </PopoverTrigger>
        <PopoverContent variant="hint" size={size} placement="top">
          删除后将清空当前项目的全部本地缓存
        </PopoverContent>
      </Popover>

      <Popover triggerMode="hover">
        <PopoverTrigger className="bg-transparent underline decoration-dashed underline-offset-4">
          规范版本
        </PopoverTrigger>
        <PopoverContent variant="hint" size={size} placement="top">
          OpenDesign v33
        </PopoverContent>
      </Popover>

      <Popover triggerMode="click">
        <PopoverTrigger aria-label="查看说明" className="size-9 rounded-full bg-transparent p-0">
          <RiInformationLine className="size-4" />
        </PopoverTrigger>
        <PopoverContent variant="hint" size={size} placement="top">
          点击或悬停均可展示深色提示气泡
        </PopoverContent>
      </Popover>
    </div>
  );
}`;

function PopoverContentReferenceDemo() {
  const [feedback, setFeedback] = useState('点击按钮查看完整内容卡片与无箭头浮层');

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Popover>
          <PopoverTrigger render={<Button type="button" variant="primary" size="sm" />}>
            发布设计令牌
          </PopoverTrigger>
          <PopoverContent placement="bottom" className="w-72">
            <PopoverTitle>确认发布到工作区</PopoverTitle>
            <PopoverDescription>
              本次变更将同步更新亮色与暗色语义令牌，所有接入组件会立即应用新样式。
            </PopoverDescription>
            <div className="mt-3 flex items-center justify-end gap-2">
              <PopoverClose>取消</PopoverClose>
              <PopoverClose
                render={<Button type="button" variant="primary" size="xs" />}
                onClick={() => setFeedback('已确认发布设计令牌到工作区')}
              >
                确认发布
              </PopoverClose>
            </div>
          </PopoverContent>
        </Popover>

        <Popover>
          <PopoverTrigger render={<Button type="button" variant="outline" size="sm" />}>
            无箭头浮层
          </PopoverTrigger>
          <PopoverContent arrow={false} placement="bottom-start" className="w-64">
            <PopoverTitle>平齐展开面板</PopoverTitle>
            <PopoverDescription>
              关闭 arrow 后浮层会贴近触发器边缘展开，适合工具栏配置或快速筛选面板。
            </PopoverDescription>
            <div className="mt-2.5 flex justify-end">
              <PopoverClose onClick={() => setFeedback('已关闭无箭头浮层')}>知道了</PopoverClose>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <p className="m-0 text-step-12 text-text-muted" role="status">
        {feedback}
      </p>
    </div>
  );
}

const POPOVER_CONTENT_CODE = `import { Button } from 'open-design-ui/button';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from 'open-design-ui/popover';

export function PopoverCardReference() {
  return (
    <div className="flex items-center gap-4">
      <Popover>
        <PopoverTrigger render={<Button type="button" variant="primary" size="sm" />}>
          发布设计令牌
        </PopoverTrigger>
        <PopoverContent placement="bottom" className="w-72">
          <PopoverTitle>确认发布到工作区</PopoverTitle>
          <PopoverDescription>
            本次变更将同步更新亮色与暗色语义令牌。
          </PopoverDescription>
          <div className="mt-3 flex justify-end gap-2">
            <PopoverClose>取消</PopoverClose>
            <PopoverClose render={<Button type="button" variant="primary" size="xs" />}>
              确认发布
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger render={<Button type="button" variant="outline" size="sm" />}>
          无箭头浮层
        </PopoverTrigger>
        <PopoverContent arrow={false} placement="bottom-start" className="w-64">
          <PopoverTitle>平齐展开面板</PopoverTitle>
          <PopoverDescription>关闭箭头后适合贴合工具栏边缘展开。</PopoverDescription>
          <div className="mt-2.5 flex justify-end">
            <PopoverClose>知道了</PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}`;

/* -------------------------------------------------------------------------- */
/* 4. Breadcrumb 面包屑                                                       */
/* -------------------------------------------------------------------------- */

const BASIC_BREADCRUMB_TRAIL = ['首页', '组件库', '面包屑'] as const;

function BreadcrumbBasicDemo() {
  const [depth, setDepth] = useState(2);
  const currentTrail = BASIC_BREADCRUMB_TRAIL.slice(0, depth + 1);

  return (
    <div className="flex flex-col items-center gap-3">
      <Breadcrumb aria-label="页面层级导航">
        <BreadcrumbList>
          {currentTrail.map((label, index) => {
            const isLast = index === currentTrail.length - 1;
            return (
              <Fragment key={label}>
                {index > 0 ? <BreadcrumbSeparator /> : null}
                <BreadcrumbItem>
                  {isLast ? (
                    <BreadcrumbPage>{label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink
                      href={`#${label}`}
                      onClick={(event) => {
                        event.preventDefault();
                        setDepth(index);
                      }}
                    >
                      {label}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-wrap items-center justify-center gap-3 text-step-12 text-text-muted">
        <span role="status">当前位置：{currentTrail.join(' / ')}</span>
        {depth < BASIC_BREADCRUMB_TRAIL.length - 1 ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setDepth(BASIC_BREADCRUMB_TRAIL.length - 1)}
          >
            回到「面包屑」
          </Button>
        ) : null}
      </div>
    </div>
  );
}

const BREADCRUMB_BASIC_CODE = `import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'open-design-ui/breadcrumb';

export function BasicBreadcrumb() {
  return (
    <Breadcrumb aria-label="页面层级导航">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">首页</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/components">组件库</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>面包屑</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`;

const BREADCRUMB_SIBLINGS = [
  { value: 'breadcrumb', label: '面包屑' },
  { value: 'dropdown', label: '下拉菜单' },
  { value: 'menu', label: '导航菜单' },
  { value: 'pagination', label: '分页' },
  { value: 'tabs', label: '标签页' },
];

function BreadcrumbDropdownDemo() {
  const [selected, setSelected] = useState('面包屑');

  return (
    <div className="flex flex-col items-center gap-3">
      <Breadcrumb aria-label="带下拉菜单的面包屑">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home" onClick={(event) => event.preventDefault()}>
              首页
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbDropdown
              label="导航组件"
              items={BREADCRUMB_SIBLINGS}
              onSelect={(_value, item) => setSelected(String(item.label))}
            />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage aria-live="polite">{selected}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <p className="m-0 text-step-12 text-text-muted" role="status">
        已切换至同级页面：<strong className="font-medium text-text-0">{selected}</strong>
      </p>
    </div>
  );
}

const BREADCRUMB_DROPDOWN_CODE = `import { useState } from 'react';
import {
  Breadcrumb,
  BreadcrumbDropdown,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'open-design-ui/breadcrumb';

const ITEMS = [
  { value: 'breadcrumb', label: '面包屑' },
  { value: 'dropdown', label: '下拉菜单' },
  { value: 'menu', label: '导航菜单' },
  { value: 'tabs', label: '标签页' },
];

export function BreadcrumbWithDropdown() {
  const [page, setPage] = useState('面包屑');

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">首页</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbDropdown
            label="导航组件"
            items={ITEMS}
            onSelect={(_value, item) => setPage(String(item.label))}
          />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{page}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`;

function BreadcrumbEllipsisDemo() {
  const [picked, setPicked] = useState('点击省略号可展开查看被折叠的中间层级');

  const omittedItems = ['设计系统', '桌面端规范', '基础交互'].map((level) => (
    <button
      key={level}
      type="button"
      onClick={() => setPicked(`已选择折叠层级：${level}`)}
      className="flex w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-1 py-0.5 text-left font-sans text-step-14 font-medium text-text-0 hover:bg-hover"
    >
      {level}
    </button>
  ));

  return (
    <div className="flex flex-col items-center gap-3">
      <Breadcrumb aria-label="折叠中间层级的面包屑">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink
              href="#home"
              onClick={(event) => {
                event.preventDefault();
                setPicked('已返回：首页');
              }}
            >
              首页
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis label="展开折叠层级" items={omittedItems} />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink
              href="#navigation"
              onClick={(event) => {
                event.preventDefault();
                setPicked('已返回：导航组件');
              }}
            >
              导航组件
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>面包屑</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <p className="m-0 text-step-12 text-text-muted" role="status">
        {picked}
      </p>
    </div>
  );
}

const BREADCRUMB_ELLIPSIS_CODE = `import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'open-design-ui/breadcrumb';

export function CollapsedBreadcrumb() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">首页</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis label="展开折叠层级" items={['设计系统', '桌面端规范', '基础交互']} />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/components">导航组件</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>面包屑</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`;

/* -------------------------------------------------------------------------- */
/* 5. Dropdown 下拉菜单                                                       */
/* -------------------------------------------------------------------------- */

function DropdownBasicDemo() {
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

const DROPDOWN_BASIC_CODE = `import { useState } from 'react';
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

export function BasicDropdown() {
  const [lastAction, setLastAction] = useState('尚未选择');

  return (
    <Dropdown>
      <DropdownTrigger>
        <span>项目操作</span>
        <RiArrowDownSLine />
      </DropdownTrigger>
      <DropdownContent>
        <DropdownGroup>
          <DropdownGroupLabel>文档管理</DropdownGroupLabel>
          <DropdownItem icon={<RiEditLine />} shortcut="⌘R" onClick={() => setLastAction('重命名')}>
            重命名项目
          </DropdownItem>
          <DropdownItem icon={<RiFileCopyLine />} shortcut="⌘C" onClick={() => setLastAction('复制链接')}>
            复制分享链接
          </DropdownItem>
        </DropdownGroup>
        <DropdownSub>
          <DropdownSubTrigger icon={<RiDownload2Line />}>导出文件</DropdownSubTrigger>
          <DropdownContent>
            <DropdownItem onClick={() => setLastAction('导出 PNG')}>PNG 图片</DropdownItem>
            <DropdownItem onClick={() => setLastAction('导出 SVG')}>SVG 矢量</DropdownItem>
          </DropdownContent>
        </DropdownSub>
        <DropdownItem disabled>归档项目</DropdownItem>
        <DropdownSeparator />
        <DropdownItem tone="danger" icon={<RiDeleteBinLine />} shortcut="⌫" onClick={() => setLastAction('删除')}>
          删除项目
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}`;

function DropdownTriggerModeDemo() {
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

const DROPDOWN_TRIGGER_CODE = `import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from 'open-design-ui/dropdown';
import { RiArrowDownSLine } from 'open-design-ui/icons';

export function DropdownTriggers() {
  return (
    <div className="flex items-center gap-4">
      <Dropdown triggerMode="click">
        <DropdownTrigger>
          <span>点击触发</span>
          <RiArrowDownSLine />
        </DropdownTrigger>
        <DropdownContent>
          <DropdownItem>新建画板</DropdownItem>
          <DropdownItem>导入资源</DropdownItem>
        </DropdownContent>
      </Dropdown>

      <Dropdown triggerMode="hover">
        <DropdownTrigger>
          <span>悬停触发</span>
          <RiArrowDownSLine />
        </DropdownTrigger>
        <DropdownContent>
          <DropdownItem>新建画板</DropdownItem>
          <DropdownItem>导入资源</DropdownItem>
        </DropdownContent>
      </Dropdown>
    </div>
  );
}`;

const DROPDOWN_SIX_PLACEMENTS: ReadonlyArray<{
  placement: DropdownPlacement;
  label: string;
}> = [
  { placement: 'bottom-start', label: 'bottom-start' },
  { placement: 'bottom', label: 'bottom' },
  { placement: 'bottom-end', label: 'bottom-end' },
  { placement: 'top-start', label: 'top-start' },
  { placement: 'top', label: 'top' },
  { placement: 'top-end', label: 'top-end' },
];

function DropdownPlacementsDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-3 sm:grid-cols-3">
      {DROPDOWN_SIX_PLACEMENTS.map(({ placement, label }) => (
        <Dropdown key={placement}>
          <DropdownTrigger className="w-full">{label}</DropdownTrigger>
          <DropdownContent placement={placement}>
            <DropdownItem>编辑内容</DropdownItem>
            <DropdownItem>复制项目</DropdownItem>
            <DropdownItem tone="danger">删除项目</DropdownItem>
          </DropdownContent>
        </Dropdown>
      ))}
    </div>
  );
}

const DROPDOWN_PLACEMENTS_CODE = `import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
  type DropdownPlacement,
} from 'open-design-ui/dropdown';

const PLACEMENTS: DropdownPlacement[] = [
  'bottom-start', 'bottom', 'bottom-end',
  'top-start', 'top', 'top-end',
];

export function DropdownPlacements() {
  return (
    <div className="grid grid-cols-3 gap-3">
      {PLACEMENTS.map((placement) => (
        <Dropdown key={placement}>
          <DropdownTrigger>{placement}</DropdownTrigger>
          <DropdownContent placement={placement}>
            <DropdownItem>编辑内容</DropdownItem>
            <DropdownItem>复制项目</DropdownItem>
            <DropdownItem tone="danger">删除项目</DropdownItem>
          </DropdownContent>
        </Dropdown>
      ))}
    </div>
  );
}`;

const SORT_OPTIONS = [
  { value: 'updated', label: '按更新时间' },
  { value: 'name', label: '按名称排序' },
  { value: 'popular', label: '按访问热度' },
] as const;

function DropdownSplitAndRadioDemo() {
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
            <DropdownItem
              icon={<RiFileCopyLine />}
              onClick={() => setStatus('已选择：复制预览地址')}
            >
              复制预览地址
            </DropdownItem>
            <DropdownItem
              icon={<RiDownload2Line />}
              onClick={() => setStatus('已选择：导出离线包')}
            >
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
                const label =
                  SORT_OPTIONS.find((item) => item.value === nextValue)?.label ?? nextValue;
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

const DROPDOWN_SPLIT_CODE = `import { useState } from 'react';
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownRadioGroup,
  DropdownRadioItem,
  DropdownSplit,
  DropdownTrigger,
} from 'open-design-ui/dropdown';
import { RiArrowDownSLine, RiMoreLine } from 'open-design-ui/icons';

export function SplitAndRadioDropdown() {
  const [sort, setSort] = useState('updated');

  return (
    <div className="flex items-center gap-4">
      <Dropdown>
        <DropdownSplit
          primary="发布版本"
          onPrimaryClick={() => {}}
          triggerLabel="更多发布操作"
          triggerIcon={<RiMoreLine />}
        />
        <DropdownContent placement="bottom-end">
          <DropdownItem>保存为草稿</DropdownItem>
          <DropdownItem>导出离线包</DropdownItem>
        </DropdownContent>
      </Dropdown>

      <Dropdown>
        <DropdownTrigger>
          <span>排序方式</span>
          <RiArrowDownSLine />
        </DropdownTrigger>
        <DropdownContent placement="bottom-end">
          <DropdownRadioGroup value={sort} onValueChange={(v) => setSort(String(v))}>
            <DropdownRadioItem value="updated">按更新时间</DropdownRadioItem>
            <DropdownRadioItem value="name">按名称排序</DropdownRadioItem>
            <DropdownRadioItem value="popular">按访问热度</DropdownRadioItem>
          </DropdownRadioGroup>
        </DropdownContent>
      </Dropdown>
    </div>
  );
}`;

/* -------------------------------------------------------------------------- */
/* 6. Menu 导航菜单                                                           */
/* -------------------------------------------------------------------------- */

const TOP_MENU_ITEMS = [
  { value: 'home', label: 'Home' },
  { value: 'solution', label: 'Solution' },
  { value: 'cloud', label: 'Cloud Service' },
  { value: 'cooperation', label: 'Cooperation' },
] as const;

function MenuBrandMark() {
  return (
    <span
      role="img"
      aria-label="OpenDesign"
      className="inline-flex size-8 items-center justify-center rounded-md bg-(--od-action) text-step-12 font-semibold text-(--od-on-action)"
    >
      OD
    </span>
  );
}

function MenuHorizontalDemo() {
  const [active, setActive] = useState('home');
  const activeLabel = TOP_MENU_ITEMS.find((item) => item.value === active)?.label ?? active;

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-4">
        <Menu
          mode="horizontal"
          variant="minimal"
          value={active}
          onValueChange={setActive}
          brand={<MenuBrandMark />}
          aria-label="顶部导航菜单"
        >
          {TOP_MENU_ITEMS.map((item) => (
            <Menu.Item key={item.value} value={item.value}>
              {item.label}
            </Menu.Item>
          ))}
        </Menu>
      </div>

      <p className="m-0 text-step-12 text-text-muted" role="status">
        当前页面：<strong className="font-medium text-text-0">{activeLabel}</strong>
      </p>
    </div>
  );
}

const MENU_HORIZONTAL_CODE = `import { useState } from 'react';
import { Menu } from 'open-design-ui/menu';

export function TopNavMenu() {
  const [active, setActive] = useState('home');

  return (
    <Menu
      mode="horizontal"
      variant="minimal"
      value={active}
      onValueChange={setActive}
      aria-label="顶部导航菜单"
    >
      <Menu.Item value="home">Home</Menu.Item>
      <Menu.Item value="solution">Solution</Menu.Item>
      <Menu.Item value="cloud">Cloud Service</Menu.Item>
      <Menu.Item value="cooperation">Cooperation</Menu.Item>
    </Menu>
  );
}`;

/* -------------------------------------------------------------------------- */
/* 7. Pagination 分页                                                         */
/* -------------------------------------------------------------------------- */

function PaginationBasicDemo() {
  const [page, setPage] = useState(5);
  const total = 200;
  const pageSize = 10;
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="flex flex-col items-center gap-3">
      <Pagination
        total={total}
        page={page}
        pageSize={pageSize}
        onChange={(nextPage) => setPage(nextPage)}
      />
      <p className="m-0 text-step-12 tabular-nums text-text-muted" role="status">
        当前第 <strong className="font-medium text-text-0">{page}</strong> / {totalPages} 页 · 共{' '}
        {total} 条记录
      </p>
    </div>
  );
}

const PAGINATION_BASIC_CODE = `import { useState } from 'react';
import { Pagination } from 'open-design-ui/pagination';

export function BasicPagination() {
  const [page, setPage] = useState(5);

  return (
    <Pagination
      total={200}
      page={page}
      pageSize={10}
      onChange={(nextPage) => setPage(nextPage)}
    />
  );
}`;

function PaginationPageSizeDemo() {
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(10);
  const total = 200;

  return (
    <div className="flex flex-col items-center gap-3">
      <Pagination
        total={total}
        page={page}
        pageSize={pageSize}
        showSizeChanger
        pageSizeOptions={[10, 20, 50, 100]}
        formatPageSize={(size) => `${size} 条/页`}
        pageSizeLabel="每页条数"
        onChange={(nextPage, nextSize) => {
          setPage(nextPage);
          setPageSize(nextSize);
        }}
      />
      <p className="m-0 text-step-12 tabular-nums text-text-muted" role="status">
        第 {page} 页 · 每页 {pageSize} 条 · 共 {Math.ceil(total / pageSize)} 页
      </p>
    </div>
  );
}

const PAGINATION_SIZE_CHANGER_CODE = `import { useState } from 'react';
import { Pagination } from 'open-design-ui/pagination';

export function PageSizePagination() {
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(10);

  return (
    <Pagination
      total={200}
      page={page}
      pageSize={pageSize}
      showSizeChanger
      pageSizeOptions={[10, 20, 50, 100]}
      formatPageSize={(size) => \`\${size} 条/页\`}
      onChange={(nextPage, nextSize) => {
        setPage(nextPage);
        setPageSize(nextSize);
      }}
    />
  );
}`;

/* -------------------------------------------------------------------------- */
/* 8. Tabs 标签页                                                             */
/* -------------------------------------------------------------------------- */

function TabsBasicDemo() {
  return (
    <Tabs defaultValue="overview" variant="line" className="w-full">
      <TabsList aria-label="基础标签页">
        <TabsTrigger value="overview">概览</TabsTrigger>
        <TabsTrigger value="tokens">设计令牌</TabsTrigger>
        <TabsTrigger value="usage">使用规范</TabsTrigger>
        <TabsTrigger value="archive" disabled>
          已归档
        </TabsTrigger>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="overview">查看组件状态、核心规范与近期更新记录。</TabsPanel>
      <TabsPanel value="tokens">查阅亮色与暗色主题下的语义颜色、字号与间距变量。</TabsPanel>
      <TabsPanel value="usage">了解键盘导航、焦点管理与组合使用建议。</TabsPanel>
      <TabsPanel value="archive">该页签已禁用。</TabsPanel>
    </Tabs>
  );
}

const TABS_BASIC_CODE = `import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTrigger,
} from 'open-design-ui/tabs';

export function BasicTabs() {
  return (
    <Tabs defaultValue="overview" variant="line">
      <TabsList aria-label="基础标签页">
        <TabsTrigger value="overview">概览</TabsTrigger>
        <TabsTrigger value="tokens">设计令牌</TabsTrigger>
        <TabsTrigger value="usage">使用规范</TabsTrigger>
        <TabsTrigger value="archive" disabled>已归档</TabsTrigger>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="overview">查看组件状态、核心规范与近期更新记录。</TabsPanel>
      <TabsPanel value="tokens">查阅语义颜色、字号与间距变量。</TabsPanel>
      <TabsPanel value="usage">了解键盘导航与无障碍交互规范。</TabsPanel>
    </Tabs>
  );
}`;

function TabsWithIconDemo() {
  return (
    <Tabs defaultValue="home" variant="line" className="w-full">
      <TabsList aria-label="带图标的标签页">
        <TabsTrigger value="home" icon={<RiHome5Line />}>
          工作台
        </TabsTrigger>
        <TabsTrigger value="palette" icon={<RiPaletteLine />}>
          主题样式
        </TabsTrigger>
        <TabsTrigger value="code" icon={<RiCodeSSlashLine />}>
          代码集成
        </TabsTrigger>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="home">快速浏览当前工作区下的活跃项目与草稿。</TabsPanel>
      <TabsPanel value="palette">管理全局品牌色、圆角阶梯与明暗模式令牌。</TabsPanel>
      <TabsPanel value="code">按需引入 open-design-ui 子路径组件与样式表。</TabsPanel>
    </Tabs>
  );
}

const TABS_ICON_CODE = `import { RiCodeSSlashLine, RiHome5Line, RiPaletteLine } from 'open-design-ui/icons';
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTrigger } from 'open-design-ui/tabs';

export function IconTabs() {
  return (
    <Tabs defaultValue="home" variant="line">
      <TabsList aria-label="带图标的标签页">
        <TabsTrigger value="home" icon={<RiHome5Line />}>工作台</TabsTrigger>
        <TabsTrigger value="palette" icon={<RiPaletteLine />}>主题样式</TabsTrigger>
        <TabsTrigger value="code" icon={<RiCodeSSlashLine />}>代码集成</TabsTrigger>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="home">快速浏览当前工作区下的活跃项目。</TabsPanel>
      <TabsPanel value="palette">管理全局品牌色与明暗模式令牌。</TabsPanel>
      <TabsPanel value="code">按需引入 open-design-ui 子路径组件。</TabsPanel>
    </Tabs>
  );
}`;

const TABS_POSITION_OPTIONS: ReadonlyArray<{ value: TabsPosition; label: string }> = [
  { value: 'top', label: '顶部 top' },
  { value: 'bottom', label: '底部 bottom' },
  { value: 'left', label: '左侧 left' },
  { value: 'right', label: '右侧 right' },
];

function TabsPositionDemo() {
  const [position, setPosition] = useState<TabsPosition>('top');

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {TABS_POSITION_OPTIONS.map((option) => (
          <Button
            key={option.value}
            type="button"
            size="xs"
            variant={position === option.value ? 'primary' : 'secondary'}
            onClick={() => setPosition(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      <Tabs defaultValue="general" variant="line" position={position} className="w-full">
        <TabsList aria-label="不同方向的标签页">
          <TabsTrigger value="general">基础设置</TabsTrigger>
          <TabsTrigger value="appearance">外观主题</TabsTrigger>
          <TabsTrigger value="shortcuts">快捷键</TabsTrigger>
          <TabsIndicator />
        </TabsList>
        <TabsPanel value="general" className="rounded-lg border border-(--od-border-subtle) p-4">
          配置工作区名称、默认语言与项目保存行为。
        </TabsPanel>
        <TabsPanel value="appearance" className="rounded-lg border border-(--od-border-subtle) p-4">
          切换浅色、深色或跟随系统的界面显示方案。
        </TabsPanel>
        <TabsPanel value="shortcuts" className="rounded-lg border border-(--od-border-subtle) p-4">
          自定义画布缩放、组件检索与常用编辑快捷键。
        </TabsPanel>
      </Tabs>
    </div>
  );
}

const TABS_POSITION_CODE = `import { useState } from 'react';
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTrigger,
  type TabsPosition,
} from 'open-design-ui/tabs';

export function PositionedTabs() {
  const [position, setPosition] = useState<TabsPosition>('left');

  return (
    <Tabs defaultValue="general" variant="line" position={position}>
      <TabsList aria-label="设置分组">
        <TabsTrigger value="general">基础设置</TabsTrigger>
        <TabsTrigger value="appearance">外观主题</TabsTrigger>
        <TabsTrigger value="shortcuts">快捷键</TabsTrigger>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="general">配置工作区名称与默认行为。</TabsPanel>
      <TabsPanel value="appearance">切换浅色与深色主题方案。</TabsPanel>
      <TabsPanel value="shortcuts">自定义画布与编辑快捷键。</TabsPanel>
    </Tabs>
  );
}`;

const TABS_VARIANT_SPECS: ReadonlyArray<{
  variant: TabsVariant;
  label: string;
  withIndicator?: boolean;
}> = [
  { variant: 'line', label: 'line · 线型', withIndicator: true },
  { variant: 'text', label: 'text · 纯文字' },
  { variant: 'rounded', label: 'rounded · 圆角填充' },
  { variant: 'capsule', label: 'capsule · 胶囊' },
  { variant: 'sliding', label: 'sliding · 滑动胶囊' },
  { variant: 'card', label: 'card · 卡片' },
];

function TabsVariantsDemo() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-2">
      {TABS_VARIANT_SPECS.map(({ variant, label, withIndicator }) => (
        <div key={variant} className="flex min-w-0 flex-col gap-2.5">
          <span className="text-step-11 font-medium text-text-muted">{label}</span>
          <Tabs defaultValue="tab-1" variant={variant}>
            <TabsList aria-label={`${variant} 类型标签页`}>
              <TabsTrigger value="tab-1">概览</TabsTrigger>
              <TabsTrigger value="tab-2">令牌</TabsTrigger>
              <TabsTrigger value="tab-3">规范</TabsTrigger>
              {withIndicator ? <TabsIndicator /> : null}
            </TabsList>
            <TabsPanel value="tab-1">{label} — 概览内容</TabsPanel>
            <TabsPanel value="tab-2">{label} — 令牌内容</TabsPanel>
            <TabsPanel value="tab-3">{label} — 规范内容</TabsPanel>
          </Tabs>
        </div>
      ))}
    </div>
  );
}

const TABS_VARIANTS_CODE = `import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTrigger,
  type TabsVariant,
} from 'open-design-ui/tabs';

const VARIANTS: TabsVariant[] = ['line', 'text', 'rounded', 'capsule', 'sliding', 'card'];

export function TabVariants() {
  return (
    <div className="grid gap-6">
      {VARIANTS.map((variant) => (
        <Tabs key={variant} defaultValue="a" variant={variant}>
          <TabsList aria-label={variant}>
            <TabsTrigger value="a">概览</TabsTrigger>
            <TabsTrigger value="b">令牌</TabsTrigger>
            <TabsTrigger value="c">规范</TabsTrigger>
            {variant === 'line' ? <TabsIndicator /> : null}
          </TabsList>
          <TabsPanel value="a">{variant} 概览内容</TabsPanel>
          <TabsPanel value="b">{variant} 令牌内容</TabsPanel>
          <TabsPanel value="c">{variant} 规范内容</TabsPanel>
        </Tabs>
      ))}
    </div>
  );
}`;

const TABS_SIZE_SPECS: ReadonlyArray<{ size: TabsSize; label: string }> = [
  { size: 'mini', label: 'mini · 12px' },
  { size: 'small', label: 'small · 14px' },
  { size: 'large', label: 'large · 16px' },
];

function TabsSizesDemo() {
  return (
    <div className="flex w-full flex-col gap-6">
      {TABS_SIZE_SPECS.map(({ size, label }) => (
        <div key={size} className="flex flex-col gap-2">
          <span className="text-step-11 font-medium text-text-muted">{label}</span>
          <Tabs defaultValue="a" variant="sliding" size={size}>
            <TabsList aria-label={`${size} 尺寸标签页`}>
              <TabsTrigger value="a">设计稿</TabsTrigger>
              <TabsTrigger value="b">原型交互</TabsTrigger>
              <TabsTrigger value="c">切图标注</TabsTrigger>
            </TabsList>
            <TabsPanel value="a">当前尺寸：{label} — 设计稿视图</TabsPanel>
            <TabsPanel value="b">当前尺寸：{label} — 原型交互视图</TabsPanel>
            <TabsPanel value="c">当前尺寸：{label} — 切图标注视图</TabsPanel>
          </Tabs>
        </div>
      ))}
    </div>
  );
}

const TABS_SIZES_CODE = `import { Tabs, TabsList, TabsPanel, TabsTrigger, type TabsSize } from 'open-design-ui/tabs';

const SIZES: TabsSize[] = ['mini', 'small', 'large'];

export function TabSizes() {
  return (
    <div className="flex flex-col gap-5">
      {SIZES.map((size) => (
        <Tabs key={size} defaultValue="a" variant="sliding" size={size}>
          <TabsList aria-label={size}>
            <TabsTrigger value="a">设计稿</TabsTrigger>
            <TabsTrigger value="b">原型交互</TabsTrigger>
            <TabsTrigger value="c">切图标注</TabsTrigger>
          </TabsList>
          <TabsPanel value="a">{size} 尺寸内容</TabsPanel>
        </Tabs>
      ))}
    </div>
  );
}`;

function TabsEditableDemo() {
  const [items, setItems] = useState([
    { value: 'tab-1', label: '画布 1' },
    { value: 'tab-2', label: '画布 2' },
    { value: 'tab-3', label: '画布 3' },
  ]);
  const [nextId, setNextId] = useState(4);
  const [active, setActive] = useState('tab-1');

  const handleAdd = () => {
    const value = `tab-${nextId}`;
    setItems((prev) => [...prev, { value, label: `画布 ${nextId}` }]);
    setActive(value);
    setNextId((id) => id + 1);
  };

  const handleRemove = (removedValue: string) => {
    setItems((prev) => {
      const idx = prev.findIndex((item) => item.value === removedValue);
      const next = prev.filter((item) => item.value !== removedValue);
      if (active === removedValue && next.length > 0) {
        setActive(next[Math.min(idx, next.length - 1)].value);
      }
      return next;
    });
  };

  return (
    <Tabs
      value={active}
      onValueChange={(value) => setActive(String(value))}
      variant="rounded"
      editable
      addLabel="新增画布页签"
      onAdd={handleAdd}
      onRemove={handleRemove}
      className="w-full"
    >
      <TabsList aria-label="可动态增删的标签页">
        {items.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            removeLabel={`关闭 ${item.label}`}
          >
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.length > 0 ? (
        items.map((item) => (
          <TabsPanel key={item.value} value={item.value}>
            正在编辑「{item.label}」，点击右侧 + 号新增页签，或点击页签内 × 按钮关闭。
          </TabsPanel>
        ))
      ) : (
        <p className="m-0 text-step-12 text-text-muted">暂无画布，请点击上方 + 按钮新增页签。</p>
      )}
    </Tabs>
  );
}

const TABS_EDITABLE_CODE = `import { useState } from 'react';
import { Tabs, TabsList, TabsPanel, TabsTrigger } from 'open-design-ui/tabs';

export function EditableTabs() {
  const [items, setItems] = useState([
    { value: 'tab-1', label: '画布 1' },
    { value: 'tab-2', label: '画布 2' },
    { value: 'tab-3', label: '画布 3' },
  ]);
  const [nextId, setNextId] = useState(4);
  const [active, setActive] = useState('tab-1');

  const handleAdd = () => {
    const value = \`tab-\${nextId}\`;
    setItems((prev) => [...prev, { value, label: \`画布 \${nextId}\` }]);
    setActive(value);
    setNextId((n) => n + 1);
  };

  const handleRemove = (removed: string) => {
    setItems((prev) => {
      const idx = prev.findIndex((t) => t.value === removed);
      const next = prev.filter((t) => t.value !== removed);
      if (active === removed && next.length > 0) {
        setActive(next[Math.min(idx, next.length - 1)].value);
      }
      return next;
    });
  };

  return (
    <Tabs
      value={active}
      onValueChange={(value) => setActive(String(value))}
      variant="rounded"
      editable
      addLabel="新增页签"
      onAdd={handleAdd}
      onRemove={handleRemove}
    >
      <TabsList aria-label="可增删标签页">
        {items.map((item) => (
          <TabsTrigger key={item.value} value={item.value} removeLabel={\`关闭 \${item.label}\`}>
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((item) => (
        <TabsPanel key={item.value} value={item.value}>{item.label} 内容区</TabsPanel>
      ))}
    </Tabs>
  );
}`;

const SCROLLABLE_TABS = Array.from({ length: 12 }, (_, idx) => ({
  value: `s-${idx + 1}`,
  label: `标签 ${idx + 1}`,
}));

function TabsScrollableDemo() {
  return (
    <Tabs defaultValue="s-1" variant="line" scrollable className="mx-auto w-full max-w-lg">
      <TabsList aria-label="可滚动标签页">
        {SCROLLABLE_TABS.map((item) => (
          <TabsTrigger key={item.value} value={item.value}>
            {item.label}
          </TabsTrigger>
        ))}
        <TabsIndicator />
      </TabsList>
      {SCROLLABLE_TABS.map((item) => (
        <TabsPanel key={item.value} value={item.value}>
          {item.label} 内容区 — 点击左右翻页箭头或横向滚动查看全部 12 个页签。
        </TabsPanel>
      ))}
    </Tabs>
  );
}

const TABS_SCROLLABLE_CODE = `import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTrigger } from 'open-design-ui/tabs';

const ITEMS = Array.from({ length: 12 }, (_, idx) => ({
  value: \`tab-\${idx + 1}\`,
  label: \`标签 \${idx + 1}\`,
}));

export function ScrollableTabs() {
  return (
    <Tabs defaultValue="tab-1" variant="line" scrollable className="max-w-lg">
      <TabsList aria-label="可滚动标签页">
        {ITEMS.map((item) => (
          <TabsTrigger key={item.value} value={item.value}>{item.label}</TabsTrigger>
        ))}
        <TabsIndicator />
      </TabsList>
      {ITEMS.map((item) => (
        <TabsPanel key={item.value} value={item.value}>{item.label} 内容</TabsPanel>
      ))}
    </Tabs>
  );
}`;

function TabsDraggableDemo() {
  const [items, setItems] = useState([
    { value: 'overview', label: '概览' },
    { value: 'spec', label: '设计规范' },
    { value: 'motion', label: '动效参数' },
    { value: 'code', label: '代码片段' },
    { value: 'changelog', label: '更新日志' },
  ]);
  const [active, setActive] = useState('overview');

  const handleReorder = (fromIndex: number, toIndex: number) => {
    setItems((prev) => {
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length
      ) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <Tabs
        value={active}
        onValueChange={(value) => setActive(String(value))}
        variant="rounded"
        draggable
        onReorder={handleReorder}
        className="w-full"
      >
        <TabsList aria-label="可拖拽排序标签页">
          {items.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {items.map((item) => (
          <TabsPanel key={item.value} value={item.value}>
            当前面板：{item.label}。按住页签拖动排序，或聚焦后使用 Alt + ← / → 调整顺序。
          </TabsPanel>
        ))}
      </Tabs>
      <p className="m-0 text-step-12 text-text-muted" role="status">
        当前顺序：{items.map((item) => item.label).join(' → ')}
      </p>
    </div>
  );
}

const TABS_DRAGGABLE_CODE = `import { useState } from 'react';
import { Tabs, TabsList, TabsPanel, TabsTrigger } from 'open-design-ui/tabs';

export function DraggableTabs() {
  const [items, setItems] = useState([
    { value: 'overview', label: '概览' },
    { value: 'spec', label: '设计规范' },
    { value: 'motion', label: '动效参数' },
    { value: 'code', label: '代码片段' },
  ]);
  const [active, setActive] = useState('overview');

  const handleReorder = (from: number, to: number) => {
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  return (
    <Tabs
      value={active}
      onValueChange={(value) => setActive(String(value))}
      variant="rounded"
      draggable
      onReorder={handleReorder}
    >
      <TabsList aria-label="可拖拽排序标签页">
        {items.map((item) => (
          <TabsTrigger key={item.value} value={item.value}>{item.label}</TabsTrigger>
        ))}
      </TabsList>
      {items.map((item) => (
        <TabsPanel key={item.value} value={item.value}>{item.label} 内容</TabsPanel>
      ))}
    </Tabs>
  );
}`;

/* -------------------------------------------------------------------------- */
/* Exported Docs Map                                                          */
/* -------------------------------------------------------------------------- */

export const dataAndNavigationDocs: Record<
  'avatar' | 'badge' | 'popover' | 'breadcrumb' | 'dropdown' | 'menu' | 'pagination' | 'tabs',
  ComponentDocs
> = {
  avatar: {
    icon: 'robot-line',
    label: '头像',
    tag: '基础组件',
    summary: '用来代表用户或事物，支持图片、图标或字符展示，以及头像组折叠与交互角标。',
    Preview: AvatarBasicDemo,
    code: AVATAR_BASIC_CODE,
    migration:
      '使用 Avatar 与 AvatarGroup 替换自定义圆角/圆形用户缩略图，务必传入 alt 与 fallback 以保障无障碍与断图回退体验。',
    examples: [
      {
        id: 'avatar-basic',
        title: '基础用法',
        description: '支持人像照片、首字母字符、图标与图片加载失败自动回退。',
        Demo: AvatarBasicDemo,
        code: AVATAR_BASIC_CODE,
      },
      {
        id: 'avatar-sizes',
        title: '大小和形状',
        description:
          '提供圆形与圆角方形两种外观，以及 xl（56px）、lg（48px）、md（40px）、sm（32px）、xs（24px）五档尺寸。',
        Demo: AvatarSizesDemo,
        code: AVATAR_SIZES_CODE,
      },
      {
        id: 'avatar-group',
        title: '头像组',
        description: '通过 AvatarGroup 的 max 属性重叠排布并折叠多余成员，点击 +N 弹出其余成员名单。',
        Demo: AvatarGroupDemo,
        code: AVATAR_GROUP_CODE,
      },
      {
        id: 'avatar-trigger',
        title: '交互按钮',
        description: '使用 triggerMode="badge"（右下角相机徽标）或 triggerMode="mask"（悬停遮罩）触发头像编辑操作。',
        Demo: AvatarTriggerDemo,
        code: AVATAR_TRIGGER_CODE,
      },
      {
        id: 'avatar-autofit',
        title: '自动调整文字大小',
        description: '当字符长度超过两个字时，组件自动按容器尺寸缩放字号以完整展示文本。',
        Demo: AvatarAutoFitDemo,
        code: AVATAR_AUTOFIT_CODE,
      },
    ],
    props: [
      ['src', 'string', '—', '头像图片地址，加载失败时自动回退至 fallback 或图标。'],
      ['alt', 'string', '—', '图片替代文本及无障碍名称。'],
      ['fallback', 'ReactNode', '—', '无图片或图片加载失败时展示的回退内容（常为姓名首字母）。'],
      ['icon', 'ReactNode', '默认人物 SVG', '未传入图片、fallback 或 children 时的回退图标。'],
      ['size', '"xs" | "sm" | "md" | "lg" | "xl" | number', '"md"', '预设五档尺寸（24/32/40/48/56px）或自定义像素值。'],
      ['shape', '"circle" | "square"', '"circle"', '圆形或圆角方形外框。'],
      ['variant', '"neutral" | "accent" | "inverted"', '"neutral"', '字符与图标回退态的表面与文字语义配色。'],
      ['triggerMode', '"none" | "badge" | "mask"', '"none"', '交互触发样式：右下角相机徽标或悬停半透明遮罩。'],
      ['actionIcon', 'ReactNode', '相机 SVG', '自定义 badge 或 mask 覆盖层内显示的动作图标。'],
      ['interactive', 'boolean', 'false', '以原生可聚焦 button 渲染头像，具备悬停、按压与焦点态。'],
      ['AvatarGroup max', 'number', '—', '限制展示头像上限，超额自动折叠为可展开的 +N 按钮。'],
    ],
    guidance: [
      '始终提供有意义的 alt 文本，确保图片加载成功与回退字符态都能被屏幕阅读器正确播报。',
      '多人协作列表请搭配 AvatarGroup 与 max 使用，防止头像行在窄屏下无序换行。',
      '仅在头像承担上传或打开资料菜单等明确动作时开启 interactive 或 triggerMode。',
    ],
  },

  badge: {
    icon: 'shapes-line',
    label: '徽标数',
    tag: '基础组件',
    summary: '图标或头像右上角的圆形徽标数字与提示圆点。',
    Preview: BadgeInteractiveDemo,
    code: BADGE_INTERACTIVE_CODE,
    migration:
      '使用 Badge 包裹目标图标、头像或按钮以自动定位右上角计数与红点，省略 children 即可作为独立状态徽标使用。',
    examples: [
      {
        id: 'badge-counter-dot',
        title: '数字徽标和提示圆点',
        description: '输入未读数量或切换提示圆点，预览右上角徽标数与红点状态。',
        Demo: BadgeInteractiveDemo,
        code: BADGE_INTERACTIVE_CODE,
      },
    ],
    props: [
      ['count', 'number', '—', '展示的数字计数；小于等于 0 时默认隐藏，除非设置 showZero。'],
      ['overflowCount', 'number', '99', '数字封顶阈值，超出时显示为 `${overflowCount}+`。'],
      ['showZero', 'boolean', 'false', '当 count 为 0 时是否仍然展示徽标。'],
      ['dot', 'boolean', 'false', '仅展示紧凑状态圆点而非数字胶囊。'],
      ['variant', '"inverted" | "danger" | "brand" | "success" | "warning" | "info" | "neutral"', '数字 "inverted" / 圆点 "danger"', '徽标语义色彩变体。'],
      ['size', '"sm" | "md"', '"md"', '控制数字胶囊与提示圆点的尺寸档位。'],
      ['label', 'string', '—', '供辅助技术播报的状态文本（自动设置 role="status" 与 aria-label）。'],
      ['children', 'ReactNode', '—', '被徽标包裹的目标元素；省略时以独立徽标渲染。'],
    ],
    guidance: [
      '当周围文案未重复说明未读数量或提醒状态时，务必传入 label 供屏幕阅读器播报。',
      '仅表示“有新更新”而无需精确数字时，优先使用 dot 模式以减少视觉噪音。',
      '未读计数默认使用 inverted 或 danger，将 success / warning / info 留给明确的业务状态。',
    ],
  },

  popover: {
    icon: 'book-open-line',
    label: '气泡卡片',
    tag: '基础组件',
    summary: '锚定在目标元素旁弹出的无描边柔和阴影卡片或深色提示气泡，支持 12 方向定位与碰撞避让。',
    usage: ['当目标元素有进一步的描述和相关操作时，可以收纳到卡片中，根据用户的操作行为进行展现。'],
    Preview: PopoverPlacementsDemo,
    code: POPOVER_PLACEMENTS_CODE,
    migration:
      '使用 Popover、PopoverTrigger、PopoverContent 与 PopoverTitle / PopoverDescription 替换自定义浮层，以自动接入碰撞翻转与焦点恢复。',
    examples: [
      {
        id: 'popover-placements',
        title: '位置',
        description: '支持上、下、左、右及首尾对齐共 12 个方向，点击对应方位弹出无描边柔和阴影气泡卡片。',
        Demo: PopoverPlacementsDemo,
        code: POPOVER_PLACEMENTS_CODE,
      },
      {
        id: 'popover-triggers',
        title: '触发元素与尺寸',
        description: '使用 variant="hint" 呈现深色提示气泡，支持默认 38px / 迷你 30px 尺寸、悬停或点击触发及多种触发元素。',
        Demo: PopoverTriggersAndSizeDemo,
        code: POPOVER_TRIGGERS_CODE,
      },
      {
        id: 'popover-content',
        title: '展示内容参考',
        description: '组合 PopoverTitle、PopoverDescription、PopoverClose 与按钮承载操作确认，并可按需通过 arrow={false} 关闭指示箭头。',
        Demo: PopoverContentReferenceDemo,
        code: POPOVER_CONTENT_CODE,
      },
    ],
    props: [
      ['triggerMode', '"click" | "hover"', '"click"', '控制点击展开或悬停预览（悬停模式同时支持点击固定）。'],
      ['open / defaultOpen', 'boolean', 'false', '受控或非受控的展开状态。'],
      ['onOpenChange', '(open: boolean, details) => void', '—', '气泡展开或关闭时触发的回调。'],
      ['placement', 'PopoverPlacement', '"bottom"', '12 方向快捷定位，自动映射为底层 side 与 align。'],
      ['variant', '"card" | "hint"', '"card"', '无描边柔和阴影内容卡片（card）或高对比度深色提示气泡（hint）。'],
      ['size', '"default" | "mini"', '"default"', '深色提示气泡高度：默认 38px 或迷你 30px。'],
      ['arrow', 'boolean', 'true', '是否显示与浮层表面同色的指向箭头。'],
      ['side / align / sideOffset', 'Side / Align / number', '"bottom" / "center" / 8', '精细控制锚定边、对齐方式与像素偏移。'],
      ['modal', 'boolean | "trap-focus"', 'false', '控制外部交互拦截与焦点锁定策略。'],
    ],
    guidance: [
      '内容卡片应搭配 PopoverTitle 与 PopoverDescription，确保辅助技术自动关联弹窗标题与说明。',
      '当卡片内包含表单或确认操作时，请提供清晰的 PopoverClose 关闭入口。',
      '按下 Escape 或点击外部区域可关闭浮层，并将键盘焦点自动还原至触发元素。',
    ],
  },

  breadcrumb: {
    icon: 'arrow-right-s-line',
    label: '面包屑',
    tag: '基础组件',
    summary: '显示当前页面在系统层级结构中的位置，并能向上返回。',
    Preview: BreadcrumbBasicDemo,
    code: BREADCRUMB_BASIC_CODE,
    migration:
      '使用 Breadcrumb 系列原子替换自定义路径条，祖先层级使用 BreadcrumbLink，当前位置使用 BreadcrumbPage 以保持语义一致。',
    examples: [
      {
        id: 'breadcrumb-basic',
        title: '基础用法',
        description: '清晰呈现系统层级路径，点击上级节点可快速返回并更新当前所在位置。',
        Demo: BreadcrumbBasicDemo,
        code: BREADCRUMB_BASIC_CODE,
      },
      {
        id: 'breadcrumb-dropdown',
        title: '带有下拉菜单',
        description: '通过 BreadcrumbDropdown 在中间节点展开同级目录菜单，实现横向快速切换。',
        Demo: BreadcrumbDropdownDemo,
        code: BREADCRUMB_DROPDOWN_CODE,
      },
      {
        id: 'breadcrumb-ellipsis',
        title: '显示省略',
        description: '路径较深时使用 BreadcrumbEllipsis 折叠中间层级，点击省略号即可展开选择。',
        Demo: BreadcrumbEllipsisDemo,
        code: BREADCRUMB_ELLIPSIS_CODE,
      },
    ],
    props: [
      ['separator', 'ReactNode', '右箭头 SVG', '默认分隔符，自动透传给内部所有 BreadcrumbSeparator。'],
      ['aria-label', 'string', '"Breadcrumb"', '外层 nav 地标元素的无障碍标签。'],
      ['BreadcrumbDropdown', '{ label, items, onSelect, triggerIcon? }', '—', '在面包屑节点中内嵌可键盘操作的同级下拉菜单。'],
      ['BreadcrumbEllipsis', '{ items?, children?, label?, icon? }', '—', '折叠中间路径并在传入 items 或 children 时支持点击展开浮层。'],
      ['BreadcrumbPage', 'HTMLAttributes<HTMLSpanElement>', '—', '标识当前所在页面，自动设置 aria-current="page" 与 aria-disabled="true"。'],
    ],
    guidance: [
      '当前所在页面请始终使用 BreadcrumbPage 而非可点击链接，保证 aria-current="page" 语义准确。',
      'BreadcrumbSeparator 自动附带 role="presentation" 与 aria-hidden="true"，避免屏幕阅读器冗余朗读分隔符。',
      '层级超过四级时优先使用 BreadcrumbEllipsis 折叠中间路径，避免窄屏折行过长。',
    ],
  },

  dropdown: {
    icon: 'arrow-down-s-line',
    label: '下拉菜单',
    tag: '基础组件',
    summary: '由触发器展开的上下文操作菜单，支持分组、快捷键、二级子菜单、组合按钮与单选菜单项。',
    usage: ['当页面上的操作命令过多时，用此组件可以收纳操作元素。'],
    Preview: DropdownBasicDemo,
    code: DROPDOWN_BASIC_CODE,
    migration:
      '使用 Dropdown、DropdownTrigger、DropdownContent 与 DropdownItem 替换自定义弹出菜单，危险操作统一设置 tone="danger"。',
    examples: [
      {
        id: 'dropdown-basic',
        title: '基础用法',
        description: '胶囊触发器搭配柔和阴影菜单，支持分组标题、图标、快捷键、二级子菜单、禁用项与危险操作。',
        Demo: DropdownBasicDemo,
        code: DROPDOWN_BASIC_CODE,
      },
      {
        id: 'dropdown-trigger',
        title: '触发方式',
        description: '支持点击触发（triggerMode="click"）与悬停触发（triggerMode="hover"）两种展开方式。',
        Demo: DropdownTriggerModeDemo,
        code: DROPDOWN_TRIGGER_CODE,
      },
      {
        id: 'dropdown-placements',
        title: '弹出位置',
        description: '支持 bottom-start、bottom、bottom-end、top-start、top、top-end 六个常用上下弹出方位。',
        Demo: DropdownPlacementsDemo,
        code: DROPDOWN_PLACEMENTS_CODE,
      },
      {
        id: 'dropdown-split',
        title: '组合按钮',
        description: '通过 DropdownSplit 组合主操作与右侧下拉菜单，并支持 DropdownRadioGroup 实现单选菜单项。',
        Demo: DropdownSplitAndRadioDemo,
        code: DROPDOWN_SPLIT_CODE,
      },
    ],
    props: [
      ['triggerMode', '"click" | "hover"', '"click"', '菜单展开方式：点击触发或悬停触发。'],
      ['open / defaultOpen', 'boolean', 'false', '受控或非受控展开状态。'],
      ['onOpenChange', '(open: boolean, details) => void', '—', '菜单打开或关闭时触发的回调。'],
      ['placement', 'DropdownPlacement', '"bottom-start"', '12 方向快捷定位，设置在 DropdownContent 上。'],
      ['DropdownItem tone', '"default" | "danger"', '"default"', '菜单项语义强调；破坏性操作使用 "danger"。'],
      ['DropdownItem icon / shortcut', 'ReactNode', '—', '菜单项前置图标与右侧等宽快捷键提示。'],
      ['DropdownSplit', '{ primary, onPrimaryClick, triggerLabel?, triggerIcon?, disabled? }', '—', '主按钮与下拉触发器拼接而成的组合按钮。'],
      ['DropdownRadioGroup / RadioItem', '{ value, onValueChange }', '—', '内置勾选指示器的单选菜单项组。'],
    ],
    guidance: [
      'Dropdown 适用于上下文操作命令收纳，表单字段取值选择请优先使用选择器组件。',
      '菜单展开后支持方向键移动高亮、Enter / Space 执行操作、Escape 关闭菜单。',
      '破坏性操作应通过 DropdownSeparator 与常规操作隔开，并标注 tone="danger"。',
    ],
  },

  menu: {
    icon: 'menu-line',
    label: '导航菜单',
    tag: '基础组件',
    summary: '用于应用顶部或侧边的主导航组件，支持多种激活视觉样式、分组、可折叠子菜单与收起态。',
    usage: ['在应用顶部或侧边提供主要导航入口。'],
    Preview: MenuHorizontalDemo,
    code: MENU_HORIZONTAL_CODE,
    migration:
      '使用 Menu、Menu.Item、Menu.Group 与 Menu.Sub 替换手写顶栏和侧栏导航；路由跳转可传入 href 渲染原生链接，视图切换则省略 href 使用按钮语义。',
    examples: [
      {
        id: 'menu-horizontal',
        title: '顶部导航菜单',
        description: 'v33 极简顶部导航栏，展示品牌标识与主导航项选中状态。',
        Demo: MenuHorizontalDemo,
        code: MENU_HORIZONTAL_CODE,
        stage: 'block',
      },
    ],
    props: [
      ['mode', '"horizontal" | "vertical"', '"horizontal"', '顶部水平导航或侧边纵向导航，自动切换方向键移动轴。'],
      ['variant', '"minimal" | "pill" | "line" | "subtle"', '"minimal"', '激活项视觉风格，默认 minimal 对齐 v33 极简顶栏规范。'],
      ['size', '"sm" | "md"', '"md"', '控制导航项高度与字号密度。'],
      ['value / defaultValue', 'string', '—', '受控或初始选中项标识。'],
      ['onValueChange', '(value: string) => void', '—', '点击启用导航项时触发的回调。'],
      ['collapsed', 'boolean', 'false', '纵向模式下收起为紧凑图标侧栏。'],
      ['brand / trailing', 'ReactNode', '—', '导航栏首尾扩展插槽（如品牌标识或工具按钮）。'],
    ],
    guidance: [
      'Menu 用于站点或模块级主导航（自动设置 aria-current="page"），局部操作菜单请使用 Dropdown。',
      '支持方向键、Home 与 End 在启用项间移动焦点；纵向模式下可在 Menu.Sub 上按 → / ← 展开或收起子菜单。',
      '收起态（collapsed）下请为每个 Menu.Item 传入 icon，组件会自动保留标题用于无障碍朗读与悬停提示。',
    ],
  },

  pagination: {
    icon: 'menu-line',
    label: '分页',
    tag: '基础组件',
    summary: '采用分页的形式分隔长列表，每次只加载一个页面。',
    Preview: PaginationBasicDemo,
    code: PAGINATION_BASIC_CODE,
    migration:
      '将现有页码、总条数与每页条数状态接入 Pagination，通过 onChange(page, pageSize) 统一同步列表请求。',
    examples: [
      {
        id: 'pagination-basic',
        title: '基础分页',
        description: '圆形高亮当前页码并自动以省略号折叠超长页码区间，实时反馈当前所在页。',
        Demo: PaginationBasicDemo,
        code: PAGINATION_BASIC_CODE,
      },
      {
        id: 'pagination-page-size',
        title: '每页条数',
        description: '通过 showSizeChanger 集成 v33 胶囊下拉条数切换器，同时支持简洁模式（simple）与禁用态（disabled）。',
        Demo: PaginationPageSizeDemo,
        code: PAGINATION_SIZE_CHANGER_CODE,
      },
    ],
    props: [
      ['total', 'number', '必填', '数据总条数，用于计算总页数。'],
      ['page / defaultPage', 'number', '1', '受控或初始当前页码（从 1 开始）。'],
      ['pageSize / defaultPageSize', 'number', '10', '受控或初始每页条数。'],
      ['onChange', '(page: number, pageSize: number) => void', '—', '页码或每页条数变化时触发。'],
      ['siblingCount', 'number', '1', '当前页左右两侧相邻展示的页码数量。'],
      ['showSizeChanger', 'boolean', 'false', '在页码右侧显示胶囊 Dropdown 每页条数选择器。'],
      ['pageSizeOptions', 'number[]', '[10, 20, 50, 100]', '每页条数下拉选项列表。'],
      ['formatPageSize', '(size: number) => string', '`${size} / page`', '自定义每页条数选项文案格式。'],
      ['simple', 'boolean', 'false', '开启简洁模式，仅展示“当前页 / 总页数”与上下页按钮。'],
      ['size', '"sm" | "md"', '"md"', '分页按钮尺寸（24px 或 32px）。'],
      ['disabled', 'boolean', 'false', '禁用全部翻页按钮与条数选择器。'],
    ],
    guidance: [
      '切换每页条数时组件会自动重算页码，尽可能保持当前首条可见记录仍在视野内。',
      '处于首页或末页时，上一页与下一页按钮会自动禁用并更新 aria-disabled 状态。',
      '数据加载期间可设置 disabled 防止重复触发翻页请求。',
    ],
  },

  tabs: {
    icon: 'stack-line',
    label: '标签页',
    tag: '基础组件',
    summary: '多视图选项卡切换组件，支持六种视觉样式、四向位置、图标、滚动、动态增删与拖拽排序。',
    usage: ['将同级内容分组，并在同一内容区域中切换展示。'],
    Preview: TabsBasicDemo,
    code: TABS_BASIC_CODE,
    migration:
      '使用 Tabs、TabsList、TabsTrigger、TabsIndicator 与 TabsPanel 替换自定义选项卡，保留受控 value / onValueChange、禁用项与 tablist 无障碍名称。',
    examples: [
      {
        id: 'tabs-basic',
        title: '基础用法',
        description: '默认线型（line）样式，支持平滑下划线指示器与单个页签禁用状态。',
        Demo: TabsBasicDemo,
        code: TABS_BASIC_CODE,
        stage: 'block',
      },
      {
        id: 'tabs-icon',
        title: '带图标的页签',
        description: '通过 TabsTrigger 的 icon 插槽在文字前添加图标，提升分类辨识度。',
        Demo: TabsWithIconDemo,
        code: TABS_ICON_CODE,
        stage: 'block',
      },
      {
        id: 'tabs-position',
        title: '位置',
        description: '支持顶部（top）、底部（bottom）、左侧（left）与右侧（right）四个方向灵活切换。',
        Demo: TabsPositionDemo,
        code: TABS_POSITION_CODE,
        stage: 'block',
      },
      {
        id: 'tabs-variants',
        title: '不同类型',
        description: '内置 line、text、rounded、capsule、sliding 与 card 六种视觉风格，满足不同层级导航需求。',
        Demo: TabsVariantsDemo,
        code: TABS_VARIANTS_CODE,
        stage: 'block',
      },
      {
        id: 'tabs-sizes',
        title: '不同尺寸',
        description: '提供 mini、small、large 三档尺寸，分别对应 12px、14px、16px 字号与留白节奏。',
        Demo: TabsSizesDemo,
        code: TABS_SIZES_CODE,
        stage: 'block',
      },
      {
        id: 'tabs-editable',
        title: '动态增删页签',
        description: '开启 editable 后支持通过 + 新增页签与 × 关闭页签，并自动衔接相邻激活项。',
        Demo: TabsEditableDemo,
        code: TABS_EDITABLE_CODE,
        stage: 'block',
      },
      {
        id: 'tabs-scrollable',
        title: '滚动',
        description: '页签数量超出宽度时开启 scrollable，自动呈现左右翻页按钮与边缘模糊渐隐遮罩。',
        Demo: TabsScrollableDemo,
        code: TABS_SCROLLABLE_CODE,
        stage: 'block',
      },
      {
        id: 'tabs-draggable',
        title: '可拖拽页签',
        description: '开启 draggable 并监听 onReorder，支持鼠标拖拽及聚焦后按 Alt + 方向键重新排序。',
        Demo: TabsDraggableDemo,
        code: TABS_DRAGGABLE_CODE,
        stage: 'block',
      },
    ],
    props: [
      ['variant', '"line" | "text" | "rounded" | "capsule" | "sliding" | "pill" | "card"', '"line"', '标签页视觉风格，自动透传给 TabsList、TabsTrigger 与 TabsIndicator。'],
      ['size', '"mini" | "small" | "large" | "sm" | "md"', '"md"', '控制页签字号（12 / 14 / 16px）与内边距。'],
      ['position', '"top" | "bottom" | "left" | "right"', '"top"', '标签栏所在方位，左右方向自动切换为纵向排列。'],
      ['value / defaultValue', 'string | number | null', '0', '受控或初始激活页签值。'],
      ['onValueChange', '(value, eventDetails) => void', '—', '激活页签变化时触发的回调。'],
      ['scrollable', 'boolean', 'false', '开启溢出滚动、左右翻页按钮与边缘模糊渐隐遮罩。'],
      ['editable / onAdd / onRemove', 'boolean / () => void / (value: string) => void', 'false', '开启动态新增（+）与删除（×）页签能力。'],
      ['draggable / onReorder', 'boolean / (from: number, to: number) => void', 'false', '开启鼠标拖拽与 Alt + 方向键重排顺序。'],
      ['sticky', 'boolean', 'false', '使标签栏在滚动容器顶部吸顶固定。'],
      ['TabsTrigger icon', 'ReactNode', '—', '渲染在页签标题前的装饰图标。'],
    ],
    guidance: [
      '当页签组上方没有明确可见标题时，请为 TabsList 传入 aria-label。',
      '支持方向键在同级页签间移动，Home / End 键快速跳至首个与最后一个可用页签。',
      '启用 draggable 时除鼠标拖动外，也可通过聚焦页签并按 Alt + 方向键完成无障碍排序。',
    ],
  },
};
