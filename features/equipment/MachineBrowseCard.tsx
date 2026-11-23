import Image from 'next/image';

import { Card } from '../../components/Card';
import { Link } from '../../components/Link';
import { ServiceImagePlaceholder } from '../home/ServiceImagePlaceholder';
import type { CatalogueContent } from './catalogue-content';
import { Specifications } from './selector/components/Specifications';
import { SelectableCard } from './selector/controls/SelectableCard';
import type { EquipmentEntry } from './types';
import styles from './MachineBrowseCard.module.css';

type MachineBrowseCardProps = {
  /** The machine the card shows. */
  machine: EquipmentEntry;
  /** The machine's page, which the card opens below 900px. */
  href: string;
  /** Whether the preview shows this machine. */
  selected: boolean;
  /** Shows this machine in the preview. */
  onSelect: () => void;
  /** The catalogue texts: the text for a missing value. */
  translations: CatalogueContent;
};

/**
 * One machine in the catalogue list: a thumbnail of its first photograph,
 * its name and, on one line, its first two specifications in their authored
 * order, so machines can be compared in the list.
 *
 * It renders the card twice, and MachineBrowseCard.module.css shows one:
 * 1. From 900px a SelectableCard. Choosing it shows the machine in the
 *    preview beside the list.
 * 2. Below 900px, where the preview is not shown, a Card inside a link to
 *    the machine's page. A Card is a div or a list item, never a link, so
 *    the link goes around it.
 */
export function MachineBrowseCard({
  machine,
  href,
  selected,
  onSelect,
  translations
}: MachineBrowseCardProps) {
  const [image] = machine.images;
  // The same content for both cards.
  const content = (
    <>
      <span className={styles.thumbnail}>
        {image ? (
          <Image
            className={styles.image}
            src={image.src}
            alt=''
            width={image.width}
            height={image.height}
            sizes='10rem'
          />
        ) : (
          <ServiceImagePlaceholder className={styles.image} alt='' />
        )}
      </span>
      <span className={styles.name}>{machine.name}</span>
      <div className={styles.figures}>
        <Specifications
          items={machine.specifications.slice(0, 2)}
          fallback={translations.notSpecified}
          layout='inline'
        />
      </div>
    </>
  );

  return (
    <>
      <SelectableCard
        className={`${styles.card} ${styles.previewCard}`}
        selected={selected}
        onSelect={onSelect}
      >
        {content}
      </SelectableCard>
      <Link className={styles.pageLink} href={href}>
        <Card className={styles.card}>{content}</Card>
      </Link>
    </>
  );
}
