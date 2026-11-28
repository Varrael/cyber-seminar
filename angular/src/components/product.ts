import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { formatSpec, imageUrl, memory, money, price } from '../../../shared/store';
import { StoreService } from '../store.service';
import { CatalogStatusComponent } from './ui/catalog-status';
import { IconComponent } from './ui/icon';
import { ProductCardComponent } from './ui/product-card';

const specPresentation: Partial<Record<string, { label: string; artwork?: string; icon?: string }>> = {
  'Диагональ': { label: 'Screen size', artwork: 'screen' },
  'Процессор': { label: 'CPU', artwork: 'cpu' },
  'Кол-во ядер': { label: 'Number of Cores', artwork: 'cores' },
  'Основная камера': { label: 'Main camera', artwork: 'main-camera' },
  'Фронтальная камера': { label: 'Front camera', artwork: 'front-camera' },
  'Аккумулятор': { label: 'Battery capacity', artwork: 'battery' },
  'Питание': { label: 'Power supply', icon: 'charging' },
  'Материал корпуса': { label: 'Case material', icon: 'material' },
  'Разрешение': { label: 'Screen resolution', icon: 'display' },
  'Вес': { label: 'Weight', icon: 'weight' },
  'Циферблат': { label: 'Case size', icon: 'watch' },
  'Время работы': { label: 'Battery life', icon: 'runtime' },
  'Время работы от аккумулятора в кейсет': { label: 'Battery life with case', icon: 'charging-case' },
  'Система активного шумоподавления': { label: 'Active noise cancellation', icon: 'headphones' },
  'Конструкция': { label: 'Form factor', icon: 'headphones' },
  'Беспроводная зарядка': { label: 'Wireless charging', icon: 'charging' },
  'Объем встроенной памяти': { label: 'Storage', icon: 'storage' },
  'Объем оперативной памяти': { label: 'RAM', icon: 'memory' },
  'Материал': { label: 'Material', icon: 'material' },
  'Для модели': { label: 'Compatible model', artwork: 'screen' },
  'Тип экрана': { label: 'Screen type', icon: 'display' },
  'Тип дисплея': { label: 'Screen type', icon: 'display' },
  'Класс защиты': { label: 'Protection class' },
  'Степень защиты': { label: 'Protection class' },
};

const specOrder: Partial<Record<string, string[]>> = {
  'Смартфоны': ['Диагональ', 'Процессор', 'Кол-во ядер', 'Основная камера', 'Фронтальная камера', 'Аккумулятор'],
  'Часы': ['Процессор', 'Питание', 'Материал корпуса', 'Разрешение', 'Вес', 'Циферблат'],
  'Гаджеты': ['Время работы', 'Время работы от аккумулятора в кейсет', 'Система активного шумоподавления', 'Конструкция', 'Беспроводная зарядка'],
  'Компьютеры': ['Процессор', 'Кол-во ядер', 'Объем оперативной памяти', 'Объем встроенной памяти', 'Диагональ', 'Разрешение'],
  'Планшеты': ['Диагональ', 'Процессор', 'Объем встроенной памяти', 'Разрешение', 'Аккумулятор'],
};

@Component({
  imports: [RouterLink, CatalogStatusComponent, IconComponent, ProductCardComponent],
  templateUrl: './product.html',
})
export class ProductComponent {
  readonly store = inject(StoreService);
  readonly params = toSignal(inject(ActivatedRoute).paramMap, { requireSync: true });
  readonly product = computed(() => this.store.products().find(item => item.id === Number(this.params().get('id'))));
  readonly selection = signal<{ id: number; path: string } | undefined>(undefined);
  readonly photo = computed(() => {
    const selected = this.selection();
    const product = this.product();
    return selected && selected.id === product?.id ? selected.path : product?.images[0];
  });
  readonly specs = computed(() => {
    const product = this.product();
    if (!product) return [];
    const specs = product.name.startsWith('iMac ')
      ? product.characteristics.filter(spec => !['Вес', 'Аккумулятор', 'Питание'].includes(spec.characteristic))
      : product.characteristics;
    return specs.map(spec => ({
      ...spec,
      ...(specPresentation[spec.characteristic] ?? { label: spec.characteristic }),
      ...(spec.characteristic === 'Диагональ' && product.category !== 'Смартфоны'
        ? { artwork: undefined, icon: 'display' } : {}),
    }));
  });
  readonly highlightedSpecs = computed(() => {
    const specs = this.specs();
    const order = specOrder[this.product()?.category ?? ''];
    const byName = new Map(specs.map(spec => [spec.characteristic, spec]));
    return order ? order.flatMap(name => byName.get(name) ?? []) : specs.slice(0, 6);
  });
  readonly detailSpecs = computed(() => {
    const featured = new Set(this.highlightedSpecs().map(spec => spec.characteristic));
    return this.specs().filter(spec => !featured.has(spec.characteristic));
  });
  readonly variants = computed(() => this.store.products().filter(item => item.name === this.product()?.name));
  readonly related = computed(() => {
    const product = this.product();
    const names = new Set([product?.name]);
    return this.store.products().filter(item => {
      if (item.category !== product?.category || names.has(item.name)) return false;
      names.add(item.name);
      return true;
    }).slice(0, 4);
  });
  readonly imageUrl = imageUrl;
  readonly memory = memory;
  readonly money = money;
  readonly price = price;
  readonly formatSpec = formatSpec;

  warrantyPeriod(months: number) {
    if (months <= 0) return '—';
    const inYears = months % 12 === 0;
    const length = inYears ? months / 12 : months;
    const unit = inYears ? 'year' : 'month';
    return `${length} ${unit}${length === 1 ? '' : 's'}`;
  }
}
