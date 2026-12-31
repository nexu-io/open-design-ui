import { Rate } from 'open-design-ui/rate';

export function RateSizes() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Rate size="lg" />
      <Rate size="md" />
      <Rate size="sm" />
    </div>
  );
}
