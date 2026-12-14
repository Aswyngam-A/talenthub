import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { environment } from '../environments/environment';
import { AiService } from './core/ai/ai.service';
import { MockAiService } from './core/ai/mock-ai.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Route params (:id) arrive as component inputs.
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors(environment.interceptors)),
    // Components ask for AiService; swap this line for a real implementation later.
    { provide: AiService, useClass: MockAiService },
  ],
};
