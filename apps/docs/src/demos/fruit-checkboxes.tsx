import { Checkbox } from 'open-design-ui/checkbox';

export function FruitCheckboxes() {
  return (
    <div role="group" aria-label="水果" className="flex flex-wrap gap-4">
      <Checkbox name="fruit" value="Apple">
        Apple
      </Checkbox>
      <Checkbox name="fruit" value="Pear">
        Pear
      </Checkbox>
      <Checkbox name="fruit" value="Orange" defaultChecked>
        Orange
      </Checkbox>
    </div>
  );
}
