import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled', // sube al top en cada navegación nueva
        anchorScrolling: 'enabled', // sigue respetando los href="#ancla" del navbar
      }),
    ),
    provideHttpClient(withFetch()), // necesario para ProvinciasService/LocalidadesService
  ],
};
