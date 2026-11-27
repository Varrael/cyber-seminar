import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { imageUrl, memory, money, price } from '../../../shared/store';
import { StoreService } from '../store.service';
import { CatalogStatusComponent } from './ui/catalog-status';
import { IconComponent } from './ui/icon';

@Component({
  imports: [RouterLink, CatalogStatusComponent, IconComponent],
  template: `
    <main class="wrap favorites-page section">
      <h1>Favorite</h1>
      <catalog-status />
      @if (store.status() === 'ready' && !store.favoriteProducts().length) {
        <div class="empty"><ui-icon name="favorite" /><h2>Your favorites are empty</h2><p>Save products you like to find them here.</p><a class="button outline" routerLink="/products">Browse products</a></div>
      }
      <div class="favorite-list">@for (product of store.favoriteProducts(); track product.id) {
        <article class="favorite-line">
          <a [routerLink]="['/products', product.id]">@if (product.images[0]; as photo) { <img [src]="imageUrl(photo)" [alt]="product.name"> }</a>
          <div><h2><a [routerLink]="['/products', product.id]">{{ product.name }} {{ memory(product) }} {{ product.color }}</a></h2><strong>{{ money(price(product)) }}</strong></div>
          <button class="icon-button" [attr.aria-label]="'Remove ' + product.name + ' from favorites'" (click)="store.favorite(product.id)"><ui-icon name="close" /></button>
        </article>
      }</div>
    </main>
  `,
})
export class FavoritesComponent {
  readonly store = inject(StoreService);
  readonly imageUrl = imageUrl;
  readonly memory = memory;
  readonly money = money;
  readonly price = price;
}
