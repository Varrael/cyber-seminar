import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { categories, imageUrl, promos, showcase, tabs } from '../../../shared/store';
import { StoreService } from '../store.service';
import { CatalogStatusComponent } from './ui/catalog-status';
import { IconComponent } from './ui/icon';
import { ProductCardComponent } from './ui/product-card';

@Component({
  imports: [RouterLink, CatalogStatusComponent, IconComponent, ProductCardComponent],
  templateUrl: './home.html',
})
export class HomeComponent {
  readonly store = inject(StoreService);
  readonly categories = categories;
  readonly tabs = tabs;
  readonly tab = signal(tabs[0]);
  readonly products = computed(() => showcase(this.store.products(), this.tab()));
  readonly deals = computed(() => showcase(this.store.products(), tabs[2]).slice(0, 4));
  readonly promos = computed(() => {
    const products = this.store.products();
    return promos.map(promo => {
      const product = products.find(item => item.name === promo.model && item.images[0]);
      return { ...promo, image: product ? imageUrl(product.images[0]) : '' };
    });
  });

  moveCategories(direction: -1 | 1, grid: HTMLElement) {
    const first = grid.firstElementChild;
    const second = first?.nextElementSibling;
    if (!first || !second) return;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    grid.scrollBy({ left: direction * step });
  }
}
