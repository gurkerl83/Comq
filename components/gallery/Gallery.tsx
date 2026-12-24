'use client';

import { useState } from 'react';
import Image from 'next/image';

import {
  getGalleryLayout,
  type GalleryContent,
  type GalleryVariant
} from './Gallery.svc';
import { GalleryViewer } from './GalleryViewer';
import styles from './Gallery.module.css';

/** Inputs for the image mosaic and its keyboard-accessible viewer. */
export type GalleryProps = GalleryContent & {
  /**
   * `uniform` keeps the gallery equally tall for any number of images, for a
   * place where one gallery replaces another. Left out, the height follows
   * the number of images (`natural`).
   */
  variant?: GalleryVariant;
};

export function Gallery({ images, labels, variant = 'natural' }: GalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { cellCount, visibleCount, extraCount } = getGalleryLayout(
    images.length,
    variant
  );

  if (images.length === 0) return null;

  return (
    <div className={styles.gallery}>
      <div
        className={styles.tiles}
        data-cells={cellCount}
        data-variant={variant}
        role='group'
        aria-label={labels.label}
      >
        {images.slice(0, visibleCount).map((image, index) => (
          <button
            key={image.src}
            type='button'
            className={`${styles.tile} ${styles.band}`}
            aria-label={`${labels.openImage}: ${image.alt}`}
            aria-haspopup='dialog'
            onClick={() => setOpenIndex(index)}
          >
            <Image
              className={styles.image}
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes={
                // Row-filling tiles in Gallery.module.css are twice as wide.
                cellCount === 1 || (cellCount === 3 && index === 0)
                  ? '(max-width: 640px) 100vw, 50vw'
                  : '(max-width: 640px) 50vw, 25vw'
              }
            />
          </button>
        ))}
        {extraCount > 0 && (
          <button
            type='button'
            className={`${styles.tile} ${styles.band}`}
            aria-label={`${labels.moreImages}: ${extraCount}`}
            aria-haspopup='dialog'
            onClick={() => setOpenIndex(visibleCount)}
          >
            <span className={styles.moreCount}>{`+${extraCount}`}</span>
          </button>
        )}
      </div>

      {openIndex !== null && (
        <GalleryViewer
          images={images}
          labels={labels}
          initialIndex={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </div>
  );
}
