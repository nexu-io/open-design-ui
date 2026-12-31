import { Select, type SelectOption } from 'open-design-ui/select';

const options: SelectOption[] = [
  { value: 'happy', label: 'Happy', emoji: '😄', desc: 'Happy (Feeling Good)' },
  { value: 'sad', label: 'Sad', emoji: '😢', desc: 'Sad (Feeling Blue)' },
  { value: 'angry', label: 'Angry', emoji: '😡', desc: 'Angry (Furious)' },
  { value: 'cool', label: 'Cool', emoji: '😎', desc: 'Cool (Chilling)' },
  { value: 'sleepy', label: 'Sleepy', emoji: '😴', desc: 'Sleepy (Need Sleep)' },
];

export function BasicSelect() {
  return (
    <Select
      mode="multiple"
      className="w-full max-w-[440px]"
      placeholder="Select moods"
      defaultValue={['happy', 'angry']}
      options={options}
      optionRender={(option) => (
        <span className="inline-flex items-center gap-2">
          <span role="img" aria-label={option.label}>
            {option.emoji}
          </span>
          <span>{option.desc}</span>
        </span>
      )}
    />
  );
}
