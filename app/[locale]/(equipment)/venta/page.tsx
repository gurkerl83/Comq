import { connection } from 'next/server';

import { createEquipmentCatalogue } from '../../../../features/equipment/catalogue';
import { EquipmentCatalogue } from '../../../../features/equipment/EquipmentCatalogue';
import { ServicePage } from '../../../../features/services/ServicePage';
import { getServiceMetadata } from '../../../../features/services/metadata';
import { getDictionary } from '../../../../lib/i18n/dictionaries';
import {
  getRouteLocale,
  type LocalePageProps
} from '../../../../lib/i18n/route-locale';

export async function generateMetadata({ params }: LocalePageProps) {
  return getServiceMetadata(await getRouteLocale(params), 'sales');
}

/**
 * Server entrypoint for Browse equipment, the machine list with its preview.
 *
 * connection() makes the server render this page at every request, instead of
 * once during the build.
 *
 * 1. The case: the address names the list's category, the machine and its
 *    tab, such as ?category=scooptram&machine=demo-scooptram-s1. A visitor
 *    opens it from a shared link or reloads the page.
 * 2. During the build: Next makes one page for the path /venta. It can't know
 *    the query, so that page can't show the machine the address names.
 * 3. At a request: the server knows the query. useBrowseSelection reads it
 *    there, so the first HTML already shows the right machine.
 * 4. Without connection(): next dev shows no difference, but the build fails.
 *    useBrowseSelection calls useSearchParams, which needs a request or a
 *    Suspense boundary.
 */
export default async function Page({ params }: LocalePageProps) {
  await connection();
  const locale = await getRouteLocale(params);
  const dictionary = await getDictionary(locale);
  const machines = createEquipmentCatalogue(dictionary.equipment);
  return (
    <ServicePage dictionary={dictionary} service='sales'>
      <EquipmentCatalogue locale={locale} machines={machines} />
    </ServicePage>
  );
}
