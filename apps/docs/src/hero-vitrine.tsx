import { useLocale } from './locale';
import { DocLink } from './navigation';
import studioLight from '../../../docs/assets/showcase/studio-light.webp';
import studioDark from '../../../docs/assets/showcase/studio-dark.webp';
import workbenchLight from '../../../docs/assets/showcase/workbench-light.webp';
import workbenchDark from '../../../docs/assets/showcase/workbench-dark.webp';
import galleryLight from '../../../docs/assets/showcase/gallery-light.webp';
import galleryDark from '../../../docs/assets/showcase/gallery-dark.webp';
import reviewLight from '../../../docs/assets/showcase/review-light.webp';
import reviewDark from '../../../docs/assets/showcase/review-dark.webp';
import studioEnLight from '../../../docs/assets/showcase/studio-en-light.webp';
import studioEnDark from '../../../docs/assets/showcase/studio-en-dark.webp';
import workbenchEnLight from '../../../docs/assets/showcase/workbench-en-light.webp';
import workbenchEnDark from '../../../docs/assets/showcase/workbench-en-dark.webp';
import galleryEnLight from '../../../docs/assets/showcase/gallery-en-light.webp';
import galleryEnDark from '../../../docs/assets/showcase/gallery-en-dark.webp';
import reviewEnLight from '../../../docs/assets/showcase/review-en-light.webp';
import reviewEnDark from '../../../docs/assets/showcase/review-en-dark.webp';

const VITRINE_TILES_ZH = [
  { id: 'studio', light: studioLight, dark: studioDark },
  { id: 'gallery', light: galleryLight, dark: galleryDark },
  { id: 'workbench', light: workbenchLight, dark: workbenchDark },
  { id: 'review', light: reviewLight, dark: reviewDark },
] as const;

const VITRINE_TILES_EN = [
  { id: 'studio', light: studioEnLight, dark: studioEnDark },
  { id: 'gallery', light: galleryEnLight, dark: galleryEnDark },
  { id: 'workbench', light: workbenchEnLight, dark: workbenchEnDark },
  { id: 'review', light: reviewEnLight, dark: reviewEnDark },
] as const;

export function HeroVitrine() {
  const { isEn, t } = useLocale();
  const tiles = isEn ? VITRINE_TILES_EN : VITRINE_TILES_ZH;

  return (
    <DocLink
      href="/showcase"
      className="hero-vitrine"
      aria-label={t('浏览全部 4 个交互场景示例', 'Explore all 4 interactive showcases')}
    >
      <div className="hero-vitrine-stage" aria-hidden="true">
        <div className="hero-vitrine-plane">
          {tiles.map((tile) => (
            <figure key={tile.id} className={`hero-vitrine-tile hero-vitrine-tile-${tile.id}`}>
              <img className="hero-vitrine-img hero-vitrine-img-light" src={tile.light} alt="" />
              <img className="hero-vitrine-img hero-vitrine-img-dark" src={tile.dark} alt="" />
            </figure>
          ))}
        </div>
      </div>
    </DocLink>
  );
}
