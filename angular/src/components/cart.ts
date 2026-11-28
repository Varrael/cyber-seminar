import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { imageUrl, money, price } from '../../../shared/store';
import { StoreService } from '../store.service';
import { CatalogStatusComponent } from './ui/catalog-status';
import { IconComponent } from './ui/icon';

@Component({
  imports: [RouterLink, CatalogStatusComponent, IconComponent],
  templateUrl: './cart.html',
})
export class CartComponent {
  readonly store = inject(StoreService);
  readonly notice = signal(false);
  readonly bonusNotice = signal(false);
  readonly imageUrl = imageUrl;
  readonly price = price;
  readonly money = money;

  saveQuantity(id: number, input: HTMLInputElement) {
    const current = this.store.cart()[id];
    const requested = input.valueAsNumber;
    if (!Number.isSafeInteger(requested) || requested < 1) {
      input.value = String(current);
      return;
    }
    input.value = String(requested);
    if (requested !== current) this.store.quantity(id, requested - current);
  }
}
