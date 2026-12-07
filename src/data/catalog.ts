export interface CityCatalog {
  city: string;
  gyms: string[];
}

export const CATALOG: CityCatalog[] = [
  {
    city: 'Оренбург',
    gyms: [
      'DDX (ул. Высотная)',
      'Extreme Gym (Северный пр-д, 20)',
      'Броско Фитнес (ул. Чкалова, 39/1)',
      'Alex Fitness (ул. Салмышская, 54/1)',
      'Lime Fitness (ул. Чкалова, 24/1)',
      'Территория Фитнеса (ул. Ульянова, 69)',
      'Top Gym (ул. Цвиллинга, 61/2)',
      'Арена (ул. Поляничко, 12)',
    ],
  },
];

export function gymsForCity(city: string): string[] {
  return CATALOG.find((c) => c.city === city)?.gyms ?? [];
}
