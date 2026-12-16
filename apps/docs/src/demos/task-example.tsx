import { TaskProgress } from 'open-design-ui/task-progress';

export function TaskExample() {
  return (
    <TaskProgress
      elapsed="31s"
      steps={[
        { id: 'grid', title: '分析页面栅格', status: 'done', details: <code>grid.css</code> },
        {
          id: 'list',
          title: '生成商品卡',
          status: 'running',
          details: (
            <div className="h-16 rounded-lg bg-hover p-3 motion-safe:animate-pulse">正在生成图片…</div>
          ),
        },
        { id: 'settings', title: '组合设置页', status: 'pending', details: '等待商品卡完成。' },
      ]}
    />
  );
}
