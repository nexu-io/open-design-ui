import { Button } from 'open-design-ui/button';
import { RiGoogleFill, RiTiktokFill } from 'open-design-ui/icons';

export function ButtonWideExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button type="button" variant="primary" wide icon={<RiGoogleFill />}>
        使用 Google 登录
      </Button>
      <Button type="button" variant="outline" wide icon={<RiTiktokFill />}>
        使用抖音登录
      </Button>
    </div>
  );
}
