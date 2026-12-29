import type { SupportedLocale } from '../../lib/i18n/locales';

const en = {
  title: 'Browse equipment',
  introduction:
    'Compare machine types and key specifications, then choose a machine to see its configurations and more detail.',
  notSpecified: 'Not specified',
  all: 'All',
  selectorHint: 'Not sure which machine fits?'
};

export type CatalogueContent = typeof en;

const es: CatalogueContent = {
  title: 'Explorar equipos',
  introduction:
    'Compara tipos de equipos y características principales. Elige un equipo para conocer sus configuraciones y más detalles.',
  notSpecified: 'Sin especificar',
  all: 'Todos',
  selectorHint: '¿No sabes qué equipo te conviene?'
};

export const getCatalogueContent = (locale: SupportedLocale) =>
  ({ es, en })[locale];
