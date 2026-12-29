import type { TrackObserver } from './GalleryViewer.svc';

/** A photograph with localized alternative text and its original dimensions. */
export type GalleryImage = {
  /** Local public path or an allowed remote image URL. */
  src: string;
  /** Description of the photograph in the current language. */
  alt: string;
  /** Original image width in pixels. */
  width: number;
  /** Original image height in pixels. */
  height: number;
};

/** Localized names for the gallery and its viewer controls. */
export type GalleryLabels = {
  /** Accessible name for the image collection and viewer. */
  label: string;
  /** Action announced before a thumbnail's image description. */
  openImage: string;
  /** Action announced for the tile representing hidden photographs. */
  moreImages: string;
  /** Text on the button that closes the viewer. */
  close: string;
  /** Text on the button that shows the previous photograph. */
  previous: string;
  /** Text on the button that shows the next photograph. */
  next: string;
  /** Noun preceding the current image number and total. */
  image: string;
};

/** The photographs and interface text that every part of the gallery shows. */
export type GalleryContent = {
  /** Ordered photographs; the gallery never changes this collection. */
  images: GalleryImage[];
  /** Interface text already resolved to the page's language. */
  labels: GalleryLabels;
};

/** The photograph the viewer shows, and a way to show another. */
export type GallerySelection = {
  /** Says which image the viewer shows. */
  track: TrackObserver;
  /** Shows the photograph at this index in the viewer. */
  onSelect: (index: number) => void;
};

/** What a slide or a thumbnail needs to know whether its image is current. */
export type GalleryCurrentMark = Pick<GallerySelection, 'track'> & {
  /** Answers whether its image is the current one, from `track.isAt`. */
  isCurrent: () => boolean;
};

/**
 * The two ways the gallery lays out its images.
 * - `natural`: the height follows the number of images.
 * - `uniform`: the same height for any number of images.
 */
export type GalleryVariant = 'natural' | 'uniform';

/**
 * Chooses the gallery's layout and how many images it shows.
 *
 * @param imageCount - The number of images in the collection.
 * @param variant - `uniform` keeps one height for any number of images,
 *   `natural` does not.
 * @returns
 * - `cellCount`: the number of cells, for the layouts in Gallery.module.css.
 * - `visibleCount`: the number of images shown.
 * - `extraCount`: the number of images not shown, for the "+N" tile.
 */
export function getGalleryLayout(imageCount: number, variant: GalleryVariant) {
  // More than four images: the first three and the "+N" tile.
  if (imageCount > 4) {
    return { cellCount: 4, visibleCount: 3, extraCount: imageCount - 3 };
  }

  // Three images in `uniform`: the layout for four, the last cell stays empty.
  // The layout for three is taller than the others.
  if (imageCount === 3 && variant === 'uniform') {
    return { cellCount: 4, visibleCount: 3, extraCount: 0 };
  }

  // Otherwise: one cell per image.
  return { cellCount: imageCount, visibleCount: imageCount, extraCount: 0 };
}
