import { type AlertVariant, Alert } from 'open-design-ui/alert';

const ALERT_TYPE_ITEMS: readonly { variant: AlertVariant; description: string }[] = [
  { variant: 'info', description: '项目更新可在活动记录中查看。' },
  { variant: 'success', description: '文件已成功上传。' },
  { variant: 'warning', description: '当前修改尚未保存。' },
  { variant: 'error', description: '文件上传失败，请重试。' },
];

export function AlertTypesExample() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {ALERT_TYPE_ITEMS.map(({ variant, description }) => (
        <Alert key={variant} variant={variant} description={description} />
      ))}
    </div>
  );
}
