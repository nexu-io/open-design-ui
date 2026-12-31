import { Radio } from 'open-design-ui/radio';

export function BasicRadio() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Radio disabled>Disabled</Radio>
      <Radio>Radio</Radio>
    </div>
  );
}
