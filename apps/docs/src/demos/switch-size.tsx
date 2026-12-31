import { Switch } from 'open-design-ui/switch';

export function SwitchSize() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Switch defaultChecked aria-label="默认尺寸开关" />
      <Switch defaultChecked size="lg" aria-label="大号开关" />
    </div>
  );
}
