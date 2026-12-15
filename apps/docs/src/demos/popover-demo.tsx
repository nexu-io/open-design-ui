import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from 'open-design-ui/popover';

export function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger>Canvas details</PopoverTrigger>
      <PopoverContent placement="top" className="w-64">
        <PopoverTitle>Export profile</PopoverTitle>
        <PopoverDescription>
          Frames export at 2× pixel density using the active theme tokens.
        </PopoverDescription>
        <div className="mt-3 flex justify-end">
          <PopoverClose>Got it</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}
