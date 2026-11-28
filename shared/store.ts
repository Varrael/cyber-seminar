import { phoneSpecs } from './phone-specs';

export interface Product {
  id: number;
  name: string;
  price: number;
  discount_price: number | null;
  brand: string;
  category: string;
  color: string;
  createdAt: string;
  rating: number;
  count_review: number;
  guarantee: number;
  is_available: boolean;
  images: string[];
  characteristics: { characteristic: string; unit_type: string; value: string }[];
}

export const categories = [
  { value: 'Смартфоны', label: 'Phones', icon: 'smartphone' },
  { value: 'Часы', label: 'Smart Watches', icon: 'watch' },
  { value: 'Гаджеты', label: 'Headphones', icon: 'headphones' },
  { value: 'Компьютеры', label: 'Computers', icon: 'laptop' },
  { value: 'Планшеты', label: 'Tablets', icon: 'tablet' },
  { value: 'Аксессуары', label: 'Accessories', icon: 'cable' },
];

export const apiOrigin = () => new URL(document.querySelector<HTMLMetaElement>('meta[name="api-origin"]')!.content, document.baseURI);
export const imageUrl = (path: string) => new URL(
  path === 'image/ipad_air_2020_green.jpg' ? 'image/ipad_air_2020_green.jpg.jpg' : path,
  apiOrigin(),
).href;
export const price = (product: Product) => product.discount_price ?? product.price;
const rubleFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0,
});
export const money = (amount: number) => rubleFormatter.format(amount).replace(/\u00a0/g, '\u202f');

export async function loadProducts(): Promise<Product[]> {
  const path = document.querySelector<HTMLMetaElement>('meta[name="catalog-path"]')?.content ?? 'api/products';
  const response = await fetch(new URL(path, apiOrigin()), {
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Catalog request failed');
  const data: Product[] = await response.json();
  if (!Array.isArray(data)) throw new Error('Invalid catalog response');
  return data.map(product => {
    if (product.category !== 'Смартфоны') return product;
    const existing = new Set(product.characteristics.map(spec => spec.characteristic));
    const missing = phoneSpecs(product.name).filter(spec => !existing.has(spec.characteristic));
    return missing.length ? { ...product, characteristics: [...product.characteristics, ...missing] } : product;
  });
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The current session still works when storage is unavailable.
  }
}

export interface Filters {
  q: string;
  category: string;
  brand: string;
  memory: string;
  battery: string;
  screenType: string;
  diagonal: string;
  protection: string;
  min: string;
  max: string;
  sort: string;
}

export const defaults: Filters = {
  q: '', category: '', brand: '', memory: '', battery: '', screenType: '', diagonal: '', protection: '',
  min: '', max: '', sort: '',
};

function specValue(product: Product, ...names: string[]) {
  const item = product.characteristics.find(spec => names.includes(spec.characteristic));
  return item ? formatSpec(item) : '';
}

export const formatSpec = (spec: Product['characteristics'][number]) =>
  `${spec.value} ${spec.unit_type === 'значение' ? '' : spec.unit_type}`.trim();

export const memory = (product: Product) => specValue(product, 'Объем встроенной памяти');

export const filterGroups = [
  { key: 'brand', name: 'Brand', get: (product: Product) => product.brand },
  { key: 'battery', name: 'Battery capacity', get: (product: Product) => specValue(product, 'Аккумулятор') },
  { key: 'screenType', name: 'Screen type', get: (product: Product) => specValue(product, 'Тип экрана', 'Тип дисплея', 'Screen type') },
  { key: 'diagonal', name: 'Screen diagonal', get: (product: Product) => specValue(product, 'Диагональ') },
  { key: 'protection', name: 'Protection class', get: (product: Product) => specValue(product, 'Класс защиты', 'Степень защиты', 'Protection class') },
  { key: 'memory', name: 'Built-in memory', get: memory },
] as const;

export function filterValues(products: Product[], category: string) {
  const candidates = category ? products.filter(product => product.category === category) : products;
  return filterGroups.map(group => {
    const counts = new Map<string, number>();
    for (const product of candidates) {
      const value = group.get(product);
      if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    const values = Array.from(counts, ([value, count]) => ({ value, count }))
      .sort((a, b) => a.value.localeCompare(b.value, undefined, { numeric: true }));
    return { ...group, values };
  });
}

export function toggleFilter(selection: string, value: string) {
  const values = selection.split('|').filter(Boolean);
  return (values.includes(value) ? values.filter(item => item !== value) : [...values, value]).join('|');
}

export function catalog(products: Product[], filters: Filters) {
  const query = filters.q.trim().toLowerCase().split(/\s+/);
  const result = products.filter(product => {
    const terms = [product.name, product.brand, product.color, memory(product), product.category,
      categories.find(category => category.value === product.category)?.label].join(' ').toLowerCase();
    return query.every(word => terms.includes(word))
      && (!filters.category || product.category === filters.category)
      && filterGroups.every(group => !filters[group.key] || filters[group.key].split('|').includes(group.get(product)))
      && (!filters.min || price(product) >= Number(filters.min))
      && (!filters.max || price(product) <= Number(filters.max));
  });
  switch (filters.sort) {
    case 'price-asc': return result.sort((a, b) => price(a) - price(b));
    case 'price-desc': return result.sort((a, b) => price(b) - price(a));
    case 'new': return result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    default: return result.sort((a, b) => b.rating - a.rating);
  }
}

export function showcase(products: Product[], tab: string) {
  const sorted = catalog(products, { ...defaults, sort: tab === 'New Arrival' ? 'new' : '' });
  const selection = tab === 'Featured Products' ? sorted.filter(product => product.discount_price) : sorted;
  const names = new Set<string>();
  return selection.filter(product => {
    if (names.has(product.name)) return false;
    names.add(product.name);
    return true;
  }).slice(0, 8);
}

export function changeQuantity(cart: Record<number, number>, id: number, delta: number) {
  const next = { ...cart };
  const quantity = (next[id] ?? 0) + delta;
  if (quantity <= 0) delete next[id];
  else next[id] = quantity;
  return next;
}

export const tabs = ['New Arrival', 'Bestseller', 'Featured Products'];
export const pageSize = 9;
export const promos = [
  { title: 'Popular Products', model: 'AirPods Max', query: {} },
  { title: 'iPad Pro', model: 'iPad Pro 11 (2022)', query: { q: 'iPad Pro' } },
  { title: 'iPhone 15 Pro', model: 'iPhone 15 Pro', query: { q: 'iPhone 15 Pro' } },
  { title: 'MacBook Pro', model: 'MacBook Pro M3', query: { q: 'MacBook Pro' } },
];
export const footerLinks = [
  {
    title: 'Services',
    items: ['Bonus program', 'Gift cards', 'Credit and payment', 'Service contracts', 'Non-cash account', 'Payment'],
  },
  {
    title: 'Assistance to the buyer',
    items: [
      'Find an order',
      'Terms of delivery',
      'Exchange and return of goods',
      'Guarantee',
      'Frequently asked questions',
      'Terms of use of the site',
    ],
  },
];
