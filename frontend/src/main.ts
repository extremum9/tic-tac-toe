import { bootstrapApplication } from '@angular/platform-browser';

import { appConfig } from './app/app.config';
import { App } from './app/app';
import { provideAsyncAppConfig } from './app/providers';

try {
  const appConfigProvider = await provideAsyncAppConfig();
  await bootstrapApplication(App, { providers: [...appConfig.providers, appConfigProvider] });
} catch (error) {
  console.error(error);
}
