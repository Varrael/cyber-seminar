import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { footerLinks } from '../../../shared/store';
import { StoreService } from '../store.service';
import { IconComponent } from './ui/icon';

@Component({
  selector: 'store-logo',
  host: { class: 'brand-logo' },
  template: '<span class="brand-mark" aria-hidden="true"></span><img src="assets/logo-white.png" alt="Cyber">',
})
class LogoComponent {}

@Component({
  selector: 'store-header',
  imports: [RouterLink, RouterLinkActive, IconComponent, LogoComponent],
  template: `
    <header class="header">
      <div class="wrap header-inner" [class.menu-open]="menu()">
        <a class="logo" routerLink="/" aria-label="Cyber home"><store-logo /></a>
        <button type="button" class="icon-button mobile-menu" aria-label="Toggle navigation" [attr.aria-expanded]="menu()" aria-controls="main-navigation" (click)="menu.update(toggle)"><ui-icon [name]="menu() ? 'close' : 'menu'" /></button>
        <form class="search" role="search" (submit)="search($event, query.value)">
          <button class="icon-button" aria-label="Search"><ui-icon name="search" /></button>
          <input #query type="search" placeholder="Search" aria-label="Search products">
        </form>
        <nav id="main-navigation" aria-label="Main navigation" (click)="menu.set(false)">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
          <a routerLink="/products" routerLinkActive="active">Catalog</a>
          <a href="#footer">About</a>
          <a href="#footer">Contact Us</a>
        </nav>
        <div class="header-actions" (click)="menu.set(false)">
          <a class="icon-button" routerLink="/favorites" aria-label="Favorites"><ui-icon name="favorite" />@if (store.favorites().length) { <span class="badge">{{ store.favorites().length }}</span> }</a>
          <a class="icon-button" routerLink="/cart" aria-label="Shopping cart"><ui-icon name="shopping_cart" />@if (store.count()) { <span class="badge">{{ store.count() }}</span> }</a>
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  readonly store = inject(StoreService);
  readonly router = inject(Router);
  readonly menu = signal(false);
  readonly toggle = (value: boolean) => !value;
  search(event: Event, value: string) {
    event.preventDefault();
    this.menu.set(false);
    void this.router.navigate(['/products'], { queryParams: { q: value.trim() || null } });
  }
}

@Component({
  selector: 'store-footer',
  imports: [RouterLink, LogoComponent],
  template: `
    <footer id="footer">
      <div class="wrap footer-inner">
        <div><a class="logo" routerLink="/"><store-logo /></a><p>Electronics, accessories and gadgets.</p></div>
        @for (group of links; track group.title) {
          <div><h2>{{ group.title }}</h2><ul>@for (item of group.items; track item) { <li>{{ item }}</li> }</ul></div>
        }
      </div>
    </footer>
  `,
})
export class FooterComponent {
  readonly links = footerLinks;
}
