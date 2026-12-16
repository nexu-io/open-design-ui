import { TaskProgress } from 'open-design-ui/task-progress';

export function TaskProgressDemo() {
  return (
    <TaskProgress
      elapsed="4.6s"
      steps={[
        {
          id: 'tokens',
          title: '同步设计变量',
          status: 'done',
          details: '已读取 122 个基础变量与 88 组深浅色语义映射。',
        },
        {
          id: 'build',
          title: '生成组件与样式产物',
          status: 'running',
          details: '正在编译 TypeScript 声明与 Tailwind v4 样式包…',
        },
        {
          id: 'verify',
          title: '运行回归校验与冒烟测试',
          status: 'pending',
        },
      ]}
    />
  );
}
