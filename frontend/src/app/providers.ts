import { InjectionToken, Provider } from '@angular/core';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';

type ApiConfig = {
  apiUrl: string;
};

export const API_CONFIG = new InjectionToken<ApiConfig>('ApiConfig');

export const provideApiConfig = async (): Promise<Provider> => {
  const response = await fetch('/config.json');
  const config = await response.json();

  return { provide: API_CONFIG, useValue: config };
};

export const provideDisabledAnimations = (): Provider => ({
  provide: MATERIAL_ANIMATIONS,
  useValue: { animationsDisabled: true }
});
