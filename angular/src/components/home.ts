import { afterNextRender, Component, computed, inject, Injector, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { categories, promos, showcase, tabs } from '../../../shared/store';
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
  private readonly injector = inject(Injector);
  private readonly categoryStart = signal(0);
  private categoryAnimations: Animation[] = [];
  private categoryMove = 0;
  readonly categories = computed(() => {
    const start = this.categoryStart();
    return [...categories.slice(start), ...categories.slice(0, start)];
  });
  readonly tabs = tabs;
  readonly tab = signal(tabs[0]);
  readonly products = computed(() => showcase(this.store.products(), this.tab()));
  readonly deals = computed(() => showcase(this.store.products(), tabs[2]).slice(0, 4));
  readonly promos = promos;

  moveCategories(direction: -1 | 1, grid: HTMLElement) {
    const move = ++this.categoryMove;
    const cards = Array.from(grid.querySelectorAll('a'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const previous = new Map(cards.map(card => [card, card.getBoundingClientRect()] as const));
    const wrapped = direction === 1 ? cards[0] : cards.at(-1);
    this.categoryAnimations.forEach(animation => animation.cancel());
    this.categoryAnimations = [];
    this.categoryStart.update(start => (start + direction + categories.length) % categories.length);

    if (reducedMotion) return;
    afterNextRender(() => {
      if (move !== this.categoryMove) return;
      const positions = cards.map(card => card.getBoundingClientRect());
      this.categoryAnimations = cards.map((card, index) => {
        const next = positions[index];
        const before = previous.get(card)!;
        const enters = card === wrapped || Math.abs(before.top - next.top) > 1;
        const offset = enters ? direction * Math.min(next.width / 2, 72) : before.left - next.left;
        return card.animate([
          { transform: `translateX(${offset}px)`, opacity: enters ? 0.2 : 1 },
          { transform: 'translateX(0)', opacity: 1 },
        ], { duration: 320, easing: 'cubic-bezier(.22, .72, .25, 1)' });
      });
    }, { injector: this.injector });
  }
}
