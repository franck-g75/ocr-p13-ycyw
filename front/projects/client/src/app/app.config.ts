import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { RxStompService } from './core/services/rx-stomp.service';
import { rxStompServiceFactory } from './core/services/rx-stomp-service-factory';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(), 
    provideRouter(routes),
    { provide: RxStompService, useFactory: rxStompServiceFactory }
  ],
};
