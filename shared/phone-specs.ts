// Official Apple specifications supplement the fields missing from the catalog API.
const triple12MP = { rear: '12 + 12 + 12', front: '12', display: 'OLED', protection: 'IP68' };
const iphone15Pro = { ...triple12MP, rear: '48 + 12 + 12' };

const phones: Partial<Record<string, typeof triple12MP>> = {
  'iPhone 11': { rear: '12 + 12', front: '12', display: 'LCD', protection: 'IP68' }, // support.apple.com/111865
  'iPhone 11 Pro': triple12MP, // support.apple.com/111879
  'iPhone 11 Pro Max': triple12MP, // support.apple.com/111878
  'iPhone 13 Pro': triple12MP, // support.apple.com/111871
  'iPhone 13 Pro Max': triple12MP, // support.apple.com/111870
  'iPhone 15 Pro': iphone15Pro, // support.apple.com/111829
  'iPhone 15 Pro Max': iphone15Pro,
  'iPhone SE 2022': { rear: '12', front: '7', display: 'LCD', protection: 'IP67' }, // support.apple.com/111866
};

export function phoneSpecs(name: string) {
  const spec = phones[name];
  if (!spec) return [];
  return [
    { characteristic: 'Кол-во ядер', value: '6', unit_type: 'значение' },
    { characteristic: 'Основная камера', value: spec.rear, unit_type: 'MP' },
    { characteristic: 'Фронтальная камера', value: spec.front, unit_type: 'MP' },
    { characteristic: 'Тип экрана', value: spec.display, unit_type: 'значение' },
    { characteristic: 'Класс защиты', value: spec.protection, unit_type: 'значение' },
  ];
}
