import { Component, inject } from '@angular/core';
import { StoreService } from '../../store.service';

@Component({
  selector: 'catalog-status',
  template: `
    @if (store.status() === 'loading') {
      <p class="empty" role="status">Loading products…</p>
    }
    @if (store.status() === 'error') {
      <div class="empty" role="alert"><p>Could not load products.</p><button class="button" (click)="store.load()">Try again</button></div>
    }
  `,
})
export class CatalogStatusComponent {
  readonly store = inject(StoreService);
}
