import { Button } from 'open-design-ui/button';

export function ButtonTypes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button type="button" className="px-(--Spacing-7)!" variant="primary">
        选中
      </Button>
      <Button type="button" className="px-(--Spacing-7)!" variant="secondary">
        未选中
      </Button>
      <Button type="button" className="px-(--Spacing-7)!" variant="outline">
        描边按钮
      </Button>
      <Button type="button" className="px-(--Spacing-7)!" variant="ghost">
        文字按钮
      </Button>
    </div>
  );
}
