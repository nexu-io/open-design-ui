import { withBase } from './navigation';

export const artworks = [
  ['云间来信', '水境', 'Cloud Letter', 'Water', '0578-cbbd1cd91ef2'],
  ['花期', '花与人', 'Bloom', 'Flora', '0484-b161b1c71b71'],
  ['旷野', '原野', 'Open Field', 'Field', '0418-5bb6c1a21a87'],
  ['熔流', '抽象', 'Molten', 'Abstract', '0586-4d31c24798ef'],
  ['向晚', '原野', 'Dusk', 'Field', '0185-4848c9dd58b2'],
  ['回声', '抽象', 'Echo', 'Abstract', '0581-df64a14e597c'],
  ['微澜', '水境', 'Ripple', 'Water', '0576-f5d7dcf656e8'],
  ['传递', '花与人', 'Offering', 'Flora', '0487-4c88de36aa14'],
].map(([title, category, enTitle, enCategory, file]) => ({
  title,
  category,
  enTitle,
  enCategory,
  src: withBase('/assets/example-images/' + file + '-thumb.webp'),
}));
