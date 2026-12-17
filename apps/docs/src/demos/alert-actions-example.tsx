import { useState } from 'react';
import { Alert, alertActionClasses } from 'open-design-ui/alert';
import { Button } from 'open-design-ui/button';

export function AlertActionsExample() {
  const [inviteClosed, setInviteClosed] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const restore = () => {
    setInviteClosed(false);
    setActionNotice('已恢复全部提示。');
  };

  return (
    <div className="flex flex-col items-start gap-3">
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
      />

      {!inviteClosed ? (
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
            setInviteClosed(true);
            setActionNotice('已关闭「项目邀请」提示。');
          }}
        />
      ) : null}

      {inviteClosed || actionNotice ? (
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {inviteClosed ? (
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
