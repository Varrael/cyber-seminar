import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { imageUrl, memory, money, price, Product } from '../../../../shared/store';
import { StoreService } from '../../store.service';
import { IconComponent } from './icon';

@Component({
  selector: 'product-card',
  imports: [RouterLink, IconComponent],
  host: { class: 'product-card' },
  template: `
    <button type="button" class="favorite icon-button" [attr.aria-pressed]="store.favorites().includes(product().id)"
      [attr.aria-label]="'Favorite ' + product().name" (click)="store.favorite(product().id)">
      <ui-icon name="favorite" />
    </button>
    <a [routerLink]="['/products', product().id]" class="product-photo">
      @if (product().images[0]; as photo) { <img [src]="imageUrl(photo)" [alt]="product().name" loading="lazy"> }
    </a>
    <h3><a [routerLink]="['/products', product().id]">{{ product().name }} {{ memory(product()) }} <span translate="no">{{ product().color }}</span></a></h3>
    <strong>{{ money(price(product())) }}</strong>
    <a class="button" [routerLink]="['/products', product().id]">Buy Now</a>
  `,
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
  readonly store = inject(StoreService);
  readonly imageUrl = imageUrl;
  readonly memory = memory;
  readonly money = money;
  readonly price = price;
}
