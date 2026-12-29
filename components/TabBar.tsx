'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import styles from './TabBar.module.css';

type TabBarProps = {
  /** The tabs: Button elements with the tab variant. */
  children: ReactNode;
  /** The current tab's name; a new one glides that tab into view. */
  current: string;
  /**
   * Places the bar and draws its line or fill. --tab-bar-padding sets the
   * room beside the tabs.
   */
  className?: string;
};

/**
 * Scroll the row of tabs sideways until one tab is in the middle, as far as
 * the bar can scroll, so the tabs beside it show too.
 *
 * 1. Calculate the bar's scroll position with the tab in the middle. It
 *    can't be before the bar's start or after its end.
 * 2. Stop when the bar is already there. When the bar gets wider, Safari on
 *    the iPad has to scroll it back to its new end, and a scrollTo at that
 *    moment cancels this: the bar stays scrolled too far, with an empty
 *    space beside the tabs.
 * 3. Scroll the bar, and only the bar. scrollIntoView would also scroll the
 *    page to the bar when the bar is out of sight. It glides or jumps as
 *    TabBar.module.css sets scroll-behavior.
 *
 * @param bar - The element that scrolls.
 * @param tab - The tab inside the bar that goes to the middle.
 */
function scrollTabToMiddle(bar: HTMLElement, tab: Element) {
  const barBox = bar.getBoundingClientRect();
  const tabBox = tab.getBoundingClientRect();
  const tabStart = bar.scrollLeft + tabBox.left - barBox.left;
  const roomBesideTab = (barBox.width - tabBox.width) / 2;
  const end = bar.scrollWidth - bar.clientWidth;
  const left = Math.max(0, Math.min(tabStart - roomBesideTab, end));
  if (Math.abs(left - bar.scrollLeft) < 1) return;

  bar.scrollTo({ left });
}

/**
 * A row of tabs on one line, for Button elements with the tab variant.
 *
 * 1. When the tabs don't fit, the bar scrolls sideways and fades out on
 *    each side where tabs are hidden, so a cut-off label reads as "more
 *    this way" (TabBar.module.css draws the fade).
 * 2. The current tab, the one with data-current, glides to the middle of
 *    the bar when current changes: after a tap on a half-visible tab, and
 *    when the page opens on a tab that is out of view. It does so again
 *    when the bar's width changes, for example when a tablet is turned.
 * 3. It has two elements. The outer one takes className, so the bar's line
 *    and fill stay whole. The inner one scrolls and fades out.
 */
export function TabBar({ children, current, className }: TabBarProps) {
  const barRef = useRef<HTMLDivElement>(null);

  // Keep the current tab in view. The observer calls scrollTabToMiddle when
  // it starts, and again each time the bar's width changes.
  useEffect(() => {
    const bar = barRef.current;
    const tab = bar?.querySelector("[data-current='true']");
    if (!bar || !tab) return;

    const observer = new ResizeObserver(() => scrollTabToMiddle(bar, tab));
    observer.observe(bar);
    return () => observer.disconnect();
  }, [current]);

  return (
    <div className={className}>
      <div ref={barRef} className={styles.bar}>
        {children}
      </div>
    </div>
  );
}
