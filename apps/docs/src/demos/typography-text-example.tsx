import { Text } from 'open-design-ui/typography';

export function TypographyTextExample() {
  return (
    <div className="flex flex-col gap-3">
      <Text underline>Underline</Text>
      <Text delete>Line through</Text>
      <Text code>Code snippet</Text>
    </div>
  );
}
