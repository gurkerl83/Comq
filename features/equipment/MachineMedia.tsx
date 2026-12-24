import { Gallery, type GalleryProps } from '../../components/gallery';
import { ServiceImagePlaceholder } from '../home/ServiceImagePlaceholder';
import type { MachineContent } from './machine-content';
import type { EquipmentEntry } from './types';
import styles from './MachinePage.module.css';

type MachineMediaProps = {
  /** The machine whose pictures the frame shows. */
  equipment: EquipmentEntry;
  /** The machine texts in the page's language. */
  content: MachineContent;
  /**
   * The Gallery's variant: `uniform` where one machine's pictures replace
   * another's in place, so the frame stays equally tall.
   */
  galleryVariant?: GalleryProps['variant'];
};

/**
 * The machine's pictures in their frame: the Gallery, or a placeholder with
 * a caption while the machine has no photograph.
 */
export function MachineMedia({
  equipment,
  content,
  galleryVariant
}: MachineMediaProps) {
  return (
    <figure className={styles.media}>
      {equipment.images.length > 0 ? (
        <Gallery
          images={equipment.images}
          labels={content.gallery}
          variant={galleryVariant}
        />
      ) : (
        <>
          <ServiceImagePlaceholder
            className={styles.image}
            alt={content.noImage}
          />
          <figcaption>{content.noImage}</figcaption>
        </>
      )}
    </figure>
  );
}
