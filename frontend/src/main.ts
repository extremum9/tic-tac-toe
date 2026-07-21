import { bootstrapApplication } from '@angular/platform-browser';

import { appConfig } from './app/app.config';
import { App } from './app/app';
import { provideApiConfig } from './app/api.config';

try {
  const apiConfigProvider = await provideApiConfig();
  await bootstrapApplication(App, { providers: [...appConfig.providers, apiConfigProvider] });
} catch (error) {
  console.error(error);
}
