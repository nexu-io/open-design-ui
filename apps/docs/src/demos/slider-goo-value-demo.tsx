import { GooSlider } from 'open-design-ui/slider';

export function SliderGooValueDemo() {
  return (
    <div className="w-full max-w-[20rem] pt-14">
      <GooSlider defaultValue={64} label="数值" />
    </div>
  );
}
