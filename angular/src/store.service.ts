import { Injectable, computed, signal } from '@angular/core';
import { changeQuantity, loadProducts, price, Product, readStorage, saveStorage } from '../../shared/store';

@Injectable({ providedIn: 'root' })
export class StoreService {
  readonly products = signal<Product[]>([]);
  readonly status = signal<'loading' | 'ready' | 'error'>('loading');
  readonly favorites = signal(readStorage<number[]>('cyber-favorites', []));
  readonly cart = signal(readStorage<Record<number, number>>('cyber-cart', {}));
  readonly count = computed(() => Object.values(this.cart()).reduce((sum, quantity) => sum + quantity, 0));
  readonly favoriteProducts = computed(() => this.products().filter(product => this.favorites().includes(product.id)));
  readonly cartProducts = computed(() => this.products().filter(product => this.cart()[product.id] > 0));
  readonly total = computed(() => this.cartProducts().reduce((sum, product) => sum + price(product) * this.cart()[product.id], 0));

  async load() {
    this.status.set('loading');
    try {
      this.products.set(await loadProducts());
      this.status.set('ready');
    } catch {
      this.status.set('error');
    }
  }

  favorite(id: number) {
    this.favorites.update(ids => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]);
    saveStorage('cyber-favorites', this.favorites());
  }

  quantity(id: number, delta: number) {
    this.cart.update(cart => changeQuantity(cart, id, delta));
    saveStorage('cyber-cart', this.cart());
  }

  remove(id: number) {
    this.quantity(id, -(this.cart()[id] ?? 0));
  }
}
