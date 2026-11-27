import { Routes } from '@angular/router';
import { HomeComponent } from './components/home';
import { CatalogComponent } from './components/catalog';
import { ProductComponent } from './components/product';
import { FavoritesComponent } from './components/favorites';
import { CartComponent } from './components/cart';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Cyber — Electronics Store' },
  { path: 'products', component: CatalogComponent, title: 'Catalog — Cyber' },
  { path: 'products/:id', component: ProductComponent, title: 'Product — Cyber' },
  { path: 'favorites', component: FavoritesComponent, title: 'Favorite — Cyber' },
  { path: 'cart', component: CartComponent, title: 'Shopping Cart — Cyber' },
  { path: '**', redirectTo: '' },
];
