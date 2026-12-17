import { useEffect, useRef, useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from 'open-design-ui/dropdown';
import {
  RiDeleteBinLine,
  RiDownloadLine,
  RiEditLine,
  RiFileCopyLine,
  RiLayoutLine,
  RiMore2Line,
  RiShareForwardLine,
} from 'open-design-ui/icons';

type Project = { id: number; name: string };

export function RecentProjects() {
  const [projects, setProjects] = useState<Project[]>([{ id: 1, name: '开放设计 · 设计系统' }]);
  const nextId = useRef(2);
  const [openId, setOpenId] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [feedback, setFeedback] = useState('所有操作仅用于当前示例。');
  const [modal, setModal] = useState<{ action: 'rename' | 'share'; project: Project } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const status = useRef<HTMLOutputElement>(null);

  useEffect(() => {
    if (!modal) return;
    dialog.current?.showModal();
    dialog.current?.querySelector('input')?.select();
  }, [modal]);

  useEffect(() => {
    if (openId === null) return;
    const dismiss = () => {
      setOpenId(null);
      setConfirm(false);
    };
    window.addEventListener('resize', dismiss);
    window.addEventListener('scroll', dismiss, true);
    return () => {
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('scroll', dismiss, true);
    };
  }, [openId]);

  function duplicate(project: Project) {
    setProjects([...projects, { id: nextId.current++, name: project.name + ' · 副本' }]);
    setFeedback('已复制示例项目。');
  }

  function remove(project: Project) {
    if (!confirm) {
      setConfirm(true);
      return;
    }
    setProjects(projects.filter((item) => item.id !== project.id));
    setFeedback('已删除示例项目，可通过「重置」恢复。');
    requestAnimationFrame(() => status.current?.focus({ preventScroll: true }));
  }

  return (
    <div className="w-full min-w-0">
      <div className="min-h-[300px] py-10 max-sm:py-5">
        {projects.length ? (
          <p className="mb-3 text-step-12 text-text-muted">最近项目</p>
        ) : (
          <p className="text-step-13 text-text-muted">暂无项目，点击「重置」重新体验。</p>
        )}
        {projects.map((project) => {
          const armed = openId === project.id && confirm;
          return (
            <div
              key={project.id}
              className="mb-2 flex max-w-[310px] items-center gap-2 rounded-md border border-(--od-border-subtle) bg-bg-0 p-2"
            >
              <RiLayoutLine size={18} className="shrink-0 text-text-muted" />
              <span className="flex-1 truncate text-step-13">{project.name}</span>
              <Dropdown
                modal={false}
                open={openId === project.id}
                onOpenChange={(open, { trigger }) => {
                  if (open && trigger instanceof HTMLElement) lastTrigger.current = trigger;
                  setOpenId(open ? project.id : null);
                  setConfirm(false);
                }}
              >
                <DropdownTrigger
                  aria-label={project.name + '的更多操作'}
                  className="size-8 min-h-0 shrink-0 border-0 p-0"
                >
                  <RiMore2Line />
                </DropdownTrigger>
                <DropdownContent placement="right" sideOffset={17} className="min-w-[140px]">
                  <DropdownItem icon={<RiEditLine />} onClick={() => setModal({ action: 'rename', project })}>
                    重命名
                  </DropdownItem>
                  <DropdownItem icon={<RiFileCopyLine />} onClick={() => duplicate(project)}>
                    复制项目
                  </DropdownItem>
                  <DropdownItem
                    icon={<RiShareForwardLine />}
                    onClick={() => {
                      setModal({ action: 'share', project });
                      setFeedback('已打开团队分享演示。');
                    }}
                  >
                    分享到团队
                  </DropdownItem>
                  <DropdownItem
                    icon={<RiDownloadLine />}
                    onClick={() => setFeedback('已模拟导出「' + project.name + '」。')}
                  >
                    导出
                  </DropdownItem>
                  <DropdownItem
                    icon={<RiDeleteBinLine />}
                    tone={armed ? 'danger' : 'default'}
                    closeOnClick={armed}
                    onClick={() => remove(project)}
                  >
                    {armed ? '确认删除' : '删除'}
                  </DropdownItem>
                </DropdownContent>
              </Dropdown>
            </div>
          );
        })}
      </div>
      <output
        ref={status}
        tabIndex={-1}
        className="block border-t border-(--od-border-subtle) px-4 py-3 text-step-12 text-text-muted"
      >
        {confirm ? '再次点击「确认删除」将移除这个示例项目。' : feedback}
      </output>
      {modal && (
        <dialog
          ref={dialog}
          aria-label={modal.action === 'rename' ? '重命名示例项目' : '分享到团队'}
          onClose={() => {
            setModal(null);
            lastTrigger.current?.focus({ preventScroll: true });
          }}
          className="m-auto w-96 max-w-[90vw] rounded-xl bg-raised p-5 text-text-0 backdrop:bg-black/40"
        >
          {modal.action === 'rename' ? (
            <form
              method="dialog"
              className="grid gap-4"
              onSubmit={(event) => {
                const name = String(new FormData(event.currentTarget).get('name')).trim();
                setProjects(
                  projects.map((item) => (item.id === modal.project.id ? { ...item, name } : item))
                );
                setFeedback('已重命名为「' + name + '」。');
              }}
            >
              <strong>重命名示例项目</strong>
              <label className="grid gap-2">
                项目名称
                <input
                  name="name"
                  required
                  pattern=".*\S.*"
                  maxLength={80}
                  defaultValue={modal.project.name}
                  className="min-w-0 rounded-lg border border-border p-2 focus:outline-ring"
                />
              </label>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => dialog.current?.close()}>
                  取消
                </Button>
                <Button type="submit">保存</Button>
              </div>
            </form>
          ) : (
            <div className="grid gap-4">
              <strong>分享到团队</strong>
              <p className="break-words">示例项目为「{modal.project.name}」。本次演示不会实际分享项目。</p>
              <Button type="button" onClick={() => dialog.current?.close()}>
                知道了
              </Button>
            </div>
          )}
        </dialog>
      )}
    </div>
  );
}
