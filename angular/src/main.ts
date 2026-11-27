import { Component, inject, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterOutlet, withHashLocation, withInMemoryScrolling } from '@angular/router';
import { HeaderComponent, FooterComponent } from './components/shell';
import { routes } from './routes';
import { StoreService } from './store.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  template: '<store-header /><router-outlet /><store-footer />',
})
class AppComponent {
  constructor() {
    void inject(StoreService).load();
  }
}

bootstrapApplication(AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
      ...(document.querySelector('meta[name="catalog-path"]') ? [withHashLocation()] : []),
    ),
  ],
}).catch(console.error);
