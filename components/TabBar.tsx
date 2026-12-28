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
 * A row of tabs on one line, for Button elements with the tab variant.
 *
 * 1. When the tabs don't fit, the bar scrolls sideways and fades out on
 *    each side where tabs are hidden, so a cut-off label reads as "more
 *    this way" (TabBar.module.css draws the fade).
 * 2. The current tab, the one with data-current, glides to the middle of
 *    the bar when current changes: after a tap on a half-visible tab, and
 *    when the page opens on a tab that is out of view.
 * 3. It has two elements. The outer one takes className, so the bar's line
 *    and fill stay whole. The inner one scrolls and fades out.
 */
export function TabBar({ children, current, className }: TabBarProps) {
  const barRef = useRef<HTMLDivElement>(null);

  // Glide the current tab to the middle of the bar, as far as the bar can
  // scroll, so the tabs beside it show too.
  // 1. scrollTo moves only the bar. scrollIntoView would also scroll the
  //    page to the bar when the bar is out of sight.
  // 2. It glides or jumps as TabBar.module.css sets scroll-behavior.
  useEffect(() => {
    const bar = barRef.current;
    const tab = bar?.querySelector("[data-current='true']");
    if (!bar || !tab) return;

    const barBox = bar.getBoundingClientRect();
    const tabBox = tab.getBoundingClientRect();
    const tabStart = bar.scrollLeft + tabBox.left - barBox.left;
    const roomBesideTab = (barBox.width - tabBox.width) / 2;
    bar.scrollTo({ left: tabStart - roomBesideTab });
  }, [current]);

  return (
    <div className={className}>
      <div ref={barRef} className={styles.bar}>
        {children}
      </div>
    </div>
  );
}
