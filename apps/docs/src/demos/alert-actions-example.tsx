import { useState } from 'react';
import { Alert, alertActionClasses } from 'open-design-ui/alert';
import { Button } from 'open-design-ui/button';

export function AlertActionsExample() {
  const [closedIds, setClosedIds] = useState<string[]>([]);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const dismiss = (id: string) => {
    setClosedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const restore = () => {
    setClosedIds([]);
    setActionNotice('已恢复全部提示。');
  };

  return (
    <div className="flex flex-col items-start gap-3">
      {!closedIds.includes('activity') ? (
        <Alert
          variant="info"
          description="有新的项目活动。"
          action={
            <button
              type="button"
              className={alertActionClasses}
              onClick={() => setActionNotice('已点击「查看」：打开项目活动记录。')}
            >
              查看
            </button>
          }
          closable
          closeLabel="关闭提示：有新的项目活动。"
          onClose={() => {
            dismiss('activity');
            setActionNotice('已关闭「项目活动」提示。');
          }}
        />
      ) : null}

      {!closedIds.includes('invite') ? (
        <Alert
          variant="info"
          title="项目邀请"
          description="你收到了一条协作邀请。"
          action={
            <button
              type="button"
              className={alertActionClasses}
              onClick={() => setActionNotice('已点击「查看」：打开协作邀请详情。')}
            >
              查看
            </button>
          }
          closable
          closeLabel="关闭提示：项目邀请"
          onClose={() => {
            dismiss('invite');
            setActionNotice('已关闭「项目邀请」提示。');
          }}
        />
      ) : null}

      {closedIds.length > 0 || actionNotice ? (
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {closedIds.length > 0 ? (
            <Button type="button" size="sm" variant="outline" onClick={restore}>
              恢复已关闭的提示
            </Button>
          ) : null}
          {actionNotice ? (
            <span role="status" aria-live="polite" className="text-step-12 text-text-2">
              {actionNotice}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
