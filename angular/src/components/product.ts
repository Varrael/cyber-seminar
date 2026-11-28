import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { imageUrl, memory, money, price } from '../../../shared/store';
import { StoreService } from '../store.service';
import { CatalogStatusComponent } from './ui/catalog-status';
import { IconComponent } from './ui/icon';
import { ProductCardComponent } from './ui/product-card';

const templateSpecIcons: Partial<Record<string, string>> = {
  'Диагональ': 'screen',
  'Процессор': 'cpu',
  'Кол-во ядер': 'cores',
  'Основная камера': 'main-camera',
  'Фронтальная камера': 'front-camera',
  'Аккумулятор': 'battery',
};

const additionalSpecIcons: Partial<Record<string, string>> = {
  'Объем встроенной памяти': 'storage',
  'Объем оперативной памяти': 'storage',
  'Питание': 'bolt',
  'Беспроводная зарядка': 'bolt',
  'Материал корпуса': 'shield',
  'Материал': 'shield',
  'Вес': 'scale',
  'Разрешение': 'smartphone',
  'Циферблат': 'watch',
  'Система активного шумоподавления': 'headphones',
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
  readonly highlightedSpecs = computed(() =>
    (this.product()?.characteristics ?? []).slice(0, 6).map(spec => ({
      ...spec,
      artwork: templateSpecIcons[spec.characteristic],
      icon: additionalSpecIcons[spec.characteristic] ?? 'info',
    })),
  );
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

  warrantyPeriod(months: number) {
    if (months <= 0) return '—';
    const inYears = months % 12 === 0;
    const length = inYears ? months / 12 : months;
    const unit = inYears ? 'year' : 'month';
    return `${length} ${unit}${length === 1 ? '' : 's'}`;
  }
}
