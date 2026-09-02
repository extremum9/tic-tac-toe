import { InjectionToken, Provider } from '@angular/core';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';

type AppConfig = {
  baseUrl: string;
  apiUrl: string;
};

export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG');

export const provideAsyncAppConfig = async (): Promise<Provider> => {
  const response = await fetch('/config.json');
  const config = await response.json();

  return { provide: APP_CONFIG, useValue: config };
};

export const provideDisabledAnimations = (): Provider => ({
  provide: MATERIAL_ANIMATIONS,
  useValue: { animationsDisabled: true }
});
