import {
  RiArrowRightSLine,
  RiBookOpenLine,
  RiCheckLine,
  RiCloseLine,
  RiCodeSSlashLine,
  RiCursorLine,
  RiEqualizerLine,
  RiEyeLine,
  RiFileCopyLine,
  RiLayout2Line,
  RiMenuLine,
  RiMoonLine,
  RiMusic2Line,
  RiPaletteLine,
  RiRefreshLine,
  RiRobotLine,
  RiSearchLine,
  RiShapesLine,
  RiStackLine,
  RiSunLine,
  RiVolumeMuteLine,
  RiVolumeUpLine,
  type IconComponent,
  type IconProps,
} from 'open-design-ui/icons';

const DOC_ICONS = {
  'arrow-right-s-line': RiArrowRightSLine,
  'book-open-line': RiBookOpenLine,
  'check-line': RiCheckLine,
  'close-line': RiCloseLine,
  'code-s-slash-line': RiCodeSSlashLine,
  'cursor-line': RiCursorLine,
  'equalizer-line': RiEqualizerLine,
  'eye-line': RiEyeLine,
  'file-copy-line': RiFileCopyLine,
  'layout-2-line': RiLayout2Line,
  'menu-line': RiMenuLine,
  'moon-line': RiMoonLine,
  'music-2-line': RiMusic2Line,
  'palette-line': RiPaletteLine,
  'refresh-line': RiRefreshLine,
  'robot-line': RiRobotLine,
  'search-line': RiSearchLine,
  'shapes-line': RiShapesLine,
  'stack-line': RiStackLine,
  'sun-line': RiSunLine,
  'volume-mute-line': RiVolumeMuteLine,
  'volume-up-line': RiVolumeUpLine,
} as const satisfies Record<string, IconComponent>;

export type IconName = keyof typeof DOC_ICONS;

export function DocIcon({ name, ...props }: { name: IconName } & IconProps) {
  const Icon = DOC_ICONS[name];
  return <Icon {...props} />;
}
