import { useSearchParams } from 'next/navigation';
import { useEffect, useEffectEvent } from 'react';

import {
  getMachineTabs,
  readMachineTab,
  type MachineTab
} from './machine-tabs';
import type { EquipmentCategoryId, EquipmentEntry } from './types';

/** The address parameter that names the list's category. */
export const BROWSE_CATEGORY_PARAM = 'category';

/** The address parameter that names the machine in the catalogue preview. */
export const BROWSE_MACHINE_PARAM = 'machine';

/** The address parameter that names the part of the details the tab shows. */
export const BROWSE_DETAILS_PARAM = 'details';

/** The list's filter: every machine, or the machines of one category. */
export type CategoryFilter = EquipmentCategoryId | 'all';

/** The machine the catalogue preview shows, its tab and the list's filter. */
type BrowseSelection = {
  /** The machine in the preview; undefined only while the list is empty. */
  machine: EquipmentEntry | undefined;
  /** The preview's tab, one the machine has content for. */
  tab: MachineTab;
  /** The list's filter: the machine's category, or 'all'. */
  filter: CategoryFilter;
};

/**
 * The machine the catalogue preview shows, its tab and the list's filter,
 * read from the page address. A click changes the address, as Back and
 * Forward do, and the page shows what the address names.
 *
 * 1. The address names the category in BROWSE_CATEGORY_PARAM, the machine in
 *    BROWSE_MACHINE_PARAM and its tab in BROWSE_DETAILS_PARAM:
 *    ?category=jumbo&machine=demo-jumbo-j2&details=options.
 *    The filter 'all', the first machine and the specifications tab stay out
 *    of the address.
 * 2. selectMachine, selectTab and selectFilter add a history entry, so Back
 *    returns to what was shown before.
 * 3. An address that leaves something out, or names something that doesn't
 *    fit, still shows a machine (getSelectionFromAddress). It is corrected in
 *    place.
 *
 * @param machines - The machines in catalogue order.
 * @returns The machine and its tab, the tabs it has, the filter,
 *   selectMachine, selectTab and selectFilter.
 */
export function useBrowseSelection(machines: EquipmentEntry[]) {
  const query = useSearchParams();
  const [firstMachine] = machines;

  /**
   * The tab to show on a machine: the wanted one when the machine has
   * content for it, otherwise the specifications.
   *
   * @param machine - The machine, or undefined while the list is empty.
   * @param wanted - The tab wanted, or null.
   * @returns A tab the machine has.
   */
  function getAvailableTab(
    machine: EquipmentEntry | undefined,
    wanted: MachineTab | null
  ): MachineTab {
    if (machine && wanted && getMachineTabs(machine).includes(wanted)) {
      return wanted;
    }
    return 'specifications';
  }

  /**
   * The machine, tab and filter to show for what an address names.
   *
   * 1. The machine is the first one found in this order:
   *    a. The machine the address names.
   *    b. The first machine of the category the address names.
   *       This is for a link with only a category, such as
   *       ?category=scooptram, or with a machine that no longer exists.
   *    c. The first machine of all.
   * 2. The tab is the named one when the machine has content for it, otherwise
   *    the specifications.
   * 3. The filter is the named category when the machine is in it, otherwise
   *    'all'.
   *
   * @param params - The address's query.
   * @returns The machine, tab and filter.
   */
  function getSelectionFromAddress(params: URLSearchParams): BrowseSelection {
    const category = params.get(BROWSE_CATEGORY_PARAM);
    const slug = params.get(BROWSE_MACHINE_PARAM);

    let machine = machines.find(entry => entry.slug === slug);
    if (!machine) machine = machines.find(entry => entry.category === category);
    if (!machine) machine = firstMachine;

    const wanted = readMachineTab(params.get(BROWSE_DETAILS_PARAM));
    const tab = getAvailableTab(machine, wanted);

    if (machine?.category === category) {
      return { machine, tab, filter: machine.category };
    }
    return { machine, tab, filter: 'all' };
  }

  /**
   * The page's address for a machine, a tab and a filter.
   *
   * 1. The category comes first, then the machine, then its details.
   * 2. 'all', the first machine and the specifications stay out of it.
   * 3. Other parameters stay, before these three.
   * 4. A # is left out. With it, Back would jump to the place it names
   *    instead of where the visitor was.
   *
   * @param target - The machine, tab and filter to name.
   * @returns The path and the query.
   */
  function createAddress({ machine, tab, filter }: BrowseSelection): string {
    const address = new URL(window.location.href);
    const params = address.searchParams;
    params.delete(BROWSE_CATEGORY_PARAM);
    params.delete(BROWSE_MACHINE_PARAM);
    params.delete(BROWSE_DETAILS_PARAM);
    if (filter !== 'all') params.set(BROWSE_CATEGORY_PARAM, filter);
    if (machine && machine !== firstMachine) {
      params.set(BROWSE_MACHINE_PARAM, machine.slug);
    }
    if (tab !== 'specifications') params.set(BROWSE_DETAILS_PARAM, tab);
    return address.pathname + address.search;
  }

  const selection = getSelectionFromAddress(query);

  /**
   * Add a history entry for a machine, a tab and a filter, unless the address
   * already names them. One click can change several of them, so all of them
   * go into one entry.
   *
   * @param target - The machine, tab and filter to show.
   */
  function show(target: BrowseSelection) {
    const address = createAddress(target);
    if (address === window.location.pathname + window.location.search) return;
    window.history.pushState(null, '', address);
  }

  /**
   * Show another machine in the preview.
   * The tab stays when the machine has content for it.
   *
   * @param slug - The machine to show.
   */
  function selectMachine(slug: string) {
    const machine = machines.find(entry => entry.slug === slug) ?? firstMachine;
    const tab = getAvailableTab(machine, selection.tab);
    show({ machine, tab, filter: selection.filter });
  }

  /**
   * Show another tab of the machine.
   *
   * @param tab - The tab to show.
   */
  function selectTab(tab: MachineTab) {
    show({ ...selection, tab });
  }

  /**
   * Narrow the list to a category, or show every machine again. When the
   * machine is not in the category, the category's first machine shows.
   *
   * @param filter - The category, or 'all'.
   */
  function selectFilter(filter: CategoryFilter) {
    let { machine } = selection;
    if (filter !== 'all' && machine?.category !== filter) {
      machine = machines.find(entry => entry.category === filter);
    }
    const tab = getAvailableTab(machine, selection.tab);
    show({ machine, tab, filter });
  }

  /**
   * Correct the address in place when it is not the one createAddress writes.
   * Examples are a machine that doesn't exist, a category the machine is not
   * in, and the parameters in another order.
   *
   * 1. It works from the address bar, because the visitor can click again
   *    before the page shows the last click.
   * 2. It passes the entry's current state on, as useQueryParam's replace
   *    does, so Next's data stays in the entry.
   */
  const correctAddress = useEffectEvent(() => {
    const params = new URLSearchParams(window.location.search);
    const address = createAddress(getSelectionFromAddress(params));
    if (address === window.location.pathname + window.location.search) return;
    window.history.replaceState(window.history.state, '', address);
  });

  // Check the address when the page opens and whenever its query changes.
  useEffect(() => {
    correctAddress();
  }, [query]);

  return {
    machine: selection.machine,
    tab: selection.tab,
    tabs: selection.machine ? getMachineTabs(selection.machine) : [],
    filter: selection.filter,
    selectMachine,
    selectTab,
    selectFilter
  };
}
