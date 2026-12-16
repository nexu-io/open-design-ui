import { Alert } from 'open-design-ui/alert';

export function AlertNoIconExample() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Alert variant="info" showIcon={false} compact description="项目更新可在活动记录中查看。" />
      <Alert variant="success" showIcon={false} compact description="文件已成功上传。" />
      <Alert
        variant="warning"
        showIcon={false}
        title="有未保存的修改"
        description="当前修改尚未保存。"
      />
      <Alert variant="error" showIcon={false} title="上传失败" description="文件上传失败，请重试。" />
    </div>
  );
}
