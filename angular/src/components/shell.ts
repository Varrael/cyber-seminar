import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { footerLinks } from '../../../shared/store';
import { StoreService } from '../store.service';
import { IconComponent } from './ui/icon';

@Component({
  selector: 'store-logo',
  host: { class: 'brand-logo' },
  template: '<img src="assets/cyber-logo.png" width="96" height="29" alt="Cyber">',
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
        <div>
          <a class="logo" routerLink="/"><store-logo /></a>
          <p>We are a residential interior design firm located in Portland. Our boutique-studio offers more than</p>
        </div>
        @for (group of links; track group.title) {
          <div>
            <h2>{{ group.title }}</h2>
            <ul>
              @for (item of group.items; track item) {
                <li>{{ item }}</li>
              }
            </ul>
          </div>
        }
        <div class="footer-socials" role="group" aria-label="Social media">
          <svg viewBox="0 0 24 24" role="img" aria-label="Twitter">
            <path d="M24 4.56a9.8 9.8 0 0 1-2.83.78 4.93 4.93 0 0 0 2.16-2.72 9.86 9.86 0 0 1-3.13 1.2 4.92 4.92 0 0 0-8.38 4.49A13.98 13.98 0 0 1 1.67 3.16a4.92 4.92 0 0 0 1.52 6.57A4.9 4.9 0 0 1 .96 9.1v.06a4.92 4.92 0 0 0 3.95 4.82 4.94 4.94 0 0 1-2.22.08 4.92 4.92 0 0 0 4.6 3.42A9.88 9.88 0 0 1 0 19.52a13.94 13.94 0 0 0 7.55 2.21c9.06 0 14.01-7.5 14.01-14.01l-.02-.64A10 10 0 0 0 24 4.56Z"/>
          </svg>
          <svg viewBox="0 0 24 24" role="img" aria-label="Facebook">
            <path d="M14.4 24V13.05h3.68l.55-4.27H14.4V6.06c0-1.24.34-2.08 2.12-2.08h2.27V.16A30.23 30.23 0 0 0 15.48 0c-3.28 0-5.53 2-5.53 5.68v3.1H6.24v4.27h3.71V24Z"/>
          </svg>
          <svg viewBox="0 0 24 24" role="img" aria-label="TikTok">
            <path d="M16.6 1c.4 3.1 2.1 5 5.1 5.2v3.7a9.3 9.3 0 0 1-5.1-1.6v7.8a7 7 0 1 1-6-6.9v3.8a3.3 3.3 0 1 0 2.3 3.1V1Z"/>
          </svg>
          <svg viewBox="0 0 24 24" role="img" aria-label="Instagram">
            <path fill-rule="evenodd" d="M7 1h10a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H7a6 6 0 0 1-6-6V7a6 6 0 0 1 6-6Zm5 6a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm5.6-3.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z"/>
          </svg>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  readonly links = footerLinks;
}
