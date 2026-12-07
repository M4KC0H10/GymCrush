export interface CityCatalog {
  city: string;
  gyms: string[];
}

export const CATALOG: CityCatalog[] = [
  {
    city: 'Москва',
    gyms: [
      'X-Fit Пресня',
      'World Class Земляной Вал',
      'Атмосфера на Арбате',
      'Zebra Таганка',
      'Spirit. Fitness на Павелецкой',
    ],
  },
  {
    city: 'Санкт-Петербург',
    gyms: ['World Class Владимирский', 'X-Fit Юнона', 'Адреналин на Невском'],
  },
];

export function gymsForCity(city: string): string[] {
  return CATALOG.find((c) => c.city === city)?.gyms ?? [];
}
