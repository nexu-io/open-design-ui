import { useState } from 'react';
import { type AlertVariant, Alert } from 'open-design-ui/alert';
import { Button } from 'open-design-ui/button';

const ALERT_CLOSABLE_ITEMS: readonly {
  id: string;
  label: string;
  variant: AlertVariant;
  title?: string;
  description: string;
}[] = [
  {
    id: 'info',
    label: '信息提示',
    variant: 'info',
    description: '项目更新可在活动记录中查看。',
  },
  {
    id: 'success',
    label: '成功提示',
    variant: 'success',
    description: '文件已成功上传。',
  },
  {
    id: 'warning',
    label: '未保存警告',
    variant: 'warning',
    title: '有未保存的修改',
    description: '当前修改尚未保存。',
  },
  {
    id: 'error',
    label: '上传失败',
    variant: 'error',
    title: '上传失败',
    description: '文件上传失败，请重试。',
  },
];

export function AlertClosableExample() {
  const [closedIds, setClosedIds] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const visibleItems = ALERT_CLOSABLE_ITEMS.filter((item) => !closedIds.includes(item.id));

  const handleClose = (id: string, label: string) => {
    setClosedIds((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      const remaining = ALERT_CLOSABLE_ITEMS.length - next.length;
      setStatusMessage(
        remaining === 0
          ? `已关闭「${label}」，全部提示均已关闭。`
          : `已关闭「${label}」（剩余 ${remaining} 条）。`
      );
      return next;
    });
  };

  const handleRestore = () => {
    setClosedIds([]);
    setStatusMessage('已恢复全部可关闭提示。');
  };

  return (
    <div className="flex flex-col items-start gap-3">
      {visibleItems.length > 0 ? (
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
          {visibleItems.map((item) => (
            <Alert
              key={item.id}
              variant={item.variant}
              title={item.title}
              description={item.description}
              closable
              closeLabel={`关闭提示：${item.title ?? item.description}`}
              onClose={() => handleClose(item.id, item.label)}
            />
          ))}
        </div>
      ) : (
        <p className="m-0 text-step-13 text-text-2">当前示例中的所有提示均已关闭。</p>
      )}

      {closedIds.length > 0 || statusMessage ? (
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {closedIds.length > 0 ? (
            <Button type="button" size="sm" variant="outline" onClick={handleRestore}>
              恢复已关闭的提示
            </Button>
          ) : null}
          {statusMessage ? (
            <span role="status" aria-live="polite" className="text-step-12 text-text-2">
              {statusMessage}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
