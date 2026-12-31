import { Switch } from 'open-design-ui/switch';
import {
  RiCheckLine,
  RiCloseLine,
  RiEmotionHappyLine,
  RiEmotionSadLine,
} from 'open-design-ui/icons';

export function SwitchContent() {
  return (
    <div className="grid justify-items-start gap-4">
      <Switch defaultChecked checkedChildren="On" uncheckedChildren="Off" aria-label="文字开关" />
      <Switch defaultChecked checkedChildren="1" uncheckedChildren="0" aria-label="数字开关" />
      <Switch
        defaultChecked
        checkedChildren={<RiCheckLine size={14} />}
        uncheckedChildren={<RiCloseLine size={14} />}
        aria-label="图标开关"
      />
      <Switch
        defaultChecked
        checkedChildren={
          <>
            <RiEmotionHappyLine size={14} />
            Happy
          </>
        }
        uncheckedChildren={
          <>
            <RiEmotionSadLine size={14} />
            Sad
          </>
        }
        aria-label="图标与文字开关"
      />
    </div>
  );
}
