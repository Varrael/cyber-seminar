import { afterNextRender, Component, computed, inject, Injector, linkedSignal, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catalog, categories, defaults, filterGroups, filterValues, Filters, pageSize, price, toggleFilter } from '../../../shared/store';
import { StoreService } from '../store.service';
import { CatalogStatusComponent } from './ui/catalog-status';
import { ProductCardComponent } from './ui/product-card';
import { IconComponent } from './ui/icon';
import { SelectComponent } from './ui/select';

type FilterGroupKey = (typeof filterGroups)[number]['key'];

@Component({
  imports: [RouterLink, CatalogStatusComponent, ProductCardComponent, IconComponent, SelectComponent],
  templateUrl: './catalog.html',
})
export class CatalogComponent {
  readonly store = inject(StoreService);
  readonly router = inject(Router);
  readonly route = inject(ActivatedRoute);
  readonly params = toSignal(this.route.queryParamMap, { requireSync: true });
  readonly filters = computed(() => {
    const filters = { ...defaults };
    for (const key of Object.keys(defaults) as (keyof Filters)[]) {
      filters[key] = this.params().get(key) ?? '';
    }
    return filters;
  });
  readonly categoryOptions = [{ value: '', label: 'All categories' }, ...categories];
  readonly sortOptions = [
    { value: '', label: 'By rating' },
    { value: 'price-asc', label: 'Lowest price' },
    { value: 'price-desc', label: 'Highest price' },
    { value: 'new', label: 'Newest first' },
  ];
  readonly showFilters = signal(false);
  private readonly injector = inject(Injector);
  readonly options = computed(() => filterValues(this.store.products(), this.filters().category));
  readonly filterSearch = signal<Partial<Record<FilterGroupKey, string>>>({});
  readonly visibleOptions = computed(() => {
    const search = this.filterSearch();
    return this.options()
      .filter(group => group.values.length || group.key === 'screenType' || group.key === 'protection')
      .map(group => {
        const query = (search[group.key] ?? '').trim().toLowerCase();
        return {
          ...group,
          hasOptions: group.values.length > 0,
          values: group.values.filter(option => option.value.toLowerCase().includes(query)),
        };
      });
  });
  readonly toggleFilter = toggleFilter;
  readonly priceBounds = computed(() => {
    const prices = this.store.products().map(price);
    return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : { min: 0, max: 0 };
  });
  readonly priceRange = linkedSignal(() => {
    const bounds = this.priceBounds();
    const filters = this.filters();
    const min = this.clampPrice(filters.min, bounds.min, bounds.max, bounds.min);
    const max = this.clampPrice(filters.max, bounds.min, bounds.max, bounds.max);
    return { min: Math.min(min, max), max: Math.max(min, max) };
  });
  readonly priceTrack = computed(() => {
    const bounds = this.priceBounds();
    const range = this.priceRange();
    const width = bounds.max - bounds.min;
    return width ? {
      start: (range.min - bounds.min) * 100 / width,
      end: (range.max - bounds.min) * 100 / width,
    } : { start: 0, end: 0 };
  });
  readonly result = computed(() => catalog(this.store.products(), this.filters()));
  readonly pages = computed(() => Math.max(1, Math.ceil(this.result().length / pageSize)));
  readonly page = computed(() => Math.min(this.pages(), Math.max(1, Math.floor(Number(this.params().get('page')) || 1))));
  readonly pageLinks = computed(() => {
    const total = this.pages();
    if (total <= 5) {
      return Array.from({ length: total }, (_, index) => ({ page: index + 1, gap: false }));
    }
    const start = Math.max(1, Math.min(this.page() - 1, total - 2));
    const visible = [...new Set([1, start, start + 1, start + 2, total])];
    return visible.flatMap((page, index) => {
      const previous = visible[index - 1] ?? 0;
      return page - previous > 1
        ? [{ page: previous + 1, gap: page - previous > 2 }, { page, gap: false }]
        : [{ page, gap: false }];
    });
  });
  readonly items = computed(() => this.result().slice((this.page() - 1) * pageSize, this.page() * pageSize));

  toggleFilters(open: boolean, focus: HTMLButtonElement) {
    this.showFilters.set(open);
    afterNextRender(() => focus.focus(), { injector: this.injector });
  }

  searchFilterGroup(key: FilterGroupKey, query: string) {
    this.filterSearch.update(search => ({ ...search, [key]: query }));
  }

  changePrice(edge: 'min' | 'max', input: HTMLInputElement, commit = false) {
    const bounds = this.priceBounds();
    const range = this.priceRange();
    const lower = edge === 'min' ? bounds.min : range.min;
    const upper = edge === 'max' ? bounds.max : range.max;
    const value = this.clampPrice(input.value, lower, upper, edge === 'min' ? lower : upper);
    input.value = String(value);
    const next = { ...range, [edge]: value };
    this.priceRange.set(next);
    const min = next.min === bounds.min ? null : next.min;
    const max = next.max === bounds.max ? null : next.max;
    if (commit && (this.params().get('min') !== (min === null ? null : String(min))
      || this.params().get('max') !== (max === null ? null : String(max)))) {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParamsHandling: 'merge',
        queryParams: { min, max, page: null },
      });
    }
  }

  private clampPrice(value: string, min: number, max: number, fallback: number) {
    const numeric = value.trim() ? Number(value) : fallback;
    return Number.isFinite(numeric) ? Math.round(Math.min(max, Math.max(min, numeric))) : fallback;
  }

  update(key: keyof Filters, value: string) {
    const reset = key === 'category' ? Object.fromEntries(filterGroups.map(group => [group.key, null])) : {};
    void this.router.navigate([], { relativeTo: this.route, queryParamsHandling: 'merge', queryParams: { ...reset, [key]: value || null, page: null } });
  }
}
