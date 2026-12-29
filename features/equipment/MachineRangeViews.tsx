'use client';

import { useState } from 'react';
import Image from 'next/image';

import { Tab, TabBar } from '../../components/TabBar';
import type { MachineContent } from './machine-content';
import { Specifications } from './selector/components/Specifications';
import type { EquipmentDrawingView, EquipmentEntry } from './types';
import styles from './MachineRangeViews.module.css';

type MachineRangeViewsProps = {
  /** The machine whose range drawings the section shows. */
  equipment: EquipmentEntry;
  /** The machine texts in the page's language. */
  content: MachineContent;
};

/**
 * The machine's range drawings, one at a time: a tab per view, then the
 * drawing with its caption and, when the view has any, its named dimensions
 * as a table. The machine page adds the heading; in the preview the tab names
 * it. Nothing shows when the machine has no drawings.
 *
 * The key gives each drawing its own image element. The previous drawing
 * goes away at once, and the new one's place stays empty until it has
 * loaded.
 */
export function MachineRangeViews({
  equipment,
  content
}: MachineRangeViewsProps) {
  const [chosenView, setChosenView] = useState<EquipmentDrawingView | null>(
    null
  );
  // The chosen view's drawing, or the first drawing until a view is chosen.
  const drawing =
    equipment.drawings.find(item => item.view === chosenView) ??
    equipment.drawings[0];
  if (!drawing) return null;

  const caption = [
    content.views[drawing.view],
    equipment.drawingNotes?.[drawing.view],
    content.dimensions
  ];
  const dimensions = equipment.drawingDimensions?.[drawing.view];

  return (
    <>
      <TabBar className={styles.views}>
        {equipment.drawings.map(item => (
          <Tab
            key={item.view}
            selected={item.view === drawing.view}
            onClick={() => setChosenView(item.view)}
          >
            {content.views[item.view]}
          </Tab>
        ))}
      </TabBar>
      <figure className={styles.drawing}>
        <Image
          key={drawing.src}
          className={styles.image}
          src={drawing.src}
          width={drawing.width}
          height={drawing.height}
          alt={`${content.views[drawing.view]}: ${equipment.name}`}
        />
        <figcaption>{caption.filter(Boolean).join(' · ')}</figcaption>
      </figure>
      {dimensions && (
        <div className={styles.dimensions}>
          <Specifications items={dimensions} fallback={content.unconfirmed} />
        </div>
      )}
    </>
  );
}
